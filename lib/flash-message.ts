/**
 * Lightweight flash message store for passing one-time messages between screens.
 * The message is consumed (cleared) on first read.
 *
 * Usage:
 *   setFlashMessage('success', 'Recipient added!');  // sender screen
 *   const msg = consumeFlashMessage();                // receiver screen (useFocusEffect)
 */

type FlashType = 'success' | 'error' | 'info';

interface FlashMessage {
    type: FlashType;
    text: string;
}

let pendingMessage: FlashMessage | null = null;

export function setFlashMessage(type: FlashType, text: string): void {
    pendingMessage = { type, text };
}

/** Returns the pending message and clears it. Returns null if none. */
export function consumeFlashMessage(): FlashMessage | null {
    const msg = pendingMessage;
    pendingMessage = null;
    return msg;
}
