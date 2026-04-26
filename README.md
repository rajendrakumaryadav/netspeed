# Net Speed Monitor (GNOME Shell Extension)

Shows live network speed in the GNOME top bar:

`▼ download | ▲ upload`

UUID: `netspeed@rajendrakumaryadav.github.io`

## Requirements

- GNOME Shell `45` to `50`
- `glib-compile-schemas`
- `gnome-extensions` CLI

## Install (manual)

```bash
UUID="netspeed@rajendrakumaryadav.github.io"
SRC_DIR="$PWD/netspeed@rajendrakumaryadav.github.io"
DEST="$HOME/.local/share/gnome-shell/extensions/$UUID"

mkdir -p "$DEST"
cp -r "$SRC_DIR"/. "$DEST"/
glib-compile-schemas "$DEST/schemas"
gnome-extensions enable "$UUID"
```

On X11, restart GNOME Shell (`Alt+F2`, type `r`, Enter).  
On Wayland, log out and log back in.

## How it works

The extension reads `/proc/net/dev` every `1500 ms`, skips loopback (`lo`), and
computes transfer deltas to show bytes per second for download and upload.

Units displayed by code:

- `B/s` when `< 1024`
- `KB/s` when `>= 1024` and `< 1048576`
- `MB/s` when `>= 1048576`

## Current behavior

- Panel widget is inserted at the leftmost position of the right panel box.
- Uses fixed interval (`1500 ms`) from `extension.js`.
- Preferences are present in codebase (`prefs.js`, schema), but runtime display
  currently uses hardcoded values in `extension.js`.

## Uninstall

```bash
UUID="netspeed@rajendrakumaryadav.github.io"
gnome-extensions disable "$UUID"
rm -rf "$HOME/.local/share/gnome-shell/extensions/$UUID"
```

## Project structure

```text
.
├── README.md
├── install.sh
└── netspeed@rajendrakumaryadav.github.io/
    ├── extension.js
    ├── metadata.json
    ├── prefs.js
    └── schemas/
        └── org.gnome.shell.extensions.net-speed-monitor.gschema.xml
```
