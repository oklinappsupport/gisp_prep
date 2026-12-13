# Hosting on your home network

Run GISPrep Lab on one computer and open it from phones and other computers on the same Wi-Fi.

## Start

- **Windows:** double-click `Start GISPrep.cmd`. It starts the server in the background, waits until it is ready, opens your browser and prints the address for other devices (for example `http://192.168.x.x:4173`). If GISPrep is already running it reuses that server. You can close the launcher window; the server keeps running.
- **Any system:** `npm start` runs the server in the foreground (Ctrl+C stops it). Set `PORT` to use a port other than 4173.

Keep the host computer awake. Your router may give it a different address later; the launcher always prints the current one. Guest networks or "client isolation" can block device-to-device access.

## If other devices cannot connect (Windows firewall)

Right-click `Enable LAN Access.cmd` and choose **Run as administrator** once. It adds one inbound rule for Node on TCP 4173, limited to your local subnet. It does not turn off the firewall or change your router. To remove it later, delete the rule named `GISPrep Lab - local network 4173` in Windows Defender Firewall with Advanced Security.

## Profiles

Open **Login / sync** and enter the same name on each device to share progress. Different names keep separate histories. Names are not passwords: anyone on the network who knows a name can open that profile, so use this only on a network you trust. Plain HTTP on a LAN address usually cannot install the offline copy; for offline use on phones, host it online with HTTPS (see the README).

Progress is stored in `data/profiles/` (one JSON file per profile, named by a hash) with the previous version of each in `data/backups/`. Back up the `data` folder.
