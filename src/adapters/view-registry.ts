import type { App } from "obsidian";
import {
  isBuiltinOpenableExtension,
  normalizeExtension,
} from "../logic/openable-extensions";
import type { VaultFile } from "../logic/types";

interface ViewRegistryLike {
  getTypeByExtension?: (extension: string) => string | undefined;
  isExtensionRegistered?: (extension: string) => boolean;
  typeByExtension?: Record<string, string>;
}

function readViewRegistry(app: App): ViewRegistryLike | null {
  const registry = (app as App & { viewRegistry?: ViewRegistryLike }).viewRegistry;
  if (registry === undefined || registry === null) {
    return null;
  }
  return registry;
}

/**
 * Prefer the live view registry so plugin-registered types are included.
 * Fall back to the built-in extension list when the registry is missing.
 */
export function createOpenableCheck(app: App): (file: VaultFile) => boolean {
  const registry = readViewRegistry(app);

  return (file: VaultFile): boolean => {
    const extension = normalizeExtension(file.extension);
    if (extension.length === 0) {
      return false;
    }

    if (registry !== null) {
      if (typeof registry.getTypeByExtension === "function") {
        return registry.getTypeByExtension(extension) !== undefined;
      }
      if (typeof registry.isExtensionRegistered === "function") {
        return registry.isExtensionRegistered(extension);
      }
      if (registry.typeByExtension !== undefined) {
        return Object.prototype.hasOwnProperty.call(
          registry.typeByExtension,
          extension,
        );
      }
    }

    return isBuiltinOpenableExtension(extension);
  };
}
