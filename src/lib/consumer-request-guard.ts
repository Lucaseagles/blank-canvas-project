const DEFAULT_CONSUMER_REQUEST_TIMEOUT_MS = 12_000;

/**
 * Bound client-side waiting for a consumer request. This does not cancel a
 * server function that has already started; it only guarantees the UI can
 * leave its loading state and present a recoverable error.
 */
export function withConsumerRequestTimeout<T>(
  request: PromiseLike<T>,
  message: string,
  timeoutMs = DEFAULT_CONSUMER_REQUEST_TIMEOUT_MS,
): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(message)), timeoutMs);
  });
  return Promise.race([Promise.resolve(request), timeout]).finally(() => {
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  });
}
