import { pb } from "./pocketbase"
import { mediaUrl, pbFileUrl } from "./media"
import { invalidateAllCmsCaches } from "./cmsCache"
import { createZip, readZip, type ZipInputEntry } from "./zip"

export interface ServerBackupFile {
  key: string
  size: number
  modified: string
}

export interface DiscoveredCollection {
  id: string
  name: string
  type: string
  fileFields: string[]
  allFields: string[]
  isAnalytics: boolean
}

export interface BackupCollectionPayload {
  fileFields: string[]
  records: Record<string, any>[]
}

export interface BackupManifest {
  version: number
  app: string
  createdAt: string
  includeObjectStorage: boolean
  includeAnalytics: boolean
  collections: Record<string, { count: number; fileFields: string[] }>
  pbFilesCount: number
  externalMediaCount: number
  warnings: string[]
}

export interface BackupDatabasePayload {
  manifest: BackupManifest
  collections: Record<string, BackupCollectionPayload>
}

export interface ParsedBackupBundle {
  format: "zip" | "json"
  filename: string
  manifest: BackupManifest
  collections: Record<string, BackupCollectionPayload>
  files: Record<string, Uint8Array>
}

export interface ImportOptions {
  mode: "upsert" | "replace"
  selectedCollections: string[]
  restoreObjectStorage: boolean
}

export interface ImportResult {
  collectionsProcessed: number
  created: number
  updated: number
  deleted: number
  mediaRestored: number
  warnings: string[]
}

const ANALYTICS_COLLECTION_NAMES = new Set(["page_views", "suggestions", "visitor_analytics"])
const SYSTEM_SKIP_FIELDS = new Set([
  "id",
  "created",
  "updated",
  "collectionId",
  "collectionName",
  "expand",
])

const PREFERRED_ORDER = [
  "site_settings",
  "products",
  "pricing_plans",
  "testimonials",
  "faqs",
  "team_members",
  "blog_posts",
  "videos",
  "feature_pages",
  "product_highlights",
  "legal_pages",
  "suggestions",
  "page_views",
]

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B"
  const units = ["B", "KB", "MB", "GB"]
  let idx = 0
  let val = bytes
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024
    idx++
  }
  return `${val >= 10 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`
}

export async function discoverCollections(): Promise<DiscoveredCollection[]> {
  const cols = await pb.collections.getFullList({ requestKey: null })
  const baseCols = (cols as any[])
    .filter((c) => c && c.type !== "view" && !c.system && c.name !== "users")
    .map((c) => {
      const schema: any[] = Array.isArray(c.schema) ? c.schema : []
      return {
        id: String(c.id),
        name: String(c.name),
        type: String(c.type || "base"),
        fileFields: schema.filter((f) => f.type === "file").map((f) => String(f.name)),
        allFields: schema.map((f) => String(f.name)),
        isAnalytics: ANALYTICS_COLLECTION_NAMES.has(String(c.name)),
      }
    })

  return baseCols.sort((a, b) => {
    const ia = PREFERRED_ORDER.indexOf(a.name)
    const ib = PREFERRED_ORDER.indexOf(b.name)
    if (ia >= 0 && ib >= 0) return ia - ib
    if (ia >= 0) return -1
    if (ib >= 0) return 1
    return a.name.localeCompare(b.name)
  })
}

function collectExternalMediaPaths(record: Record<string, any>): string[] {
  const paths = new Set<string>()
  const directPathKeys = [
    "logo_path",
    "about_image_path",
    "produk_banner_image_path",
    "cover_image_path",
    "image_path",
  ]

  for (const key of directPathKeys) {
    const v = record[key]
    if (typeof v === "string" && v.trim()) paths.add(v.trim())
  }

  if (typeof record.partner_logos_path === "string" && record.partner_logos_path.trim()) {
    record.partner_logos_path
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((p) => paths.add(p))
  }

  // Periksa JSON array seperti my_tim_members, dari_kami_items, feedback_items
  const jsonKeys = ["my_tim_members", "dari_kami_items", "feedback_items"]
  for (const key of jsonKeys) {
    let val = record[key]
    if (typeof val === "string") {
      try {
        val = JSON.parse(val)
      } catch {
        val = null
      }
    }
    if (Array.isArray(val)) {
      for (const item of val) {
        if (item && typeof item.image_path === "string" && item.image_path.trim()) {
          paths.add(item.image_path.trim())
        }
      }
    }
  }

  return Array.from(paths)
}

async function fetchBinarySafe(
  url: string,
  timeoutMs = 15000,
  outerSignal?: AbortSignal,
): Promise<Uint8Array | null> {
  if (!url) return null
  if (outerSignal?.aborted) {
    throw new DOMException("Proses dibatalkan oleh pengguna.", "AbortError")
  }
  const controller = new AbortController()
  const onOuterAbort = () => controller.abort()
  outerSignal?.addEventListener("abort", onOuterAbort, { once: true })
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) return null
    const buf = await res.arrayBuffer()
    return new Uint8Array(buf)
  } catch (err: any) {
    if (outerSignal?.aborted) {
      throw new DOMException("Proses dibatalkan oleh pengguna.", "AbortError")
    }
    return null
  } finally {
    globalThis.clearTimeout(timer)
    outerSignal?.removeEventListener("abort", onOuterAbort)
  }
}

export interface ExportOptions {
  format: "zip" | "json"
  includeObjectStorage: boolean
  includeAnalytics: boolean
  signal?: AbortSignal
}

interface MediaDownloadTask {
  kind: "pb" | "media"
  url: string
  zipPath: string
  warnLabel: string
}

export async function exportPortableBackup(
  options: ExportOptions,
  onProgress?: (message: string, percent: number) => void,
): Promise<{ blob: Blob; filename: string; manifest: BackupManifest }> {
  const throwIfAborted = () => {
    if (options.signal?.aborted) {
      throw new DOMException("Proses backup dibatalkan.", "AbortError")
    }
  }

  onProgress?.("Memeriksa skema koleksi PocketBase...", 5)
  throwIfAborted()
  const discovered = await discoverCollections()
  const targetCols = discovered.filter(
    (c) => options.includeAnalytics || !c.isAnalytics,
  )

  const collectionsPayload: Record<string, BackupCollectionPayload> = {}
  const collectionSummary: Record<string, { count: number; fileFields: string[] }> = {}
  const zipEntries: ZipInputEntry[] = []
  const mediaTasks: MediaDownloadTask[] = []
  const warnings: string[] = []
  const queuedExternal = new Set<string>()

  let pbFilesCount = 0
  let externalMediaCount = 0

  const fetchStageMax = options.format === "json" ? 80 : 65

  for (let i = 0; i < targetCols.length; i++) {
    throwIfAborted()
    const col = targetCols[i]
    const pct = 10 + Math.round(((i + 1) / Math.max(1, targetCols.length)) * (fetchStageMax - 10))
    onProgress?.(`Mengambil data koleksi "${col.name}"...`, pct)

    const records = await pb.collection(col.name).getFullList({ requestKey: null })
    const cleanRecords = records.map((rec) => {
      const obj: Record<string, any> = {}
      for (const [k, v] of Object.entries(rec)) {
        if (k === "expand") continue
        obj[k] = v
      }
      return obj
    })

    collectionsPayload[col.name] = {
      fileFields: col.fileFields,
      records: cleanRecords,
    }
    collectionSummary[col.name] = {
      count: cleanRecords.length,
      fileFields: col.fileFields,
    }

    if (options.format === "zip" && options.includeObjectStorage) {
      for (const rec of records as any[]) {
        for (const field of col.fileFields) {
          const val = rec[field]
          const filenames = Array.isArray(val) ? val : val ? [val] : []
          for (const fname of filenames) {
            if (typeof fname !== "string" || !fname) continue
            const fileUrl = pbFileUrl(rec, fname)
            if (!fileUrl) continue
            mediaTasks.push({
              kind: "pb",
              url: fileUrl,
              zipPath: `object-storage/pb/${col.name}/${rec.id}/${fname}`,
              warnLabel: `Gagal mengunduh file storage "${col.name}/${rec.id}/${fname}".`,
            })
          }
        }

        const extPaths = collectExternalMediaPaths(rec)
        for (const relPath of extPaths) {
          if (queuedExternal.has(relPath)) continue
          queuedExternal.add(relPath)
          const resolvedUrl = mediaUrl(relPath)
          if (!resolvedUrl || resolvedUrl.startsWith("/")) continue
          const safeZipRel = relPath.replace(/^https?:\/\/[^/]+\//i, "").replace(/^\/+/, "")
          mediaTasks.push({
            kind: "media",
            url: resolvedUrl,
            zipPath: `object-storage/media/${safeZipRel}`,
            warnLabel: `Media eksternal "${relPath}" dilewati (tidak dapat diakses / CORS).`,
          })
        }
      }
    }
  }

  if (options.format === "zip" && options.includeObjectStorage && mediaTasks.length > 0) {
    for (let i = 0; i < mediaTasks.length; i++) {
      throwIfAborted()
      const task = mediaTasks[i]
      const pct = 65 + Math.round(((i + 1) / mediaTasks.length) * 20)
      onProgress?.(`Mengunduh file Object Storage (${i + 1}/${mediaTasks.length})...`, pct)
      const bytes = await fetchBinarySafe(task.url, 15000, options.signal)
      if (bytes) {
        zipEntries.push({ path: task.zipPath, data: bytes })
        if (task.kind === "pb") pbFilesCount++
        else externalMediaCount++
      } else {
        warnings.push(task.warnLabel)
      }
    }
  }

  throwIfAborted()

  const manifest: BackupManifest = {
    version: 1,
    app: "spontan-jualan",
    createdAt: new Date().toISOString(),
    includeObjectStorage: options.format === "zip" && options.includeObjectStorage,
    includeAnalytics: options.includeAnalytics,
    collections: collectionSummary,
    pbFilesCount,
    externalMediaCount,
    warnings,
  }

  const dbPayload: BackupDatabasePayload = {
    manifest,
    collections: collectionsPayload,
  }

  const stamp = new Date()
    .toISOString()
    .replace(/[:T]/g, "-")
    .slice(0, 16)

  if (options.format === "json") {
    onProgress?.("Menyusun file JSON database...", 92)
    await new Promise((r) => globalThis.setTimeout(r, 0))
    throwIfAborted()
    const blob = new Blob([JSON.stringify(dbPayload, null, 2)], {
      type: "application/json",
    })
    onProgress?.("Backup JSON siap diunduh.", 100)
    return {
      blob,
      filename: `spontan-database-${stamp}.json`,
      manifest,
    }
  }

  onProgress?.("Mengemas database & file object storage ke arsip ZIP...", 85)
  await new Promise((r) => globalThis.setTimeout(r, 0))
  throwIfAborted()
  zipEntries.unshift(
    { path: "manifest.json", data: JSON.stringify(manifest, null, 2) },
    { path: "database.json", data: JSON.stringify(dbPayload, null, 2) },
  )
  const blob = await createZip(zipEntries, (done, total) => {
    const zipPct = 85 + Math.round((done / Math.max(1, total)) * 14)
    onProgress?.(`Mengemas arsip ZIP (${done}/${total} file)...`, zipPct)
  })
  onProgress?.("Paket backup ZIP siap diunduh.", 100)

  return {
    blob,
    filename: `spontan-backup-${stamp}.zip`,
    manifest,
  }
}

export async function inspectBackupFile(file: File): Promise<ParsedBackupBundle> {
  const lower = file.name.toLowerCase()
  if (lower.endsWith(".zip")) {
    const buf = await file.arrayBuffer()
    const entries = await readZip(buf)
    const dbBytes = entries["database.json"]
    if (!dbBytes) {
      throw new Error(
        "File ZIP ini bukan Paket Backup SpontanJualan (database.json tidak ditemukan). Jika ini snapshot server PocketBase, gunakan panel Restore Snapshot Server di bawah.",
      )
    }
    const dbText = new TextDecoder().decode(dbBytes)
    const parsed = JSON.parse(dbText) as BackupDatabasePayload
    if (!parsed || typeof parsed !== "object" || !parsed.collections) {
      throw new Error("Format database.json di dalam arsip ZIP tidak valid.")
    }

    const files: Record<string, Uint8Array> = {}
    for (const [k, v] of Object.entries(entries)) {
      if (k.startsWith("object-storage/")) {
        files[k] = v
      }
    }

    const manifest: BackupManifest = parsed.manifest || {
      version: 1,
      app: "spontan-jualan",
      createdAt: new Date(file.lastModified).toISOString(),
      includeObjectStorage: Object.keys(files).length > 0,
      includeAnalytics: Boolean(parsed.collections.page_views || parsed.collections.suggestions),
      collections: Object.fromEntries(
        Object.entries(parsed.collections).map(([k, v]) => [
          k,
          { count: v.records?.length || 0, fileFields: v.fileFields || [] },
        ]),
      ),
      pbFilesCount: Object.keys(files).filter((k) => k.startsWith("object-storage/pb/")).length,
      externalMediaCount: Object.keys(files).filter((k) =>
        k.startsWith("object-storage/media/"),
      ).length,
      warnings: [],
    }

    return {
      format: "zip",
      filename: file.name,
      manifest,
      collections: parsed.collections,
      files,
    }
  }

  if (lower.endsWith(".json")) {
    const text = await file.text()
    const parsed = JSON.parse(text) as BackupDatabasePayload
    if (!parsed || typeof parsed !== "object" || !parsed.collections) {
      throw new Error("Format file JSON backup tidak valid (properti collections tidak ada).")
    }
    const manifest: BackupManifest = parsed.manifest || {
      version: 1,
      app: "spontan-jualan",
      createdAt: new Date(file.lastModified).toISOString(),
      includeObjectStorage: false,
      includeAnalytics: Boolean(parsed.collections.page_views || parsed.collections.suggestions),
      collections: Object.fromEntries(
        Object.entries(parsed.collections).map(([k, v]) => [
          k,
          { count: v.records?.length || 0, fileFields: v.fileFields || [] },
        ]),
      ),
      pbFilesCount: 0,
      externalMediaCount: 0,
      warnings: [],
    }
    return {
      format: "json",
      filename: file.name,
      manifest,
      collections: parsed.collections,
      files: {},
    }
  }

  throw new Error("Format file tidak didukung. Pilih file .zip atau .json.")
}

function buildRecordPayload(
  col: DiscoveredCollection,
  rawRecord: Record<string, any>,
  bundleFiles: Record<string, Uint8Array>,
  restoreObjectStorage: boolean,
  isCreate: boolean,
  existingRecord?: Record<string, any>,
): { body: FormData | Record<string, any>; uploadedFiles: number } {
  const allowed = new Set(col.allFields)
  const fileFieldSet = new Set(col.fileFields)
  const formData = new FormData()
  let usesFormData = false
  let uploadedFiles = 0

  const plainBody: Record<string, any> = {}
  if (isCreate && typeof rawRecord.id === "string" && /^[a-z0-9]{15}$/i.test(rawRecord.id)) {
    plainBody.id = rawRecord.id
    formData.append("id", rawRecord.id)
  }

  for (const [key, val] of Object.entries(rawRecord)) {
    if (SYSTEM_SKIP_FIELDS.has(key) || !allowed.has(key)) continue
    if (val === undefined || val === null) continue

    if (fileFieldSet.has(key)) {
      if (!restoreObjectStorage) continue
      const names = Array.isArray(val) ? val : val ? [val] : []
      let appendedForField = false
      for (const fname of names) {
        if (typeof fname !== "string" || !fname) continue
        const zipKey = `object-storage/pb/${col.name}/${rawRecord.id}/${fname}`
        const bytes = bundleFiles[zipKey]
        if (bytes) {
          const copy = new Uint8Array(bytes.byteLength)
          copy.set(bytes)
          const fileObj = new File([copy.buffer], fname)
          formData.append(key, fileObj)
          usesFormData = true
          appendedForField = true
          uploadedFiles++
        }
      }
      if (!appendedForField && names.length === 0) {
        plainBody[key] = Array.isArray(val) ? [] : ""
        if (Array.isArray(existingRecord?.[key]) && existingRecord[key].length > 0) {
          for (const oldName of existingRecord[key]) {
            if (typeof oldName === "string" && oldName) {
              formData.append(`${key}-`, oldName)
            }
          }
          usesFormData = true
        }
      } else if (
        appendedForField &&
        Array.isArray(existingRecord?.[key]) &&
        existingRecord[key].length > 0
      ) {
        for (const oldName of existingRecord[key]) {
          if (typeof oldName === "string" && oldName) {
            formData.append(`${key}-`, oldName)
          }
        }
      }
      continue
    }

    if (typeof val === "object") {
      const jsonStr = JSON.stringify(val)
      plainBody[key] = val
      formData.append(key, jsonStr)
    } else {
      plainBody[key] = val
      formData.append(key, String(val))
    }
  }

  return {
    body: usesFormData ? formData : plainBody,
    uploadedFiles,
  }
}

export async function importPortableBackup(
  bundle: ParsedBackupBundle,
  options: ImportOptions,
  onProgress?: (message: string, percent: number) => void,
): Promise<ImportResult> {
  onProgress?.("Memeriksa skema koleksi tujuan...", 5)
  const targetCols = await discoverCollections()
  const colMap = new Map(targetCols.map((c) => [c.name, c]))

  const colNames = options.selectedCollections.filter((name) => Boolean(bundle.collections[name]))
  const result: ImportResult = {
    collectionsProcessed: 0,
    created: 0,
    updated: 0,
    deleted: 0,
    mediaRestored: 0,
    warnings: [],
  }

  for (let i = 0; i < colNames.length; i++) {
    const colName = colNames[i]
    const targetCol = colMap.get(colName)
    if (!targetCol) {
      result.warnings.push(`Koleksi "${colName}" tidak ditemukan di database tujuan, dilewati.`)
      continue
    }

    const sourceRecords = bundle.collections[colName]?.records || []
    const basePct = 10 + Math.round((i / Math.max(1, colNames.length)) * 85)
    onProgress?.(`Mengimpor koleksi "${colName}" (${sourceRecords.length} data)...`, basePct)

    const existingRecords = await pb
      .collection(colName)
      .getFullList({ requestKey: null })
      .catch(() => [] as any[])

    // Site settings adalah singleton — selalu update record pertama yang ada
    if (colName === "site_settings") {
      const firstSource = sourceRecords[0]
      if (!firstSource) {
        result.collectionsProcessed++
        continue
      }
      const existingSingleton = existingRecords[0]
      if (existingSingleton) {
        const { body, uploadedFiles } = buildRecordPayload(
          targetCol,
          firstSource,
          bundle.files,
          options.restoreObjectStorage,
          false,
          existingSingleton,
        )
        await pb.collection("site_settings").update(existingSingleton.id, body, {
          requestKey: null,
        })
        result.updated++
        result.mediaRestored += uploadedFiles
      } else {
        const { body, uploadedFiles } = buildRecordPayload(
          targetCol,
          firstSource,
          bundle.files,
          options.restoreObjectStorage,
          true,
        )
        await pb.collection("site_settings").create(body, { requestKey: null })
        result.created++
        result.mediaRestored += uploadedFiles
      }
      result.collectionsProcessed++
      continue
    }

    // Mode replace: hapus record lama sebelum import ulang
    if (options.mode === "replace") {
      for (const oldRec of existingRecords) {
        try {
          await pb.collection(colName).delete(oldRec.id, { requestKey: null })
          result.deleted++
        } catch (err: any) {
          result.warnings.push(
            `Gagal menghapus data lama "${colName}/${oldRec.id}": ${err?.message || "error"}`,
          )
        }
      }
    }

    const existingById = new Map(existingRecords.map((r) => [r.id, r]))
    const existingBySlug = new Map(
      existingRecords.filter((r) => Boolean(r.slug)).map((r) => [String(r.slug), r]),
    )

    for (const rec of sourceRecords) {
      const matched =
        options.mode === "upsert"
          ? existingById.get(rec.id) || (rec.slug ? existingBySlug.get(String(rec.slug)) : null)
          : null

      try {
        if (matched) {
          const { body, uploadedFiles } = buildRecordPayload(
            targetCol,
            rec,
            bundle.files,
            options.restoreObjectStorage,
            false,
            matched,
          )
          await pb.collection(colName).update(matched.id, body, { requestKey: null })
          result.updated++
          result.mediaRestored += uploadedFiles
        } else {
          const { body, uploadedFiles } = buildRecordPayload(
            targetCol,
            rec,
            bundle.files,
            options.restoreObjectStorage,
            true,
          )
          await pb.collection(colName).create(body, { requestKey: null })
          result.created++
          result.mediaRestored += uploadedFiles
        }
      } catch (err: any) {
        result.warnings.push(
          `Gagal mengimpor item "${colName}/${rec.id || rec.slug || "?"}": ${err?.message || "error"}`,
        )
      }
    }

    result.collectionsProcessed++
  }

  onProgress?.("Menyegarkan cache aplikasi...", 98)
  invalidateAllCmsCaches()
  onProgress?.("Import selesai!", 100)
  return result
}
