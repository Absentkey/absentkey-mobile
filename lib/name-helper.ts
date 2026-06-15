export type NameHelperState = "empty" | "single" | "complete";
export function pickNameHelper(name: string): NameHelperState {
  const trimmed = name.trim();
  if (trimmed.length === 0) return "empty";
  if (!/\s\S/.test(trimmed)) return "single";
  return "complete";
}
