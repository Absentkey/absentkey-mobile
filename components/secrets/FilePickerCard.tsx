/**
 * Shared file picker card — used in both create and edit flows.
 *
 * Two states:
 *   - Empty: dashed-border area with upload icon and "Choose File" prompt
 *   - Selected: file type badge, status label, extension, and a change button
 */

import { FileInfoDisplay } from '@/components/secrets/FileInfoDisplay';
import type { SelectedFile } from '@/hooks/useFilePicker';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

interface FilePickerCardProps {
    /** Currently selected / attached file, or null for the empty state */
    selectedFile: SelectedFile | null;
    /** Called when the user taps the pick / change button */
    onPickFile: () => void;
    /**
     * Status label shown below the badge when a file is present.
     * e.g. "File selected" (create) or "Current File" / "New file selected" (edit)
     */
    statusLabel: string;
    /** Label for the change button. Defaults to t('secrets.filePickerChange'). */
    changeLabel?: string;
    /** Optional testID for the pick button (empty state) */
    pickTestID?: string;
    /** Optional testID for the change button (selected state) */
    changeTestID?: string;
}

export function FilePickerCard({
    selectedFile,
    onPickFile,
    statusLabel,
    changeLabel,
    pickTestID,
    changeTestID,
}: FilePickerCardProps) {
    const { t } = useTranslation();
    const changeLabelFinal = changeLabel ?? t('secrets.filePickerChange');

    if (!selectedFile) {
        return (
            <Pressable
                testID={pickTestID}
                className="border-2 border-dashed border-gray-300 rounded-2xl p-8 items-center justify-center mb-4"
                onPress={onPickFile}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                accessibilityLabel={t('secrets.filePickerChoose')}
                accessibilityRole="button"
            >
                <Ionicons name="cloud-upload-outline" size={48} color="#9CA3AF" />
                <Text className="text-text-secondary font-semibold mt-4">
                    {t('secrets.filePickerChoose')}
                </Text>
            </Pressable>
        );
    }

    return (
        <View className="bg-white border border-gray-200 rounded-2xl p-6 items-center mb-4">
            <FileInfoDisplay
                extension={selectedFile.extension}
                label={statusLabel}
            />
            <Pressable
                testID={changeTestID}
                className="bg-gray-100 rounded-lg px-4 py-2 mt-4"
                onPress={onPickFile}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                accessibilityLabel={changeLabelFinal}
                accessibilityRole="button"
            >
                <Text className="text-text-secondary font-medium">
                    {changeLabelFinal}
                </Text>
            </Pressable>
        </View>
    );
}
