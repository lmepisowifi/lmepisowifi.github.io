# TMWI install site

One HTML file per page, shared files in `assets/`.

```
index.html                         devices / install / update / help
docs.html                          docs: every page of the web interface
docs.md  docs/*.md  llms.txt        the same as Markdown for AI assistants (generated together with docs.html; support, install and NodeMCU text too)
portal/*.html                      portal pages to download and edit (copies of hotspot/ in the router repositories)
.nojekyll                          keep it: without it GitHub Pages makes a page of docs.md and puts it over docs.html
support.html                       support & FAQ
nodemcu.html                       NodeMCU flasher & USB manager (Web Serial)
contributors.html                  people who have helped
tutorials/index.html               tutorial list
tutorials/pgn6401v-gpon-sn.html    one tutorial
installer/lme-install.sh           install script   (generated, ~3 MB each: payload is embedded)
installer/lme-uninstall.sh         uninstall script
installer/lme-ont.tar.gz           installer that runs on the ONT itself (built by mk-ont.sh)
installer/lme-termux.sh            Termux script that sends lme-ont.tar.gz of the newest release to the ONT and starts it
installer/app/                     the Android and Windows installer app, and its source
assets/style.css  nav.js  logo.png shared by every page
assets/nodemcu.css  nodemcu.js     loaded only by nodemcu.html
assets/docs.css                    loaded only by docs.html
```

- **Menu:** edit `MENU` in `assets/nav.js`. Links there are relative to the site root.
- **New tutorial:** copy `tutorials/pgn6401v-gpon-sn.html`, add it to `MENU` and to the list in `tutorials/index.html`.
- **New contributor:** copy the block in the comment inside `contributors.html` and paste it above `</ul>`.
- **Run locally:** `python3 -m http.server` in this folder, then open http://localhost:8000
- Search for `TODO` to find the details only you can fill in (NodeMCU firmware URL).
- **Install scripts:** `installer/` holds two generated files (built by `build.sh` from the installer sources, which are not in this repo). Replace both together when you rebuild; the pages link to them as `https://lmepisowifi.github.io/installer/<name>`.
