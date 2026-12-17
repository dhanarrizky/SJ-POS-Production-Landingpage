import { useRef, useState } from "react"
import {
  Archive,
  CheckCircle2,
  Database,
  Download,
  FileJson,
  HardDrive,
  Plus,
  RotateCcw,
  Trash2,
  AlertTriangle,
  X,
} from "lucide-react"
import { pb } from "../../../lib/pocketbase"
import {
  exportPortableBackup,
  formatBytes,
  type BackupManifest,
  type DiscoveredCollection,
  type ServerBackupFile,
} from "../../../lib/dbBackup"

interface Props {
  collections: DiscoveredCollection[]
  collectionCounts: Record<string, number>
  serverBackups: ServerBackupFile[]
  onRefresh: () => Promise<void>
}

export default function BackupCMSContent({
  collections,
  collectionCounts,
  serverBackups,
  onRefresh,
}: Props) {
  const [includeObjectStorage, setIncludeObjectStorage] = useState(true)
  const [includeAnalytics, setIncludeAnalytics] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [progressMsg, setProgressMsg] = useState("")
  const [progressPct, setProgressPct] = useState(0)
  const [lastManifest, setLastManifest] = useState<BackupManifest | null>(null)
  const [exportError, setExportError] = useState("")
  const exportAbortRef = useRef<AbortController | null>(null)

  const [snapshotName, setSnapshotName] = useState("")
  const [creatingSnapshot, setCreatingSnapshot] = useState(false)
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [snapshotMessage, setSnapshotMessage] = useState<{
    ok: boolean
    text: string
  } | null>(null)

  const totalRecords = Object.values(collectionCounts).reduce((sum, n) => sum + n, 0)
  const totalFileFields = collections.reduce((sum, c) => sum + c.fileFields.length, 0)

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 5000)
  }

  const handleCancelExport = () => {
    exportAbortRef.current?.abort()
  }

  const handleExportPortable = async (format: "zip" | "json") => {
    exportAbortRef.current?.abort()
    const controller = new AbortController()
    exportAbortRef.current = controller

    setExporting(true)
    setExportError("")
    setLastManifest(null)
    setProgressMsg("Menyiapkan backup...")
    setProgressPct(2)

    try {
      const { blob, filename, manifest } = await exportPortableBackup(
        {
          format,
          includeObjectStorage: format === "zip" && includeObjectStorage,
          includeAnalytics,
          signal: controller.signal,
        },
        (msg, pct) => {
          setProgressMsg(msg)
          setProgressPct(pct)
        },
      )
      triggerDownload(blob, filename)
      setLastManifest(manifest)
    } catch (err: any) {
      if (err?.name === "AbortError") {
        setExportError("Proses backup dibatalkan.")
      } else {
        console.error("Backup portabel gagal:", err)
        setExportError(err?.message || "Gagal membuat paket backup.")
      }
      setProgressPct(0)
      setProgressMsg("")
    } finally {
      if (exportAbortRef.current === controller) {
        exportAbortRef.current = null
      }
      setExporting(false)
    }
  }

  const handleCreateServerSnapshot = async () => {
    setCreatingSnapshot(true)
    setSnapshotMessage(null)
    try {
      const cleanName = snapshotName
        .trim()
        .replace(/[^a-zA-Z0-9._-]/g, "_")
        .replace(/\.zip$/i, "")
      const finalBase = cleanName ? `${cleanName}.zip` : ""
      await pb.backups.create(finalBase, { requestKey: null })
      setSnapshotName("")
      setSnapshotMessage({
        ok: true,
        text: "Snapshot server PocketBase berhasil dibuat.",
      })
      await onRefresh()
    } catch (err: any) {
      console.error("Gagal membuat snapshot server:", err)
      setSnapshotMessage({
        ok: false,
        text: err?.message || "Gagal membuat snapshot server.",
      })
    } finally {
      setCreatingSnapshot(false)
    }
  }

  const handleDownloadSnapshot = async (key: string) => {
    setBusyKey(key)
    setSnapshotMessage(null)
    try {
      const token = await pb.files.getToken({ requestKey: null })
      const url = pb.backups.getDownloadUrl(token, key)
      const a = document.createElement("a")
      a.href = url
      a.download = key
      document.body.appendChild(a)
      a.click()
      a.remove()
    } catch (err: any) {
      setSnapshotMessage({
        ok: false,
        text: err?.message || `Gagal mengunduh snapshot ${key}.`,
      })
    } finally {
      setBusyKey(null)
    }
  }

  const handleRestoreSnapshot = async (key: string) => {
    if (
      !confirm(
        `Restore seluruh server PocketBase (database + storage) dari snapshot "${key}"?\n\nCatatan: Proses ini mengganti pb_data server dan me-restart PocketBase (khusus server Linux/Docker). Untuk restore di lokal Windows, gunakan menu Import -> Paket Backup (.zip).`,
      )
    ) {
      return
    }
    setBusyKey(key)
    setSnapshotMessage(null)
    try {
      await pb.backups.restore(key, { requestKey: null })
      setSnapshotMessage({
        ok: true,
        text: `Permintaan restore "${key}" dikirim. Server akan me-restart dan memuat ulang data.`,
      })
    } catch (err: any) {
      console.error("Restore snapshot gagal:", err)
      setSnapshotMessage({
        ok: false,
        text:
          err?.message ||
          "Gagal me-restore snapshot server. Jika berjalan di Windows, gunakan Paket Backup Portabel (.zip) di menu Import.",
      })
    } finally {
      setBusyKey(null)
    }
  }

  const handleDeleteSnapshot = async (key: string) => {
    if (!confirm(`Hapus file snapshot server "${key}" secara permanen?`)) return
    setBusyKey(key)
    setSnapshotMessage(null)
    try {
      await pb.backups.delete(key, { requestKey: null })
      setSnapshotMessage({ ok: true, text: `Snapshot "${key}" dihapus.` })
      await onRefresh()
    } catch (err: any) {
      setSnapshotMessage({
        ok: false,
        text: err?.message || `Gagal menghapus snapshot ${key}.`,
      })
    } finally {
      setBusyKey(null)
    }
  }

  return (
    <div className="p-6 space-y-8">
      {/* Bagian 1: Paket Backup Portabel (Database + Object Storage) */}
      <div>
        <h3 className="text-lg font-bold text-white mb-1">
          Backup Database &amp; Object Storage
        </h3>
        <p className="text-sm text-slate-400 mb-5">
          Unduh cadangan lengkap berisi seluruh koleksi database CMS beserta file gambar di Object Storage dalam satu arsip ZIP portabel (aman untuk lokal Windows maupun server Linux/Docker).
        </p>

        {/* Ringkasan */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
              <Database size={18} />
            </div>
            <div>
              <div className="text-lg font-bold text-white font-mono leading-tight">
                {collections.length}
              </div>
              <div className="text-xs text-slate-400">Koleksi Database</div>
            </div>
          </div>
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0">
              <Archive size={18} />
            </div>
            <div>
              <div className="text-lg font-bold text-white font-mono leading-tight">
                {totalRecords.toLocaleString()}
              </div>
              <div className="text-xs text-slate-400">Total Record Data</div>
            </div>
          </div>
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-violet-500/15 text-violet-400 flex items-center justify-center shrink-0">
              <HardDrive size={18} />
            </div>
            <div>
              <div className="text-lg font-bold text-white font-mono leading-tight">
                {totalFileFields}
              </div>
              <div className="text-xs text-slate-400">Field Object Storage</div>
            </div>
          </div>
        </div>

        {/* Opsi Backup */}
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 space-y-4">
          <div className="space-y-2.5">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={includeObjectStorage}
                onChange={(e) => setIncludeObjectStorage(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded bg-slate-900 border-slate-600 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
              />
              <div>
                <span className="text-sm font-semibold text-white block">
                  Sertakan File Object Storage &amp; Media (.zip)
                </span>
                <span className="text-xs text-slate-400">
                  Menyertakan logo, foto tim, gambar produk, sorotan, dan aset media yang dapat diakses dari bucket storage.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={includeAnalytics}
                onChange={(e) => setIncludeAnalytics(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded bg-slate-900 border-slate-600 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
              />
              <div>
                <span className="text-sm font-semibold text-white block">
                  Sertakan Data Analitik Trafik &amp; Saran (Opsional)
                </span>
                <span className="text-xs text-slate-400">
                  Menyertakan koleksi <code className="text-slate-300">page_views</code> dan <code className="text-slate-300">suggestions</code>. Matikan jika hanya butuh konten CMS agar ukuran file ringan.
                </span>
              </div>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-700/40">
            <button
              type="button"
              disabled={exporting}
              onClick={() => handleExportPortable("zip")}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all disabled:opacity-50 shadow-[0_4px_12px_rgba(16,185,129,0.3)] cursor-pointer"
            >
              <Download size={16} />
              {exporting ? "Memproses..." : "Download Paket Backup (.zip)"}
            </button>

            <button
              type="button"
              disabled={exporting}
              onClick={() => handleExportPortable("json")}
              className="flex items-center gap-2 bg-slate-900 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              <FileJson size={16} />
              Download JSON Database Saja
            </button>

            {exporting && (
              <button
                type="button"
                onClick={handleCancelExport}
                className="flex items-center gap-1.5 bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 px-3 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                <X size={14} /> Batalkan
              </button>
            )}
          </div>

          {exporting && (
            <div className="space-y-1.5 pt-2">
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

          {exportError && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
              {exportError}
            </div>
          )}

          {lastManifest && !exporting && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-200 space-y-1.5">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 size={15} className="text-emerald-400" />
                Backup berhasil diunduh!
              </div>
              <p className="text-emerald-200/80">
                {Object.keys(lastManifest.collections).length} koleksi,{" "}
                {Object.values(lastManifest.collections).reduce((s, c) => s + c.count, 0)} record,{" "}
                {lastManifest.pbFilesCount} file PocketBase Storage &amp;{" "}
                {lastManifest.externalMediaCount} file media eksternal berhasil dikemas.
              </p>
              {lastManifest.warnings.length > 0 && (
                <div className="pt-1.5 border-t border-emerald-500/20 text-amber-300 space-y-0.5">
                  <div className="flex items-center gap-1 font-semibold">
                    <AlertTriangle size={12} /> Catatan ({lastManifest.warnings.length}):
                  </div>
                  {lastManifest.warnings.slice(0, 5).map((w, idx) => (
                    <div key={idx} className="text-[11px] opacity-90">
                      • {w}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bagian 2: Snapshot Server PocketBase (pb_data ZIP) */}
      <div className="pt-6 border-t border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">
              Snapshot Server PocketBase (<code className="text-emerald-400 text-sm">pb_data</code>)
            </h3>
            <p className="text-sm text-slate-400">
              Snapshot level server langsung menyimpan <code className="text-slate-300">data.db</code> dan folder <code className="text-slate-300">storage/</code> di server PocketBase.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text"
            value={snapshotName}
            onChange={(e) => setSnapshotName(e.target.value)}
            placeholder="Nama opsional, mis: sebelum-update (kosong = otomatis tanggal)"
            className="flex-1 bg-slate-800/80 border border-slate-700 focus:border-emerald-500 rounded-lg px-3 py-2 text-sm text-white outline-none"
          />
          <button
            type="button"
            disabled={creatingSnapshot}
            onClick={handleCreateServerSnapshot}
            className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Plus size={16} />
            {creatingSnapshot ? "Membuat..." : "Buat Snapshot Server"}
          </button>
        </div>

        {snapshotMessage && (
          <div
            className={`mb-4 rounded-lg border p-3 text-xs ${
              snapshotMessage.ok
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-red-500/30 bg-red-500/10 text-red-300"
            }`}
          >
            {snapshotMessage.text}
          </div>
        )}

        {serverBackups.length === 0 ? (
          <div className="text-center py-10 bg-slate-800/30 rounded-xl border border-slate-700/50 border-dashed">
            <p className="text-slate-400 text-sm">
              Belum ada snapshot server tersimpan di PocketBase.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {serverBackups.map((item) => {
              const isBusy = busyKey === item.key
              return (
                <div
                  key={item.key}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-800/50 p-4 rounded-xl border border-slate-700/50"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white font-mono truncate">
                      {item.key}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 flex flex-wrap gap-3">
                      <span>Ukuran: {formatBytes(item.size)}</span>
                      <span>
                        Diperbarui:{" "}
                        {item.modified
                          ? new Date(item.modified).toLocaleString("id-ID")
                          : "-"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDownloadSnapshot(item.key)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Download size={14} /> Unduh
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRestoreSnapshot(item.key)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RotateCcw size={14} /> Restore
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDeleteSnapshot(item.key)}
                      className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                      title="Hapus snapshot"
                      aria-label={`Hapus ${item.key}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
