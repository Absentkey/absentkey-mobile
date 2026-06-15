let _isOffline = false;
export function getIsOffline(): boolean {
  return _isOffline;
}
export function setOfflineState(offline: boolean): void {
  _isOffline = offline;
}
