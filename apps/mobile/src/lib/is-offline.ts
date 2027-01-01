/** True when a request never reached the server, as opposed to the server refusing it. */
export function isOffline(error: unknown): boolean {
  const message = error && typeof error === 'object' && 'message' in error ? String(error.message) : '';
  return /network request failed|failed to send a request|failed to fetch|fetch failed|load failed|network error|timed? ?out/i.test(message);
}
