import type { SelectedFile } from "@/hooks/useFilePicker";
interface ShareIntentData {
  type: "file";
  file?: SelectedFile;
}
let pendingData: ShareIntentData | null = null;
let _active = false;
export function setShareIntentActive(active: boolean): void {
  _active = active;
}
export function isShareIntentActive(): boolean {
  return _active;
}
export function setShareIntentData(data: ShareIntentData): void {
  pendingData = data;
}
export function consumeShareIntentData(): ShareIntentData | null {
  const data = pendingData;
  pendingData = null;
  _active = false;
  return data;
}
