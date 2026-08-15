/** Minimal React shim for the browser bundle — React is supplied by the web boot module table. */
// eslint-disable-next-line @typescript-eslint/no-var-requires
export const React: typeof import('react') = require('react')
export const h = React.createElement
