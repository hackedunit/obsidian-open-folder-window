/**
 * Confirm when the openable file count is strictly greater than the threshold.
 * A threshold of 20 means 20 files open immediately and 21 files ask first.
 */
export function shouldConfirmOpen(fileCount: number, threshold: number): boolean {
  if (fileCount <= 0) {
    return false;
  }
  return fileCount > threshold;
}
