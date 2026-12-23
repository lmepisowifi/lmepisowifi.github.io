# About and installation

The same text as <https://lmepisowifi.github.io/index.html>.

## Supported devices

TMWI (The modded web interface) targets Realtek RTL9607C based GPON ONUs. These are the supported devices:

| Device | Chipset | Status | Notes |
| --- | --- | --- | --- |
| Prolink PGN6401V | RTL9607Cv2 | Tested | [View on hack-gpon](https://hack-gpon.org/ont-prolink-pgn6401v/) |
| YOTC M2-2050-G40 | RTL9607C/Cv2 | Tested | [View on hack-gpon](https://hack-gpon.org/ont-yotc-m2-2050-g40/) |

**Disclaimer** Flashing firmware can soft-brick your GPON ONU if done improperly. It is possible to recover it using UART, but we are not liable if you accidentally break things.

 TMWI is a community project. It is **not affiliated with, endorsed by, or sponsored by Realtek, Prolink or YOTC**. Realtek, Prolink, YOTC and all related names, model numbers and trademarks belong to their respective owners and are used here only to identify the hardware TMWI works with.

## Install Beta

Run one script from your phone (Termux) or a Linux PC. It installs TMWI on the ONT’s spare firmware bank and test-boots it. The ONT keeps two copies of its firmware, called banks, and the one you are running now is never touched.

**Keep your backup.** The script saves your original firmware as `original-*.sqsh` in `~/lme-out`. Do not delete it.

### Preparation

Do this first. Choose your device:

**Prolink PGN6401V:**

1. **Login as superuser.** Open the web interface and sign in with the **superuser** credentials.
2. **Open the ACL tab.** Go to the **ACL** tab.
3. **Delete the entries.** Delete any entry in the list. This opens telnet on the PGN6401V. Then continue with the steps below.

**YOTC M2-2050-G40:**

**No preparation needed** Telnet is already open by default on the YOTC M2-2050-G40, so continue with the steps below.

1. **Get the tools.** On **Termux**: `pkg install curl` On a **Linux PC** (Debian/Ubuntu): `sudo apt install squashfs-tools openssh-client curl`
2. **Download the script.** In your home folder (`cd ~`, not `/sdcard`), run the command below, or [save the file from here](https://lmepisowifi.github.io/installer/lme-install.sh). Your phone or PC must be on the same network as the ONT. `curl -LO https://lmepisowifi.github.io/installer/lme-install.sh`
3. **Run it.** `bash lme-install.sh` The script finds your ONT model by itself. On Termux, the first run sets up a small Debian environment (answer **yes**) and then continues on its own.
4. **Enter your ONT login.** The script asks for the ONT’s IP address (default `192.168.1.1`), **telnet** or **SSH**, the port, the username and the password. On the PGN6401V use the same **superuser** login as the web interface. The username is pre-filled with `admin`, so type yours if it is different. The password is not shown and is never saved.
5. **Follow the prompts.** Press **Enter** to accept the default answer (yes). When it asks to reboot the ONT, type **y**. The ONT starts the new firmware once. If it boots fine, it stays. If not, the ONT goes back to your old firmware by itself.
6. **First login.** Sign in to the new interface and run **Quick Setup** from the top bar.

### More details

<https://lmepisowifi.github.io/index.html#install-details>

What the script does:

- **Extracts** the ONT’s firmware (the rootfs) and saves a copy as your backup.
- **Modifies** it to work with TMWI.
- **Flashes** it to the spare bank.
- **Installs TMWI** if you answer yes. Your phone or PC downloads it from GitHub, so it needs internet at that moment. The ONT does not.
- **Arms a trial boot** of the new bank.

Tools:

- Termux has no `squashfs-tools` package, so the script offers to set up a small Debian environment (`proot-distro`, roughly 100 MB, one time). It asks before each step.
- On a PC you need bash 4 or newer, which any normal Linux has. `openssh-client` is only needed if you log in over SSH.

### Install on the ONT itself (advanced)

<https://lmepisowifi.github.io/index.html#install-on-ont>

Here the ONT builds its new firmware by itself, so your phone or PC needs no extra tools. Use it on the **stock firmware**. TMWI is included, so the ONT needs no internet.

1. Download the package for your model in Termux or a Linux terminal. It always has the newest TMWI.
PGN6401V: `curl -fLo lme-ont.tar.gz https://github.com/lmepisowifi/tmwipgn6401v/releases/latest/download/lme-ont-PGN6401V.tar.gz`
M2-2050-G40: `curl -fLo lme-ont.tar.gz https://github.com/lmepisowifi/tmwim2-2050-g40/releases/latest/download/lme-ont-M2-2050-G40.tar.gz`
2. Log in to the ONT with telnet and run this. It waits for the file: `cd /var/tmp && nc -l -p 9877 > lme-ont.tar.gz`
3. In a second window, send the file (change the address to your ONT’s): `bash -c 'cat lme-ont.tar.gz > /dev/tcp/192.168.1.1/9877'`
4. Back on the ONT, start the installer and follow what it says: `tar -xzf lme-ont.tar.gz && rm lme-ont.tar.gz && sh lme/lme-ont.sh`
5. After the reboot wait 3 minutes, log in again and make it permanent: `sh /lmepisowifi/lme-ont/lme-ont.sh` Until you do this, a reboot brings your old firmware back.

## Update

Already running TMWI? Updates come from inside the interface.

Software Update

- Open **TMWI → Software Update** and press **Check for updates**, or turn on automatic updates (checked every 6 hours).
- Updates are downloaded from GitHub, **verified by SHA-256** and applied atomically.
- Your **users, vouchers, income and portal customisations** are kept.
- If the device is unhealthy afterwards it **rolls back automatically**. You can also roll back by hand right after an update.

## Uninstall

To go back to the original firmware, run the uninstall script. It works like the install script, in reverse. On Termux it runs in the same Debian environment.

1. **Download the script.** In your home folder, run the command below, or [save the file from here](https://lmepisowifi.github.io/installer/lme-uninstall.sh): `curl -LO https://lmepisowifi.github.io/installer/lme-uninstall.sh`
2. **Run it.** `bash lme-uninstall.sh` The script puts the original files back, writes them to the other bank and test-boots it. Answer **y** when it asks to reboot, like on install.

Options

- `--switch-back` only boots the other bank again, if it still holds the original firmware. It changes nothing else.
- `--remove-volume` deletes the TMWI storage (the `lmepisowifi` volume). Run it after you are back on the original firmware. It **erases all TMWI settings, users and vouchers**, so you must type `DELETE` first.
