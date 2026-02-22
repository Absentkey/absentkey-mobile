/**
 * File type utilities — icon mapping and subject generation for file secrets.
 */

type IoniconsName = 'document' | 'image' | 'film' | 'musical-notes' | 'code-slash' | 'archive' | 'document-text';

interface FileTypeInfo {
    icon: IoniconsName;
    color: string;
    bgColor: string;
}

const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'heic', 'heif', 'tiff'];
const VIDEO_EXTENSIONS = ['mp4', 'mov', 'avi', 'mkv', 'webm', 'flv', 'm4v'];
const AUDIO_EXTENSIONS = ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a', 'wma'];
const CODE_EXTENSIONS = ['json', 'xml', 'html', 'css', 'js', 'ts', 'py', 'rb', 'java', 'c', 'cpp', 'h', 'swift', 'kt', 'go', 'rs', 'sql', 'yaml', 'yml', 'toml', 'ini', 'cfg', 'sh', 'bat'];
const ARCHIVE_EXTENSIONS = ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'dmg', 'iso'];
const DOCUMENT_EXTENSIONS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'odt', 'ods', 'odp', 'txt', 'rtf', 'csv', 'md'];

export function getFileTypeInfo(extension: string | null | undefined): FileTypeInfo {
    if (!extension) {
        return { icon: 'document', color: '#6B7280', bgColor: '#F3F4F6' };
    }
    const ext = extension.toLowerCase();
    if (ext === 'pdf') return { icon: 'document-text', color: '#EF4444', bgColor: '#FEE2E2' };
    if (IMAGE_EXTENSIONS.includes(ext)) return { icon: 'image', color: '#8B5CF6', bgColor: '#EDE9FE' };
    if (VIDEO_EXTENSIONS.includes(ext)) return { icon: 'film', color: '#EC4899', bgColor: '#FCE7F3' };
    if (AUDIO_EXTENSIONS.includes(ext)) return { icon: 'musical-notes', color: '#F59E0B', bgColor: '#FEF3C7' };
    if (CODE_EXTENSIONS.includes(ext)) return { icon: 'code-slash', color: '#10B981', bgColor: '#D1FAE5' };
    if (ARCHIVE_EXTENSIONS.includes(ext)) return { icon: 'archive', color: '#F97316', bgColor: '#FFEDD5' };
    if (DOCUMENT_EXTENSIONS.includes(ext)) return { icon: 'document-text', color: '#3B82F6', bgColor: '#DBEAFE' };
    return { icon: 'document', color: '#6B7280', bgColor: '#F3F4F6' };
}

export function isImageExtension(extension: string | null | undefined): boolean {
    if (!extension) return false;
    return IMAGE_EXTENSIONS.includes(extension.toLowerCase());
}

const TEXT_PREVIEWABLE_EXTENSIONS = [
    // Plain text
    'txt', 'csv', 'md', 'log',
    // Code
    ...CODE_EXTENSIONS,
    // Config
    'env', 'gitignore', 'dockerfile',
];

export function isTextPreviewableExtension(extension: string | null | undefined): boolean {
    if (!extension) return false;
    return TEXT_PREVIEWABLE_EXTENSIONS.includes(extension.toLowerCase());
}

export type PreviewType = 'image' | 'pdf' | 'text' | 'fallback';

/**
 * Determine which preview component to use for a file, respecting the
 * fallback chain: image → PDF → text → fallback.
 *
 * The `failed` flags indicate that a previous preview attempt errored,
 * so we skip that type and try the next one.
 */
export function getFilePreviewType(
    extension: string | null | undefined,
    failed: { image?: boolean; pdf?: boolean; text?: boolean } = {},
): PreviewType {
    if (isImageExtension(extension) && !failed.image) return 'image';
    if (extension?.toLowerCase() === 'pdf' && !failed.pdf) return 'pdf';
    if (isTextPreviewableExtension(extension) && !failed.text) return 'text';
    return 'fallback';
}

export function getFileExtension(filename: string): string {
    const parts = filename.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : 'dat';
}

export function generateDownloadFilename(subject: string | null | undefined, extension: string): string {
    // Sanitize extension: strip non-alphanumeric chars to prevent path traversal
    const safeExt = extension.replace(/[^a-zA-Z0-9]/g, '') || 'bin';
    if (subject) {
        const sanitized = subject.replace(/[/\\:*?"<>|]/g, '_').trim();
        return `${sanitized}.${safeExt}`;
    }
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}`;
    return `absentkey-download-${timestamp}.${safeExt}`;
}
