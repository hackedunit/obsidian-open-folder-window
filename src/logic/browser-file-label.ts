export interface BrowserFileLabel {
  title: string;
  tag: string | null;
}

/**
 * Match the core file explorer: hide the Markdown extension, and show any
 * other extension as a separate tag beside the basename.
 */
export function browserFileLabel(name: string, extension: string): BrowserFileLabel {
  const ext = extension.trim();
  if (ext.length === 0) {
    return { title: name, tag: null };
  }

  const suffix = `.${ext}`;
  const hasSuffix = name.toLowerCase().endsWith(suffix.toLowerCase());
  const title = hasSuffix ? name.slice(0, name.length - suffix.length) : name;
  const safeTitle = title.length > 0 ? title : name;

  if (ext.toLowerCase() === "md") {
    return { title: safeTitle, tag: null };
  }

  return { title: safeTitle, tag: ext };
}
