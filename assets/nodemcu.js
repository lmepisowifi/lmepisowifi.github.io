/*
 * Derived from the lmepisowifi www2 theme — https://github.com/lmepisowifi/tmwipgn6401v
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 The lmepisowifi Project — see AUTHORS
 */

// NodeMCU flasher & manager. Talks to the NodeMCU over USB with the Web Serial API
// (Chrome / Edge). Flashing uses esptool-js; managing uses the "@" command protocol of the
// NodeMCU firmware's USB SERIAL MANAGER block (v1.4.0+).
(function () {
    'use strict';
    // the file every release of the router builds and commits, so the page is never behind (same build for PGN6401V and M2)
    var FIRMWARE_URL = 'https://raw.githubusercontent.com/lmepisowifi/tmwipgn6401v/refs/heads/main/hotspot/firmware/coin_nodemcu.bin';

    // esptool-js, pinned. The file is checked against this SHA-384 before it is run.
    var ESPTOOL_URL = 'https://cdn.jsdelivr.net/npm/esptool-js@0.7.1/bundle.js';
    var ESPTOOL_SHA384 = 'R7M5x0+GwSLMKyW/eaOXTpGvndgm3YE4rrdo1TwLYsWwROlpwWUj8X/93NvYLfaH';

    var $ = function (id) { return document.getElementById(id); };
    if (!$('nm-connect-btn')) return;

    var enc = new TextEncoder();
    var port = null, reader = null, writer = null, readLoop = null;
    var phase = 'off';            // off | open | ready | flashing
    var pending = null, chain = Promise.resolve(), readyWaiters = [], pollTimer = null;
    var working = false, esptool = null;
    var managing = false;         // the settings are on screen: from the first answer until the port closes, so also during a reboot
    var ports = [];               // serial ports the browser has already let this page use
    var consoleEl = $('nm-console');
    var FIELDS = ['ssid', 'pass', 'psk', 'ip', 'port', 'coinval', 'timeout', 'cpufreq'];

    function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function log(el, text, cls) {
        var d = document.createElement('div');
        if (cls) d.className = cls;
        d.textContent = text;
        el.appendChild(d);
        while (el.childNodes.length > 500) el.removeChild(el.firstChild);
        el.scrollTop = el.scrollHeight;
    }
    function msg(text, kind) { var m = $('nm-msg'); m.textContent = text || ''; m.className = kind || ''; }
    function fmsg(text, kind) { var m = $('nm-m-msg'); m.textContent = text || ''; m.classList.remove('err', 'ok'); if (kind) m.classList.add(kind); }
    function status(text) { $('nm-status').textContent = text; }
    function badge(el, text, kind) { el.textContent = text; el.className = 'status ' + (kind || 'unknown'); }

    var ERRORS = {
        session_active: 'A customer is inserting coins, or the coins were not sent to the router yet.',
        ssid_too_long: 'The WiFi name is longer than 63 bytes.',
        pass_too_long: 'The WiFi password is longer than 63 bytes.',
        psk_length_1_127: 'The PSK must be 1 to 127 characters.',
        ip_invalid: 'The portal IP is not a valid IPv4 address.',
        port_range_1_65535: 'The portal port must be 1 to 65535.',
        coinval_range_1_255: 'Pesos per pulse must be 1 to 255.',
        timeout_range_1_255: 'The time to insert coins must be 1 to 255 seconds.',
        cpufreq_80_or_160: 'The CPU frequency must be 80 or 160.',
        ssid_required: 'A WiFi name is required.',
        psk_required: 'A PSK is required.',
        littlefs_write_failed: 'The NodeMCU could not write its settings file (check the flash layout).',
        nothing_staged: 'Nothing to save.',
        psk_is_example: 'Choose your own PSK. The example one is public.',
        scan_failed: 'The scan failed. Try again.',
        line_too_long: 'One of the values is too long.'
    };
    function explain(code) { return ERRORS[code] || ('The NodeMCU said: ' + code); }

    /* ---------- UI state ---------- */
    function render() {
        var on = phase === 'open' || phase === 'ready';
        $('nm-connect-btn').disabled = !('serial' in navigator) || phase !== 'off';
        $('nm-disconnect-btn').disabled = !on;
        $('nm-flash-btn').disabled = !('serial' in navigator) || phase === 'flashing' || working;
        $('nm-m-close').disabled = $('nm-m-x').disabled = phase === 'flashing';
        ['nm-fw-file', 'nm-fw-url', 'nm-baud', 'nm-erase'].forEach(function (id) { $(id).disabled = phase === 'flashing'; });
        renderPorts();
        $('nm-manage-set').classList.toggle('nm-lock', phase !== 'ready');
        $('nm-manage-set').disabled = phase !== 'ready' || working;
        if (phase === 'ready') managing = true;
        else if (phase !== 'open') managing = false;
        $('nm-manage-set').hidden = !managing;
        $('nm-locked').hidden = managing;
        badge($('nm-badge'),
            phase === 'off' ? 'Not connected' : phase === 'flashing' ? 'Flashing\u2026' : phase === 'ready' ? 'Connected' : 'Port open',
            phase === 'ready' ? 'ok' : 'unknown');
    }
    function setPhase(p) { phase = p; render(); }
    function busy(b) { working = b; $('nm-manage-set').disabled = b || phase !== 'ready'; render(); }

    /* ---------- Port selection ---------- */
    // Web Serial gives pages no port names, only the USB vendor / product id, so label by that.
    var USB_NAMES = { 0x10C4: 'CP210x', 0x1A86: 'CH340/CH341', 0x0403: 'FTDI', 0x067B: 'PL2303', 0x303A: 'Espressif USB' };
    function hex4(n) { return ('0000' + n.toString(16)).slice(-4).toUpperCase(); }
    function portLabel(p, i) {
        var info = {}, s = 'Port ' + (i + 1);
        try { info = p.getInfo() || {}; } catch (e) {}
        if (info.usbVendorId !== undefined) {
            s += ' \u2014 ' + (USB_NAMES[info.usbVendorId] || 'USB serial') + ' (' + hex4(info.usbVendorId) + ':' + hex4(info.usbProductId || 0) + ')';
        } else { s += ' \u2014 serial device'; }
        if (p === port && (phase === 'open' || phase === 'ready')) s += ' \u2014 connected';
        return s;
    }
    function renderPorts() {
        var serial = 'serial' in navigator, locked = !serial || phase === 'flashing' || working;
        var sel = port ? ports.indexOf(port) : -1;
        ['nm-port', 'nm-m-port'].forEach(function (id) {
            var s = $(id);
            function add(v, t) { var o = document.createElement('option'); o.value = v; o.textContent = t; s.appendChild(o); }
            s.textContent = '';
            add('', !serial ? 'Web Serial isn\u2019t available in this browser'
                : ports.length ? 'Select a port\u2026' : 'No ports yet \u2014 press \u201cChoose port\u2026\u201d');
            ports.forEach(function (p, i) { add(String(i), portLabel(p, i)); });
            s.value = sel >= 0 ? String(sel) : '';
            s.disabled = locked;
        });
        $('nm-port-pick').disabled = $('nm-m-port-pick').disabled = locked;
    }
    async function refreshPorts(select) {
        if (!('serial' in navigator) || phase === 'flashing') return;
        var list = [];
        try { list = await navigator.serial.getPorts(); } catch (e) {}
        if (select && list.indexOf(select) < 0) list.push(select);
        ports = list;
        if (select) port = select;
        else if (port && ports.indexOf(port) < 0 && phase === 'off') port = null;
        renderPorts();
    }
    // Opens the browser's own port chooser (the only way to let this page use a new port)
    async function pickPort() {
        var p;
        try { p = await navigator.serial.requestPort(); } catch (e) { return null; }   // cancelled
        if (p !== port && (phase === 'open' || phase === 'ready')) {
            await onDisconnect();
            status('Disconnected. Press Connect to use the port you picked.');
        }
        await refreshPorts(p);
        return p;
    }
    async function onPortChange(v) {
        var p = v === '' ? null : ports[+v];
        if (p === port) return;
        if (phase === 'open' || phase === 'ready') {
            await onDisconnect();               // a different port means dropping the current connection
            status('Disconnected. Press Connect to use the port you selected.');
        }
        port = p || null;
        renderPorts();
    }

    /* ---------- Serial plumbing ---------- */
    async function openPort() {
        await port.open({ baudRate: 115200 });
        try { await port.setSignals({ dataTerminalReady: false, requestToSend: false }); } catch (e) {}
        writer = port.writable.getWriter();
        var r = port.readable.getReader(), dec = new TextDecoder(), buf = '';
        reader = r;
        readLoop = (async function () {
            try {
                for (;;) {
                    var s = await r.read();
                    if (s.done) break;
                    buf += dec.decode(s.value, { stream: true });
                    var parts = buf.split('\n');
                    buf = parts.pop();
                    if (buf.length > 4096) buf = '';
                    parts.forEach(onLine);
                }
            } catch (e) { /* cancelled or unplugged */ }
            finally { try { r.releaseLock(); } catch (e) {} }
        })();
    }
    async function closePort() {
        stopPoll();
        if (pending) { clearTimeout(pending.timer); pending = null; }
        try { if (reader) await reader.cancel(); } catch (e) {}
        try { await readLoop; } catch (e) {}
        try { if (writer) writer.releaseLock(); } catch (e) {}
        reader = writer = readLoop = null;
        try { if (port) await port.close(); } catch (e) {}
    }
    async function hardReset() {
        try {
            await port.setSignals({ dataTerminalReady: false, requestToSend: true });
            await sleep(120);
            await port.setSignals({ dataTerminalReady: false, requestToSend: false });
        } catch (e) {}
    }
    function exclusive(fn) {
        var run = chain.then(fn, fn);
        chain = run.then(function () {}, function () {});
        return run;
    }
    function waitReady(ms) {
        return new Promise(function (res) {
            var t = setTimeout(function () { res(false); }, ms);
            readyWaiters.push(function () { clearTimeout(t); res(true); });
        });
    }
    // Send one command, resolve on the first reply whose tag is in `tags` (or on @ERR).
    function req(cmd, tags, timeout, quiet) {
        return exclusive(function () {
            return new Promise(function (resolve, reject) {
                pending = { tags: tags || ['OK'], nets: [], resolve: resolve, quiet: !!quiet };
                pending.timer = setTimeout(function () {
                    pending = null;
                    reject(new Error('No answer to ' + cmd.split(' ')[0] + ' from the NodeMCU.'));
                }, timeout || 4000);
                if (!quiet) {
                    var shown = /^@SET (pass|psk) /i.test(cmd) ? cmd.split(' ').slice(0, 2).join(' ') + ' \u2022\u2022\u2022\u2022' : cmd;
                    log(consoleEl, shown, 'tx');
                }
                writer.write(enc.encode(cmd + '\n')).catch(reject);
            });
        });
    }
    function onLine(raw) {
        var line = raw.replace(/\r$/, '');
        if (!line) return;
        var m = /^@([A-Z]+)(?: (.*))?$/.exec(line);
        if (!m) { log(consoleEl, line, 'dbg'); return; }
        var tag = m[1], body = m[2] || '';
        // The saved config comes back with the password and PSK in it: keep those out of the on-screen log
        var shown = tag === 'CFG' ? line.replace(/("(?:pass|psk)":")(?:[^"\\]|\\.)*"/g, '$1\u2022\u2022\u2022\u2022"') : line;
        if (!(pending && pending.quiet && (tag === 'INFO' || tag === 'PONG'))) log(consoleEl, shown, tag === 'ERR' ? 'err' : 'rx');
        if (tag === 'READY') {
            try { renderInfo(JSON.parse(body)); } catch (e) {}
            readyWaiters.splice(0).forEach(function (f) { f(); });
        }
        if (!pending) return;
        if (tag === 'NET') { try { pending.nets.push(JSON.parse(body)); } catch (e) {} return; }
        if (tag === 'ERR' || pending.tags.indexOf(tag) >= 0) {
            var p = pending; pending = null; clearTimeout(p.timer);
            p.resolve({ tag: tag, body: body, nets: p.nets });
        }
    }

    /* ---------- Connect / probe ---------- */
    async function probe() {
        var i, r;
        for (i = 0; i < 2; i++) { try { r = await req('@PING', ['PONG'], 700); return r.body; } catch (e) {} }
        await hardReset();                       // maybe it was mid-boot: reset it and wait for @READY
        await waitReady(4000);
        for (i = 0; i < 2; i++) { try { r = await req('@PING', ['PONG'], 1000); return r.body; } catch (e) {} }
        return null;
    }
    async function bringUp() {
        $('nm-noanswer').hidden = true;
        setPhase('open');
        status('Opening the port\u2026');
        try { await openPort(); }
        catch (e) {
            await closePort(); setPhase('off');
            status('Could not open the port: ' + e.message + ' Is another program using it?');
            return;
        }
        status('Port open. Looking for the TMWI firmware\u2026');
        var fw = await probe();
        if (fw === null) {
            $('nm-noanswer').hidden = false;
            status('Port open, but the NodeMCU doesn\u2019t answer.');
            return;
        }
        setPhase('ready');
        status('Connected. NodeMCU firmware ' + fw + '.');
        await refresh(true);
        startPoll();
    }
    async function onConnect() {
        if (!port && !(await pickPort())) return;      // nothing selected: show the browser's port chooser
        await bringUp();
    }
    async function onDisconnect() {
        await closePort();
        setPhase('off');
        $('nm-noanswer').hidden = true;
        status('Disconnected.');
    }
    function startPoll() {
        stopPoll();
        pollTimer = setInterval(function () {
            if (phase !== 'ready' || working || pending) return;
            req('@INFO', ['INFO'], 2500, true).then(function (r) { renderInfo(JSON.parse(r.body)); }, function () {});
        }, 5000);
    }
    function stopPoll() { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } }
    if ('serial' in navigator) {
        navigator.serial.addEventListener('disconnect', function (e) {
            if (e.target === port && phase !== 'flashing') {
                closePort().then(function () {
                    setPhase('off');
                    status('The USB cable was unplugged.');
                    refreshPorts();
                });
            } else { refreshPorts(); }
        });
        // A board plugged in later shows up in the list; it is picked for you only if nothing is selected yet
        navigator.serial.addEventListener('connect', function (e) { refreshPorts(port ? null : e.target); });
    }

    /* ---------- Device info / settings ---------- */
    function fmtUp(s) {
        var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
        return (d ? d + 'd ' : '') + (d || h ? h + 'h ' : '') + m + 'm ' + (s % 60) + 's';
    }
    function renderInfo(i) {
        function set(id, v) { $('nm-i-' + id).textContent = v; }
        set('fw', i.fw);
        set('chip', String(i.chip).toUpperCase());
        set('mac', i.mac);
        set('flash', (i.flash / 1048576) + ' MB');
        set('cpu', i.cpu + ' MHz');
        set('heap', (i.heap / 1024).toFixed(1) + ' KB');
        set('up', fmtUp(i.uptime));
        set('reset', i.reset);
        set('wifi', i.wifi === 'ap' ? 'Setup access point' : i.wifi === 'connected' ? 'Connected' : 'Not connected');
        set('ip', i.ip || '\u2014');
        set('rssi', i.wifi === 'connected' ? i.rssi + ' dBm' : '\u2014');
        set('session', i.session ? 'Active (' + i.pesos + ' pesos)' : 'Idle');
        badge($('nm-mode-badge'), i.mode === 'setup' ? 'Setup mode' : 'Running', i.mode === 'setup' ? 'unknown' : 'ok');
        $('nm-setup-note').hidden = i.mode !== 'setup';
    }
    function fillForm(c) {
        $('nm-nets').hidden = true;
        FIELDS.forEach(function (k) { $('nm-f-' + k).value = c[k]; });
    }
    async function refresh(loadCfg) {
        try {
            var i = await req('@INFO', ['INFO']);
            renderInfo(JSON.parse(i.body));
            if (loadCfg) { var c = await req('@GET', ['CFG']); fillForm(JSON.parse(c.body)); }
        } catch (e) { msg(e.message, 'err'); }
    }
    function readForm() {
        var v = {};
        FIELDS.forEach(function (k) { v[k] = $('nm-f-' + k).value; });
        var bytes = function (s) { return enc.encode(s).length; };
        var err = null, more = null;
        if (/[\r\n]/.test(v.ssid + v.pass + v.psk + v.ip)) err = 'Line breaks are not allowed in these fields.';
        else if (!v.ssid || bytes(v.ssid) > 63) err = 'Enter the hotspot WiFi name (up to 63 bytes).';
        else if (bytes(v.pass) > 63) err = 'The WiFi password can be at most 63 bytes.';
        else if (!v.psk.trim() || bytes(v.psk.trim()) > 127) err = 'Enter a PSK (1 to 127 characters).';
        else if (!/^(\d{1,3})(\.\d{1,3}){3}$/.test(v.ip.trim()) || v.ip.trim().split('.').some(function (n) { return +n > 255; })) err = 'Enter a valid portal IP such as 10.0.0.1.';
        else if (!(+v.port >= 1 && +v.port <= 65535)) more = err = 'The portal port must be 1 to 65535.';
        else if (!(+v.coinval >= 1 && +v.coinval <= 255)) more = err = 'Pesos per pulse must be 1 to 255.';
        else if (!(+v.timeout >= 1 && +v.timeout <= 255)) more = err = 'The time to insert coins must be 1 to 255 seconds.';
        if (more) $('nm-f-port').closest('details').open = true;   // the field is under "More settings"
        if (err) { msg(err, 'err'); return null; }
        v.psk = v.psk.trim(); v.ip = v.ip.trim();
        return v;
    }
    async function afterReboot() {
        setPhase('open');
        status('Rebooting\u2026');
        await waitReady(12000);
        var fw = await probe();
        if (fw === null) { status('The NodeMCU didn\u2019t come back. Press Disconnect, then Connect again.'); return; }
        setPhase('ready');
        status('Connected. NodeMCU firmware ' + fw + '.');
        await refresh(true);
    }
    // Run a command that restarts the unit; offer "force" if a coin session blocks it.
    async function restartCmd(cmd, what) {
        var r = await req(cmd, ['OK']);
        if (r.tag === 'ERR' && r.body === 'session_active') {
            if (!confirm('A customer is inserting coins, or the coins were not sent to the router yet. ' + what + ' anyway? Those coins could be lost.')) return false;
            r = await req(cmd + ' force', ['OK']);
        }
        if (r.tag === 'ERR') throw new Error(explain(r.body));
        return true;
    }

    async function onSave() {
        msg('');
        var v = readForm();
        if (!v) return;
        busy(true);
        try {
            for (var n = 0; n < FIELDS.length; n++) {
                var r = await req('@SET ' + FIELDS[n] + ' ' + v[FIELDS[n]]);
                if (r.tag === 'ERR') throw new Error(explain(r.body));
            }
            if (!(await restartCmd('@SAVE', 'Save and reboot'))) {
                await req('@DISCARD'); msg('Not saved.', 'err'); return;
            }
            msg('Saved. The NodeMCU is rebooting\u2026', 'ok');
            await afterReboot();
            msg('Saved and rebooted.', 'ok');
        } catch (e) {
            msg(e.message, 'err');
            try { await req('@DISCARD'); } catch (e2) {}
        } finally { busy(false); }
    }
    async function onScan() {
        msg('Scanning for WiFi networks\u2026');
        busy(true);
        try {
            var r = await req('@SCAN', ['SCANDONE'], 20000);
            if (r.tag === 'ERR') throw new Error(explain(r.body));
            var seen = {}, nets = r.nets.filter(function (n) { return n.ssid && !seen[n.ssid] && (seen[n.ssid] = 1); })
                .sort(function (a, b) { return b.rssi - a.rssi; });
            var box = $('nm-nets'); box.textContent = '';
            box.add(new Option('Choose a network\u2026 (' + nets.length + ' found)', ''));
            nets.forEach(function (n) { box.add(new Option(n.ssid + (n.enc ? '' : ' (open)') + ', ' + n.rssi + ' dBm', n.ssid)); });
            box.hidden = !nets.length;
            msg(nets.length ? '' : 'No networks found.', 'err');
        } catch (e) { msg(e.message, 'err'); }
        finally { busy(false); }
    }
    async function onReboot() {
        msg(''); busy(true);
        try {
            if (await restartCmd('@REBOOT', 'Reboot')) { msg('Rebooting\u2026', 'ok'); await afterReboot(); msg('Rebooted.', 'ok'); }
        } catch (e) { msg(e.message, 'err'); } finally { busy(false); }
    }
    async function onFactory() {
        if (!confirm('Factory reset this NodeMCU?\n\nThis deletes its saved WiFi, PSK and coin settings. It will reboot into setup mode.')) return;
        msg(''); busy(true);
        try {
            if (await restartCmd('@FACTORY YES', 'Factory reset')) { msg('Settings erased. Rebooting\u2026', 'ok'); await afterReboot(); msg('Factory reset done. Fill in the settings and save.', 'ok'); }
        } catch (e) { msg(e.message, 'err'); } finally { busy(false); }
    }
    function onRaw() {
        var line = $('nm-raw').value.trim();
        if (!line) return;
        if (line.charAt(0) !== '@') { msg('Commands start with @ (try @HELP).', 'err'); return; }
        $('nm-raw').value = '';
        exclusive(async function () {
            log(consoleEl, line, 'tx');
            await writer.write(enc.encode(line + '\n'));
            await sleep(1200);
        }).catch(function (e) { msg(e.message, 'err'); });
    }

    /* ---------- Flashing ---------- */
    async function loadEsptool() {
        if (esptool) return esptool;
        var res = await fetch(ESPTOOL_URL);
        if (!res.ok) throw new Error('Could not download the flasher library (HTTP ' + res.status + ').');
        var buf = await res.arrayBuffer();
        var d = new Uint8Array(await crypto.subtle.digest('SHA-384', buf)), s = '';
        for (var i = 0; i < d.length; i++) s += String.fromCharCode(d[i]);
        if (btoa(s) !== ESPTOOL_SHA384) throw new Error('The flasher library did not match its expected checksum, so it was not run.');
        var url = URL.createObjectURL(new Blob([buf], { type: 'text/javascript' }));
        try { esptool = await import(url); } finally { URL.revokeObjectURL(url); }
        return esptool;
    }
    async function firmwareBytes() {
        var f = $('nm-fw-file').files[0], url = $('nm-fw-url').value.trim();
        if (f) return new Uint8Array(await f.arrayBuffer());
        if (!url) throw new Error('Choose a firmware .bin file (or enter a link to one).');
        var res = await fetch(url);
        if (!res.ok) throw new Error('Could not download the firmware (HTTP ' + res.status + ').');
        return new Uint8Array(await res.arrayBuffer());
    }
    async function onFlash() {
        var flog = $('nm-flash-log'), bar = $('nm-progress');
        fmsg('');
        if (!$('nm-fw-file').files[0] && !$('nm-fw-url').value.trim()) { fmsg('Choose a firmware .bin file first.', 'err'); return; }
        if (!port && !(await pickPort())) { fmsg('Select a serial port first.', 'err'); return; }
        var erase = $('nm-erase').checked;
        if (!confirm(erase ? 'Flash the NodeMCU and ERASE everything first, including its saved settings?' : 'Flash the NodeMCU with this firmware?')) return;

        flog.hidden = false; flog.textContent = '';
        $('nm-progress-wrap').hidden = false; bar.style.width = '0';
        var fl = function (t, c) { log(flog, t, c); };
        var transport = null;
        working = true; setPhase('flashing');
        try {
            fl('Reading the firmware\u2026');
            var data = await firmwareBytes();
            if (data[0] !== 0xE9) throw new Error('That doesn\u2019t look like an ESP8266 firmware image (it should be the .ino.bin from Export Compiled Binary).');
            fl('Firmware: ' + data.length + ' bytes.');
            fl('Loading the flasher\u2026');
            var lib = await loadEsptool();
            await closePort();                    // the flasher needs the port to itself
            transport = new lib.Transport(port, false);
            var baud = +$('nm-baud').value;
            var loader = new lib.ESPLoader({
                transport: transport, baudrate: baud, romBaudrate: 115200,
                terminal: { clean: function () {}, writeLine: function (t) { fl(t); }, write: function (t) { fl(t); } }
            });
            // esptool-js 0.7.1 bug: its ESP8266 target sets SPI_*_DLEN_OFFS to 0, but the SPI helper only skips them for null,
            // so the flash ID reads back 0 and the size can't be detected. Null them as soon as the chip is known.
            var detect = loader.detectChip.bind(loader);
            loader.detectChip = async function (mode, attempts) {
                var r = await detect(mode, attempts);
                if (loader.chip && loader.chip.CHIP_NAME === 'ESP8266') { loader.chip.SPI_MOSI_DLEN_OFFS = null; loader.chip.SPI_MISO_DLEN_OFFS = null; }
                return r;
            };
            fl('Connecting to the NodeMCU\u2026 (if this hangs, hold the FLASH button while it connects)');
            var chip = await loader.main();
            fl('Found: ' + chip);
            if (!/ESP8266/i.test(chip)) throw new Error('This is not an ESP8266, so nothing was written.');
            var flashOpts = {
                fileArray: [{ data: data, address: 0 }],
                flashSize: 'detect', flashMode: 'keep', flashFreq: 'keep',
                eraseAll: erase, compress: true,
                reportProgress: function (i, written, total) { bar.style.width = Math.round(written / total * 100) + '%'; }
            };
            try { await loader.writeFlash(flashOpts); }
            catch (e) {
                // Flash-size detection failing happens before anything is written, so retry with the size in the image header
                if (!/auto-detect/i.test(e.message)) throw e;
                fl('Could not detect the flash size, using the size in the firmware image instead.');
                flashOpts.flashSize = 'keep';
                await loader.writeFlash(flashOpts);
            }
            fl('Done. Restarting the NodeMCU\u2026');
            await loader.after('hard_reset');
            await transport.disconnect();
            transport = null;
            bar.style.width = '100%';
            working = false;
            await sleep(800);
            await bringUp();
            msg('Flashed.', 'ok');
            if (phase === 'ready') fmsg('Flashed. The NodeMCU restarted and is connected \u2014 you can manage it in step 3.', 'ok');
            else fmsg('Flashed, but the NodeMCU isn\u2019t answering over USB. The firmware may be older than v1.4.0 (no USB manager), or the board is still starting. Close this window and press Connect to try again.', 'err');
        } catch (e) {
            fl('Failed: ' + e.message, 'err');
            fmsg('Flashing failed: ' + e.message, 'err');
            try { if (transport) await transport.disconnect(); } catch (e2) {}
            working = false;
            setPhase('off');
            status('Flashing failed. Press Connect to try again.');
        } finally { working = false; render(); }
    }

    /* ---------- Wiring ---------- */
    $('nm-connect-btn').addEventListener('click', onConnect);
    $('nm-disconnect-btn').addEventListener('click', onDisconnect);
    $('nm-flash-btn').addEventListener('click', onFlash);
    $('nm-port').addEventListener('change', function () { onPortChange(this.value); });
    $('nm-m-port').addEventListener('change', function () { onPortChange(this.value); });
    $('nm-port-pick').addEventListener('click', function () { pickPort(); });
    $('nm-m-port-pick').addEventListener('click', function () { pickPort(); });

    // Flasher modal: start clean each time it opens, and never let it close (or the tab go away) mid-flash
    var modalEl = $('nm-flash-modal');
    modalEl.addEventListener('show.bs.modal', function () {
        if (phase !== 'flashing') {
            $('nm-flash-log').hidden = true; $('nm-flash-log').textContent = '';
            $('nm-progress-wrap').hidden = true; $('nm-progress').style.width = '0';
            fmsg('');
        }
        refreshPorts();
    });
    modalEl.addEventListener('hide.bs.modal', function (e) { if (phase === 'flashing') e.preventDefault(); });
    window.addEventListener('beforeunload', function (e) { if (phase === 'flashing') { e.preventDefault(); e.returnValue = ''; } });
    $('nm-save').addEventListener('click', onSave);
    $('nm-read').addEventListener('click', function () { msg(''); busy(true); refresh(true).then(function () { busy(false); }); });
    $('nm-scan').addEventListener('click', onScan);
    $('nm-nets').addEventListener('change', function () { if (this.value) $('nm-f-ssid').value = this.value; });
    $('nm-reboot').addEventListener('click', onReboot);
    $('nm-factory').addEventListener('click', onFactory);
    $('nm-raw-send').addEventListener('click', onRaw);
    $('nm-raw').addEventListener('keydown', function (e) { if (e.key === 'Enter') onRaw(); });
    $('nm-clear').addEventListener('click', function () { consoleEl.textContent = ''; });
    $('nm-dbg').addEventListener('change', function () { consoleEl.classList.toggle('hide-dbg', !this.checked); });
    $('nm-show').addEventListener('change', function () {
        var t = this.checked ? 'text' : 'password';
        Array.prototype.forEach.call(document.querySelectorAll('.nm-secret'), function (el) { el.type = t; });
    });
    $('nm-gen-psk').addEventListener('click', function () {
        var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', out = '', r = new Uint32Array(24);
        crypto.getRandomValues(r);
        for (var i = 0; i < r.length; i++) out += abc.charAt(r[i] % abc.length);
        $('nm-f-psk').value = out;
        $('nm-show').checked = true; $('nm-show').dispatchEvent(new Event('change'));
        msg('New PSK generated. Put the same PSK in your TMWI hotspot for this NodeMCU, then save.', 'ok');
    });

    if (FIRMWARE_URL) { $('nm-fw-url').value = FIRMWARE_URL; $('nm-fw-todo').hidden = true; }
    if (!('serial' in navigator)) $('nm-unsupported').hidden = false;
    render();
    refreshPorts();
})();
