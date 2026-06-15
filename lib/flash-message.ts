type FlashType = "success" | "error" | "info";
export interface FlashMessage {
  type: FlashType;
  text: string;
}
let pendingMessage: FlashMessage | null = null;
export function setFlashMessage(type: FlashType, text: string): void {
  pendingMessage = {
    type,
    text,
  };
}
export function consumeFlashMessage(): FlashMessage | null {
  const msg = pendingMessage;
  pendingMessage = null;
  return msg;
}
