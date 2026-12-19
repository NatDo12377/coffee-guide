// Shared limits for the API.
// Kept out of worker/index.js on purpose: the Workers runtime treats every named export of the
// main module as an entrypoint (handler or class), so plain constants there fail at startup.

export const MAX_BODY_BYTES = 4096;
export const RETRY_AFTER_SECONDS = 10;
