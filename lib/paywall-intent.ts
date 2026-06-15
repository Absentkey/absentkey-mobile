let pending = false;
export function setPendingPaywall(): void {
  pending = true;
}
export function consumePendingPaywall(): boolean {
  const was = pending;
  pending = false;
  return was;
}
export function clearPendingPaywall(): void {
  pending = false;
}
