// Makes user text safe to use inside a RegExp: "c++" matches the text "c++",
// instead of "+" being read as a regex symbol.
export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
