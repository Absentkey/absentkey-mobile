/**
 * Contacts domain API — email suggestions from sharing history.
 */

import { apiRequest } from './core';

/**
 * Get distinct emails the user has interacted with (shared with or received from).
 * Used for recipient email autocomplete suggestions.
 */
export async function getContacts(): Promise<{ contacts: string[] }> {
    return apiRequest('/contacts', { method: 'GET' });
}
