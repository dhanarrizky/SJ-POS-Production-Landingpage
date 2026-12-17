import React, { useRef, useState } from "react"
import {
  AlertTriangle,
  CheckCircle2,
  FileArchive,
  HardDriveUpload,
  RotateCcw,
  Upload,
} from "lucide-react"
import { pb } from "../../../lib/pocketbase"
import {
  formatBytes,
  importPortableBackup,
  inspectBackupFile,
  type ImportResult,
  type ParsedBackupBundle,
  type ServerBackupFile,
} from "../../../lib/dbBackup"

interface Props {
  serverBackups: ServerBackupFile[]
  onRefresh: () => Promise<void>
}

export default function ImportCMSContent({ serverBackups, onRefresh }: Props) {
  const portableInputRef = useRef<HTMLInputElement>(null)
  const snapshotInputRef = useRef<HTMLInputElement>(null)

  const [bundle, setBundle] = useState<ParsedBackupBundle | null>(null)
  const [selectedCols, setSelectedCols] = useState<string[]>([])
  const [importMode, setImportMode] = useState<"upsert" | "replace">("upsert")
  const [restoreObjectStorage, setRestoreObjectStorage] = useState(true)

  const [parsing, setParsing] = useState(false)
  const [parseError, setParseError] = useState("")
  const [importing, setImporting] = useState(false)
  const [progressMsg, setProgressMsg] = useState("")
  const [progressPct, setProgressPct] = useState(0)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)

  const [uploadingSnapshot, setUploadingSnapshot] = useState(false)
  const [snapshotStatus, setSnapshotStatus] = useState<{
    ok: boolean
    text: string
  } | null>(null)

  const handleSelectPortableFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setParsing(true)
    setParseError("")
    setBundle(null)
    setImportResult(null)

    try {
      const parsed = await inspectBackupFile(file)
      setBundle(parsed)
      setSelectedCols(Object.keys(parsed.collections))
      setRestoreObjectStorage(Object.keys(parsed.files).length > 0)
    } catch (err: any) {
      console.error("Gagal membaca file backup:", err)
      setParseError(err?.message || "Gagal membaca file backup.")
    } finally {
      setParsing(false)
    }
  }

  const toggleCollection = (name: string) => {
    setSelectedCols((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name],
    )
  }

  const handleRunImport = async () => {
    if (!bundle || selectedCols.length === 0) return

    const modeDesc =
      importMode === "replace"
        ? "REPLACE (menghapus isi koleksi yang dipilih terlebih dahulu lalu menulis ulang dari backup)"
        : "UPSERT (memperbarui data yang cocok & menambahkan data baru)"

    if (
      !confirm(
        `Mulai import ${selectedCols.length} koleksi dalam mode ${modeDesc}?\n\nPastikan Anda sudah memiliki backup kondisi saat ini bila diperlukan.`,
      )
    ) {
      return
    }

    setImporting(true)
    setImportResult(null)
    setParseError("")
    setProgressMsg("Memulai proses import...")
    setProgressPct(2)

    try {
      const res = await importPortableBackup(
        bundle,
        {
          mode: importMode,
          selectedCollections: selectedCols,
          restoreObjectStorage:
            restoreObjectStorage && Object.keys(bundle.files).length > 0,
        },
        (msg, pct) => {
          setProgressMsg(msg)
          setProgressPct(pct)
        },
      )
      setImportResult(res)
      await onRefresh()
    } catch (err: any) {
      console.error("Import database gagal:", err)
      setParseError(err?.message || "Terjadi kesalahan saat mengimpor database.")
    } finally {
      setImporting(false)
    }
  }

  const handleUploadServerSnapshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingSnapshot(true)
    setSnapshotStatus(null)
    try {
      const fd = new FormData()
      fd.append("file", file)
      await pb.backups.upload(fd, { requestKey: null })
      setSnapshotStatus({
        ok: true,
        text: `Snapshot "${file.name}" berhasil diunggah ke server. Anda dapat klik Restore di bawah untuk menerapkannya.`,
      })
      await onRefresh()
    } catch (err: any) {
      console.error("Upload snapshot server gagal:", err)
      setSnapshotStatus({
        ok: false,
        text: err?.message || "Gagal mengunggah snapshot ke server PocketBase.",
      })
    } finally {
      setUploadingSnapshot(false)
      if (snapshotInputRef.current) snapshotInputRef.current.value = ""
    }
  }

  const handleRestoreServerSnapshot = async (key: string) => {
    if (
      !confirm(
        `Yakin ingin me-restore seluruh server PocketBase dari snapshot "${key}"?\n\nCatatan: Snapshot server bekerja langsung di server Linux/Docker. Untuk pengembangan lokal di Windows, gunakan Import Paket Backup (.zip) di bagian atas.`,
      )
    ) {
      return
    }
    setSnapshotStatus(null)
    try {
      await pb.backups.restore(key, { requestKey: null })
      setSnapshotStatus({
        ok: true,
        text: `Restore "${key}" dipicu. Server sedang memuat ulang database & storage.`,
      })
    } catch (err: any) {
      setSnapshotStatus({
        ok: false,
        text:
          err?.message ||
          "Gagal me-restore snapshot server. Jika dijalankan di Windows, gunakan Import Paket Backup (.zip).",
      })
    }
  }

  const pbFileCount = bundle
    ? Object.keys(bundle.files).filter((k) => k.startsWith("object-storage/pb/")).length
    : 0
  const extMediaCount = bundle
    ? Object.keys(bundle.files).filter((k) => k.startsWith("object-storage/media/")).length
    : 0

  return (
    <div className="p-6 space-y-8">
      {/* Bagian 1: Import Paket Backup Portabel (.zip / .json) */}
      <div>
        <h3 className="text-lg font-bold text-white mb-1">
          Import Database &amp; Object Storage
        </h3>
        <p className="text-sm text-slate-400 mb-5">
          Pulihkan data CMS, database koleksi, dan gambar Object Storage dari file <code className="text-emerald-400">.zip</code> atau <code className="text-emerald-400">.json</code> hasil backup tanpa perlu restart server.
        </p>

        {/* Dropzone / Pilih File */}
        <div className="bg-slate-800/40 border border-dashed border-slate-600 hover:border-emerald-500/60 rounded-xl p-6 text-center transition-colors">
          <input
            ref={portableInputRef}
            type="file"
            accept=".zip,.json,application/zip,application/json"
            onChange={handleSelectPortableFile}
            className="hidden"
          />
          <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto mb-3">
            <FileArchive size={22} />
          </div>
          <p className="text-sm font-semibold text-white mb-1">
            {bundle ? bundle.filename : "Pilih file Paket Backup (.zip) atau Database (.json)"}
          </p>
          <p className="text-xs text-slate-400 mb-4">
            Mendukung paket arsip ZIP lengkap (database + file object storage) maupun file JSON database.
          </p>
          <button
            type="button"
            disabled={parsing || importing}
            onClick={() => portableInputRef.current?.click()}
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-700 text-white border border-slate-700 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
          >
            <Upload size={14} />
            {parsing ? "Membaca file..." : bundle ? "Ganti File Backup" : "Pilih File Backup"}
          </button>
        </div>

        {parseError && (
          <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {parseError}
          </div>
        )}

        {/* Preview & Opsi Import */}
        {bundle && (
          <div className="mt-5 bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-700/50">
              <div>
                <h4 className="text-sm font-bold text-white">Pratinjau Isi Backup</h4>
                <p className="text-xs text-slate-400">
                  Dibuat pada:{" "}
                  {bundle.manifest.createdAt
                    ? new Date(bundle.manifest.createdAt).toLocaleString("id-ID")
                    : "-"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 font-semibold">
                  {Object.keys(bundle.collections).length} Koleksi
                </span>
                <span className="px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300 font-semibold">
                  {pbFileCount} File PB Storage
                </span>
                {extMediaCount > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 font-semibold">
                    {extMediaCount} Media Eksternal
                  </span>
                )}
              </div>
            </div>

            {/* Pilih Koleksi */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-300">
                  Pilih Koleksi yang Akan Diimpor
                </label>
                <div className="flex gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedCols(Object.keys(bundle.collections))}
                    className="text-emerald-400 hover:underline cursor-pointer"
                  >
                    Pilih Semua
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCols([])}
                    className="text-slate-400 hover:underline cursor-pointer"
                  >
                    Kosongkan
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {Object.entries(bundle.collections).map(([colName, payload]) => {
                  const checked = selectedCols.includes(colName)
                  return (
                    <label
                      key={colName}
                      className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                        checked
                          ? "bg-emerald-500/10 border-emerald-500/40 text-white"
                          : "bg-slate-900/60 border-slate-700/60 text-slate-400"
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCollection(colName)}
                          className="w-4 h-4 rounded bg-slate-900 border-slate-600 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                        />
                        <span className="font-mono truncate">{colName}</span>
                      </span>
                      <span className="text-[11px] font-bold text-slate-400 shrink-0">
                        {payload.records?.length || 0}
                      </span>
                    </label>
                  )
                })}
              </div>
            </div>

            {/* Mode Import & Storage */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-700/50">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">
                  Mode Pemulihan Data
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer bg-slate-900/60 p-3 rounded-lg border border-slate-700/60">
                  <input
                    type="radio"
                    name="importMode"
                    checked={importMode === "upsert"}
                    onChange={() => setImportMode("upsert")}
                    className="mt-0.5 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-white block">
                      Upsert (Perbarui &amp; Tambah)
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Memperbarui data yang cocok (ID/slug) dan menambahkan data yang belum ada.
                    </span>
                  </div>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer bg-slate-900/60 p-3 rounded-lg border border-slate-700/60">
                  <input
                    type="radio"
                    name="importMode"
                    checked={importMode === "replace"}
                    onChange={() => setImportMode("replace")}
                    className="mt-0.5 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-amber-300 block">
                      Replace (Reset &amp; Tulis Ulang)
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Menghapus isi koleksi yang dipilih dulu lalu mengisi ulang sesuai backup (untuk pemulihan total saat data crash).
                    </span>
                  </div>
                </label>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">
                  Pemulihan Object Storage
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer bg-slate-900/60 p-3 rounded-lg border border-slate-700/60">
                  <input
                    type="checkbox"
                    checked={restoreObjectStorage}
                    disabled={pbFileCount === 0}
                    onChange={(e) => setRestoreObjectStorage(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded bg-slate-900 border-slate-600 text-emerald-500 focus:ring-emerald-500 cursor-pointer disabled:opacity-40"
                  />
                  <div>
                    <span className="text-xs font-bold text-white block">
                      Unggah Ulang File Object Storage ({pbFileCount} file)
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {pbFileCount > 0
                        ? "Gambar logo, tentang kami, tim, mitra, dan highlight akan langsung diunggah ulang ke storage aktif PocketBase."
                        : "File backup ini tidak membawa lampiran file binary Object Storage."}
                    </span>
                  </div>
                </label>
                {extMediaCount > 0 && (
                  <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/10 p-2.5 text-[11px] text-cyan-200">
                    Arsip juga menyimpan <strong>{extMediaCount}</strong> aset statis di folder{" "}
                    <code className="text-cyan-100">object-storage/media/</code> untuk cadangan SeaweedFS (<code className="text-cyan-100">pnpm media:upload</code>).
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-700/50">
              <button
                type="button"
                disabled={importing || selectedCols.length === 0}
                onClick={handleRunImport}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all disabled:opacity-50 shadow-[0_4px_12px_rgba(16,185,129,0.3)] cursor-pointer"
              >
                <Upload size={16} />
                {importing ? "Mengimpor..." : "Mulai Import Sekarang"}
              </button>
            </div>

            {importing && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>{progressMsg}</span>
                  <span className="font-mono">{progressPct}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {importResult && !importing && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  Import Database Selesai!
                </div>
                <p>
                  {importResult.collectionsProcessed} koleksi diproses •{" "}
                  <strong>{importResult.updated}</strong> diperbarui •{" "}
                  <strong>{importResult.created}</strong> dibuat baru •{" "}
                  {importResult.deleted > 0 ? (
                    <>
                      <strong>{importResult.deleted}</strong> data lama dihapus •{" "}
                    </>
                  ) : null}
                  <strong>{importResult.mediaRestored}</strong> file object storage dipulihkan.
                </p>
                {importResult.warnings.length > 0 && (
                  <div className="pt-2 border-t border-emerald-500/20 text-amber-300 space-y-0.5">
                    <div className="flex items-center gap-1 font-semibold">
                      <AlertTriangle size={12} /> Peringatan ({importResult.warnings.length}):
                    </div>
                    {importResult.warnings.slice(0, 6).map((w, idx) => (
                      <div key={idx} className="text-[11px] opacity-90">
                        • {w}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bagian 2: Upload & Restore Snapshot Server PocketBase */}
      <div className="pt-6 border-t border-white/10">
        <h3 className="text-lg font-bold text-white mb-1">
          Upload &amp; Restore Snapshot Server PocketBase (<code className="text-emerald-400 text-sm">.zip</code>)
        </h3>
        <p className="text-sm text-slate-400 mb-4">
          Unggah arsip snapshot asli PocketBase (<code className="text-slate-300">pb_data</code>) ke server lalu jalankan Restore (berfungsi langsung di server Linux/Docker).
        </p>

        <div className="flex flex-wrap items-center gap-3 mb-4">
          <input
            ref={snapshotInputRef}
            type="file"
            accept=".zip,application/zip"
            onChange={handleUploadServerSnapshot}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadingSnapshot}
            onClick={() => snapshotInputRef.current?.click()}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
          >
            <HardDriveUpload size={15} />
            {uploadingSnapshot ? "Mengunggah..." : "Upload Snapshot Server (.zip)"}
          </button>
        </div>

        {snapshotStatus && (
          <div
            className={`mb-4 rounded-lg border p-3 text-xs ${
              snapshotStatus.ok
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-red-500/30 bg-red-500/10 text-red-300"
            }`}
          >
            {snapshotStatus.text}
          </div>
        )}

        {serverBackups.length > 0 && (
          <div className="space-y-2">
            {serverBackups.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-3 bg-slate-800/40 px-4 py-3 rounded-xl border border-slate-700/50"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white font-mono truncate">
                    {item.key}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {formatBytes(item.size)} •{" "}
                    {item.modified ? new Date(item.modified).toLocaleString("id-ID") : "-"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRestoreServerSnapshot(item.key)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  <RotateCcw size={13} /> Restore Server
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
