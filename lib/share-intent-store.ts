import type { SelectedFile } from '@/hooks/useFilePicker';

interface ShareIntentData {
    type: 'file';
    file?: SelectedFile;
}

let pendingData: ShareIntentData | null = null;

/** True while a share intent is being processed (between collection and navigation). */
let _active = false;

export function setShareIntentActive(active: boolean): void {
    _active = active;
}

/** Check if a share intent is queued — auth context uses this to avoid competing navigation. */
export function isShareIntentActive(): boolean {
    return _active;
}

export function setShareIntentData(data: ShareIntentData): void {
    pendingData = data;
}

/** Read and clear — one-shot consumption. Also deactivates the share intent
 *  flag so the auth context lock handler resumes normal locking behavior. */
export function consumeShareIntentData(): ShareIntentData | null {
    const data = pendingData;
    pendingData = null;
    _active = false;
    return data;
}
