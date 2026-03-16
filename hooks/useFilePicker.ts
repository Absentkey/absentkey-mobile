/**
 * Shared file picker hook — presents an action sheet with "Photo Gallery" and
 * "Browse Files" options.  Gallery uses expo-image-picker (shows the camera roll
 * on iOS), Files uses expo-document-picker.
 *
 * Returns a single `pickFile()` function that resolves to a SelectedFile or null
 * (if the user cancelled).
 */

import { useCallback } from 'react';
import { ActionSheetIOS, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { getFileExtension } from '@/lib/file-utils';
import { MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_LABEL } from '@/lib/validation';

export interface SelectedFile {
    uri: string;
    name: string;
    size: number;
    extension: string;
}

interface UseFilePickerOptions {
    onError: (message: string) => void;
}

export function useFilePicker({ onError }: UseFilePickerOptions) {
    const { t } = useTranslation();

    const pickFromGallery = useCallback(async (): Promise<SelectedFile | null> => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            onError(t('secrets.photoPermissionDenied'));
            return null;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            quality: 1,
            allowsEditing: false,
        });

        if (result.canceled || !result.assets?.[0]) return null;

        const asset = result.assets[0];
        const fileSize = asset.fileSize ?? 0;

        if (fileSize > MAX_FILE_SIZE_BYTES) {
            onError(t('secrets.fileTooLargeMessage', { maxSize: MAX_FILE_SIZE_LABEL }));
            return null;
        }

        const fileName = asset.fileName ?? `photo.${asset.type === 'video' ? 'mp4' : 'jpg'}`;
        return {
            uri: asset.uri,
            name: fileName,
            size: fileSize,
            extension: getFileExtension(fileName),
        };
    }, [onError, t]);

    const pickFromFiles = useCallback(async (): Promise<SelectedFile | null> => {
        const result = await DocumentPicker.getDocumentAsync({
            type: '*/*',
            copyToCacheDirectory: true,
        });

        if (result.canceled || !result.assets?.[0]) return null;

        const asset = result.assets[0];
        const fileSize = asset.size ?? 0;

        if (fileSize > MAX_FILE_SIZE_BYTES) {
            onError(t('secrets.fileTooLargeMessage', { maxSize: MAX_FILE_SIZE_LABEL }));
            return null;
        }

        return {
            uri: asset.uri,
            name: asset.name,
            size: fileSize,
            extension: getFileExtension(asset.name),
        };
    }, [onError, t]);

    const pickFile = useCallback(async (): Promise<SelectedFile | null> => {
        if (Platform.OS === 'ios') {
            return new Promise((resolve) => {
                ActionSheetIOS.showActionSheetWithOptions(
                    {
                        options: [
                            t('common.cancel'),
                            t('secrets.pickFromGallery'),
                            t('secrets.pickFromFiles'),
                        ],
                        cancelButtonIndex: 0,
                    },
                    async (buttonIndex) => {
                        try {
                            if (buttonIndex === 1) {
                                resolve(await pickFromGallery());
                            } else if (buttonIndex === 2) {
                                resolve(await pickFromFiles());
                            } else {
                                resolve(null);
                            }
                        } catch {
                            onError(t('common.error'));
                            resolve(null);
                        }
                    },
                );
            });
        }

        // Android: expo-document-picker already shows both gallery and files
        try {
            return await pickFromFiles();
        } catch {
            onError(t('common.error'));
            return null;
        }
    }, [pickFromGallery, pickFromFiles, onError, t]);

    return { pickFile };
}
