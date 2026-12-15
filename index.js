/**
 * Host half of the Custom Styles bundle.
 *
 * The `css` field is volatile so the Host Settings service exposes it as a
 * form and the Client module system syncs its live value to the browser.
 * The browser half renders the CSS and the Settings editor.
 */
import z from '@deepseek-ai/schemastery'

export const name = 'custom-styles'

export const Config = z.object({
  css: z.string().default('').volatile(),
})

// The Host half has no runtime behavior; `apply` is still required by the
// bundle contract so the Host can load this entry and merge `Config`.
export function apply() {}
