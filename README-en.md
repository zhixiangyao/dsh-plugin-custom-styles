<p align="right">
  <a href="README.md">中文</a> | <strong>English</strong>
</p>

# dsh-plugin-custom-styles (dsh Custom Styles Plugin)

Adds persistent custom CSS to the DeepSeek Harness (DSH) web interface.

[![npm version](https://img.shields.io/npm/v/dsh-plugin-custom-styles)](https://www.npmjs.com/package/dsh-plugin-custom-styles)
[![Downloads per Month](https://img.shields.io/npm/dm/dsh-plugin-custom-styles)](https://npm-stat.com/charts.html?package=dsh-plugin-custom-styles)
[![Downloads per Year](https://img.shields.io/npm/dy/dsh-plugin-custom-styles)](https://npm-stat.com/charts.html?package=dsh-plugin-custom-styles)
[![GitHub stars](https://img.shields.io/github/stars/zhixiangyao/dsh-plugin-custom-styles)](https://github.com/zhixiangyao/dsh-plugin-custom-styles)
[![Node.js](https://img.shields.io/node/v/dsh-plugin-custom-styles)](https://nodejs.org/)
[![pnpm](https://img.shields.io/github/package-json/packageManager/zhixiangyao/dsh-plugin-custom-styles)](https://pnpm.io/)
[![License: MIT](https://img.shields.io/github/license/zhixiangyao/dsh-plugin-custom-styles)](https://github.com/zhixiangyao/dsh-plugin-custom-styles)

## Screenshots

### Custom Styles in Settings

<p align="center">
  <img src="screenshots/en/settings.png" alt="Custom Styles in Settings" width="100%">
</p>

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

## Release

Publishing is triggered by pushing a `v*` tag, which runs GitHub Actions (`.github/workflows/release.yml`): it verifies the tag matches the `package.json` version, runs `fmt:check`, creates a GitHub Release, and publishes to npm through npm Trusted publishing (OIDC) with no long-lived token configured.

1. Update the version in `package.json`, for example from `0.1.0` to `0.1.1` (following semver).

   ```json
   {
     "version": "0.1.1"
   }
   ```

2. Commit the version change:

   ```bash
   git add package.json
   git commit -m "chore(release): v0.1.1"
   ```

3. Create a tag `vX.Y.Z` matching the version:

   ```bash
   git tag v0.1.1
   ```

4. Push the commit and tag:

   ```bash
   git push
   git push origin v0.1.1
   ```

After the tag is pushed, GitHub Actions runs automatically and publishes to npm. If publishing fails, you can manually trigger the `Release` workflow from the Actions page and enter the same tag to retry. Before the first release, configure a Trusted Publisher in the npmjs.com package settings (GitHub Actions, repository `zhixiangyao/dsh-plugin-custom-styles`, workflow file `release.yml`).

## Development files

- `index.js`: Host side, declares the `css` volatile config.
- `client.js`: Browser side, registers the global style layer and the **Settings => Custom Styles** page.
- `cordis.patch.yml`: Bundle patch.
- `locale/en.json`, `locale/zh.json`: Display name and description in the plugin manager.
- `icon.svg`: Plugin icon.
