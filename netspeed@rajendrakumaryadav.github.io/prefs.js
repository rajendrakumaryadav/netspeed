/**
 * Net Speed Monitor — Preferences
 *
 * Opens via "gnome-extensions prefs netspeed@rajendrakumaryadav.github.io"
 * or through the Extensions app.
 *
 * Uses Adw (libadwaita) widgets — available on GNOME 45 – 50.
 */

import Adw from "gi://Adw";
import Gtk from "gi://Gtk";
import Gdk from "gi://Gdk";

import {
  ExtensionPreferences,
  gettext as _,
} from "resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js";

export default class NetSpeedPreferences extends ExtensionPreferences {
  fillPreferencesWindow(window) {
    const settings = this.getSettings();

    // ── Page ────────────────────────────────────────────────────────────
    const page = new Adw.PreferencesPage({
      title: _("Net Speed Monitor"),
      icon_name: "network-wired-symbolic",
    });
    window.add(page);

    // ── Group: Display ───────────────────────────────────────────────────
    const displayGroup = new Adw.PreferencesGroup({ title: _("Display") });
    page.add(displayGroup);

    // Show download row
    const showDownRow = new Adw.SwitchRow({
      title: _("Show Download Speed"),
      subtitle: _("Display the ↓ receive speed row"),
    });
    settings.bind(
      "show-download",
      showDownRow,
      "active",
      Gio.SettingsBindFlags.DEFAULT,
    ); // eslint-disable-line no-undef
    displayGroup.add(showDownRow);

    // Show upload row
    const showUpRow = new Adw.SwitchRow({
      title: _("Show Upload Speed"),
      subtitle: _("Display the ↑ transmit speed row"),
    });
    settings.bind(
      "show-upload",
      showUpRow,
      "active",
      Gio.SettingsBindFlags.DEFAULT,
    ); // eslint-disable-line no-undef
    displayGroup.add(showUpRow);

    // ── Group: Timing ────────────────────────────────────────────────────
    const timingGroup = new Adw.PreferencesGroup({ title: _("Timing") });
    page.add(timingGroup);

    const intervalRow = new Adw.SpinRow({
      title: _("Update Interval"),
      subtitle: _("How often the display refreshes (milliseconds)"),
      adjustment: new Gtk.Adjustment({
        lower: 500,
        upper: 10_000,
        step_increment: 100,
        page_increment: 500,
      }),
    });
    settings.bind(
      "update-interval",
      intervalRow,
      "value",
      Gio.SettingsBindFlags.DEFAULT,
    ); // eslint-disable-line no-undef
    timingGroup.add(intervalRow);

    // ── Group: Colors ────────────────────────────────────────────────────
    const colorGroup = new Adw.PreferencesGroup({ title: _("Colors") });
    page.add(colorGroup);

    this._addColorRow(
      colorGroup,
      settings,
      "down-color",
      _("Download Color"),
      _("Color for the ↓ speed label"),
    );

    this._addColorRow(
      colorGroup,
      settings,
      "up-color",
      _("Upload Color"),
      _("Color for the ↑ speed label"),
    );
  }

  _addColorRow(group, settings, key, title, subtitle) {
    const row = new Adw.ActionRow({ title, subtitle });

    const btn = new Gtk.ColorButton({ valign: Gtk.Align.CENTER });
    const rgba = new Gdk.RGBA();
    rgba.parse(settings.get_string(key));
    btn.set_rgba(rgba);

    btn.connect("color-set", () => {
      settings.set_string(key, btn.get_rgba().to_string());
    });

    row.add_suffix(btn);
    row.set_activatable_widget(btn);
    group.add(row);
  }
}
