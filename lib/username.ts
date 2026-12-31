/**
 * Whether GitHub could have an account by this name. Wider than its rule for new
 * names, because older ones can end in a hyphen, company-managed ones have an
 * underscore and apps end in [bot].
 */
export function isUsername(value: string): boolean {
  return /^[a-z\d][a-z\d_-]{0,38}(?:\[bot\])?$/i.test(value);
}

/** A username from a page's address, which can still be percent-encoded. */
export function usernameFromPath(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}
