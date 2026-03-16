const { withMainActivity } = require('@expo/config-plugins');

/**
 * Fixes Android cold-start share intent SecurityException.
 *
 * Problem: expo-share-intent defers reading content:// URIs to a background
 * thread (AsyncFunction). By that time the temporary URI read permission
 * granted by Android has expired → SecurityException.
 *
 * Fix: Override MainActivity.onCreate() to copy the shared file to local
 * cache *immediately* (while permission is still valid), write metadata to
 * a JSON file, and neutralize the intent so the library doesn't try to
 * process the expired URI. The JS layer reads the cached metadata on mount.
 *
 * Warm-start (app already open) is unaffected — the library's OnNewIntent
 * handler processes the intent synchronously while permission is valid.
 */
function withShareIntentFix(config) {
  return withMainActivity(config, (config) => {
    let contents = config.modResults.contents;

    // ── 1. Add imports ──────────────────────────────────────────────────
    const importAnchor = 'import android.os.Bundle';
    const newImports = [
      'import android.content.Intent',
      'import android.net.Uri',
      'import android.os.Build',
      'import android.provider.OpenableColumns',
      'import android.util.Log',
      'import android.webkit.MimeTypeMap',
      'import java.io.File',
      'import java.io.FileOutputStream',
      'import org.json.JSONObject',
    ]
      .filter((imp) => !contents.includes(imp))
      .join('\n');

    if (newImports) {
      contents = contents.replace(importAnchor, `${importAnchor}\n${newImports}`);
    }

    // ── 2. Inject caching call before super.onCreate() ──────────────────
    // SDK 55 passes `null` to super.onCreate(), older SDKs pass `savedInstanceState`.
    // Match either variant with a regex.
    contents = contents.replace(
      /super\.onCreate\((savedInstanceState|null)\)/,
      [
        '// [ShareIntentFix] Cache shared files while URI permission is valid',
        '        if (intent?.action == Intent.ACTION_SEND || intent?.action == Intent.ACTION_SEND_MULTIPLE) {',
        '            cacheShareIntentToLocal()',
        '        }',
        '        super.onCreate($1)',
      ].join('\n        ')
    );

    // ── 3. Add helper method before final closing brace ─────────────────
    const helperMethod = `
    // ── ShareIntentFix ──────────────────────────────────────────────────
    // Copies the shared content:// file to local cache during onCreate
    // (while the temporary URI read permission is still valid) and writes
    // metadata to a JSON file. JS reads this on cold start.
    private fun cacheShareIntentToLocal() {
        val uri: Uri? = when (intent?.action) {
            Intent.ACTION_SEND -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    intent.getParcelableExtra(Intent.EXTRA_STREAM, Uri::class.java)
                } else {
                    @Suppress("DEPRECATION")
                    intent.getParcelableExtra(Intent.EXTRA_STREAM) as? Uri
                }
            }
            Intent.ACTION_SEND_MULTIPLE -> {
                val uris = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM, Uri::class.java)
                } else {
                    @Suppress("DEPRECATION")
                    intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM)
                }
                uris?.firstOrNull()
            }
            else -> null
        }
        if (uri == null || uri.scheme != "content") return

        try {
            val resolver = contentResolver

            // Read metadata while permission is valid
            var fileName: String? = null
            var fileSize: Long? = null
            resolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE), null, null, null)?.use { cursor ->
                if (cursor.moveToFirst()) {
                    val nameIdx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                    val sizeIdx = cursor.getColumnIndex(OpenableColumns.SIZE)
                    if (nameIdx >= 0) fileName = cursor.getString(nameIdx)
                    if (sizeIdx >= 0 && !cursor.isNull(sizeIdx)) fileSize = cursor.getLong(sizeIdx)
                }
            }

            val mimeType = resolver.getType(uri)

            // Fallback filename
            if (fileName == null) {
                val ext = MimeTypeMap.getSingleton().getExtensionFromMimeType(mimeType)
                fileName = "shared_${"$"}{System.currentTimeMillis()}${"$"}{if (ext != null) ".$ext" else ""}"
            }

            // Copy file to cache
            val dir = File(cacheDir, "share_intent_cache")
            dir.mkdirs()
            dir.listFiles()?.forEach { it.delete() } // clean previous

            val targetFile = File(dir, fileName!!)
            resolver.openInputStream(uri)?.use { input ->
                FileOutputStream(targetFile).use { output ->
                    input.copyTo(output)
                }
            } ?: return // stream unavailable — bail without neutralizing

            if (fileSize == null) fileSize = targetFile.length()

            // Write metadata JSON for JS to consume
            File(dir, "metadata.json").writeText(
                JSONObject().apply {
                    put("filePath", android.net.Uri.fromFile(targetFile).toString())
                    put("fileName", fileName)
                    put("fileSize", fileSize)
                    put("mimeType", mimeType ?: "application/octet-stream")
                    put("timestamp", System.currentTimeMillis())
                }.toString()
            )

            // Replace the entire intent so expo-share-intent sees a clean MAIN intent.
            // Field-by-field clearing isn't enough — the library may read from
            // intent.data, clipData, or extras independently.
            setIntent(Intent(Intent.ACTION_MAIN))

            Log.d("ShareIntentFix", "Cached: $fileName ($fileSize bytes)")
        } catch (e: Exception) {
            Log.e("ShareIntentFix", "Failed to cache share intent: ${"$"}{e.message}", e)
            // Don't neutralize — let the library try (may still fail)
        }
    }
`;

    const lastBrace = contents.lastIndexOf('}');
    contents = contents.slice(0, lastBrace) + helperMethod + '\n}\n';

    config.modResults.contents = contents;
    return config;
  });
}

module.exports = withShareIntentFix;
