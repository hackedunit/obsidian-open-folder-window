/**
 * Cross-window DOM check for Obsidian before 1.16.
 * `instanceOf` is deprecated in 1.16, where `instanceof` is also cross-window safe.
 * This plugin supports 1.7.2, so popout nodes still need `instanceOf`.
 */
export function isDomInstance<T extends Node>(
  node: Node,
  type: new () => T,
): node is T {
  // Obsidian asks plugins below 1.16 to keep using instanceOf.
  return node.instanceOf(type);
}
