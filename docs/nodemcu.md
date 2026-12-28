# NodeMCU setup

The same text as <https://lmepisowifi.github.io/nodemcu.html>.

## 1. Connect the NodeMCU

Plug the NodeMCU into your computer with a **data** USB cable (some cables only charge), then pick its serial port below (or press **Choose port…**) and press Connect.

USB connection Not connected

Serial port (the same list is used by the flasher)

Ports you have already allowed are listed. Not there? Press Choose port…. Not sure which one is the NodeMCU? Unplug it and see which entry disappears.

Not connected. Close anything else that uses the port first (Arduino IDE Serial Monitor, PuTTY).

## 2. Flash the firmware

Writes the TMWI coin slot firmware to the NodeMCU over the same USB cable. Only needed for a new board or an update.

Firmware ESP8266 only

The flasher opens in its own window, where you pick the serial port, the firmware file and the flash speed. Flashing keeps the saved settings unless you tick “Erase everything first”.

## 3. Manage over USB

Change the NodeMCU’s WiFi and coin settings through the USB cable.

**Connect the NodeMCU in step 1 first.** Its settings then appear here. This needs NodeMCU firmware 1.4.0 or newer; with older firmware, use step 4 to set it up again from your phone.

## 4. Reset the settings with the pins

For a NodeMCU that no longer connects. Only its own settings are deleted; your customers’ time and vouchers stay.

Part of the pin row of a NodeMCU: D3, D4, 3V, G, D5, D6, D7. Connect G and D5, which are next to each other. Do not touch the 3V pin on the other side of G.

1. Turn the NodeMCU off.
2. Hold a narrow screwdriver tip across **D5** and **G**, then turn it on.
3. When the blue LED **blinks quickly**, take the screwdriver away.
4. Connect to the WiFi **PisoWifi-Setup**, open `http://192.168.4.1` and enter the settings again, with the same PSK as on the router.

**Don’t touch 3V.** Connecting it to `G` can destroy the board. Pin order can differ, so check the labels.

**Firmware 1.3.5 or older:** connect **D1** and **G** with a wire instead, turn it on, and remove the wire after 5 seconds. The LED gives no signal.

## Wiring diagram

NodeMCU ESP8266 V3 on its base board, with the coin slot and its LED frame.

![Wiring diagram: NodeMCU base board, universal coin selector and LED frame](https://lmepisowifi.github.io/assets/nodemcu-v3-wiring.jpg)

- **VI** (+12 V) → coin slot **DC12V** and LED frame **red**
- **GND** → coin slot **GND** and LED frame **black**
- **D6** → coin slot **COIN**
- **D7** → coin slot **SET** and LED frame **blue**

**Wire it with the power off.** The 12 V supply goes into the round socket on the base board. Before connecting the coin slot, check with a multimeter that `VI` reads 12 V.
