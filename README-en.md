<p align="right">
  <a href="README.md">中文</a> | <strong>English</strong>
</p>

# Custom Styles

Adds persistent custom CSS to the DeepSeek Harness (DSH) web interface.

## Usage

1. Open **Settings** in the left sidebar and select **Custom Styles**.
2. Type or paste CSS into the editor. Rules are previewed immediately, including unsaved changes.
3. Click **Save** (or press `Ctrl/⌘ + S` while editing). After saving, the styles are written to the plugin config of the current profile and are loaded automatically whenever the DSH web interface is opened or refreshed.
4. Click **Discard changes** to restore the last saved content; leaving this page also discards unsaved changes.

Clear the editor and save to remove all custom styles; you can also disable or remove this plugin on the **Plugins** page.

Before saving large changes, keep a copy of working CSS so you can recover quickly if the styles obscure the interface.

## Behavior

- A single `<style>` element is injected after the page finishes loading; saved CSS and live preview share this element, with preview taking priority. Disabling the plugin or unloading the page removes the styles.
- CSS is stored in the `css` volatile config field of the plugin `custom-styles`, persisted through the DSH config editor. Styles are stored in the current profile's config, not per browser; all web pages of that profile load the same styles.
- Only CSS is supported, not JavaScript. The browser ignores syntax errors or invalid rules; CSS syntax is not validated before saving.
- CSS applies to the entire DSH web interface. If a host style overrides one of your rules, increase selector specificity or use `!important`.
- Custom styles can reference remote URLs (for example fonts or background images); those resources are loaded directly by the browser. Use only CSS you trust.

## Recovering from broken styles

- An unsaved preview exists only in the current page: closing the settings panel, pressing `Esc`, or refreshing the page returns to the last saved styles.
- If saved CSS makes the settings page itself unusable but the **Plugins** page still opens, you can disable this plugin there.
- If the entire interface is unusable, edit `$DSH_HOME/profiles/<profile>/cordis.patch.yml` (the default location is usually `~/.dsh/profiles/web/cordis.patch.yml`; if that entry is overridden by a home-level patch, edit the corresponding patch) and remove the entire config block with `id: custom-styles` or clear its `css`. DSH's HMR watches the patch and reloads automatically; if it does not take effect (for example HMR is disabled), restart DSH and refresh the page. Once the interface is back, re-enable the plugin and add safer rules as needed.
- You can also open browser developer tools and temporarily remove the `<style data-dsh-custom-styles>` element to recover the interface. However, saved styles are loaded again on refresh, so you still need to clear the config or disable the plugin.

## Config location

The entry inserted by the plugin has id `custom-styles` and this config structure:

```yaml
- id: custom-styles
  name: 'dsh-plugin-custom-styles'
  config:
    css: |
      /* Custom rules */
```

You normally do not need to edit the config file manually; saving in the settings page is enough.

## Development files

- `index.js`: Host side, declares the `css` volatile config.
- `client.js`: Browser side, registers the global style layer and the **Settings => Custom Styles** page.
- `cordis.patch.yml`: Bundle patch.
- `locale/en.json`, `locale/zh.json`: Display name and description in the plugin manager.
- `icon.svg`: Plugin icon.
