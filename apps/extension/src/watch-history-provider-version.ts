export function watchHistoryProviderVersion(): 4 | 5 {
  const channel = import.meta.env.WXT_EXTENSION_CHANNEL;
  return channel === "staging" || channel === "production" ? 5 : 4;
}
