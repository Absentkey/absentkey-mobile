type IoniconsName =
  | "document"
  | "image"
  | "film"
  | "musical-notes"
  | "code-slash"
  | "archive"
  | "document-text";
interface FileTypeInfo {
  icon: IoniconsName;
}
const IMAGE_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "gif",
  "webp",
  "svg",
  "bmp",
  "heic",
  "heif",
  "tiff",
];
const VIDEO_EXTENSIONS = ["mp4", "mov", "avi", "mkv", "webm", "flv", "m4v"];
const AUDIO_EXTENSIONS = ["mp3", "wav", "aac", "flac", "ogg", "m4a", "wma"];
const CODE_EXTENSIONS = [
  "json",
  "xml",
  "html",
  "css",
  "js",
  "ts",
  "py",
  "rb",
  "java",
  "c",
  "cpp",
  "h",
  "swift",
  "kt",
  "go",
  "rs",
  "sql",
  "yaml",
  "yml",
  "toml",
  "ini",
  "cfg",
  "sh",
  "bat",
];
const ARCHIVE_EXTENSIONS = [
  "zip",
  "rar",
  "7z",
  "tar",
  "gz",
  "bz2",
  "xz",
  "dmg",
  "iso",
];
const DOCUMENT_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "odt",
  "ods",
  "odp",
  "txt",
  "rtf",
  "csv",
  "md",
];
export function getFileTypeInfo(extension: string | null): FileTypeInfo {
  if (!extension)
    return {
      icon: "document",
    };
  const ext = extension.toLowerCase();
  if (ext === "pdf")
    return {
      icon: "document-text",
    };
  if (IMAGE_EXTENSIONS.includes(ext))
    return {
      icon: "image",
    };
  if (VIDEO_EXTENSIONS.includes(ext))
    return {
      icon: "film",
    };
  if (AUDIO_EXTENSIONS.includes(ext))
    return {
      icon: "musical-notes",
    };
  if (CODE_EXTENSIONS.includes(ext))
    return {
      icon: "code-slash",
    };
  if (ARCHIVE_EXTENSIONS.includes(ext))
    return {
      icon: "archive",
    };
  if (DOCUMENT_EXTENSIONS.includes(ext))
    return {
      icon: "document-text",
    };
  return {
    icon: "document",
  };
}
export function isImageExtension(extension: string | null): boolean {
  if (!extension) return false;
  return IMAGE_EXTENSIONS.includes(extension.toLowerCase());
}
const TEXT_PREVIEWABLE_EXTENSIONS = [
  "txt",
  "csv",
  "md",
  "log",
  ...CODE_EXTENSIONS,
  "env",
  "gitignore",
  "dockerfile",
];
export function isTextPreviewableExtension(extension: string | null): boolean {
  if (!extension) return false;
  return TEXT_PREVIEWABLE_EXTENSIONS.includes(extension.toLowerCase());
}
export type PreviewType = "image" | "video" | "pdf" | "text" | "fallback";
export function getFilePreviewType(
  extension: string | null,
  failed = false,
): PreviewType {
  if (!extension) return "fallback";
  const ext = extension.toLowerCase();
  if (IMAGE_EXTENSIONS.includes(ext)) return failed ? "fallback" : "image";
  if (VIDEO_EXTENSIONS.includes(ext)) return failed ? "fallback" : "video";
  if (ext === "pdf") return failed ? "fallback" : "pdf";
  if (TEXT_PREVIEWABLE_EXTENSIONS.includes(ext))
    return failed ? "fallback" : "text";
  return "fallback";
}
export function getFileExtension(filename: string): string {
  const parts = filename.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "dat";
}
export function generateDownloadFilename(
  subject: string | null,
  extension: string,
): string {
  const safeExt = extension.replace(/[^a-zA-Z0-9]/g, "") || "bin";
  if (subject) {
    const sanitized = subject.replace(/[/\\:*?"<>|]/g, "_").trim();
    return `${sanitized}.${safeExt}`;
  }
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, "0");
  const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}`;
  return `absentkey-download-${timestamp}.${safeExt}`;
}
