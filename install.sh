#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Net Speed Monitor — Install Script
# Installs the extension for the current user and restarts GNOME Shell.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

UUID="netspeed@rajendrakumaryadav.github.io"
DEST="$HOME/.local/share/gnome-shell/extensions/$UUID"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SRC="$SCRIPT_DIR/$UUID"

echo "==> Installing $UUID to $DEST"

# 1. Copy files
mkdir -p "$DEST"
cp -r "$SRC"/. "$DEST/"

# 2. Compile GSettings schema
echo "==> Compiling GSettings schema"
glib-compile-schemas "$DEST/schemas/"

# 3. Enable the extension
echo "==> Enabling extension"
gnome-extensions enable "$UUID" 2>/dev/null || true

# 4. Restart GNOME Shell (X11 only; on Wayland the user must log out/in)
if [ "$XDG_SESSION_TYPE" = "x11" ]; then
    echo "==> Restarting GNOME Shell (X11)"
    busctl --user call \
        org.gnome.Shell /org/gnome/Shell \
        org.gnome.Shell Eval s 'Main.restart()' 2>/dev/null || \
    killall -HUP gnome-shell 2>/dev/null || true
else
    echo ""
    echo "  ⚠  Wayland session detected."
    echo "     Please log out and log back in to activate the extension."
fi

echo ""
echo "✓ Done! Enable the extension in 'Extensions' app if not already active."
