# TMWI docs: System, firmware and TMWI

TMWI is the modded web interface with a piso WiFi hotspot for the PGN6401V and M2-2050-G40 routers (RTL9607C). All parts: <https://lmepisowifi.github.io/docs.md>

## System

### System Information

<https://lmepisowifi.github.io/docs.html#sys-info>

System › System Information

What the router is made of: chip, CPU and its revision, RAM, flash, WiFi chips, and when the firmware and the kernel were built. A line is missing when the router does not report it.

When you ask for help, press **Copy** and paste the text. It has no serial numbers, MAC addresses or passwords.

### System Settings

<https://lmepisowifi.github.io/docs.html#sys-settings>

System › Settings

The router's name, its identity numbers, and where its internet comes in.

| Setting | What to know |
| --- | --- |
| **Hostname** | 1 to 30 letters, digits or hyphens. Works at once. Leave it blank to keep the current name. |
| **Hardware Serial Number** | 4 to 32 letters, digits or hyphens. |
| **System MAC Address** | It is saved, but not applied to the running router. Plan a reboot. |
| **Auto PON Mode Detection** | On: the router finds the fiber type by itself. Off: you choose the **PON Mode**. |
| **PON Mode** | **GPON**, **EPON** or **Fiber Ethernet (SFP)** for fiber, **RJ45 Ethernet** for internet from another modem by cable. |
| **Ethernet WAN Port** | Only with **RJ45 Ethernet**. LAN 1 to 4 on the PGN6401V, LAN 1 or 2 on the M2-2050-G40. |

The router reboots by itself after **Apply** if the PON mode or the WAN port changed, or if you turned detection on. Other changes do not reboot it.

> **Warning:** The port you choose as WAN stops working as a LAN port. Do not choose the port your computer, access point or coin slot uses. If you turn detection on while in **RJ45 Ethernet** mode, the router goes back to fiber.

### Timezone

<https://lmepisowifi.github.io/docs.html#sys-timezone>

System › Timezone (PGN6401V only)

Choose your **Region** and press **Apply**. For the Philippines, choose **Philippines (UTC+8)**. It works at once, without a reboot, and stays after a reboot.

The time matters: it decides when a new day starts for Income and when a scheduled reboot runs. TMWI sets the clock from the internet only while the hotspot is running.

The M2-2050-G40 has no such page, and TMWI does not change its time zone. To see its time, look at **Device time** on the Reboot page.

### Accounts

<https://lmepisowifi.github.io/docs.html#sys-accounts>

System › Accounts

Change the username and password of this interface. You must type your **Current Password** for every change. A new password has 4 to 32 characters and no spaces. Leave **New Password** blank to change only the username.

If the Home page warns that the password is still the factory default, change it now: anyone who can reach the router can log in.

- After 5 wrong passwords, login is blocked for 60 seconds, for everyone, also for you.
- A login ends after 10 minutes without use. An open page keeps it alive.
- Browsers that are already logged in stay logged in after you change the password. Press **Logout** on shared devices.

### GPON Settings

<https://lmepisowifi.github.io/docs.html#sys-gpon>

System › GPON Settings (only in GPON mode)

The numbers your provider uses to recognize your fiber line. Get them from your provider or your old modem.

- **GPON Serial Number**: 4 letters, then 8 characters from 0–9 and A–F.
- **LOID** and **LOID Password**: only if your provider gave you them.
- **PLOAM Password**: only 0–9 and A–F. It can be blank.

**Apply** restarts the fiber connection, so the internet stops for a moment. No reboot.

> **Warning:** With wrong values your provider can refuse the line and you have no internet. Write down the old values first.

### OMCI Settings

<https://lmepisowifi.github.io/docs.html#sys-omci>

System › OMCI Settings (only in GPON mode)

What the router tells the provider's equipment about itself. Leave this page alone if your internet works. Wrong values can cut your fiber line. Write down the old ones and change one thing at a time. **Apply** can interrupt the internet for a short while. If you change only **Debug level**, nothing restarts. Grey settings do not exist in your firmware.

### EPON Settings

<https://lmepisowifi.github.io/docs.html#sys-epon>

System › EPON Settings (only in EPON mode)

The same for EPON lines. **LOID** is required (up to 24 characters); **LOID Password** has up to 12. In the **LLID MAC Mapping Table**, **Status** shows if the line is registered with the provider. No reboot is needed.

### Tailscale

<https://lmepisowifi.github.io/docs.html#sys-tailscale>

System › Tailscale (after you install the module)

A private network (VPN) to open this router from another place. You need a Tailscale account.

1. Install **Tailscale VPN** in Modules.
2. Open this page and turn the switch at the top on.
3. Open the link under **Finish setup** and log in.
4. To reach other devices behind the router, add their network under **Add subnet route** and press **Save & Apply**. Then approve the route in the Tailscale admin console.

**Advertise as exit node** also needs approval there. While the switch is on, Tailscale also starts after a reboot. **Log out** disconnects the router until someone logs in again.

### TR-069

<https://lmepisowifi.github.io/docs.html#sys-tr069>

System › TR-069

TR-069 lets a server, normally your provider's, manage the router from far away. Turn **TR-069 daemon** off if you do not want that. Your provider can then no longer change settings remotely.

If you keep it on, the **URL** and login under **ACS** must come from your provider. **Apply** restarts only the TR-069 client. Customers are not disconnected.

### MIB Configuration

<https://lmepisowifi.github.io/docs.html#sys-mib>

System › MIB Configuration

Backup and restore of the router's own settings, for example WiFi, internet and the admin login.

- **Current Configuration**: the settings in use. This is the one to back up.
- **Hardware Configuration**: the hardware settings of this router.
- **Default Configuration**: for download only.

**Upload** replaces the file and reboots the router at once.

**Copies kept on this router.** The router keeps a copy before a change in WAN Profiles, before Quick Setup and before an upload. **Restore** puts it back and reboots. All router settings go back, also the WiFi names and passwords and the login password. The hotspot's customers, vouchers, income and rates stay. A restore can be undone: the settings it replaces are listed as **Before the last upload or restore**. Only the newest copy of each kind is kept, so also download one now and then.

> **Warning:** Upload only a file from this same router. The page checks only that it looks like a configuration file, not that it is for your model. A damaged file can stop the router from starting correctly. The files can contain passwords: do not share them.

There is no single backup for everything. The hotspot's data is not in these files:

| What | Where to back it up |
| --- | --- |
| Customers: time, data and saved coins | Hotspot › Sessions, **...** menu: **Export** and **Import** |
| Time and data rates | Hotspot › Internet Rates: **Export** and **Import** |
| Vouchers, income, Telegram settings | No export. Write down what you need. |

### Reboot

<https://lmepisowifi.github.io/docs.html#sys-reboot>

System › Reboot

**Reboot Now** restarts the router. Everyone is disconnected for about a minute. Customers keep their time. By default their sessions are paused, so they must resume on the portal (**Pause Active Users on Boot** in Controls).

**Auto-reboot Schedule** has two types:

- **Uptime trigger**: reboot after the router has been on for the time you set (at least 1 minute; the form suggests 7 days).
- **Time of day**: reboot at a fixed time (the form suggests 04:00). With no day ticked, it runs every day. Check **Device time** first. It waits while the clock is not set (no internet since the start) and skips the first 10 minutes after a start. If your internet is often down, use the uptime trigger: it does not need the clock.

> **Warning:** In TMWI 1.6.7 and older on the PGN6401V, and 1.6.4 and older on the M2-2050-G40, do not choose 08:00 or the minutes after it (with UTC+8). The clock starts there after every start, so the router can reboot again and again.

Press **Save Schedule** to start it and **Clear** to stop it. Saving does not reboot the router.

### System Log

<https://lmepisowifi.github.io/docs.html#sys-syslog>

System › System Log

What happened on the router, newest first: logins, changes made on the admin pages, coins and vouchers, NodeMCUs, updates, scheduled reboots. Use it when something changed and you want to know when, and from which address.

1. Tick **Keep a system log** under the list and press **Save**.
2. Choose a source at the top, or type in **Search**. **Download** gives you the whole log as a text file.

| Setting | What it does |
| --- | --- |
| **Maximum size** | 16 to 1024 KB. A full log is kept as the older half and a new one begins, so it can take twice this size of memory. |
| **What to keep** | **Only problems**, **Normal**, **More details** or **Everything**. Use the last two only while you look for a problem. |
| **Choose what is logged** | One tick for each page and script. A page logs the action and the address it came from, never what was typed. |

> The log is in memory. A reboot or a power cut empties it, so download it first if you need it.

### Services

<https://lmepisowifi.github.io/docs.html#sys-services>

Services (M2-2050-G40 only)

Who can reach the router's own services, such as Telnet, FTP and SSH. WAN is the internet side, LAN is your own network.

Choose **Blocked**, **WAN only**, **LAN only** or **WAN + LAN**, then press **Save** on that same row. It works at once and stays after a reboot. **Blocked** on SSH also stops the SSH service. Only SSH can get another port. TMWI itself uses port 8080, which is not in this list.

> **Warning:** Do not choose **WAN only** or **WAN + LAN** unless you really need it. It lets people on the internet try to log in to your router. Tailscale is safer.

### Terminal

<https://lmepisowifi.github.io/docs.html#sys-terminal>

Terminal

A command line on the router, in your browser. You do not need it for daily work. It closes when you log out.

> **Warning:** Commands run at once, without a question first. Do not paste a command you do not understand.

## Firmware

This is the router's system software, not TMWI. For a new TMWI version, use Software Update.

The router has two places for firmware, slot 0 and slot 1. One is running; the other is a spare.

### Boot Partitions

<https://lmepisowifi.github.io/docs.html#sys-bootpart>

Firmware › Boot Partitions

Shows both slots and lets you choose which one starts. Changes work at the next reboot.

| Button | What it does |
| --- | --- |
| **Boot once & keep** | Tries the slot at the next reboot. If it starts well, it becomes the default. If not, the next start uses the old default again. Best choice for new firmware. |
| **Boot once** | Tries the slot one time. The reboot after that goes back to the default slot. |
| **Make default** | Always starts this slot from now on, without a test. |
| **Cancel trial boot** | Cancels a planned try before you reboot. |

> **Warning: What can make the router unbootable: Make default** on a slot whose firmware does not work. The page checks only that something was written there, not that it starts. Use it only for a slot that has already started well on this router.

**Download firmware from a URL** gets the file from an `https://` address. After that it works like Firmware Upload.

### Firmware Upload

<https://lmepisowifi.github.io/docs.html#sys-fwupload>

Firmware › Firmware Upload

Writes a firmware `.tar` file (up to 64 MiB) to the spare slot.

1. Choose the file and press **Upload & verify**.
2. Read the **Firmware** and **Hardware version** lines, and any yellow warning.
3. Press **Flash to slot**. Do not cut the power.
4. Press **Go to Boot Partitions**, then **Boot once & keep**, then **Reboot now**.

**What the page protects against:**

- The running slot and the default slot are never overwritten. If writing fails, the router can still start from the default slot.
- A damaged or incomplete file is refused.
- A file made for another hardware version is refused.
- After writing, the slot is read back and compared.

**What it does not protect against:** a file without a hardware version gets only a warning, and nothing checks that the firmware really starts or that it still starts TMWI. The old firmware in the spare slot is erased.

If you see "No slot can be overwritten right now", a trial boot is planned, or the running slot is not the default one.

## TMWI

### Dashboard Layout

<https://lmepisowifi.github.io/docs.html#sys-dashboard>

TMWI › Dashboard Layout

Choose which cards the Home page shows and in what order. Drag them or use the arrows. Every change is saved by itself. **Reset to Default** asks no question and shows all cards again.

### Modules

<https://lmepisowifi.github.io/docs.html#sys-modules>

TMWI › Modules

Install or remove two parts of TMWI: **Hotspot / Piso-Wifi** and **Tailscale VPN**. Installing needs internet.

- **Uninstall** on the hotspot stops sales: the portal, the coin slots and the Hotspot menu go away. Customers, vouchers, income and settings stay on the router and come back when you install it again.
- **Automatic module updates** is on by default. It checks at the 6-hour update check. An update of the hotspot waits while someone is inserting coins.

### Assistant

<https://lmepisowifi.github.io/docs.html#sys-assistant>

TMWI › Assistant

A chat that answers questions about your router and can do small jobs. It uses Google's Gemini with your own key, and it is off by default.

1. Get a key at **aistudio.google.com/apikey** and paste it in **Google AI Studio API key**.
2. Press **Save settings** and turn the switch on.
3. Open the chat with the **Assistant** button in the top bar.

It can read sessions, income, WiFi devices, coin slots and the router's status. It can change only three things: add time, kick a customer (their time is kept) and create a voucher. You must press **Approve** for each change. Choose **Read-only** in the chat to block all changes.

> Your messages and what the Assistant reads, such as income totals, go to Google.

### Telegram

<https://lmepisowifi.github.io/docs.html#sys-telegram>

TMWI › Telegram

The router can send alerts and sales reports to Telegram, to Discord, or to both. A Telegram bot can also answer your commands.

**Set up alerts**

1. In Telegram, make a bot with **@BotFather**. Copy the token it gives you into **Bot Token**.
2. Open a chat with your new bot and send it a message, or add it to your group. The bot must be allowed to write to you.
3. Fill in **Chat ID**: your user ID, a group ID or a channel ID. The page cannot look it up for you. A user ID has only digits. A group ID starts with a minus sign.
4. Turn on **Telegram** and **Enable alerts**.
5. Press **Send Test**. It also saves the form. Look in Telegram: the page cannot tell you if the message arrived.

> **Warning:** Keep the token secret. Anyone who has it controls your bot. The page shows it in plain text, so cover it in screenshots.

For Discord, paste a **Webhook URL** from your Discord server settings.

**Which alerts to send**

There is a switch for each alert, for example **New Sale**, **Session Expired** or **Daily Income Report**. Only the alert about too many wrong voucher codes has no switch. **Rapid pause/resume cooldown** (30 seconds by default) stops repeated alerts from the same device.

An income report comes when the day, month or year has ended, and only if there were sales. If the internet is down, alerts wait on the router and are sent later.

**Change the text of an alert or report**

1. Under **Message Templates**, choose the **Event**, for example **Daily Income Report**.
2. Edit the text. Tap a button above it to insert a variable. The **Preview** uses example values.
3. Press **Save All**.

The router replaces each variable with the real value. Keep both stars. An empty text means the default text. Quotation marks, `$` and backslashes are removed when you save.

| Variable | Meaning | Works in |
| --- | --- | --- |
| `*currency*` | Your currency symbol (peso sign unless you changed it) | All texts |
| `*estmonthlyamt*` | Estimated sales of this month (see below) | All texts |
| `*ramusage*` | Memory in use, with "MB" | All texts |
| `*cpuusage*` | Processor load, with "%" | All texts |
| `*label*` | The day, month or year of the report | Income reports |
| `*amount*` | Sales in that period | Income reports |
| `*insertcoinamt*` | Amount of this sale, or the coins inserted | New Sale, Coins Inserted |
| `*nodemcu*` | Name of the coin slot | New Sale, Coins Inserted |
| `*dailyamt*` `*monthlyamt*` `*yearlyamt*` | Sales so far today, this month, this year | New Sale |
| `*date*` | Date and time of the sale | New Sale |
| `*mac*` | The customer's device address | All except reports and test |
| `*activeusrcount*` | Customers online now | New Sale; session expired, paused, resumed |
| `*addedtime*` `*addeddata*` | Time or data just added | New Sale, Voucher Redeemed |
| `*remainingtime*` `*remainingdata*` | Time or data left | New Sale, Voucher Redeemed, paused, resumed |
| `*totaltime*` `*totaldata*` | All time or data of this customer, used and left | Same; `*totaldata*` also in Data: Session Expired |
| `*voucher*` | The voucher code | Voucher Redeemed |
| `*reason*` | "Automatically" or "Manually" | Session Paused |
| `*strikes*` `*strikemax*` | Failed tries, and how many are allowed | Anti-Troll Suspension, Voucher Suspension |
| `*cooldownmins*` | Minutes the device is suspended | Anti-Troll Suspension, Voucher Suspension |

Use the data variables only in the events that start with **Data:**, and the time variables in the others.

**How the estimated monthly sales are calculated**

Sales so far + (average sales per day so far × days left in the month), rounded to a whole number.

- Example: 3,000 in sales after exactly 10 days of a 30-day month. The average is 300 per day and 20 days are left: 3,000 + 6,000 = 9,000.
- Days are counted from the 1st, or from the moment the monthly counter first started or was reset this month. Hours count as parts of a day.
- In the first 24 hours the router counts one full day, so the estimate is not too high.
- In the monthly report, and in the daily report of the last day of a month, it is the real total of that month.
- While the clock is not yet right, it can be only the sales so far. Without the hotspot module it is `-`.

To add it to a report, put this line in the text: `Estimated this month: *currency**estmonthlyamt*`

**Bot commands**

Turn on **Enable Commands**. The bot then also starts after a reboot. It does not need **Enable alerts**.

| Command | What it does | Without the hotspot module |
| --- | --- | --- |
| `/status` | Shows how long the router has been on, and its load | Works |
| `/reboot` | Reboots the router at once, without asking | Works |
| `/hotspotstats` | Hotspot status, sessions and income | No |
| `/activeusers` | Customers online and what they have left | No |
| `/users` | Online and paused customers | No |
| `/kick <mac>` | Pauses a customer; the balance is kept | No |
| `/addtime <mac> <minutes>` | Adds time; an unknown device gets a new session | No |
| `/removetime <mac> <minutes>` | Removes time, but always leaves at least 1 minute | No |

Without the module, the last six answer that it is not installed. Update alerts and **Send Test** still work, and your hotspot alert settings are kept.

> **The bot says "Unauthorized user"?** It obeys only the **Chat ID** of a person (digits only). With a group or channel ID, alerts work but nobody can give commands, unless a list of allowed users was set by hand on the router.

After you save a new token, Chat ID, command switch or a text in **Bot Command Responses**, the bot restarts by itself. Those replies have their own variables, shown as buttons there.

### Software Update

<https://lmepisowifi.github.io/docs.html#sys-update>

TMWI › Software Update

Updates TMWI over the internet. It does not touch the router's firmware. To install or remove TMWI, see [the main page](https://lmepisowifi.github.io/index.html).

1. Press **Check for updates**.
2. If there is a new version, press **Update now** and wait. Do not cut the power.

The portal and this interface restart for a short time, so choose a quiet hour. If a customer is inserting coins, the update waits for up to 5 minutes. The router itself does not reboot. If this interface does not answer after the update, the old version is put back by itself. Coin slots with older software are updated too (see NodeMCUs).

- **Automatic updates** is on by default. The router checks about 15 minutes after it starts and then every 6 hours, and installs what it finds. Turn it off if you want to choose the time. You then get one alert per new version, if alerts are set up.
- **Skip certificate check** (under **More**): leave it off. If updates fail with a certificate error, correct the clock first.
- **Roll back to previous version** returns to the version before the last update. Turn **Automatic updates** off first, or the router installs the new version again at the next check.

**What stays after an update:** customers, vouchers, income, rates, hotspot settings, portal pictures and sounds, the dashboard layout, Telegram and Assistant settings, the reboot schedule and the time zone. WiFi, internet and login settings are not touched.

**What does not stay:** changes you made by hand to TMWI's own files.

Problems afterwards? See [Support](https://lmepisowifi.github.io/support.html).
