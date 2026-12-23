# Tutorial: PGN6401V GPON serial number

The same text as <https://lmepisowifi.github.io/tutorials/pgn6401v-gpon-sn.html>.

## Steps

Unlock access with the superuser account first, then one command sets the new serial number.

1. **Log in as superuser.** Open the web interface and sign in with the **superuser** credentials.
2. **Clear the ACL.** Go to the **ACL** tab and delete any entry in the list.
3. **Connect over SSH or telnet.** Connect to the ONT with SSH or telnet and log in with the same **superuser** credentials.
4. **Set the new GPON SN.** Run this command, replacing `YOUR_GPON_SN` with the serial number you want: `mib set GPON_SN YOUR_GPON_SN && mib commit`
5. **Reboot the ONT.** The new serial number only takes effect after a reboot. Power-cycle the ONT or run `reboot` in the same session.

**Double-check the serial number** Check it for typos before you press Enter. If you get it wrong, run the same command again with the right one and reboot.
