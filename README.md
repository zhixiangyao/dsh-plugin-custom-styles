<p align="right">
  <strong>中文</strong> | <a href="README-en.md">English</a>
</p>

# dsh-plugin-custom-styles (dsh 自定义样式插件)

为 DeepSeek Harness (DSH) 网页界面添加持久化的自定义样式.

[![npm version](https://img.shields.io/npm/v/dsh-plugin-custom-styles)](https://www.npmjs.com/package/dsh-plugin-custom-styles)
[![Downloads per Month](https://img.shields.io/npm/dm/dsh-plugin-custom-styles)](https://npm-stat.com/charts.html?package=dsh-plugin-custom-styles)
[![Downloads per Year](https://img.shields.io/npm/dy/dsh-plugin-custom-styles)](https://npm-stat.com/charts.html?package=dsh-plugin-custom-styles)
[![GitHub stars](https://img.shields.io/github/stars/zhixiangyao/dsh-plugin-custom-styles)](https://github.com/zhixiangyao/dsh-plugin-custom-styles)
[![Node.js](https://img.shields.io/node/v/dsh-plugin-custom-styles)](https://nodejs.org/)
[![pnpm](https://img.shields.io/github/package-json/packageManager/zhixiangyao/dsh-plugin-custom-styles)](https://pnpm.io/)
[![License: MIT](https://img.shields.io/github/license/zhixiangyao/dsh-plugin-custom-styles)](https://github.com/zhixiangyao/dsh-plugin-custom-styles)

## 截图

### 设置中的自定义样式

<p align="center">
  <img src="screenshots/zh/settings.png" alt="设置中的自定义样式" width="100%">
</p>

## 使用

1. 打开左侧边栏的 **设置**, 选择 **自定义样式**.
2. 在编辑框中输入或粘贴 CSS. 规则会立即预览, 包括未保存的修改.
3. 点击 **保存** (编辑时也可按 `Ctrl/⌘ + S`) . 保存后, 样式会写入当前 profile 的插件配置, 并在每次打开或刷新 DSH 网页时自动加载.
4. 点击 **放弃修改** 可恢复为上次保存的内容; 离开此页面也会丢弃未保存的修改.

清空编辑框并保存即可移除全部自定义样式; 也可以在 **插件** 页面停用或卸载本插件.

保存大幅修改前, 建议保留一份可用的 CSS 文本, 以便界面被样式遮挡时快速恢复.

## 行为说明

- 页面加载完成后注入一个 `<style>` 元素; 保存的 CSS 与实时预览共用这个元素, 预览优先. 停用插件或卸载页面时, 样式随之移除.
- CSS 保存在插件 `custom-styles` 的 volatile 配置字段 `css` 中, 通过 DSH 的配置编辑器持久化. 样式保存在当前 profile 的配置中, 不是按浏览器单独保存; 该 profile 的 Web 页面会加载同一份样式.
- 只支持 CSS, 不支持 JavaScript. 浏览器会忽略语法错误或无效的规则; 不会在保存前做 CSS 语法校验.
- CSS 可以对整个 DSH 网页生效. 若某个样式被宿主样式覆盖, 可提高选择器优先级或使用 `!important`.
- 自定义样式 可以引用远程 URL (例如字体、背景图) , 这些资源会由浏览器直接加载; 请只使用你信任的 CSS.

## 从错误样式中恢复

- 未保存的预览只存在于当前页面: 关闭设置面板、按 `Esc`, 或刷新页面, 就会回到上次保存的样式.
- 如果已经保存的 CSS 让设置页面本身无法操作, 但 **插件** 页面还能打开, 可以在那里停用本插件.
- 如果整个界面都无法操作, 请编辑 `$DSH_HOME/profiles/<profile>/cordis.patch.yml` (默认位置通常是 `~/.dsh/profiles/web/cordis.patch.yml`; 若该条目被 home 级补丁覆盖, 则编辑对应补丁) , 删除 `id: custom-styles` 的整段配置或清空其中的 `css`. DSH 的 HMR 会监听补丁并自动重载; 若没有生效 (例如 HMR 已关闭) , 重启 DSH 后再刷新页面. 界面恢复后, 再按需要重新启用插件并写入更安全的规则.
- 也可以打开浏览器开发者工具, 临时删除 `<style data-dsh-custom-styles>` 元素以恢复界面; 但刷新页面后会重新加载已保存的样式, 所以仍需清空配置或停用插件.

## 配置位置

插件插入的条目 id 为 `custom-styles`, 配置结构如下:

```yaml
- id: custom-styles
  name: 'dsh-plugin-custom-styles'
  config:
    css: |
      /* 自定义规则 */
```

通常不需要手动编辑配置文件; 在设置页面中保存即可.

## 发布

发布通过推送 `v*` 标签触发 GitHub Actions (`.github/workflows/release.yml`) 完成: 校验标签与 `package.json` 版本一致, 执行 `fmt:check`, 创建 GitHub Release, 并通过 npm Trusted publishing (OIDC) 发布到 npm, 无需配置长期 token.

1. 修改 `package.json` 中的版本号, 例如从 `0.1.0` 改为 `0.1.1` (遵循 semver) .

   ```json
   {
     "version": "0.1.1"
   }
   ```

2. 提交版本号改动:

   ```bash
   git add package.json
   git commit -m "chore(release): v0.1.1"
   ```

3. 创建与版本号对应的标签 `vX.Y.Z`:

   ```bash
   git tag v0.1.1
   ```

4. 推送提交和标签:

   ```bash
   git push
   git push origin v0.1.1
   ```

推送标签后, GitHub Actions 会自动运行并发布到 npm. 如果发布失败, 可以在 Actions 页面手动触发 `Release` 工作流, 输入相同的 tag 重试. 首次发布前, 需要在 npmjs.com 的包设置中添加 Trusted Publisher (GitHub Actions, 仓库 `zhixiangyao/dsh-plugin-custom-styles`, 工作流文件 `release.yml`) .

## 开发文件

- `index.js`: Host 端, 声明 `css` volatile 配置.
- `client.js`: 浏览器端, 注册全局样式层和 **设置 => 自定义样式** 页面.
- `cordis.patch.yml`: bundle 补丁.
- `locale/en.json`、`locale/zh.json`: 插件管理器中的显示名称与说明.
- `icon.svg`: 插件图标.
