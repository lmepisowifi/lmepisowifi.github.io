/*
 * Derived from the lmepisowifi www2 theme — https://github.com/lmepisowifi/tmwipgn6401v
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 The lmepisowifi Project — see AUTHORS
 */

/*
 * Every page loads this as the first thing in <body>:
 *     <script src="assets/nav.js" data-brand="TMWI"></script>      (../assets/nav.js in tutorials/)
 * It writes the navbar right where the tag sits, before the page paints, so the menu is
 * edited in one place: MENU below. data-brand is the text next to the logo.
 * Links in MENU are relative to the site root, not to the page that shows them.
 *
 * To add a tutorial: add it to MENU, add a link in the list in tutorials/index.html, and copy
 * an existing tutorial page in tutorials/.
 */
(function () {
    var script = document.currentScript;
    var assets = new URL('./', script.src);
    var root = new URL('../', script.src);
    var brand = script.getAttribute('data-brand') || 'TMWI';

    var MENU = [
        { label: 'TMWI', items: [
            { label: 'Supported devices', href: 'index.html#devices' },
            { label: 'Install', href: 'index.html#install' },
            { label: 'Update', href: 'index.html#update' },
            { label: 'Uninstall', href: 'index.html#uninstall' }
        ] },
        { label: 'Tutorials', note: 'no TMWI needed', items: [
            { label: 'All tutorials', href: 'tutorials/index.html' },
            { label: 'Change PGN6401V GPON SN', href: 'tutorials/pgn6401v-gpon-sn.html' }
        ] },
        { label: 'Docs', items: [
            { label: 'All pages', href: 'docs.html' },
            { label: 'Hotspot setup', href: 'docs.html#hs-start' },
            { label: 'Telegram', href: 'docs.html#sys-telegram' }
        ] },
        { label: 'Support &amp; FAQ', href: 'support.html' },
        { label: 'NodeMCU', note: 'USB', href: 'nodemcu.html' },
        'divider',
        { label: 'Help', href: 'index.html#help' },
        { label: 'Contributors', href: 'contributors.html' },
        { label: 'GitHub &nearr;', href: 'https://github.com/lmepisowifi/tmwipgn6401v' }
    ];

    function external(h) { return /^https?:/.test(h); }
    function a(cls, it) {
        return '<a class="' + cls + '" href="' + (external(it.href) ? it.href : new URL(it.href, root).href) + '"' +
            (external(it.href) ? ' target="_blank" rel="noopener"' : '') + '>' + it.label +
            (it.note ? ' <small>' + it.note + '</small>' : '') + '</a>';
    }
    var items = MENU.map(function (it) {
        if (it === 'divider') return '<li class="nav-divider" role="separator"></li>';
        if (!it.items) return '<li class="nav-item">' + a('nav-link', it) + '</li>';
        return '<li class="nav-item dropdown"><a class="nav-link dropdown-toggle" href="#" role="button" ' +
            'data-bs-toggle="dropdown" aria-expanded="false">' + it.label + (it.note ? ' <small>' + it.note + '</small>' : '') + '</a>' +
            '<ul class="dropdown-menu">' + it.items.map(function (s) { return '<li>' + a('dropdown-item', s) + '</li>'; }).join('') + '</ul></li>';
    }).join('');

    script.insertAdjacentHTML('beforebegin',
        '<nav class="navbar"><div class="container-fluid">' +
        '<a class="navbar-brand" href="' + new URL('index.html', root).href + '">' +
        '<img class="brand-logo" src="' + new URL('logo.png', assets).href + '" alt="lmepisowifi">' +
        '<div class="header-divider"></div><span class="brand-text" id="brandText"></span></a>' +
        '<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" ' +
        'aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle menu"><span class="navbar-toggler-icon"></span></button>' +
        '<div class="collapse navbar-collapse" id="navbarNav"><ul class="navbar-nav">' + items + '</ul></div>' +
        '</div></nav>');
    document.getElementById('brandText').textContent = brand;

    var menu = document.getElementById('navbarNav');

    // Highlight the entry for the open page (entries that point at a section stay unmarked),
    // and the dropdown toggle that holds it.
    function norm(p) { return p.replace(/index\.html$/, '').replace(/\/$/, ''); }
    var here = norm(location.pathname);
    Array.prototype.forEach.call(menu.querySelectorAll('.nav-link:not(.dropdown-toggle), .dropdown-item'), function (l) {
        var on = l.getAttribute('target') !== '_blank' && !l.hash && norm(l.pathname) === here;
        l.classList.toggle('active', on);
        if (on) l.setAttribute('aria-current', 'page');
    });
    Array.prototype.forEach.call(menu.querySelectorAll('.dropdown'), function (d) {
        d.querySelector('.dropdown-toggle').classList.toggle('active', !!d.querySelector('.dropdown-item.active'));
    });

    // Close the menu after picking a link, or when clicking outside it.
    // Dropdown toggles only open their group, so they must not close the menu.
    function hide() { bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide(); }
    menu.addEventListener('click', function (e) {
        if (e.target.closest('.dropdown-item, .nav-link:not(.dropdown-toggle)')) hide();
    });
    document.addEventListener('click', function (e) {
        if (menu.classList.contains('show') && !e.target.closest('.navbar')) hide();
    });
})();


// Click-to-copy for command blocks (<code class="cmd">). Any new .cmd block works automatically.
(function () {
    function fallbackCopy(text) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        return ok;
    }

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).catch(function () {
                if (!fallbackCopy(text)) throw new Error('copy failed');
            });
        }
        return fallbackCopy(text) ? Promise.resolve() : Promise.reject(new Error('copy failed'));
    }

    function selectContents(el) {
        var range = document.createRange();
        range.selectNodeContents(el);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
    }

    function flash(el, cls) {
        el.classList.remove('copied', 'copy-failed');
        el.classList.add(cls);
        clearTimeout(el._copyTimer);
        el._copyTimer = setTimeout(function () { el.classList.remove(cls); }, 1800);
    }

    function copy(el) {
        copyText(el.textContent.trim()).then(
            function () { flash(el, 'copied'); },
            // Copying is blocked: select the command so it can be copied by hand
            function () { selectContents(el); flash(el, 'copy-failed'); }
        );
    }

    function mark() {
        Array.prototype.forEach.call(document.querySelectorAll('code.cmd'), function (el) {
            el.setAttribute('tabindex', '0');
            el.setAttribute('role', 'button');
            el.setAttribute('title', 'Click to copy');
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mark); else mark();

    document.addEventListener('click', function (e) {
        var el = e.target.closest && e.target.closest('code.cmd');
        if (el) copy(el);
    });
    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var el = e.target.closest && e.target.closest('code.cmd');
        if (el) { e.preventDefault(); copy(el); }
    });
})();
