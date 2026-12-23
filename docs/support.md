# Support and FAQ

The same text as <https://lmepisowifi.github.io/support.html>.

## Troubleshooting

Pick the problem your customer is having and go through the checks.

### Customers can’t insert coins and keep getting rejected

<https://lmepisowifi.github.io/support.html#faq-coins-rejected>

- Make sure the customer clicked the **Insert coin** button before inserting the coin.
- Check that the coin is not damaged or dirty.
- Check that the coinslot’s `SET` connector is wired correctly to the NodeMCU baseboard (pin **D7**).
- Check that the coinslot is powered by a stable, reliable **12V DC** power supply.
- If the coinslot rejects only certain coins and you can’t tell why, check that the vendo is **level** and not tilted by even a few degrees.
- Check whether the coinslot is old. If it is, it should be replaced.

### The customer’s device doesn’t show a captive portal popup after connecting

<https://lmepisowifi.github.io/support.html#faq-no-popup>

- Check whether the customer already has an active session.
- Check that the system has internet access.
- Check that the customer’s device supports captive portal popups. If it doesn’t, tell the customer to open a web browser and enter the hotspot portal’s IP address into it using `http://`.

### The customer’s device is stuck on “Obtaining IP Address”

<https://lmepisowifi.github.io/support.html#faq-obtaining-ip>

If you have a secondary access point connected using ethernet:

- Check that it is in **access point mode**.
- Check that the ethernet cable is connected properly.
- Check that the ethernet interface is bound to the hotspot bridge.

If there is no access point connected using ethernet and you are using the built-in WLAN:

- Check that the corresponding wlan interface is bound to the hotspot bridge.

### A coin was inserted but didn’t register in the Insert Coin modal

<https://lmepisowifi.github.io/support.html#faq-coin-not-registered>

- Check that the coinslot’s `COIN` pin is wired correctly to the NodeMCU baseboard (pin **D6**).
- Check that the coinslot has a stable power supply.

### The coinslot doesn’t respond or only works some of the time

<https://lmepisowifi.github.io/support.html#faq-coinslot-unresponsive>

![Coinslot with its two connectors highlighted in green](https://lmepisowifi.github.io/assets/coinslot-connectors.jpg)

- Turn the coinslot’s power off, then unplug and firmly plug back in **both connectors highlighted in the picture**. A loose connector is the most common cause.
- While they are unplugged, check the pins and wires for damage, bent pins or corrosion.
- If the problem is still there after reseating the connectors, **change the power supply** to a stable, reliable **12V DC** one.
- If it still happens with a new power supply, **replace the coinslot**.
- If the NodeMCU itself no longer connects to the hotspot, [reset its settings with the pins](https://lmepisowifi.github.io/nodemcu.html#pin-reset) and set it up again.
