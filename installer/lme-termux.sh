#!/usr/bin/env bash
# lme-termux.sh - puts the on-ONT installer on a PGN6401V or M2-2050-G40 from Termux: sets up Termux, downloads the package,
# logs in by telnet, sends the file, starts the installer and hands you the session.
#
#   curl -fLo lme-termux.sh https://lmepisowifi.github.io/installer/lme-termux.sh && bash lme-termux.sh
#
#   bash lme-termux.sh                       asks for everything
#   bash lme-termux.sh m2 192.168.8.1        model (pgn or m2) and the ONT's address
#
# Run it again after the reboot to make the new firmware permanent.
die() { printf '\nERROR: %s\n' "$*" >&2; exit 1; }

# ---- 1. tools (needs internet, only the first time) ----
# keep the settings files that are there when a package brings a new one: otherwise dpkg stops and asks
keep='-o Dpkg::Options::=--force-confdef -o Dpkg::Options::=--force-confold'
# finish a setup that stopped halfway
if command -v pkg >/dev/null; then dpkg --force-confdef --force-confold --configure -a </dev/null || die "dpkg could not finish an earlier installation"; fi
missing=0
for t in curl nc expect telnet md5sum; do command -v "$t" >/dev/null || missing=1; done
if [ $missing = 1 ]; then
    command -v pkg >/dev/null || die "install curl, netcat-openbsd, expect and telnet first"
    echo "== Setting up Termux (first time only)"
    export DEBIAN_FRONTEND=noninteractive
    pkg update -y </dev/null
    apt-get full-upgrade -y $keep </dev/null || die "could not update Termux: see the message above"
    apt-get install -y $keep curl netcat-openbsd expect inetutils </dev/null || die "could not install the tools: see the message above"
fi

# ---- 2. what to install ----
model=$1
[ -n "$model" ] || { printf '\nModel:  1) PGN6401V   2) M2-2050-G40\nChoose 1 or 2: '; read -r model; }
case $model in
    1|pgn|PGN*) repo=tmwipgn6401v;    name=lme-ont-PGN6401V.tar.gz ;;
    2|m2|M2*)   repo=tmwim2-2050-g40; name=lme-ont-M2-2050-G40.tar.gz ;;
    *) die "unknown model: $model" ;;
esac

# ---- 3. download (needs internet). The copy from before is kept and fetched again only when there is a newer one ----
dir=$HOME/lme; mkdir -p "$dir"; file=$dir/$name; info=$file.info
url=${LME_URL:-https://github.com/lmepisowifi/$repo/releases/latest/download/$name}
have=$(cat "$info" 2>/dev/null)                        # what the copy is: "release fingerprint"
saved=0; gzip -t "$file" 2>/dev/null && saved=1
label=${have%% *}; label=${label:+ ($label)}
# only the headers: the release that "latest" leads to, and the file's fingerprint (it changes when the file is rebuilt)
reached=1; head=$(curl -fsIL --connect-timeout 15 --max-time 60 "$url" 2>/dev/null) || { reached=0; head=; }
head=$(printf '%s\n' "$head" | tr -d '\r')
tag=$(printf '%s\n' "$head" | sed -n 's|^[Ll]ocation: .*/releases/download/\([^/]*\)/.*|\1|p' | head -n 1)
mark=$(printf '%s\n' "$head" | sed -n 's/^[Ee][Tt][Aa][Gg]: *//p' | tail -n 1)
if [ $saved = 1 ] && [ $reached = 0 ]; then
    echo "== Could not check for a newer release (no internet?): using the copy from before$label"
elif [ $saved = 1 ] && [ -n "$mark" ] && [ "$tag $mark" = "$have" ]; then
    echo "== $name$label is already here, and it is the newest"
else
    echo "== Downloading $name${tag:+ ($tag)}"
    if curl -fL --connect-timeout 15 -o "$file.part" "$url" && gzip -t "$file.part"; then
        mv "$file.part" "$file"
        if [ -n "$mark" ]; then echo "$tag $mark" > "$info"; else rm -f "$info"; fi
    else
        rm -f "$file.part"
        [ $saved = 1 ] || die "download failed: connect to the internet and run this again"
        echo "Download failed, using the copy from before$label."
    fi
fi

# ---- 4. the ONT ----
echo
echo "Now connect this phone to the ONT (its WiFi or a LAN cable). Telnet must be on (PGN6401V: web page, ACL tab)."
ip=$2
[ -n "$ip" ] || { printf 'ONT address [192.168.1.1]: '; read -r ip; ip=${ip:-192.168.1.1}; }
printf 'Telnet user name: '; read -r user
printf 'Telnet password (not shown): '; read -r -s pass; echo

exp=$(mktemp) || die "cannot make a temporary file"
trap 'rm -f "$exp"' EXIT
cat > "$exp" <<'EXP'
set ip $env(ONT_IP)
set file $env(PKG)
set sum [lindex [exec md5sum $file] 0]
proc die {msg} { puts "\nERROR: $msg"; exit 1 }
proc wait_for {re msg {secs 30}} {
    global spawn_id
    set timeout $secs
    expect {
        -re $re {}
        timeout { die $msg }
        eof { die "the ONT closed the connection ($msg)" }
    }
}

spawn telnet $ip {*}$env(ONT_TELNET_PORT)
set timeout 20
set asked 0
# the prompt may be followed by busybox ash's question for the cursor position (ESC[6n)
expect {
    -re {(ogin|sername): *$} {
        if {[incr asked] > 1} { die "wrong user name or password" }
        send -- "$env(ONT_USER)\r"; exp_continue
    }
    -re {[Pp]assword: *$} { send -- "$env(ONT_PASS)\r"; exp_continue }
    -re {[#$>] *(\x1b\[[0-9;]*[A-Za-z])*$} {}
    timeout { die "no login prompt from $ip: is this the ONT's address?" }
    eof { die "cannot connect to $ip by telnet: is telnet on?" }
}
send "echo SHELL_''OK\r"
wait_for {SHELL_OK} "logged in, but this is not a root shell"

# the second run, after the reboot: the installer is already on the ONT
send "test -f /lmepisowifi/lme-ont/lme-ont.sh && echo HAVE_''IT || echo NO_''PE\r"
set timeout 30
expect {
    -re {HAVE_IT} { send "sh /lmepisowifi/lme-ont/lme-ont.sh\r" }
    -re {NO_PE} {
        send "cd /var/tmp && rm -f lme-ont.tar.gz && echo DIR_''OK\r"
        wait_for {DIR_OK} "cannot use /var/tmp on the ONT"
        send "nc -l -p 9877 > lme-ont.tar.gz; echo GOT_''IT\r"
        sleep 2
        puts "\n== Sending the package to the ONT"
        if {[catch {exec nc -N -w 30 $ip 9877 < $file} err]} { die "could not send the file: $err" }
        wait_for {GOT_IT} "the ONT did not finish receiving the file" 120
        send "md5sum lme-ont.tar.gz\r"
        set timeout 60
        expect {
            -re {([0-9a-f]{32}) +lme-ont.tar.gz} {
                if {$expect_out(1,string) ne $sum} { die "the file arrived damaged: run this again" }
            }
            timeout { die "could not check the file on the ONT" }
        }
        send "tar -xzf lme-ont.tar.gz && rm lme-ont.tar.gz && sh lme/lme-ont.sh\r"
    }
    timeout { die "the ONT stopped answering" }
}
puts "\n== You are on the ONT now. Answer the installer; type exit when it has finished."
interact
EXP

ONT_IP=$ip ONT_USER=$user ONT_PASS=$pass PKG=$file ONT_TELNET_PORT=${LME_TELNET_PORT:-23} expect -f "$exp" || exit 1
echo
echo "If the ONT is rebooting: wait 3 minutes, then run  bash lme-termux.sh  again to make the new firmware permanent."
echo "Until you do that, a reboot brings the old firmware back."
