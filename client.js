/**
 * Browser half of the Custom Styles bundle.
 *
 * Renders two global style elements through the shell overlay slot: fixed
 * editor chrome, and the user's CSS. The user CSS comes from the Host's
 * volatile `css` field unless an editor has an unsaved preview, in which case
 * the most recently active preview wins. The editor itself is a Settings
 * section backed by the shared configuration form, so saving uses the same
 * validated profile persistence as other DSH settings.
 */
window.__ModuleLoader__.load({
  id: 'dsh-plugin-custom-styles',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } = React

    const NS = 'customCss'
    const ENTRY_ID = 'custom-styles'

    // Keep the display name and description in sync with locale/en.json and
    // locale/zh.json, which are read separately by the plugin manager.
    const en = {
      nav: 'Custom Styles',
      title: 'Custom Styles',
      intro:
        'Add CSS to restyle the DeepSeek Harness web interface. Rules preview live; Save stores them in this profile and applies them on every page load.',
      editorLabel: 'CSS rules',
      placeholder: '/* For example, change the brand color */\n:root {\n  --dsw-alias-brand-primary: #6c5ce7;\n}',
      loading: 'Loading the saved CSS…',
      unavailable: 'This profile does not expose the custom CSS setting, so the editor is unavailable.',
      readOnly: 'This profile’s settings are read-only. You can view the saved CSS here, but cannot save changes.',
      empty: 'No CSS saved',
      saved: 'Saved',
      dirty: 'Unsaved changes · live preview',
      savingStatus: 'Saving…',
      saveFailed: 'Could not save. Check the connection and try again.',
      save: 'Save',
      savingButton: 'Saving…',
      discard: 'Discard',
      hint: 'Changes preview immediately. While editing, press Ctrl/⌘ + S to save. Leaving this page discards unsaved edits.',
    }

    const zh = {
      nav: '自定义样式',
      title: '自定义样式',
      intro:
        '为 DeepSeek Harness 网页添加自定义样式. 规则会实时预览; 点击保存后写入当前配置档案, 并在每次加载页面时生效.',
      editorLabel: 'CSS 规则',
      placeholder: '/* 例如: 修改品牌色 */\n:root {\n  --dsw-alias-brand-primary: #6c5ce7;\n}',
      loading: '正在加载已保存的 CSS…',
      unavailable: '当前配置档案未提供自定义样式设置, 编辑器不可用.',
      readOnly: '当前配置档案的设置为只读. 可以查看已保存的 CSS, 但无法保存修改.',
      empty: '尚未保存 CSS',
      saved: '已保存',
      dirty: '有未保存的修改 · 正在预览',
      savingStatus: '正在保存…',
      saveFailed: '保存失败, 请检查连接后重试.',
      save: '保存',
      savingButton: '保存中…',
      discard: '放弃修改',
      hint: '修改会立即预览. 编辑时按 Ctrl/⌘ + S 保存; 离开此页面会丢弃未保存的修改.',
    }

    /** Fixed chrome for the editor; all color values resolve from host theme tokens. */
    const UI_STYLE = `
.dsh-custom-styles-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  min-width: 0;
  color: var(--dsw-alias-label-primary);
}
.dsh-custom-styles-heading {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.dsh-custom-styles-title {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
  color: var(--dsw-alias-label-primary);
}
.dsh-custom-styles-intro {
  max-width: 640px;
  margin: 0;
  font-size: 13px;
  line-height: 21px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-custom-styles-note {
  margin: 0;
  font-size: 13px;
  line-height: 21px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-custom-styles-readonly {
  margin: 0;
  padding: 8px 12px;
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-module-platform);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-custom-styles-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding: 14px 16px 16px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-alias-settings-card-fill);
}
.dsh-custom-styles-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  flex-wrap: wrap;
}
.dsh-custom-styles-label {
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}
.dsh-custom-styles-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-custom-styles-dot {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
.dsh-custom-styles-status-ok .dsh-custom-styles-dot {
  background: var(--dsw-alias-state-success-primary);
}
.dsh-custom-styles-status-warn {
  color: var(--dsw-alias-label-secondary);
}
.dsh-custom-styles-status-warn .dsh-custom-styles-dot {
  background: var(--dsw-alias-state-warn-primary);
}
.dsh-custom-styles-status-error {
  color: var(--dsw-alias-state-error-primary);
}
.dsh-custom-styles-status-error .dsh-custom-styles-dot {
  background: var(--dsw-alias-state-error-primary);
}
.dsh-custom-styles-status-muted .dsh-custom-styles-dot {
  background: var(--dsw-alias-state-idle-primary);
}
.dsh-custom-styles-editor {
  box-sizing: border-box;
  display: block;
  width: 100%;
  min-height: 300px;
  padding: 10px 12px;
  resize: vertical;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-3);
  color: var(--dsw-alias-label-primary);
  font-family: var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace);
  font-size: 13px;
  line-height: 1.65;
  tab-size: 2;
  white-space: pre;
  overflow: auto;
}
.dsh-custom-styles-editor::placeholder {
  color: var(--dsw-alias-label-secondary);
  opacity: 0.75;
}
.dsh-custom-styles-editor:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 1px;
}
.dsh-custom-styles-editor:disabled {
  color: var(--dsw-alias-label-tertiary);
  cursor: default;
}
.dsh-custom-styles-footer {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px 16px;
  flex-wrap: wrap;
}
.dsh-custom-styles-hint {
  flex: 1 1 240px;
  min-width: 0;
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-custom-styles-actions {
  display: inline-flex;
  align-items: center;
  flex: none;
  gap: 8px;
  margin-inline-start: auto;
}
.dsh-custom-styles-button {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  padding: 0 14px;
  border: 0;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-custom-styles-button:disabled {
  opacity: 0.4;
  cursor: default;
}
.dsh-custom-styles-button:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 1px;
}
.dsh-custom-styles-button-outline {
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, 0.5px) var(--dsw-alias-border-l3);
}
.dsh-custom-styles-button-primary {
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-foreground);
}
@media (hover: hover) {
  .dsh-custom-styles-button-outline:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
  .dsh-custom-styles-button-primary:hover:not(:disabled) {
    background: var(--dsw-alias-button-primary-hover);
  }
}
`

    const C = {
      page: 'dsh-custom-styles-page',
      heading: 'dsh-custom-styles-heading',
      title: 'dsh-custom-styles-title',
      intro: 'dsh-custom-styles-intro',
      note: 'dsh-custom-styles-note',
      readOnly: 'dsh-custom-styles-readonly',
      card: 'dsh-custom-styles-card',
      cardHead: 'dsh-custom-styles-card-head',
      label: 'dsh-custom-styles-label',
      status: 'dsh-custom-styles-status',
      dot: 'dsh-custom-styles-dot',
      editor: 'dsh-custom-styles-editor',
      footer: 'dsh-custom-styles-footer',
      hint: 'dsh-custom-styles-hint',
      actions: 'dsh-custom-styles-actions',
      button: 'dsh-custom-styles-button',
      buttonOutline: 'dsh-custom-styles-button-outline',
      buttonPrimary: 'dsh-custom-styles-button-primary',
    }

    const TONE_CLASS = {
      ok: 'dsh-custom-styles-status-ok',
      warn: 'dsh-custom-styles-status-warn',
      error: 'dsh-custom-styles-status-error',
      muted: 'dsh-custom-styles-status-muted',
    }

    const EMPTY_CONFIG = {
      get: () => '',
      getSnapshot: () => '',
      subscribe: () => () => {},
    }

    /** Most recent preview wins; removing it reveals the next preview or the saved CSS. */
    function createPreviewStore() {
      const values = new Map()
      const listeners = new Set()
      const emit = () => {
        for (const listener of listeners) listener()
      }
      return {
        set(owner, css) {
          const latest = [...values].at(-1)
          if (latest && latest[0] === owner && latest[1] === css) return
          values.delete(owner)
          values.set(owner, css)
          emit()
        },
        clear(owner) {
          if (!values.delete(owner)) return
          emit()
        },
        getSnapshot() {
          let latest = null
          for (const css of values.values()) latest = css
          return latest
        },
        subscribe(listener) {
          listeners.add(listener)
          return () => {
            listeners.delete(listener)
          }
        },
      }
    }

    const BRACE_LEFT = 'M13 7.5C10.4 7.5 9 9 9 11.5V14.9C9 17 8 18 6.4 18C8 18 9 19 9 21.1V24.5C9 27 10.4 28.5 13 28.5'
    const BRACE_RIGHT =
      'M23 7.5C25.6 7.5 27 9 27 11.5V14.9C27 17 28 18 29.6 18C28 18 27 19 27 21.1V24.5C27 27 25.6 28.5 23 28.5'
    const DROP =
      'M18 12.6C18 12.6 15.5 15.6 15.5 18.4C15.5 19.9 16.6 21 18 21C19.4 21 20.5 19.9 20.5 18.4C20.5 15.6 18 12.6 18 12.6Z'

    function NavIcon({ size = 16 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 36 36', fill: 'none', 'aria-hidden': true, focusable: 'false' },
        h('path', {
          d: BRACE_LEFT,
          stroke: 'currentColor',
          strokeWidth: 2.5,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: BRACE_RIGHT,
          stroke: 'currentColor',
          strokeWidth: 2.5,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
        h('path', { d: DROP, fill: 'var(--dsw-alias-brand-primary)' }),
      )
    }

    /**
     * The global style pair. Keeping both styles as React children means slot
     * ownership removes them when the plugin unloads or the shell collapses.
     * @param props.useCss - latest saved CSS from the Host-synced Config.
     * @param props.usePreview - most recent editor preview, or null.
     */
    function StyleLayer({ useCss, usePreview }) {
      const saved = useCss((value) => value)
      const preview = usePreview((value) => value)
      const cssText = preview === null ? (typeof saved === 'string' ? saved : '') : preview
      return h(
        React.Fragment,
        null,
        h('style', { 'data-dsh-custom-styles-ui': '' }, UI_STYLE),
        h('style', { 'data-dsh-custom-styles': '' }, cssText),
      )
    }

    let nextOwnerId = 0

    /**
     * Settings => Custom Styles. Edits render through the preview store until the
     * configuration form accepts the save; discarding or leaving restores the
     * saved stylesheet.
     * @param props.t - localized copy for the customCss namespace.
     * @param props.useConfig - shared configuration form snapshot.
     * @param props.usePublished - CSS currently applied from the Host-synced Config.
     * @param props.write - persist a CSS string through the configuration form.
     * @param props.setPreview - publish this editor's unsaved CSS.
     * @param props.clearPreview - withdraw this editor's preview.
     */
    function CustomCssPage({ t, useConfig, usePublished, write, setPreview, clearPreview }) {
      const config = useConfig((snapshot) => snapshot)
      const published = usePublished((value) => value)
      const uid = useId()
      const [owner] = useState(() => {
        nextOwnerId += 1
        return `custom-styles-editor-${nextOwnerId}`
      })
      const saved = typeof config.value?.css === 'string' ? config.value.css : ''
      const [draft, setDraft] = useState(saved)
      const [hydrated, setHydrated] = useState(config.status === 'ready')
      const [saving, setSaving] = useState(false)
      const [failed, setFailed] = useState(false)
      const savedRef = useRef(saved)
      const mountedRef = useRef(true)
      const titleId = `${uid}-title`
      const editorId = `${uid}-editor`
      const hintId = `${uid}-hint`
      const publishedCss = typeof published === 'string' ? published : ''

      useEffect(() => {
        mountedRef.current = true
        return () => {
          mountedRef.current = false
        }
      }, [])

      // Adopt a newly saved value without clobbering a dirty local draft.
      useLayoutEffect(() => {
        if (config.status !== 'ready') return
        if (!hydrated) {
          savedRef.current = saved
          setDraft(saved)
          setHydrated(true)
          setFailed(false)
          return
        }
        if (saved === savedRef.current) return
        const previous = savedRef.current
        savedRef.current = saved
        setDraft((current) => (current === previous ? saved : current))
        setFailed(false)
      }, [config.status, saved, hydrated])

      const dirty = draft !== saved
      const targetCss = dirty ? draft : saved
      const needsPreview = hydrated && config.status === 'ready' && targetCss !== publishedCss

      // Preview exactly what the editor holds, including an intentional clear.
      // After a save, keep that preview until the Host-synced value catches up,
      // so the page never flashes the previous CSS between the two channels.
      useEffect(() => {
        if (needsPreview) setPreview(owner, targetCss)
        else clearPreview(owner)
      }, [needsPreview, targetCss, owner, setPreview, clearPreview])

      useEffect(
        () => () => {
          clearPreview(owner)
        },
        [owner, clearPreview],
      )

      const onEdit = useCallback((event) => {
        setFailed(false)
        setDraft(event.target.value)
      }, [])

      const discard = useCallback(() => {
        setFailed(false)
        setDraft(saved)
      }, [saved])

      const save = useCallback(async () => {
        if (!dirty || saving || config.status !== 'ready' || !config.writable) return
        setSaving(true)
        setFailed(false)
        try {
          const accepted = await write(draft)
          if (!accepted && mountedRef.current) setFailed(true)
        } catch (_error) {
          if (mountedRef.current) setFailed(true)
        } finally {
          if (mountedRef.current) setSaving(false)
        }
      }, [dirty, saving, config.status, config.writable, write, draft])

      const onKeyDown = useCallback(
        (event) => {
          if (event.key.toLowerCase() !== 's' || !(event.ctrlKey || event.metaKey)) return
          event.preventDefault()
          if (!dirty || saving || config.status !== 'ready' || !config.writable) return
          void save()
        },
        [dirty, saving, config.status, config.writable, save],
      )

      const header = h(
        'header',
        { className: C.heading },
        h('h2', { id: titleId, className: C.title }, t('title')),
        h('p', { className: C.intro }, t('intro')),
      )

      if (config.status !== 'ready' || !hydrated) {
        return h(
          'section',
          { className: C.page, 'aria-labelledby': titleId, 'data-dsh-custom-styles-page': '' },
          header,
          h('p', { className: C.note, role: 'status' }, t(config.status === 'unavailable' ? 'unavailable' : 'loading')),
        )
      }

      let statusKey = 'saved'
      let tone = 'ok'
      if (saving) {
        statusKey = 'savingStatus'
        tone = 'muted'
      } else if (failed) {
        statusKey = 'saveFailed'
        tone = 'error'
      } else if (dirty) {
        statusKey = 'dirty'
        tone = 'warn'
      } else if (saved === '') {
        statusKey = 'empty'
        tone = 'muted'
      }

      return h(
        'section',
        { className: C.page, 'aria-labelledby': titleId, 'data-dsh-custom-styles-page': '', onKeyDown },
        header,
        !config.writable && h('p', { className: C.readOnly, role: 'status' }, t('readOnly')),
        h(
          'div',
          { className: C.card, 'aria-busy': saving || undefined },
          h(
            'div',
            { className: C.cardHead },
            h('label', { className: C.label, htmlFor: editorId }, t('editorLabel')),
            h(
              'span',
              {
                className: `${C.status} ${TONE_CLASS[tone]}`,
                role: tone === 'error' ? 'alert' : 'status',
                'aria-live': tone === 'error' ? 'assertive' : 'polite',
              },
              h('span', { className: C.dot, 'aria-hidden': true }),
              t(statusKey),
            ),
          ),
          h('textarea', {
            id: editorId,
            className: C.editor,
            value: draft,
            onChange: onEdit,
            placeholder: t('placeholder'),
            spellCheck: false,
            autoCapitalize: 'off',
            autoCorrect: 'off',
            wrap: 'off',
            rows: 16,
            disabled: !config.writable || saving,
            'aria-describedby': hintId,
          }),
          h(
            'div',
            { className: C.footer },
            h('p', { className: C.hint, id: hintId }, t('hint')),
            h(
              'div',
              { className: C.actions },
              h(
                'button',
                {
                  type: 'button',
                  className: `${C.button} ${C.buttonOutline}`,
                  onClick: discard,
                  disabled: !dirty || saving,
                },
                t('discard'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: `${C.button} ${C.buttonPrimary}`,
                  onClick: () => {
                    void save()
                  },
                  disabled: !dirty || saving || !config.writable,
                },
                saving ? t('savingButton') : t('save'),
              ),
            ),
          ),
        ),
      )
    }

    return {
      inject: ['slots', 'locale', 'configForms'],
      apply(ctx, config) {
        const t = ctx.locale.bind(NS)
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'custom-styles: dictionaries')

        const previews = createPreviewStore()
        const cssRef = config?.css ?? EMPTY_CONFIG
        const styleFace = { hooks: { css: cssRef, preview: previews } }

        // The stylesheet lives in the always-mounted overlay seat, so it is in
        // effect as soon as the page finishes booting and disappears on unload.
        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register(
            {
              name: 'shell.overlay',
              id: 'custom-styles-style',
              inject: () => styleFace,
            },
            StyleLayer,
          ),
        )

        const form = ctx.configForms.get(ENTRY_ID)
        const pageFace = {
          hooks: { config: form, published: cssRef },
          write: (css) => form.set('css', css),
          setPreview: (owner, css) => {
            previews.set(owner, css)
          },
          clearPreview: (owner) => {
            previews.clear(owner)
          },
        }

        ctx.effect(
          () =>
            ctx.configForms.whileServed([ENTRY_ID], () => {
              const offSection = ctx.slots.inject('settings.section', () =>
                ctx.slots.register(
                  {
                    name: 'settings.section',
                    id: ENTRY_ID,
                    order: 30,
                    label: () => t('nav'),
                    locale: NS,
                    inject: () => pageFace,
                  },
                  CustomCssPage,
                ),
              )
              const offIcon = ctx.slots.inject('settings.section.icon', () =>
                ctx.slots.register(
                  {
                    name: 'settings.section.icon',
                    id: ENTRY_ID,
                    order: 30,
                  },
                  NavIcon,
                ),
              )
              return () => {
                offSection()
                offIcon()
              }
            }),
          'custom-styles: settings page',
        )
      },
    }
  },
})
