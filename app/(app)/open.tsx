import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import type { Href } from 'expo-router';

/**
 * Deep link handler for absentkey://open?path=...
 *
 * Email CTAs link to https://absentkey.com/open?path=requests
 * The web page attempts absentkey://open?path=requests which opens this screen.
 * We read the `path` param and redirect to the appropriate in-app route.
 */
export default function OpenRedirect() {
    const { path } = useLocalSearchParams<{ path?: string }>();

    useEffect(() => {
        let target: Href;

        if (path?.startsWith('secrets/') && /^secrets\/[a-zA-Z0-9_-]+$/.test(path)) {
            // e.g. path=secrets/abc123 -> /(app)/secrets/abc123
            target = `/(app)/${path}` as Href;
        } else if (path === 'requests' || path === 'pending-shares') {
            // Pending shares / incoming invites / access requests
            target = '/(app)/secrets/pending-shares' as Href;
        } else {
            // Fallback: go home
            target = '/(app)/secrets' as Href;
        }

        router.replace(target);
    }, [path]);

    // Nothing visible - immediate redirect
    return <View />;
}
