/**
 * File info display — shows file type badge, label, and extension.
 *
 * Shared visual used in:
 *   - SecretContentPanel (detail screen fallback for non-previewable files)
 *   - FilePickerCard (create/edit file picker selected state)
 */

import { FileTypeBadge } from '@/components/ui/FileTypeBadge';
import { Text, View } from 'react-native';

interface FileInfoDisplayProps {
    /** File extension (e.g. "pdf", "jpg") */
    extension: string | null | undefined;
    /** Primary label shown below the icon (e.g. "File selected", "Current File", "PDF File") */
    label: string;
    /** Whether to show the extension as an uppercase sub-label (default true) */
    showExtension?: boolean;
}

export function FileInfoDisplay({ extension, label, showExtension = true }: FileInfoDisplayProps) {
    return (
        <View className="items-center">
            <FileTypeBadge extension={extension} variant="icon" size="lg" />
            <Text className="text-text font-semibold mt-3">{label}</Text>
            {showExtension && extension ? (
                <Text className="text-text-secondary text-sm mt-1">
                    {extension.toUpperCase()}
                </Text>
            ) : null}
        </View>
    );
}
