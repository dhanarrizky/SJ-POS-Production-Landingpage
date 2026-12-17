import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowDown, ArrowUp, Image as ImageIcon, Plus, Trash2 } from "lucide-react"
import { highlightFallbackImage, highlightImageUrl } from "../../../lib/detailProduk"
import { prepareImageForUpload } from "../../../lib/imageUpload"
import type { FeaturePage, ProductHighlight } from "../../../types/cms"
import { Card, SectionHeader, TextField, inputCls, useDpSection, type SectionProps } from "./shared"

export interface HighlightDraft extends Omit<ProductHighlight, "image"> {
  localKey: string
  image?: string
  pendingFile?: File | null
  clearImage?: boolean
  isNew?: boolean
}

interface FiturCMSProps extends SectionProps {
  highlights: HighlightDraft[]
  setHighlights: React.Dispatch<React.SetStateAction<HighlightDraft[]>>
  deletedHighlightIds: string[]
  setDeletedHighlightIds: React.Dispatch<React.SetStateAction<string[]>>
  featurePages: FeaturePage[]
}

function HighlightImageEditor({
  item,
  index,
  onPickFile,
  onClearImage,
  onChangePath,
}: {
  item: HighlightDraft
  index: number
  onPickFile: (file: File) => void
  onClearImage: () => void
  onChangePath: (path: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const fallback = highlightFallbackImage(item, index)
  const [uploadError, setUploadError] = useState("")

  const resolvedUrl = useMemo(() => {
    if (item.pendingFile) return URL.createObjectURL(item.pendingFile)
    if (item.clearImage) return highlightImageUrl({ ...item, image: "" }, index)
    return highlightImageUrl(item, index)
  }, [item.pendingFile, item.clearImage, item.image, item.id, item.collectionId, item.image_path, index])

  const [previewSrc, setPreviewSrc] = useState(resolvedUrl)

  useEffect(() => {
    setPreviewSrc(resolvedUrl)
    return () => {
      if (resolvedUrl.startsWith("blob:")) URL.revokeObjectURL(resolvedUrl)
    }
  }, [resolvedUrl])

  const hasCustomImage = Boolean(item.pendingFile || (!item.clearImage && item.image))

  const handlePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadError("")
    try {
      const prepared = await prepareImageForUpload(file, { allowSvg: false })
      onPickFile(prepared)
    } catch (err: any) {
      setUploadError(err?.message || "Gagal memproses gambar.")
    }
    if (inputRef.current) inputRef.current.value = ""
  }

  return (
    <div className="pt-2">
      <label className="block text-sm font-semibold text-slate-300 mb-3">
        Gambar Kartu
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Kolom Kiri: Unggah Gambar (seragam dengan menu CMS lainnya) */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Unggah gambar
          </label>
          <div className="flex items-center gap-3">
            <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-slate-900 flex items-center justify-center p-1.5">
              {previewSrc ? (
                <img
                  src={previewSrc}
                  alt={item.title || "Preview kartu"}
                  onError={() => {
                    if (previewSrc !== fallback) setPreviewSrc(fallback)
                  }}
                  className="max-h-full max-w-full object-cover rounded-lg"
                />
              ) : (
                <ImageIcon size={22} className="text-slate-500" />
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handlePick}
                />
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border border-white/10 hover:border-white/20 cursor-pointer"
                >
                  {hasCustomImage ? "Ganti gambar" : "Pilih gambar"}
                </button>
                {hasCustomImage && (
                  <button
                    type="button"
                    onClick={() => {
                      setUploadError("")
                      onClearImage()
                      if (inputRef.current) inputRef.current.value = ""
                    }}
                    className="flex items-center gap-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Trash2 size={12} /> Hapus
                  </button>
                )}
              </div>
              {uploadError && <span className="text-[10px] text-red-400">{uploadError}</span>}
              {item.pendingFile && (
                <span className="text-[10px] text-amber-300">
                  {item.pendingFile.name} ({Math.round(item.pendingFile.size / 1024)} KB) — belum diunggah, klik Simpan.
                </span>
              )}
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            JPG/PNG/WebP, maks. 5 MB. Diunggah saat klik Simpan dan menggantikan Path gambar di bawah.
          </p>
        </div>

        {/* Kolom Kanan: Path Gambar Cadangan */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Path gambar (cadangan)
          </label>
          <input
            type="text"
            className="w-full bg-slate-800 border border-white/10 focus:border-brand focus:ring-1 focus:ring-brand rounded-xl px-4 py-3 text-white outline-none transition-all text-sm font-mono placeholder:text-slate-500"
            value={item.image_path || ""}
            onChange={(e) => onChangePath(e.target.value)}
            placeholder="detail-produk/feature-satset.webp"
          />
          <p className="text-xs text-slate-500 mt-2">
            Path RELATIF di bucket SeaweedFS, bukan URL penuh. Dipakai hanya jika tidak ada gambar yang diunggah.
          </p>
        </div>
      </div>
    </div>
  )
}

export default function FiturCMSContent({
  settings,
  setSettings,
  highlights,
  setHighlights,
  setDeletedHighlightIds,
  featurePages,
}: FiturCMSProps) {
  const [c, set] = useDpSection({ settings, setSettings }, "dp_fitur")

  const updateHighlight = (localKey: string, patch: Partial<HighlightDraft>) => {
    setHighlights((prev) =>
      prev.map((item) => (item.localKey === localKey ? { ...item, ...patch } : item)),
    )
  }

  const addHighlight = () => {
    const nextOrder = highlights.reduce((m, x) => Math.max(m, x.sort_order ?? 0), 0) + 1
    setHighlights((prev) => [
      ...prev,
      {
        localKey: `new-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        id: "",
        label: "Fitur Baru",
        title: "Fitur Unggulan",
        description: "Jelaskan manfaat fitur utama bisnis F&B Anda di sini.",
        button_label: "Lihat Detail",
        feature_slug: featurePages[0]?.slug || "kasir",
        image: "",
        image_path: "",
        sort_order: nextOrder,
        active: true,
        isNew: true,
      },
    ])
  }

  const removeHighlight = (item: HighlightDraft) => {
    if (!confirm(`Hapus kartu fitur "${item.title || "ini"}"?`)) return
    if (item.id && !item.isNew) {
      setDeletedHighlightIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]))
    }
    setHighlights((prev) => prev.filter((x) => x.localKey !== item.localKey))
  }

  const moveHighlight = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= highlights.length) return
    setHighlights((prev) => {
      const next = [...prev]
      const [moved] = next.splice(index, 1)
      next.splice(target, 0, moved)
      return next.map((item, idx) => ({ ...item, sort_order: idx + 1 }))
    })
  }

  return (
    <div className="p-6">
      <SectionHeader
        title="Spesifikasi dan Fitur"
        desc="Kelola judul bagian, tombol bawah, serta daftar kartu Spesifikasi & Fitur (gambar, teks, dan link tujuan)."
      />
      <div className="space-y-8 max-w-4xl">
        <Card title="Judul Bagian">
          <TextField label="Label Hijau" value={c.badge} onChange={(v) => set({ badge: v })} />
          <TextField label="Judul Utama" rows={2} value={c.title} onChange={(v) => set({ title: v })} />
        </Card>

        {/* Manajemen Kartu Spesifikasi & Fitur langsung di menu Detail Produk */}
        <div className="bg-slate-800/40 border border-white/10 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div>
              <h3 className="text-base font-bold text-white">
                Kartu Spesifikasi &amp; Fitur ({highlights.length})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Tambah, edit, ganti gambar, urutkan, atau hapus kartu yang tampil pada halaman Detail Produk.
              </p>
            </div>
            <button
              type="button"
              onClick={addHighlight}
              className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <Plus size={15} /> Tambah Kartu
            </button>
          </div>

          {highlights.length === 0 ? (
            <div className="text-center py-8 bg-slate-900/40 rounded-xl border border-dashed border-white/10">
              <p className="text-sm text-slate-400 mb-2">Belum ada kartu fitur.</p>
              <button
                type="button"
                onClick={addHighlight}
                className="text-xs font-bold text-emerald-400 hover:underline cursor-pointer"
              >
                + Tambah Kartu Pertama
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {highlights.map((item, idx) => (
                <div
                  key={item.localKey}
                  className="bg-slate-900/80 border border-white/10 rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-bold text-white">
                        {item.title || "Kartu Fitur"}
                      </span>
                      {item.label && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-slate-300">
                          {item.label}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer mr-2">
                        <input
                          type="checkbox"
                          checked={item.active !== false}
                          onChange={(e) =>
                            updateHighlight(item.localKey, { active: e.target.checked })
                          }
                          className="w-4 h-4 rounded bg-slate-900 border-slate-600 text-emerald-500 cursor-pointer"
                        />
                        Tampil
                      </label>
                      <button
                        type="button"
                        onClick={() => moveHighlight(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg disabled:opacity-30 cursor-pointer"
                        title="Geser ke atas"
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveHighlight(idx, 1)}
                        disabled={idx === highlights.length - 1}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg disabled:opacity-30 cursor-pointer"
                        title="Geser ke bawah"
                      >
                        <ArrowDown size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeHighlight(item)}
                        className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg cursor-pointer"
                        title="Hapus kartu"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextField
                      label="Label Kecil (Hijau)"
                      value={item.label || ""}
                      onChange={(v) => updateHighlight(item.localKey, { label: v })}
                      placeholder="Fitur Utama"
                    />
                    <TextField
                      label="Judul Kartu"
                      value={item.title || ""}
                      onChange={(v) => updateHighlight(item.localKey, { title: v })}
                      placeholder="Sat Set"
                    />
                  </div>

                  <TextField
                    label="Deskripsi"
                    rows={2}
                    value={item.description || ""}
                    onChange={(v) => updateHighlight(item.localKey, { description: v })}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextField
                      label="Teks Tombol Hijau"
                      value={item.button_label || ""}
                      onChange={(v) => updateHighlight(item.localKey, { button_label: v })}
                      placeholder="Kasir Cepat"
                    />
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                        Tujuan Halaman Fitur (Slug)
                      </label>
                      <div className="flex gap-2">
                        {featurePages.length > 0 && (
                          <select
                            value={
                              featurePages.some((f) => f.slug === item.feature_slug)
                                ? item.feature_slug
                                : "__custom__"
                            }
                            onChange={(e) => {
                              if (e.target.value !== "__custom__") {
                                updateHighlight(item.localKey, { feature_slug: e.target.value })
                              }
                            }}
                            className="w-1/2 bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none cursor-pointer"
                          >
                            <option value="__custom__">-- Pilih Fitur --</option>
                            {featurePages.map((fp) => (
                              <option key={fp.id} value={fp.slug}>
                                {fp.name} (/fitur/{fp.slug})
                              </option>
                            ))}
                          </select>
                        )}
                        <input
                          type="text"
                          className={inputCls}
                          value={item.feature_slug || ""}
                          onChange={(e) =>
                            updateHighlight(item.localKey, { feature_slug: e.target.value })
                          }
                          placeholder="kasir"
                        />
                      </div>
                    </div>
                  </div>

                  <HighlightImageEditor
                    item={item}
                    index={idx}
                    onPickFile={(file) =>
                      updateHighlight(item.localKey, { pendingFile: file, clearImage: false })
                    }
                    onClearImage={() =>
                      updateHighlight(item.localKey, {
                        pendingFile: null,
                        clearImage: true,
                        image: "",
                      })
                    }
                    onChangePath={(path) =>
                      updateHighlight(item.localKey, { image_path: path })
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <Card title="Tombol Bawah">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField label="Teks Tombol" value={c.btn_label} onChange={(v) => set({ btn_label: v })} />
            <TextField label="Link Tombol" value={c.btn_link} onChange={(v) => set({ btn_link: v })} placeholder="/fitur" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer mt-4">
            <input
              type="checkbox"
              checked={c.btn_hide || false}
              onChange={(e) => set({ btn_hide: e.target.checked })}
              className="w-5 h-5 rounded bg-slate-900 border-slate-600 text-emerald-500 cursor-pointer"
            />
            <span className="text-sm font-medium text-slate-300">Sembunyikan tombol (menuju /fitur)</span>
          </label>
        </Card>
      </div>
    </div>
  )
}
