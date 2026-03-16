import { type AccessRequest, type Recipient, type SecretType } from '@/lib/api/core';
import { getRecipients } from '@/lib/api/recipients';
import { getOutgoingRequests, getRequestSecret } from '@/lib/api/requests';
import { getSecret, getSecretBlob } from '@/lib/api/secrets';
import { consumeFlashMessage } from '@/lib/flash-message';
import { decryptContent, decryptEscrowKey, decryptFileBytes, fromBase64, unsealContentKey } from '@/lib/crypto';
import { getPrivateKey, getPublicKey } from '@/lib/secure-store';
import { generateDownloadFilename } from '@/lib/file-utils';
import { File as ExpoFile, Directory, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Animated } from 'react-native';
import { useAuth } from '@/context';

export function useSecretDetail(id: string | undefined) {
    const { t } = useTranslation();
    const { user, privateKeyHash } = useAuth();

    // --- State ---
    const [subject, setSubject] = useState<string | null>(null);
    const [createdAt, setCreatedAt] = useState<string | null>(null);
    const [updatedAt, setUpdatedAt] = useState<string | null>(null);
    const [isOwner, setIsOwner] = useState<boolean>(false);
    const [ownerEmail, setOwnerEmail] = useState<string | null>(null);
    const [decryptedContent, setDecryptedContent] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRevealed, setIsRevealed] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [recipients, setRecipients] = useState<Recipient[]>([]);
    const [isLoadingRecipients, setIsLoadingRecipients] = useState(false);
    const [recipientId, setRecipientId] = useState<string | null>(null);
    const [isDecrypting, setIsDecrypting] = useState(false);
    const [flashMessage, setFlashMessageState] = useState<{ type: string; text: string } | null>(null);
    const [secretMetadata, setSecretMetadata] = useState<Awaited<ReturnType<typeof getSecret>> | null>(null);
    const [accessRequest, setAccessRequest] = useState<AccessRequest | null>(null);
    const [decryptedFileUri, setDecryptedFileUri] = useState<string | null>(null);
    const [secretType, setSecretType] = useState<SecretType | null>(null);
    const [fileExtension, setFileExtension] = useState<string | null>(null);
    const [imageLoadFailed, setImageLoadFailed] = useState(false);
    const [pdfLoadFailed, setPdfLoadFailed] = useState(false);
    const [textLoadFailed, setTextLoadFailed] = useState(false);

    // Animation for content reveal
    const contentOpacity = useRef(new Animated.Value(0)).current;

    // Track all temp files created during this session for cleanup
    const tempFilePaths = useRef<string[]>([]);

    // Clean up ALL temp files on unmount
    useEffect(() => {
        return () => {
            for (const uri of tempFilePaths.current) {
                try { new ExpoFile(uri).delete(); } catch { /* ignore */ }
            }
        };
    }, []);

    // Cache keys to avoid multiple SecureStore reads
    const keysRef = useRef<{ privateKey: string; publicKey: string } | null>(null);

    // Load only metadata (no blob download)
    const loadMetadata = useCallback(async () => {
        if (!id) {
            setError(t('common.error'));
            setIsLoading(false);
            return;
        }

        // Handle temp IDs - secret is still being saved
        if (id.startsWith('temp-')) {
            console.log('[loadMetadata] Temp ID detected, secret still saving');
            setError(t('common.saving'));
            setIsLoading(false);
            return;
        }

        if (!user?.id) {
            setError(t('errors.UNAUTHORIZED'));
            setIsLoading(false);
            return;
        }

        if (!privateKeyHash) {
            setError(t('errors.keysNotFound'));
            setIsLoading(false);
            return;
        }

        try {
            // Cache keys if available (for later decryption)
            // Don't block on missing keys - let API determine if secret is locked
            if (!keysRef.current) {
                const privateKeyBase64 = await getPrivateKey(user.id);
                const publicKeyBase64 = await getPublicKey(user.id);
                if (privateKeyBase64 && publicKeyBase64) {
                    keysRef.current = { privateKey: privateKeyBase64, publicKey: publicKeyBase64 };
                }
            }

            // Fetch secret metadata only (no blob)
            // privateKeyHash is required for API lock detection (guarded above)
            const secret = await getSecret(id, privateKeyHash);
            setSubject(secret.subject);
            setCreatedAt(secret.createdAt);
            setUpdatedAt(secret.updatedAt);
            setIsOwner(secret.isOwner);
            setOwnerEmail(secret.ownerEmail);
            setSecretMetadata(secret); // Store for later decryption
            setSecretType(secret.type || 'text');
            setFileExtension(secret.fileExtension || null);
            console.log('[loadMetadata] secret.isOwner:', secret.isOwner, 'secret.recipientId:', secret.recipientId);
            if (secret.recipientId) {
                setRecipientId(secret.recipientId);

                // Load access request status for recipients
                try {
                    const outgoing = await getOutgoingRequests(privateKeyHash);
                    const request = outgoing.requests.find(r => r.secretRecipientId === secret.recipientId);
                    if (request) {
                        setAccessRequest(request);
                    }
                } catch (err) {
                    console.warn('[loadMetadata] Failed to load access requests:', err);
                }
            }

            // Load recipients if owner
            if (secret.isOwner) {
                setIsLoadingRecipients(true);
                try {
                    const result = await getRecipients(id, privateKeyHash);
                    setRecipients(result.recipients);
                } catch (recipientErr) {
                    console.error('Failed to load recipients:', recipientErr);
                    // Don't fail the whole view, just don't show recipients
                } finally {
                    setIsLoadingRecipients(false);
                }
            }
        } catch (err) {
            console.error('Failed to load secret metadata:', err);
            const errorMessage = err instanceof Error ? err.message : '';
            if (errorMessage.includes('SECRET_LOCKED')) {
                setError(t('secrets.lockedError'));
            } else {
                setError(t('common.error'));
            }
        } finally {
            setIsLoading(false);
        }
    }, [id, user?.id, t, privateKeyHash]);

    // Decrypt content when user taps "decrypt" - downloads blob lazily
    // Minimum 1 second animation for better UX
    const decryptAndReveal = useCallback(async () => {
        if (!id || !user?.id || !secretMetadata || !privateKeyHash) return;

        setIsDecrypting(true);
        const startTime = Date.now();

        try {
            if (!keysRef.current) {
                throw new Error('Keys not found');
            }

            const privateKey = fromBase64(keysRef.current.privateKey);
            const publicKey = fromBase64(keysRef.current.publicKey);

            let encryptedBlob!: Uint8Array;
            let contentKey!: Uint8Array;
            let contentNonce!: Uint8Array;
            // Track effective type/extension locally (state updates are async)
            let effectiveType = secretType;
            let effectiveExt = fileExtension;

            try {
            if (secretMetadata.isOwner) {
                // Owner: fetch blob directly and unseal content key
                console.log('[decrypt] Using owner path - direct blob fetch');
                encryptedBlob = await getSecretBlob(id, privateKeyHash);
                const encryptedKey = fromBase64(secretMetadata.encryptedContentKey);
                contentKey = unsealContentKey(encryptedKey, publicKey, privateKey);
                contentNonce = fromBase64(secretMetadata.contentNonce);
            } else {
                // Recipient: must use access request endpoint (requires approved request)
                console.log('[decrypt] Using recipient path - access request endpoint');
                if (!accessRequest || accessRequest.status !== 'approved') {
                    throw new Error('Access request required');
                }

                // Fetch via approved request endpoint
                const secretData = await getRequestSecret(accessRequest.id, privateKeyHash);

                // Use authoritative type/extension from download response
                if (secretData.type) {
                    effectiveType = secretData.type;
                    setSecretType(effectiveType);
                }
                if (secretData.fileExtension) {
                    effectiveExt = secretData.fileExtension;
                    setFileExtension(effectiveExt);
                }

                // Blob is already Uint8Array (binary download, no base64 conversion needed)
                encryptedBlob = secretData.encryptedBlob;
                contentNonce = fromBase64(secretData.contentNonce);

                // Decrypt escrow key using owner's publicKey
                const encryptedEscrow = fromBase64(secretData.encryptedEscrowKey);
                const ownerPublicKey = fromBase64(secretData.ownerPublicKey);
                contentKey = decryptEscrowKey(encryptedEscrow, ownerPublicKey, privateKey);
            }

            // Ensure minimum 1 second animation time for better UX
            const elapsed = Date.now() - startTime;
            const minDuration = 1000;
            if (elapsed < minDuration) {
                await new Promise(resolve => setTimeout(resolve, minDuration - elapsed));
            }

            if (effectiveType === 'file') {
                // File secret: decrypt to bytes and write to temp file
                const plainBytes = decryptFileBytes(encryptedBlob, contentNonce, contentKey);

                const ext = effectiveExt || 'dat';
                const filename = generateDownloadFilename(subject, ext);
                const secretsDir = new Directory(Paths.cache, 'secrets');
                if (!secretsDir.exists) {
                    secretsDir.create();
                }
                const tempFile = new ExpoFile(secretsDir, filename);
                tempFile.write(plainBytes);

                tempFilePaths.current.push(tempFile.uri);
                setDecryptedFileUri(tempFile.uri);
            } else {
                // Text secret: existing behavior
                const plaintext = decryptContent(encryptedBlob, contentNonce, contentKey);
                setDecryptedContent(plaintext);
            }

            setIsRevealed(true);
            // Animate content fade in
            contentOpacity.setValue(0);
            Animated.timing(contentOpacity, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }).start();
            } finally {
                contentKey?.fill(0);
                privateKey.fill(0);
            }
        } catch (err) {
            console.warn('Failed to decrypt secret:', err);
            if (err instanceof Error) {
                const msg = err.message.toLowerCase();
                if (msg.includes('decrypt') || msg.includes('seal') || msg.includes('box')) {
                    setError(t('secrets.decryptError'));
                } else if (msg.includes('access request required')) {
                    setError(t('secrets.accessRequired'));
                } else {
                    setError(t('common.error'));
                }
            }
        } finally {
            setIsDecrypting(false);
        }
    }, [id, user?.id, secretMetadata, accessRequest, t, privateKeyHash, secretType, fileExtension, subject]);

    const handleExportFile = useCallback(async () => {
        if (!decryptedFileUri) return;
        try {
            if (!await Sharing.isAvailableAsync()) {
                Alert.alert(t('common.error'));
                return;
            }
            await Sharing.shareAsync(decryptedFileUri);
        } catch {
            Alert.alert(t('common.error'));
        }
    }, [decryptedFileUri, t]);

    const handleExportText = useCallback(async () => {
        if (!decryptedContent) return;
        try {
            if (!await Sharing.isAvailableAsync()) {
                Alert.alert(t('common.error'));
                return;
            }
            const exportDir = new Directory(Paths.cache, 'exports');
            if (!exportDir.exists) {
                exportDir.create();
            }
            const tempFile = new ExpoFile(exportDir, `export-${Date.now()}.txt`);
            tempFile.write(new TextEncoder().encode(decryptedContent));
            tempFilePaths.current.push(tempFile.uri);
            await Sharing.shareAsync(tempFile.uri);
        } catch {
            Alert.alert(t('common.error'));
        }
    }, [decryptedContent, t]);

    useFocusEffect(
        useCallback(() => {
            // Check for flash messages (e.g., from add-recipient success)
            const flash = consumeFlashMessage();
            if (flash) {
                setFlashMessageState(flash);
                setTimeout(() => setFlashMessageState(null), 4000);
            }

            // Clear revealed state on focus - forces fresh metadata fetch
            // This is important after edit, which re-encrypts with new keys
            setIsRevealed(false);
            setDecryptedContent(null);
            setDecryptedFileUri(null);
            setSecretType(null);
            setFileExtension(null);
            setImageLoadFailed(false);
            setPdfLoadFailed(false);
            setTextLoadFailed(false);

            // Clean up temp files from previous reveal cycle
            for (const uri of tempFilePaths.current) {
                try { new ExpoFile(uri).delete(); } catch { /* ignore */ }
            }
            tempFilePaths.current = [];
            setSecretMetadata(null);
            setError(null);
            keysRef.current = null;
            loadMetadata();
        }, [loadMetadata])
    );

    return {
        // Data state
        subject,
        createdAt,
        updatedAt,
        isOwner,
        ownerEmail,
        secretMetadata,
        secretType,
        fileExtension,

        // Decryption state
        decryptedContent,
        decryptedFileUri,
        isRevealed,
        isDecrypting,
        contentOpacity,

        // File preview error state
        imageLoadFailed,
        pdfLoadFailed,
        textLoadFailed,
        setImageLoadFailed,
        setPdfLoadFailed,
        setTextLoadFailed,

        // Loading / error state
        isLoading,
        error,
        setError,

        // Access request state (recipient view)
        accessRequest,
        setAccessRequest,
        recipientId,

        // Recipients state (owner view)
        recipients,
        setRecipients,
        isLoadingRecipients,

        // Flash message
        flashMessage,
        setFlashMessageState,

        // Actions
        decryptAndReveal,
        handleExportFile,
        handleExportText,
    };
}
