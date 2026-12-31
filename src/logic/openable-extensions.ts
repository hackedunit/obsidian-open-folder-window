/**
 * Built-in extensions Obsidian can open when the view registry is unavailable.
 * The live app registry is preferred because plugins can add more types.
 */
export const BUILTIN_OPENABLE_EXTENSIONS: ReadonlySet<string> = new Set([
  "md",
  "canvas",
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "bmp",
  "svg",
  "webp",
  "avif",
  "mp3",
  "wav",
  "m4a",
  "ogg",
  "3gp",
  "flac",
  "mp4",
  "webm",
  "ogv",
  "mov",
  "mkv",
]);

export function normalizeExtension(extension: string): string {
  return extension.replace(/^\./, "").toLowerCase();
}

export function isBuiltinOpenableExtension(extension: string): boolean {
  return BUILTIN_OPENABLE_EXTENSIONS.has(normalizeExtension(extension));
}
