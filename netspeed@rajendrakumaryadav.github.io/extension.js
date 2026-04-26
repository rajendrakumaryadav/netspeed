/**
 * Net Speed Monitor — GNOME Shell Extension
 * UUID: netspeed@rajendrakumaryadav.github.io
 *
 * Uses a direct St.BoxLayout injected into Main.panel._rightBox
 * — no PanelMenu.Button, maximum compatibility with GNOME 45–50.
 */

import GLib from "gi://GLib";
import St from "gi://St";
import Clutter from "gi://Clutter";

import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";
import * as Main from "resource:///org/gnome/shell/ui/main.js";

const PROC_NET_DEV = "/proc/net/dev";
const UPDATE_INTERVAL_MS = 1500;

// ─── /proc/net/dev ────────────────────────────────────────────────────────────

function readNetStats() {
  try {
    const [ok, raw] = GLib.file_get_contents(PROC_NET_DEV);
    if (!ok) return null;
    let rx = 0n,
      tx = 0n;
    const lines = new TextDecoder().decode(raw).split("\n");
    for (let i = 2; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const colon = line.indexOf(":");
      if (colon === -1) continue;
      if (line.slice(0, colon).trim() === "lo") continue;
      const f = line
        .slice(colon + 1)
        .trim()
        .split(/\s+/);
      if (f.length < 9) continue;
      rx += BigInt(f[0]);
      tx += BigInt(f[8]);
    }
    return { rx, tx };
  } catch (e) {
    console.error("[NetSpeedMonitor]", e.message);
    return null;
  }
}

function fmtSpeed(bps) {
  const n = Number(bps < 0n ? 0n : bps);
  if (n >= 1_048_576) return `${(n / 1_048_576).toFixed(1)} MB/s`;
  if (n >= 1_024) return `${Math.round(n / 1_024)} KB/s`;
  return `${n} B/s`;
}

// ─── Extension ────────────────────────────────────────────────────────────────

export default class NetSpeedMonitorExtension extends Extension {
  enable() {
    this._prevRx = null;
    this._prevTx = null;
    this._prevTime = null;
    this._timerId = null;

    // ── Build widget ─────────────────────────────────────────────────────

    this._container = new St.BoxLayout({
      vertical: false,
      y_align: Clutter.ActorAlign.CENTER,
      style: "padding: 0 8px;",
      reactive: false,
    });

    const mkLabel = (text, color, minW) =>
      new St.Label({
        text,
        y_align: Clutter.ActorAlign.CENTER,
        style: `font-size: 11px;
                    font-weight: 600;
                    color: ${color};
                    ${minW ? `min-width: ${minW};` : ""}`,
      });

    // ▼ icon
    this._downIcon = mkLabel("▼ ", "#6dd5ed");
    // download speed value+unit
    this._downLbl = mkLabel("-- KB/s", "rgba(255,255,255,0.88)", "48px");

    // thin separator
    this._sep = new St.Label({
      text: "  |  ",
      y_align: Clutter.ActorAlign.CENTER,
      style: "font-size: 10px; color: rgba(255,255,255,0.20);",
    });

    // ▲ icon
    this._upIcon = mkLabel("▲ ", "#f7971e");
    // upload speed value+unit
    this._upLbl = mkLabel("-- KB/s", "rgba(255,255,255,0.88)", "48px");

    this._container.add_child(this._downIcon);
    this._container.add_child(this._downLbl);
    this._container.add_child(this._sep);
    this._container.add_child(this._upIcon);
    this._container.add_child(this._upLbl);

    // ── Inject into panel right box at position 0 (leftmost of right) ────
    Main.panel._rightBox.insert_child_at_index(this._container, 0);

    // ── Poll ─────────────────────────────────────────────────────────────
    this._update();
    this._timerId = GLib.timeout_add(
      GLib.PRIORITY_DEFAULT,
      UPDATE_INTERVAL_MS,
      () => {
        this._update();
        return GLib.SOURCE_CONTINUE;
      },
    );
  }

  _update() {
    const now = GLib.get_monotonic_time();
    const stats = readNetStats();
    if (!stats) return;

    if (this._prevRx !== null) {
      const dt = (now - this._prevTime) / 1_000_000;
      if (dt > 0) {
        const rxBps = BigInt(Math.round(Number(stats.rx - this._prevRx) / dt));
        const txBps = BigInt(Math.round(Number(stats.tx - this._prevTx) / dt));
        this._downLbl.set_text(fmtSpeed(rxBps));
        this._upLbl.set_text(fmtSpeed(txBps));
      }
    }

    this._prevRx = stats.rx;
    this._prevTx = stats.tx;
    this._prevTime = now;
  }

  disable() {
    if (this._timerId) {
      GLib.source_remove(this._timerId);
      this._timerId = null;
    }
    if (this._container) {
      Main.panel._rightBox.remove_child(this._container);
      this._container.destroy();
      this._container = null;
    }
    this._prevRx = this._prevTx = this._prevTime = null;
  }
}
