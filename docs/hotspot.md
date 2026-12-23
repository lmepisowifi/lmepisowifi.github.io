# TMWI docs: Hotspot

TMWI is the modded web interface with a piso WiFi hotspot for the PGN6401V and M2-2050-G40 routers (RTL9607C). All parts: <https://lmepisowifi.github.io/docs.md>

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
