/**
 * Shared file type badge/icon component.
 *
 * Variants:
 *   - "badge"  — colored text pill showing the extension (e.g. "PDF"), used in list rows
 *   - "icon"   — colored square with an Ionicons icon, used in detail headers
 *
 * Sizes (icon variant only):
 *   - "sm"  — 40x40, icon 22  (detail header)
 *   - "lg"  — 80x80, icon 40  (file preview placeholder)
 */

import { getFileTypeInfo } from '@/lib/file-utils';
import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

interface FileTypeBadgeProps {
    extension: string | null | undefined;
    variant: 'badge' | 'icon';
    /** Only used for the "icon" variant. Default "sm". */
    size?: 'sm' | 'lg';
}

export function FileTypeBadge({ extension, variant, size = 'sm' }: FileTypeBadgeProps) {
    const info = getFileTypeInfo(extension);

    if (variant === 'badge') {
        if (!extension) return null;
        return (
            <View
                className="rounded-md px-2 py-0.5 mr-2"
                style={{ backgroundColor: info.bgColor }}
            >
                <Text
                    style={{ color: info.color }}
                    className="text-xs font-black tracking-wide"
                >
                    {extension.toUpperCase()}
                </Text>
            </View>
        );
    }

    // icon variant
    const isLarge = size === 'lg';
    const containerClass = isLarge
        ? 'w-20 h-20 rounded-2xl items-center justify-center'
        : 'w-10 h-10 rounded-lg items-center justify-center';
    const iconSize = isLarge ? 40 : 22;

    return (
        <View className={containerClass} style={{ backgroundColor: info.bgColor }}>
            <Ionicons name={info.icon} size={iconSize} color={info.color} />
        </View>
    );
}
