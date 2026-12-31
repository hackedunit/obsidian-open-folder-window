import type { VaultFile, VaultFolder } from "../src/logic/types";

export function file(
  name: string,
  options: { path?: string; extension?: string; mtime?: number } = {},
): VaultFile {
  const extension =
    options.extension ?? (name.includes(".") ? (name.split(".").pop() ?? "") : "");
  return {
    kind: "file",
    name,
    path: options.path ?? name,
    extension,
    mtime: options.mtime ?? 0,
  };
}

export function folder(
  name: string,
  children: VaultFolder["children"],
  path = name,
): VaultFolder {
  return {
    kind: "folder",
    name,
    path,
    children,
  };
}
