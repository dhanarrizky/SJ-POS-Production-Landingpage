import { useCallback, useEffect, useState } from "react"
import { Database, Download, RefreshCw, Upload } from "lucide-react"
import { pb } from "../../../lib/pocketbase"
import {
  discoverCollections,
  type DiscoveredCollection,
  type ServerBackupFile,
} from "../../../lib/dbBackup"
import BackupCMSContent from "./BackupCMSContent"
import ImportCMSContent from "./ImportCMSContent"

export type DatabaseActiveMenu = "db_backup" | "db_import"

export default function DatabaseCMS() {
  const [activeMenu, setActiveMenu] = useState<DatabaseActiveMenu>("db_backup")
  const [serverBackups, setServerBackups] = useState<ServerBackupFile[]>([])
  const [collections, setCollections] = useState<DiscoveredCollection[]>([])
  const [collectionCounts, setCollectionCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const loadDatabaseState = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const [backupsList, discovered] = await Promise.all([
        pb.backups.getFullList({ requestKey: null }).catch(() => [] as ServerBackupFile[]),
        discoverCollections(),
      ])

      const sortedBackups = [...backupsList].sort((a, b) =>
        String(b.modified || "").localeCompare(String(a.modified || "")),
      )
      setServerBackups(sortedBackups)
      setCollections(discovered)

      // Ambil ringkasan jumlah record tiap koleksi
      const entries = await Promise.all(
        discovered.map(async (col) => {
          try {
            const res = await pb.collection(col.name).getList(1, 1, {
              skipTotal: false,
              requestKey: null,
            })
            return [col.name, res.totalItems] as const
          } catch {
            return [col.name, 0] as const
          }
        }),
      )
      setCollectionCounts(Object.fromEntries(entries))
    } catch (err: any) {
      console.error("Gagal memuat status database:", err)
      setError(err?.message || "Gagal memuat informasi database & backup.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDatabaseState()
  }, [loadDatabaseState])

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* KIRI: Unified Sidebar (gaya konsisten dengan General / Navbar CMS) */}
      <div className="w-full md:w-64 flex flex-col gap-2 bg-slate-900 rounded-2xl p-4 border border-white/10 shrink-0 h-fit">
        <h2 className="text-white font-bold mb-2 px-2 text-sm uppercase tracking-wider text-slate-500 flex items-center gap-2">
          <Database size={14} className="text-emerald-400" /> Database
        </h2>

        <button
          type="button"
          onClick={() => setActiveMenu("db_backup")}
          className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            activeMenu === "db_backup"
              ? "bg-white/10 text-white"
              : "text-slate-400 hover:text-white hover:bg-white/5"
          }`}
        >
          <span className="flex items-center gap-2">
            <Download size={15} /> Backup
          </span>
          <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">
            {serverBackups.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMenu("db_import")}
          className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            activeMenu === "db_import"
              ? "bg-white/10 text-white"
              : "text-slate-400 hover:text-white hover:bg-white/5"
          }`}
        >
          <span className="flex items-center gap-2">
            <Upload size={15} /> Import
          </span>
          <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
            {collections.length}
          </span>
        </button>

        <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
          <div className="px-2 text-[11px] text-slate-500 leading-relaxed">
            Mencakup database SQLite (koleksi CMS) &amp; file Object Storage.
          </div>
          <button
            type="button"
            onClick={loadDatabaseState}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-lg font-bold transition-all disabled:opacity-50 shadow-[0_4px_12px_rgba(16,185,129,0.3)] hover:shadow-[0_4px_16px_rgba(16,185,129,0.4)] cursor-pointer text-sm"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            {loading ? "Memuat..." : "Muat Ulang Status"}
          </button>
        </div>
      </div>

      {/* KANAN: Detail Content */}
      <div className="flex-1 bg-slate-900 rounded-2xl border border-white/10 overflow-hidden min-h-[420px]">
        {error && (
          <div className="m-6 mb-0 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {activeMenu === "db_backup" && (
          <BackupCMSContent
            collections={collections}
            collectionCounts={collectionCounts}
            serverBackups={serverBackups}
            onRefresh={loadDatabaseState}
          />
        )}

        {activeMenu === "db_import" && (
          <ImportCMSContent
            serverBackups={serverBackups}
            onRefresh={loadDatabaseState}
          />
        )}
      </div>
    </div>
  )
}
