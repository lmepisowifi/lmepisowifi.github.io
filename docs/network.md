# TMWI docs: Network

TMWI is the modded web interface with a piso WiFi hotspot for the PGN6401V and M2-2050-G40 routers (RTL9607C). All parts: <https://lmepisowifi.github.io/docs.md>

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
