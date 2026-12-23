# TMWI docs

TMWI is the modded web interface with a piso WiFi hotspot for the PGN6401V and M2-2050-G40 routers (RTL9607C). What every page of its web interface does. The same text as <https://lmepisowifi.github.io/docs.html>.

## Hotspot: first setup

To sell WiFi by coin you need four things:

- the Hotspot module, installed under TMWI › Modules;
- an interface (a WiFi network or a LAN port) for customers;
- rates: how much time or data each amount buys;
- a NodeMCU, the small board that counts the coins.

1. **Install the module.**
2. **Name your WiFi** in WiFi Basic. Keep a 2.4 GHz network for the hotspot: the NodeMCU cannot use 5 GHz.
3. **Choose where customers connect** on Interfaces. A new install uses LAN port 1, 2.4 GHz and 5 GHz.
4. **Check the addresses** in DHCP Settings. Most shops can leave them.
5. **Set your prices** on Internet Rates.
6. **Prepare the NodeMCU** over USB on the [NodeMCU page](https://lmepisowifi.github.io/nodemcu.html). Enter your WiFi name and password, a PSK (secret key) of your own, the hotspot gateway and the portal port. Note its MAC address.
7. **Add the NodeMCU to the router** on NodeMCUs, with the same MAC and PSK.
8. **Look at** Controls: the status must be **Running** and the switch beside **Coin Acceptor** must be on.
9. **Test it.** Connect a phone to the WiFi, tap **Insert Coin** on the portal (the page customers see), and drop one coin. The phone must get internet, and the coin must show on Income. If not, see [Support](https://lmepisowifi.github.io/support.html).

> When your own phone is on the hotspot WiFi, open the admin page at `http://10.0.0.1:8080` (use your own gateway if you changed it).

## Hotspot pages

While the hotspot is stopped, the menu shows only Controls, Interfaces, DHCP Settings, Income and Portal. The other pages come back when it runs.

### Controls

<https://lmepisowifi.github.io/docs.html#hs-controls>

Hotspot › Controls

The main switch and the general settings. Most switches work at once. Numbers, lists and these four switches need **Save** on their card: Equal Sharing, Auto-Pause Session, Auto-Resume on Reconnect and Reload Page After Success. Saving does not disconnect customers.

**Hotspot Service** starts and stops the hotspot. A stop stays in force after a restart and after a software update.

> **Warning:** While the hotspot is stopped, its WiFi and ports go back to your home LAN. Anyone who can join that WiFi gets internet without paying. The time of customers who were online also keeps running down.

**Protections** (all on by default)

| Setting | What it does |
| --- | --- |
| **Anti-Tethering** | Stops customers from sharing the internet through the phone’s own hotspot. |
| **LAN Isolation** | Keeps customers away from the devices on your home LAN. The admin login page stays reachable, so use a strong admin password. |
| **MAC Randomization Fix** | Lets customers keep their time when the phone changes its address. See Random MAC addresses. |
| **Hotspot Client Isolation** | Keeps customers from reaching each other’s devices. |
| **Pause Active Users on Boot** | After a restart, customers who were online are paused with their time kept. When off, this happens a few minutes later. |

**Router Access** has one switch each for **Telnet**, **SSH** and **FTP** (with TFTP). On means that nobody on the hotspot can open that service of the router. All three are on by default and work at once.

- This also applies to your own phone or computer on the hotspot WiFi. For Telnet or SSH, connect to your home network, or turn the switch off while you work.
- Your home network is not affected. Websites and servers on the internet are not affected either.
- If a service is set to blocked in the router’s own access settings, it stays closed for customers too, and the page says so.

**Bandwidth & QoS.** Press **Save** after a change.

| Setting | Default | Meaning |
| --- | --- | --- |
| **Global Cap** | 50 Mbit/s | The most that all customers together can use, counted separately for download and upload. |
| **Per-User Rate** | 5 Mbit/s | The share each online customer gets when the line is busy. It is not a maximum: one customer alone can reach the Global Cap. |
| **Unauthenticated Rate** | 1000 Kbit/s | The share for devices that have not paid, and for whitelisted devices. |
| **Equal Sharing** | On | Divides the Global Cap equally among online customers and ignores Per-User Rate. |
| **Queue Discipline** | Auto | How waiting traffic is sorted. Keep Auto, and leave **Per-User Burst** as it is. |

**Session Settings**

- **Auto-Pause Session** (on, 300 seconds) pauses a customer’s time when the phone sends nothing for that long and no longer answers the router. It works for time, not for data.
- **Auto-Resume on Reconnect** (off) continues the time when the customer comes back and the portal opens. It works only after an automatic pause, not after **Pause Time** or a kick.
- **Auto-Switch Time/Data** (off) moves a customer to the other balance when one runs out. It shows only when you sell both.
- **Reload Page After Success** (on for new installs) reloads the portal after a payment, so that the phone checks for internet again.

**Coin Acceptor**

- **Coin Session Timeout** (30 seconds) is how long the slot waits for a coin. Each coin starts the countdown again.
- **Anti-Troll Suspension** (on) blocks a device from the coin slot after 3 empty tries, for 60 seconds.
- **Require Internet** (off) refuses new coins while the router has no internet.
- **Insert Coin Queue** (on) puts customers in line while the slot is in use.

**Voucher Input** has similar settings: **Wrong-Code Suspension** (3 wrong codes, 60 seconds) and **Require Internet**. Wrong-Code Suspension is on by default on the PGN6401V and off on the M2-2050-G40.

**Free WiFi** (off) adds a free button to the portal. The defaults are 10 minutes, once every 24 hours for each device. **Free Time Expiry** removes unused free time after a period you choose. **Reset Claims** lets every device use the button again.

> While the hotspot runs, the router turns off hardware NAT, because it would skip the data counter and the speed limits.

### Interfaces

<https://lmepisowifi.github.io/docs.html#hs-interfaces>

Hotspot › Interfaces

Here you choose which WiFi networks and LAN ports belong to the hotspot. Tap an interface to add or remove it, then press **Save Interface Config**.

- `wlan0` is the 5 GHz WiFi and `wlan1` the 2.4 GHz WiFi. Names with `-vap` are extra WiFi networks. `eth0.2.0` is LAN port 1, `eth0.3.0` is LAN port 2, and so on.
- A port marked **WAN port** brings in your internet and cannot be used.
- For a separate access point on a LAN port, add that port.

**What happens on save.** A running hotspot takes the change within seconds. If you added or removed an interface, everyone on the hotspot’s WiFi is disconnected for a moment. Their time is kept.

**Portal Port** is normally 80. 8080 is refused, the admin page uses it. A new port also matters for the NodeMCUs.

> **Warning:** An interface that you add leaves your home LAN. An interface that you remove goes back to the home LAN, where nobody has to pay.

### DHCP Settings

<https://lmepisowifi.github.io/docs.html#hs-dhcp>

Hotspot › DHCP Settings

The addresses of the hotspot. For your home LAN, see LAN.

| Setting | Default | Meaning |
| --- | --- | --- |
| **Gateway IP** | 10.0.0.1 | The router’s address on the hotspot. The portal opens here. |
| **Subnet mask** | 255.255.255.0 | The size of the network: 254, 510 or 1022 addresses. |
| **DHCP Range Start** | 10.0.0.5 | The first address for customers. The addresses between the gateway and this one are for NodeMCUs. |
| **DHCP Range End** | 10.0.0.254 | The last address for customers. |
| **DNS Servers** | 1.1.1.1 | One or more, separated by spaces or commas. |

With a bigger mask, use the first address of the network as the gateway, or some addresses stay unused. A network that overlaps with your home LAN is refused.

**What happens on save**

- **New gateway or mask:** everyone on the hotspot’s WiFi is disconnected for a moment and gets a new address. Their time is kept. If you are on the hotspot too, reopen the admin page at the new gateway.
- **New range:** only customers whose address is outside the new range are disconnected.
- **New DNS:** nobody is disconnected. Customers get it when they reconnect.

The router can disconnect only devices on its own WiFi. Others may have to reconnect by themselves.

**NodeMCUs after a new gateway or portal port.** Each NodeMCU remembers the address it sends its coins to. The router now corrects this by itself, normally within a minute, if the NodeMCU has firmware 1.4.1 or newer. A unit that is switched off gets the new address when it is back. Before the change, the page lists units that are offline or too old.

> **Warning:** A NodeMCU with firmware older than 1.4.1 stops taking coins after this change. The router updates its NodeMCUs after a software update. If the page still lists a unit as too old, update it on the [NodeMCU page](https://lmepisowifi.github.io/nodemcu.html) first, or enter the new portal IP and port there by hand.

**Make room for more NodeMCUs**

1. The default range leaves three addresses: 10.0.0.2 to 10.0.0.4.
2. Raise **DHCP Range Start**, for example to 10.0.0.11 for nine units.
3. Press **Save DHCP Settings**. NodeMCUs whose address is still allowed keep it.

### DHCP Leases

<https://lmepisowifi.github.io/docs.html#hs-leases>

Hotspot › DHCP Leases

The devices that have an address from the hotspot, paid or not. NodeMCUs are not in this list.

- **…** › **Renew** gives the address a new end time. It does not add internet time.
- **…** › **Delete** frees the address and disconnects the device, which must connect again. Paid time is not touched.

### Income

<https://lmepisowifi.github.io/docs.html#hs-income>

Hotspot › Income

The coins inserted today, this month, this year and in total. A coin counts when it is inserted, even if the customer has not used it yet. Vouchers, Free WiFi and time you add by hand are not counted.

The day, month and year counters go back to zero by themselves when a new period starts. If the page says **Clock not synced**, they wait until the router has the correct time. No income is lost.

The **Sales** chart shows the last 7 days, a month, or one date with its sales per hour. Tap a day to see its hours. The router records the days from the update that added the chart; older days cannot be shown.

**Reset** clears only its own counter.

Sales alerts and daily reports are on TMWI › Telegram.

### Portal

<https://lmepisowifi.github.io/docs.html#hs-portal>

Hotspot › Portal

The look and sound of the page your customers see. They see a change the next time the page loads. The page has three tabs: **Look & Sound**, **Custom CSS** and **Your Own Page**.

| Part | What you can do |
| --- | --- |
| **Branding** | Logo, title, label, footer text and currency symbol. The logo is one small picture, 32×32 or 64×64 pixels: press **Change logo**, then **Upload Logo**. The symbol is also used on the admin pages and in Telegram messages. |
| **Carousel Slides** | Up to five pictures, live as soon as they are uploaded. |
| **Portal Audio** | Background music, a sound for each coin and music while coins are inserted (MP3, OGG or WAV). **Library** offers ready sounds. |
| **Theme** | A ready-made look. Tap one to see it under **Portal preview**, then press **Use this theme**. |
| **Custom CSS** | Your own styles, for people who know CSS. **Undo last save** brings back the version before. |
| **Your Own Page** | Your own HTML page instead of the portal. See Your Own Page. |

Uploads are refused when less than 3 MB of storage would stay free.

> If your CSS hides something important, open the portal address with `?nocss=1` at the end to see the normal look.

### Your Own Page

<https://lmepisowifi.github.io/docs.html#hs-ownpage>

Hotspot › Portal › Your Own Page

Replaces the whole portal with an HTML page you made. For a new logo, colors or pictures you don't need this: use Portal.

**1. Get a page to edit**

| Page | What it is |
| --- | --- |
| **Standard page** [PGN6401V](https://lmepisowifi.github.io/portal/portal-pgn6401v.html), [M2-2050-G40](https://lmepisowifi.github.io/portal/portal-m2-2050-g40.html) | The portal your customers see now, with every function. Large: for changes here and there. |
| **Simple page** [Download](https://lmepisowifi.github.io/portal/simple-portal.html) | Time left, Insert Coin, vouchers, pause and prices, in one short file with comments. The best start for your own design. |

The buttons on the tab give you the same pages in the version of your router. Prefer those if your router is not up to date.

**2. Edit it**

- Open the file in a text editor such as Notepad++ or VS Code. Change texts, colors and layout.
- Keep the `id="…"` of the parts you keep. The script finds them by it.
- Put pictures, fonts, styles and scripts in the same folder and use only their name: `<img src="logo.png">`. No subfolders.
- Nothing from the internet: customers are not online yet, so Google Fonts, CDN scripts and pictures from other sites do not load.
- File names have only letters, digits, dots, dashes and underscores. One file can be 4 MB, but keep the page small: it opens faster.

**3. Upload and test it**

1. Press **Upload files** and choose the page and its files together. One HTML file becomes `index.html` by itself.
2. Read the yellow box. It names what is missing or can't load.
3. Connect a phone to the hotspot and press **Open my page**, or type `http://10.0.0.1/custom/index.html` (your portal address). Insert one coin, use a voucher, pause and resume.
4. Turn on **Use on portal**. Customers get your page the next time the portal opens.

> **Warning:** If your page does not work, turn **Use on portal** off: the built-in page is back at once. On a phone it is always at `http://10.0.0.1/index.html?builtin=1`.

Your files stay after an update. New portal functions of an update are only in the built-in page, until you add them to yours. Theme and Custom CSS work only on the standard page.

Both pages are under the AGPLv3 license, like the rest of TMWI. Keep the notice at the top, and keep the **Source** link or link to your own changed page.

### Backend for Your Own Page

<https://lmepisowifi.github.io/docs.html#hs-ownpage-api>

For people who write the script themselves

The page talks to the router with these addresses. All answers are JSON. Start every address with a slash, and use the same address the page came from: the router knows the customer by the device and a cookie, so there is no login to send.

```
// ask
fetch('/cgi-bin/status.sh', { cache: 'no-store' })
  .then(r => r.json()).then(d => console.log(d.remaining));

// send
fetch('/cgi-bin/login.sh', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: 'voucher=' + encodeURIComponent(code)
}).then(r => r.json()).then(d => d.ok ? online() : show(d.error));
```

**Session**

| Address | What it does |
| --- | --- |
| `GET /cgi-bin/status.sh` | What this device has. Ask when the page opens, when it becomes visible again, and about every 30 seconds. Count down in the page in between. |
| `POST /cgi-bin/login.sh` `voucher=CODE` | Uses a voucher. |
| `POST /cgi-bin/login.sh` `resume=1` | Resumes a paused session. With `&mode=time` or `&mode=data` you choose which balance runs. |
| `POST /cgi-bin/login.sh` `free=1` | Claims Free WiFi. |
| `POST /cgi-bin/logout.sh` | Pauses. The time or data is kept. |

login.sh answers `{"ok":true, "remaining":seconds, …}` or `{"ok":false, "error":"…"}`. Errors: `invalid`, `expired`, `no_voucher`, `voucher_disabled`, `voucher_suspended` (with `wait_minutes`), `no_internet`, `no_mac`, `cooldown` (try again in a second), `try_again`, `no_paused_session`, `no_data_balance`, `already_online`, `free_disabled`, `free_wait` (with `wait` in seconds, -1 = never again), `clock_not_ready`.

**What status.sh answers**

| Field | Meaning |
| --- | --- |
| `logged_in` | `true`: the device is online. |
| `has_paused` | `true`: there is something to resume. |
| `remaining`, `total` | Time left and bought, in seconds. |
| `expiring_remaining`, `expiring_deadline_secs` | The part of it that expires, and in how many seconds. 0 = nothing expires. |
| `available_coins` | Pesos saved from earlier. Only there when there are some. |
| `auto_resume` | `true`: send `resume=1` without waiting for a tap. |
| `reload_after_time_added` | `true`: reload the page after time was added. Some phones close their sign-in window only then. |
| `free_minutes`, `free_wait` | Only while Free WiFi is on. `free_wait`: 0 = can be claimed now, more = seconds to wait, -1 = already used. |
| `mode`, `resume_mode` | `time` or `data`: what runs, or what would run after Resume. Only when you sell data. |
| `data_remaining`, `data_total` | Data in bytes (1 MB = 1,000,000). Only when you sell data. |
| `mac`, `ip`, `connection`, `band`, `rssi` | The device and its connection. |

**Coins**

| Address | What it does |
| --- | --- |
| `GET /cgi-bin/coin.sh?action=config` | `enabled`, `nodemcus` (the coin slots, each with `id` and `title`), `rates`, `data_rates`, `voucher_enabled`, `suspended` with `cooldown_remaining`. `resume` true: this device has a coin session open, start it again with `resume_nodemcu`. |
| `…?action=start&nodemcu=ID` | Opens the coin slot. The answer has `sid` and `timeout`, or `queued` with `position` (somebody else is at the slot: ask again every 3 seconds), or `error`. |
| `…?action=poll&sid=SID` | Ask every second. `status`: `active`, `reconnecting`, `complete` or `expired`, with `amount` (pesos), `minutes`, `data_bytes` and `remaining` (seconds left to insert). |
| `…?action=cancel&sid=SID` | For both Done and Cancel: ends the session and counts the coins. Keep polling until `complete` or `expired`. Without `sid` it leaves the waiting line. |
| `…?action=convert&to=time` or `data` | Only when you sell both: spends saved pesos. `&amount=5` spends only that many. When `poll` answers `complete` with `choose` true, show both choices. |

The errors of coin.sh are sentences you can show to the customer, except those of `convert`: `no_coins`, `not_enough`, `below_minimum`, `type_disabled`, `busy`.

**Rates** are one line of text: `1:10 5:60:1440` means ₱1 = 10 minutes, and ₱5 = 60 minutes that must be used within 1,440 minutes. In `data_rates` the second number is megabytes.

**Title, logo and more:** `GET /cgi-bin/portal_config.sh` has `title`, `brand`, `logo`, `footer`, `currency`, `promos` (the carousel pictures), `bg_music`, `coin_sound` and `insert_bg_music` from the Portal page.

> Do not work out the time from the coins in your page. Show what the router answers: it counts the rates, limits and saved coins.

### Internet Rates

<https://lmepisowifi.github.io/docs.html#hs-rates>

Hotspot › Internet Rates

What each amount buys. There are two tabs, **Time** and **Data**. Each has its own save button. New prices apply at once; time already bought does not change.

**How coins are counted.** The router uses your biggest rates first. With the default rates ₱1 = 15 minutes, ₱5 = 1 hour 30 minutes and ₱10 = 3 hours 30 minutes, a customer who inserts ₱12 gets 4 hours. Coins that are too few for any rate are saved for that device and added to its next coins.

**Data rates.** There are none by default. 1 GB is 1,000 MB. When you have both time and data rates, the customer inserts coins first and then taps **Convert to Time** or **Convert to Data**. With **−** and **+** they choose how many pesos to convert, for example 5 of 20 to time and the rest to data. The portal asks for a Yes first, because coins cannot be changed back.

**Valid** is a time limit for using what was bought. Blank means no limit.

- **Time:** a customer who pauses and does not come back before the limit loses the unused part. A customer who stays online loses nothing.
- **Data:** the limit also runs while the customer is online on time instead of data.
- If the router restarts or loses power, the limit stands still until the customer comes back. Then it goes on with the time that was left.

After **Import**, press the save button on each tab.

> Fill in every row, or remove it. If one is half filled, nothing is saved and the message names the row.

### NodeMCUs

<https://lmepisowifi.github.io/docs.html#hs-nodemcus>

Hotspot › NodeMCUs

The coin slots this router accepts. The router knows a unit by its MAC address and its PSK. Both must match, or its coins are refused. If the list shows a unit that you do not own, delete it.

**Add a NodeMCU**

1. Set it up over USB on the [NodeMCU page](https://lmepisowifi.github.io/nodemcu.html) and note the **MAC** and the PSK.
2. Press **+ Add**.
3. Type a title that customers understand, then the MAC address and the PSK.
4. Keep **In service** ticked and press **Add NodeMCU**. The router chooses the IP address.
5. Test it with one coin.

With two or more units, customers first choose a coin slot. The order in the list is the order they see; change it with **Move up** and **Move down**. If **+ Add** says that the maximum is reached, make room for more addresses first.

**Replace a broken NodeMCU**

1. Give the new board the same settings and the same PSK over USB.
2. Press the **...** button of the old unit, then **Edit**, and type the MAC address of the new board.
3. Press **Save Changes**.

Each unit shows its firmware version, or **Not answering** when the router cannot reach it. The **...** button of a unit has the actions below.

| Control | What it does |
| --- | --- |
| **In service** | In the **Edit** window. Untick it to hide a unit from customers. |
| **Reboot** | Restarts the unit. It is refused while a customer inserts coins. |
| **Reset** | Erases all settings of the unit. You must then set it up again. |
| **CPU frequency** | Leave it at 80 MHz. A change restarts the unit. |
| **Delete** | Removes the unit. If you delete the **Primary**, the next unit takes its place. |
| **Pick the coin slot by interface** | Offers a customer only the units on the same WiFi network or port. NodeMCUs are on 2.4 GHz, so for 5 GHz customers also tick that WiFi under **Interface group** in the unit’s **Edit** window. |

> **Warning:** Use a PSK of your own, not a default or example one. If you change it, change it here and on the unit.

### Sessions

<https://lmepisowifi.github.io/docs.html#hs-sessions>

Hotspot › Sessions

Every customer who has time, data or saved coins. **Coins Only** means saved coins, but no time or data.

The **...** button of a customer has these actions:

- **+Time** and **−Time**, **+Data** and **−Data** change the balance. Removing always leaves at least 1 minute or 1 MB.
- **Kick** cuts the internet and pauses the balance. The customer can resume.
- **Remove** deletes the customer with all time, data and saved coins. It cannot be undone.

The **...** button at the top has **+ Add User**, **Export**, **Import** and **Kick All**. A user you add starts at once: the time runs even if the device is not there yet.

> **Warning: Export** saves time, data and saved coins in one file. Imported customers are paused. **Overwrite all** deletes the balances of every current customer and replaces them with the file. An export from TMWI 1.6.7 or older has only time, and then only the time is replaced.

### Vouchers

<https://lmepisowifi.github.io/docs.html#hs-vouchers>

Hotspot › Vouchers

Codes that customers type on the portal instead of inserting coins. A code works once and then leaves the list.

1. For one fast code, tap one of the amounts at the top. The router adds a random code with 8 characters.
2. For your own code, type up to 20 letters and numbers, enter the time and press **Add**.
3. For many codes, set **How many** (up to 500) first, then press **Add** or one of the amounts. You can type up to 6 letters or numbers that all codes start with.

**Print or download.** Choose above the list which vouchers you want, for example **Just made**, and press **Print or download**. Fill in the shop name, WiFi name and price, and choose the paper: 2 to 5 in a row on A4, or a receipt printer. For a PDF, press **Print** and choose Save as PDF. The Excel file (.csv) and the text file hold the same codes as a list.

- An unused voucher does not expire. **Must be used within** starts when the customer enters the code. Time or data that is left when it ends is removed.
- If a code already exists, the new voucher replaces the old one.
- **Delete these** deletes all vouchers that are shown, also printed or sold ones. The router keeps up to 5,000 vouchers.
- Sold vouchers are not counted on Income.

### Whitelist

<https://lmepisowifi.github.io/docs.html#hs-whitelist>

Hotspot › Whitelist

Devices that get internet without coins, a voucher or the portal, such as your own phone. Type the MAC address and press **Add**. It works at once and stays after a restart.

- A whitelisted device is not guaranteed the speed of a paying customer. On a busy line it shares the **Unauthenticated Rate** of Controls.
- The list works by MAC address. A phone that changes its MAC is no longer on it.

## How it works

### How a coin becomes time

<https://lmepisowifi.github.io/docs.html#hs-how-coin>

1. The customer connects to your WiFi and the portal opens. The internet is blocked until they pay.
2. They tap **Insert Coin**. The router tells the NodeMCU to open the slot for this device.
3. The NodeMCU counts the coins, and the portal shows the amount.
4. When the customer taps **Done** or the countdown ends, the NodeMCU reports the total.
5. The router checks the report with the PSK, applies your rates and opens the internet.

### Counting and pausing

<https://lmepisowifi.github.io/docs.html#hs-how-count>

- **Time** runs while the customer is active, even if they use nothing.
- **Data** counts download and upload together.
- A customer uses time or data, never both at once. The other balance waits.
- **Pause** stops the counting and the internet. The balance is kept until the customer resumes, unless it has a **Valid** limit.

### Power cut or restart

<https://lmepisowifi.github.io/docs.html#hs-how-power>

- Balances are saved in the router at every payment and pause, and every 5 minutes. After a power cut a customer can get back up to about 5 minutes that were already used. They do not lose any.
- Time does not run while the router is off.
- Afterwards customers are paused and must tap **Resume Time** or **Resume Data** on the portal. **Auto-Resume on Reconnect** does not cover this case.
- Coins that were on the portal screen when the power failed are credited after the start.

### Random MAC addresses

<https://lmepisowifi.github.io/docs.html#hs-how-mac>

The router knows a device by its MAC address. Many phones change this address, so a customer can look like a new device. With **MAC Randomization Fix** on, the portal gives the browser a signed cookie. When the phone comes back with a new address, the customer opens the portal once in the same browser, and time, data and saved coins move to the new address.

This does not work when:

- the customer uses another browser or has deleted the cookies;
- they stay away for longer than about 30 days;
- the old address is still connected, because then it looks like two devices;
- both addresses have a data balance. Sessions then shows **conflict**.

To help such a customer, open Sessions, add the old balance to the new address and remove the old one.

## Home page

### Home

<https://lmepisowifi.github.io/docs.html#net-home>

Home

Shows the state of the router. It refreshes by itself.

| Card | What to look at |
| --- | --- |
| **System** | Firmware, **Uptime**, CPU, RAM and **Used Storage**. |
| **LAN Ports** | Tap a port to see its speed and live traffic. The PGN has four ports, the M2 has two. |
| **WLAN Interfaces** | Tap a band, then a tile, to see its name, channel and clients. The small number on a band is the count of connected devices. |
| **PON Transceiver** | Fiber signal. **No Signal** means no light is received. More: GPON settings. |
| **Hotspot Statistics** | Active sessions and sales. Shown only when the Hotspot module is installed. |

A warning at the top means the login password or the coin slot PSK is still a public default. Change it with the button in the warning.

To hide or reorder cards, open **TMWI › Dashboard Layout**.

**Quick Setup** is a button in the top menu of every page. Nothing changes until you press **Apply** on the last step. The choices are:

- **Router**: this device connects to your ISP and gives out addresses.
- **Bridge WAN / Access Point**: another router handles the internet.
- **WiFi Bridge / Extender**: joins an existing WiFi and shares it.

> **Warning: Set up a new connection** deletes all existing WAN profiles, including the ISP's management profile. Choose **Keep the current connection** if your internet already works.

When it applies, WiFi restarts and your page disconnects for a short time. If you changed the internet source, the router reboots (about two minutes). If you changed the LAN address, open the new address. The settings from before are kept. You can restore them in MIB Configuration.

## WLAN

Each page has the tabs **2.4 GHz** and **5 GHz**. Check them first: the two have separate settings.

### WiFi Basic

<https://lmepisowifi.github.io/docs.html#net-wifi-basic>

WLAN › WiFi Basic

WiFi names, channels and power. Each band has one **Main Access Point**, four extra WiFi names (**VAP 1** to **VAP 4**) and one **VXD — Repeater / Client**, which joins another WiFi.

| Setting | Meaning |
| --- | --- |
| **Mode** | **AP Mode** is normal. **Client / WDS** makes the whole band join another WiFi, so the extra names on that band cannot be turned on. |
| **Channel** | **Auto** lets the router choose. Site Survey recommends free channels. |
| **Channel Width** | On 2.4 GHz, **20/40 MHz (Auto)** falls back to 20 MHz when neighbors are near. |
| **Unified SSID** | Keeps the name and security the same on both bands. Turning it on copies the 2.4 GHz settings to 5 GHz and restarts WiFi. Later changes go to both. |
| **Coin Slot WiFi Sync** | Shown when a NodeMCU is set up. Choose the WiFi that each coin slot uses. The router then sends a new name or password to the coin slot before it changes the WiFi. |

**What Apply does.** A new name, channel or width is applied without a full restart, but a channel or width change drops that band for a moment. Turning the band on or off, TX power, **Mode** or an Auto width restarts that band only.

**If you are connected over the WiFi you rename:**

1. Press **Apply** and keep the page open.
2. Join the new WiFi name on your phone.
3. Wait for **Changes Applied.** If it does not appear, open WiFi Basic again and choose the same band.

For the Main Access Point you have 90 seconds. If the page cannot reach the router in that time, the old settings come back, so join the old name again. The extra names (VAP) have no such safety.

> **Warning:** Without Coin Slot WiFi Sync, a new WiFi name or password disconnects the coin slot, and it stops accepting coins until you [change its WiFi too](https://lmepisowifi.github.io/nodemcu.html). With sync on, an offline coin slot stops the change and you see an error. Turn the unit on and try again.

### Security

<https://lmepisowifi.github.io/docs.html#net-wifi-security>

WLAN › Security

Password and encryption for each WiFi name. Passwords need 8 to 63 characters. **Open (None)** means no password.

**WPA2** with the **AES** cipher also works with WPS.

**Save** on a WiFi name that is on restarts WiFi on both bands, so all WiFi customers disconnect for a moment. If the name is off, nothing restarts. If you use that WiFi yourself, join it again with the new password within 90 seconds and keep the page open. Otherwise the old password comes back.

> **Warning:** Do not choose **WEP (Legacy)**. It is old and can be broken in minutes, and a coin slot cannot use it. In TMWI 1.6.7 and older on the PGN6401V, and 1.6.4 and older on the M2-2050-G40, it even saved the network without a password.

#### Sign-in against a RADIUS server

For offices, schools and the like: each person signs in with their own user name and password (WPA/WPA2-Enterprise). You need a RADIUS server, for example FreeRADIUS, or User Manager on a MikroTik router with RouterOS 7. TMWI does not include one.

1. On the RADIUS server, add this router as a client, with a shared key.
2. Choose **WPA2** with the **AES** cipher. Under **Sign-in**, choose **RADIUS server (Enterprise)**.
3. Type the server's IP address, its port (nearly always 1812) and the same shared key. A **Backup server** is optional.
4. Press **Save**, then join the WiFi with one of the user names.

When you open the page again, it says whether the router's sign-in program is running. That does not test the server itself.

> Use a WiFi name of its own for this. It does not work with WPA3, WPS, the repeater connection or a coin slot (NodeMCU). For hotspot customers, vouchers and coins it changes nothing: they still use the portal.

### WPS

<https://lmepisowifi.github.io/docs.html#net-wifi-wps>

WLAN › WPS

Connects a device without typing the password.

1. Choose the band and turn the **WPS** switch on. That band restarts and its devices disconnect for a few seconds.
2. Press **Start PBC**.
3. Press the WPS button on your device within 2 minutes.
4. Turn WPS off again.

If the device shows its own PIN, type it under **Device PIN** and press **Connect**. If it asks for the router's PIN, press **Open PIN window** and enter the **AP Pin** on the device. If the page warns that the PIN is the default one, press **Generate**, then **Save**.

WPS does not run if the band is off, or if its security is WEP or WPA only. The page shows the reason. Do not leave WPS on: a PIN can be guessed.

### Advanced

<https://lmepisowifi.github.io/docs.html#net-wifi-advanced>

WLAN › Advanced

If your WiFi works well, leave this page as it is.

| Setting | Meaning |
| --- | --- |
| **Band Steering** | Moves devices to the band you prefer. Needs **Unified SSID** on the WiFi Basic page. A change restarts both bands, except when you change only the RSSI values. |
| **Regulatory Domain** | Sets the allowed channels and power. Restarts the bands whose domain changes. |
| **TX Rate Limit** / **RX Rate Limit** | Speed limit of this WiFi name in Mbps. 0 = no limit. For limits per customer, use Hotspot › Controls. |

**Apply** does not restart WiFi for TX Beamforming, Multicast to Unicast and Short Guard Interval. Other changes restart that WiFi name, or the whole band when you change the **Main AP**. As on the Security page, reconnect within 90 seconds or the old settings come back.

### Site Survey

<https://lmepisowifi.github.io/docs.html#net-wifi-survey>

WLAN › Site Survey

Shows the WiFi networks near you and recommends channels. Press **Refresh** to scan. It repeats until you press **Stop Refreshing**. The band must be on.

**Use the router as a WiFi client**

1. In **WLAN › WiFi Basic**, choose the band, open **VXD — Repeater / Client**, turn it on and press **Apply**.
2. In Site Survey, choose the same band and press **Refresh**.
3. Press **Connect** next to the network and type its password. For a hidden network, use **Connect Manually**.
4. Wait until the top of the page shows **Connected**.
5. To use this WiFi as the internet source, add it on the DHCP Client page.

The **Connect** buttons appear only when the repeater, or Client / WDS mode, is on for that band. Connecting restarts only the repeater, or the whole band in Client / WDS mode.

**2.4 GHz as the backup of the 5 GHz repeater**

Connect the 5 GHz repeater first. Then turn on **2.4 GHz Backup** at the end of **WLAN › WiFi Basic** and press **Apply**. Leave the name and password empty to use the same as 5 GHz.

- When 5 GHz is not connected for 45 seconds, the router connects on 2.4 GHz. It goes back when 5 GHz has been connected again for 30 seconds.
- Only one of the two is in use at a time, so there is no loop. Turning on the repeater of both bands in the same LAN is refused for that reason.
- While the backup is in use, your 2.4 GHz WiFi moves to the channel of the main router. Phones and coin slots on it reconnect once.
- It checks the WiFi connection, not the internet. If the main router is on but has no internet, nothing changes.

A scan shows WPA3 networks as WPA2 too. If the router cannot join a network, choose **WPA3** under **Security** in the Connect window.

**Lock BSSID** keeps the router on one access point. You see it only if your firmware supports it. For an old WEP network, use **Connect Manually**.

### MAC Filter

<https://lmepisowifi.github.io/docs.html#net-wifi-mac>

WLAN › MAC Filter

**Whitelist** allows only the listed devices. **Blacklist** blocks the listed devices. The filter covers all WiFi names of the band. It does not cover LAN cables.

1. Choose the band, or **Both**.
2. Type the address under **Add MAC Address** and press **Add**.
3. Turn the switch on, choose the mode and press **Apply**.

Changes work at once. Only devices that are no longer allowed disconnect.

> **Warning:** A whitelist also blocks your hotspot customers and any NodeMCU that is not on the list. If you lock yourself out, connect with a LAN cable and turn the filter off. There is no automatic undo.

Many phones change their MAC address by themselves, so a blocked phone can come back with a new one.

### STA Info

<https://lmepisowifi.github.io/docs.html#net-wifi-sta>

WLAN › STA Info

Lists the devices connected over WiFi, with signal, speed and traffic. A signal closer to 0 is stronger: -55 dBm is excellent, below -77 dBm is weak.

To remove a device, select it and press **Disconnect**. It can join again. To keep it out, use the MAC Filter.

### Access Limit (M2 only)

<https://lmepisowifi.github.io/docs.html#net-wifi-limit>

WLAN › Access Limit

**Maximum Connected Clients** limits how many devices can use the WiFi. Enter 1 to 64, or 0 for no limit.

**Save** restarts WiFi on both bands and disconnects everyone for a moment.

## LAN and Internet

### LAN Settings

<https://lmepisowifi.github.io/docs.html#net-lan>

LAN › LAN Settings

The router's address, the DHCP service for LAN devices, and the cable ports. Hotspot customers have a separate network: see Hotspot › DHCP Settings.

**LAN IP Configuration. Save** changes the address at once and cuts your connection. There is no automatic undo. The DHCP range and gateway move to the new network with it, and the page shows them. After a few seconds it opens the new address. If that fails, reconnect your cable or WiFi, then open `http://NEW-ADDRESS:8080/`.

> The hotspot's network (10.0.0.x by default) is refused, because the router cannot use one network twice.

**DHCP Mode**

| Mode | Use it when |
| --- | --- |
| **DHCP Server** | This router gives addresses to LAN devices. Normal choice. |
| **DHCP Relay** | Another server gives the addresses. Enter it in **Relay Server**. |
| **DHCP Client** | This router gets its LAN address from your main router. Its address changes. |
| **Disabled** | LAN devices need fixed addresses. |

After you choose **DHCP Client**, find the new address in the client list of your main router and open the LAN page there within 90 seconds. Otherwise the old mode comes back.

**LAN Options**

| Switch | Meaning |
| --- | --- |
| **IGMP Snooping** | Sends IPTV and other multicast video only to the devices that watch it. Normally on. |
| **Ethernet to Wireless Blocking** | WiFi and cable devices cannot reach each other. Both keep the router and its internet. Leave it off if the internet or the DHCP server is on a LAN port. |

**LAN Ports.** Tap a port to turn it on or off or to set its speed. If you switch off the port you are using, the change is undone after 90 seconds. Only the speed is saved for the next start, so check a port that you turned off again after a reboot.

### DHCP Leases

<https://lmepisowifi.github.io/docs.html#net-lan-leases>

LAN › DHCP Leases

The devices that got their address from this router's LAN, with their name, WiFi or cable, and the time left. Hotspot customers are on Hotspot › DHCP Leases.

The list needs the mode **DHCP Server** in LAN Settings. After a restart of the DHCP service or the router, a device is listed again when it reconnects or renews its address. Until then, look in the ARP Table.

### ARP Table

<https://lmepisowifi.github.io/docs.html#net-arp>

LAN › ARP Table

Every device the router has recently talked to, on all its networks. Devices with a fixed address are here too.

| Status | Meaning |
| --- | --- |
| **Active** | It answered a moment ago. |
| **Idle** | No traffic for a while. It may still be connected. |
| **Fixed** | Set by hand, never expires. |
| **No reply** | The router asked for this address and got no answer. |
| **Known** | In the list, but the router gives no more detail. |

### Bridging

<https://lmepisowifi.github.io/docs.html#net-bridge>

LAN › Bridging

- **Ageing Time**: how long the router remembers a silent device. 7200 seconds is the normal value.
- **802.1d Spanning Tree**: finds a loop between the LAN ports and shuts one of them. A device plugged into a LAN port then waits about 40 seconds for its connection. Leave it off if you have no loops.

The **MAC Table** shows which device is behind which LAN port or WiFi name, and how long ago it sent something. **Router** marks the router's own addresses. The settings are for the LAN only; the table shows the hotspot too.

### Loop Detection

<https://lmepisowifi.github.io/docs.html#net-loop>

LAN › Loop Detection (M2-2050-G40 only)

Finds a cable that leads back into the router, and switches that LAN port off. The port is tried again after the **Recovery Interval**. The status of each port is at the end of the page.

The normal values are right for almost everyone. In **VLAN ID**, 0 means untagged; add your VLANs with commas if you use some, for example `0,45,46`.

### WAN Profiles

<https://lmepisowifi.github.io/docs.html#net-wan>

Interfaces › WAN Profiles

The connections to your ISP, up to 8.

| Setting | Meaning |
| --- | --- |
| **Connection type** | **IPoE**: automatic or fixed address. **PPPoE**: user name and password from the ISP. **Bridge**: another router makes the connection. |
| **Service type** | **Internet** for normal use. **TR-069** is for management by the ISP. |
| **VLAN ID** | Only if your ISP uses one. Ask for the number. |
| **Port binding** | Ties LAN ports or WiFi names to this profile. A port can belong to one profile only. |
| **NAPT** | Lets many devices share the connection. Keep it on, except for Bridge. |
| **Default route** | Sends internet traffic through this profile. Only one profile can have it. To change it, pick the profile in the **Default route** list above the profiles and press **Apply**. The internet is down for some seconds. |

**Add a PPPoE connection**

1. If another profile has **Default** = Yes, edit it, turn **Default route** off and save.
2. Press **+ New profile** and choose **PPPoE**.
3. Enter the user name, the password and, if needed, the VLAN ID.
4. Turn **Default route** on. It is off for new profiles.
5. Press **Create**.

Saving drops the internet for a few seconds. If you see **Reboot now**, the change starts only after a reboot. You cannot change a profile to or from PPPoE; make a new one.

> **Warning: Delete** cannot be undone. Before you create or edit a profile, the router keeps a copy of the configuration. You can restore it in MIB Configuration.

### DHCP Client

<https://lmepisowifi.github.io/docs.html#net-dhcp-client>

Interfaces › DHCP Client

Uses a LAN port or a WiFi connection as the internet source.

1. **LAN port:** if the port belongs to the hotspot, remove it in Hotspot › Interfaces first and restart the hotspot. The port must be on. **WiFi:** connect it first in Site Survey.
2. Choose it under **Interface**.
3. Turn on **Use as default route**. Without it, the port gets an address but carries no internet for your devices.
4. Press **Add Interface** and wait for **Connected**.

It works without a reboot and stays after one. Only one interface can be the default route.

> **Warning:** Do not choose the port your computer is plugged into. It leaves the LAN and you lose the page. Use another port or WiFi to get back in.

**It stays on “Obtaining IP…”.** Check the cable or WiFi password. Also check that the other router does not have the same address as this router's LAN address. Change one of them if it does.

**LAN devices without internet.** In older versions, saving a WAN profile or a fiber reconnect could cut the internet of devices on the main LAN (br0), while the hotspot kept working. Newer versions check this every 15 seconds and repair it. If you see the problem, update.

**Remove** returns the interface to the main LAN. If your old internet connection does not come back, reboot.

### Domain Blocking

<https://lmepisowifi.github.io/docs.html#net-domains>

Domain Blocking

Blocks websites by name. Turn the switch on, type a domain such as `facebook.com` (without `https://`) and press **Block**. It works at once and stays after a reboot.

It works only for devices that ask this router for names (DNS). By default the hotspot gives customers the DNS server 1.1.1.1, so **blocking does not affect hotspot customers**. The DNS server is set in Hotspot › DHCP Settings. For LAN devices, leave **Use custom DNS servers** off on the LAN page.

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

Change the username and password of this interface. You must type your **Current Password** for every change. A new password has 4 to 29 characters and no spaces. Other browsers have to log in again, and Telnet and SSH take the new password after the next restart. Leave **New Password** blank to change only the username.

If the Home page warns that the password is still the factory default, change it now: anyone who can reach the router can log in.

- After 5 wrong passwords, login is blocked for 60 seconds, for everyone, also for you.
- The login page changes with the seasons. The button beside the light and dark switch turns that off, in this browser only.
- A login ends after 10 minutes without use. An open page keeps it alive.
- Press **Logout** on shared devices.

**Regular User** is a second login for somebody who helps you, with only the pages you choose.

1. Turn on **Regular User**, and type a username and a password.
2. Pick for each group **Hidden**, **View** or **Change**. Tap the name of a group to set its pages one by one.
3. Press **Save**. The regular user logs in on the same login page.

- Pages that give full control are not in the list, for example Accounts, Terminal, Telegram, Modules and Software Update.
- WiFi passwords, the WPS PIN and coin slot keys stay hidden, unless you allow **Change** on the page where they are set.
- With **Change** on Income this person can reset the counters, and on Sessions and Vouchers can give time away. Allow only what you need.
- Every **Save** logs the regular user out.
- Two things stay with the admin: **Router Access** on the Controls page, and, unless the user also has Change on **Security**, everything that hands out or changes a WiFi password: merging the WiFi names, renaming a WiFi that a coin slot uses, choosing the WiFi of a coin slot, and switching between access point and client.
- Without Change on **Security** this user also cannot stop the hotspot while its WiFi has no password, or take that WiFi out of it: it would become part of your home network.
- When this user adds a NodeMCU or changes its MAC address, the router stops sending WiFi changes to it. Turn that on again in **WLAN › WiFi Basic** after you have checked the unit.
- The vendor’s old account `User` is always locked, also when Regular User is on. It gets a new random password at every start, so nobody can use it for FTP.

**Forgot the password?** You can set a new one at the router. Settings, customers, vouchers and coins stay as they are.

1. Connect to your home network, not to the hotspot, and open the login page.
2. Press **Forgot password?**, then **Show the code**.
3. Look at the two WiFi lights (5G and 2.4G) of the router. They blink together. After one long light come 5 numbers: count the short blinks up to each pause. Then it starts again.
4. Type the 5 numbers and set the new password. The page also shows your username.

- A code is valid for 5 minutes and 3 tries. After 5 codes in an hour or 9 wrong ones in a day you have to wait, or restart the router.
- If alerts are on, you get one when somebody asks for a code and one when the password was changed.
- Anyone who can see the lights and is on your home network can do this. If other people have both, turn off **Password reset at the router** on this page.
- If the WiFi is switched off, the lights may stay dark.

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

This page is for this router. To manage *other* access points, see Access Points.

### Access Points

<https://lmepisowifi.github.io/docs.html#sys-acs>

System › Access Points (after you install the module)

Manage other access points and routers from this one: WiFi name, password and channel, LAN ports, WAN profiles, restart. It works with every brand that has **TR-069** (also called CWMP or ACS) in its own settings. Many small home access points do not have it, and some devices from a provider have it locked.

1. Install **Access Points (TR-069)** in Modules, open this page and turn the switch on.
2. Is the access point on the hotspot network? Then add its MAC address under **Allowed on the hotspot network**.
3. On the access point's own page, type in the ACS URL, username and password that this page shows.
4. After a minute it is in the list under **Connected**. Press it to change its settings.

> **Warning:** Be careful with LAN ports and WAN profiles. If you change the one that connects the access point to this router, it is cut off, and only its own page or a reset helps.

VLAN and other special settings have a different name with every brand. If you do not find one, search for it under **All Settings**. A change is sent at once. If the access point does not answer, it gets the change at its next report.

The internet and your customers cannot reach this service. It uses about 13 MB of memory while it is on.

An access point for the hotspot must be set to access point or bridge mode. As a router it hides its customers behind one address, and one payment would be for all of them.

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

- **Uptime trigger**: reboot after the router has been on for the time you set (at least 1 hour; the form suggests 7 days).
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

#### The command `tmwi`

It does what the pages do, without a browser. It also works over SSH and Telnet, for example from an app on your phone. It asks first before a change that customers notice. Put `-y` after `tmwi` to leave the question out.

| Type this | What it does |
| --- | --- |
| `tmwi status` | Version, hotspot, customers, income, WAN |
| `tmwi hotspot stop` | Switches the hotspot off. `start` switches it on. |
| `tmwi sessions` | The customers and their time |
| `tmwi sessions add AA:BB:CC:DD:EE:FF 30m` | Gives time. Data works too, for example `500MB`. |
| `tmwi vouchers make 50 1h` | Makes 50 voucher codes of 1 hour |
| `tmwi income` | The income |
| `tmwi rates` | The prices |
| `tmwi wifi name 5 "My WiFi"` | Changes the name of the 5 GHz WiFi. Then type `tmwi confirm` within 90 seconds, or it goes back. |
| `tmwi wan` | The WAN profiles, and which one has the internet |
| `tmwi update` | The version, and whether there is a new one |
| `tmwi help` | All commands |

If the router says `tmwi: not found`, log out of the Terminal and in again, or restart the router once after the update.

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

Install or remove parts of TMWI: **Hotspot / Piso-Wifi**, **Tailscale VPN** and **Access Points (TR-069)**. Installing needs internet.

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

The router can send alerts and sales reports to Telegram, to Discord, or to both. A Telegram bot can also answer your commands. The page has four tabs: **Alerts**, **Alert Texts**, **Commands** and **Bot Replies**. A dot on a tab means that something there is not saved yet.

**Set up alerts**

1. In Telegram, make a bot with **@BotFather**. Copy the token it gives you into **Bot Token**.
2. Open a chat with your new bot and send it a message, or add it to your group. The bot must be allowed to write to you.
3. Fill in **Chat ID**: your user ID, a group ID or a channel ID. The page cannot look it up for you. A user ID has only digits. A group ID starts with a minus sign.
4. Turn on **Telegram** and **Enable alerts**.
5. Press **Send Test**. It also saves the form. Look in Telegram: the page cannot tell you if the message arrived.

> **Warning:** Keep the token secret. Anyone who has it controls your bot. The page shows it in plain text, so cover it in screenshots.

For Discord, turn on **Discord** and paste a **Webhook URL** from your Discord server settings.

**Which alerts to send**

There is a switch for each alert, for example **New Sale**, **Session Expired** or **Daily Income Report**. Only the alert about too many wrong voucher codes has no switch. **Rapid pause/resume cooldown** (30 seconds by default) stops repeated alerts from the same device.

An income report comes when the day, month or year has ended, and only if there were sales. If the internet is down, alerts wait on the router and are sent later.

**Change the text of an alert or report**

1. On the tab **Alert Texts**, press **Edit** beside the alert, for example **Daily Income Report**.
2. Edit the text. Tap a button above it to insert a variable. The **Preview** uses example values.
3. Press **Save All**.

The router replaces each variable with the real value. Keep both stars. An empty text means the default text; **Use default** empties the box for you. Quotation marks, `$` and backslashes are removed when you save.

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

Turn on **Telegram Bot** at the top of the page. It works at once, without **Save**. The bot then also starts after a reboot. On the tab **Commands** you can switch off single commands. It does not need **Enable alerts**.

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

After you save a new token, Chat ID, command switch or a text on the tab **Bot Replies**, the bot restarts by itself. Those replies have their own variables, shown as buttons there.

### Software Update

<https://lmepisowifi.github.io/docs.html#sys-update>

TMWI › Software Update

Updates TMWI over the internet. It does not touch the router's firmware. To install or remove TMWI, see [the main page](https://lmepisowifi.github.io/index.html).

1. Press **Check for updates**.
2. If there is a new version, press **Update now** and wait. Do not cut the power.

The portal and this interface restart for a short time, so choose a quiet hour. If a customer is inserting coins, the update waits for up to 5 minutes. The router itself does not reboot. If this interface does not answer after the update, the old version is put back by itself. Coin slots with older software are updated too (see NodeMCUs).

- **Automatic updates** is on by default. The router checks about 15 minutes after it starts and then every 6 hours, and installs what it finds. Turn it off if you want to choose the time. You then get one alert per new version, if alerts are set up.
- **Release channel** decides which versions this router gets. **Stable** is right for almost every router and is set from the start. **Long-term** changes rarely. **Dev** gets every new version at once, hardly tested: only for a router that you can reach yourself.
- A router never goes back by itself. After a change to a channel with a lower version it keeps its own until the channel has a newer one.
- **Skip certificate check** (under **More**): leave it off. If updates fail with a certificate error, correct the clock first.
- **Roll back to previous version** returns to the version before the last update. The settings and uploads you changed since then stay. Automatic updates skip the version you left until a newer one is out; **Software Update** still installs it when you ask for it. If you go back to 1.6.9 or older (tmwipgn6401v) or 1.6.4 or older (M2-2050-G40), turn **Automatic updates** off first: those versions do not skip it.

**What stays after an update:** customers, vouchers, income, rates, hotspot settings, portal pictures and sounds, the dashboard layout, Telegram and Assistant settings, the reboot schedule and the time zone. WiFi, internet and login settings are not touched.

**What does not stay:** changes you made by hand to TMWI's own files.

Problems afterwards? See [Support](https://lmepisowifi.github.io/support.html).

### About

<https://lmepisowifi.github.io/docs.html#sys-about>

TMWI › About

The installed TMWI version, the router’s firmware and kernel, links to the documentation and the source code, and the licenses.

