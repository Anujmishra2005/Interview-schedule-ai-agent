/* Backwards-compatibility shim for `useVapiChat`. See `useVapiChat2` for
 * the canonical implementation which replaces this file.
 */
export { useVapiChat2 as useVapiChat } from './useVapiChat2'
export { default } from './useVapiChat2'
/**
 * A minimal re-export-only compatibility shim for `useVapiChat`.
 *
 * This avoids parsing errors and keeps the old import path working while the
 * canonical `useVapiChat2` is used across the app.
 */

export { useVapiChat2 as useVapiChat } from './useVapiChat2'
export { default } from './useVapiChat2'
/* intentionally left minimal for compatibility */