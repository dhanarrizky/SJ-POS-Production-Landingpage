import { useState, useEffect, useCallback } from "react"
import { Save } from "lucide-react"
import { pb } from "../../../lib/pocketbase"
import {
  setCachedProductHighlights,
  setCachedSiteSettings,
} from "../../../lib/cmsCache"
import { formatPbError } from "../../../lib/pbError"
import { dpSection, type DpImageField, type DpKey } from "../../../lib/detailProduk"
import type { FeaturePage, ProductHighlight, SiteSettings, VideoItem } from "../../../types/cms"

import HeroCMSContent from "./HeroCMSContent"
import FiturCMSContent, { type HighlightDraft } from "./FiturCMSContent"
import DapurCMSContent from "./DapurCMSContent"
import MarginCMSContent from "./MarginCMSContent"
import VideoProdukCMSContent, {
  DEFAULT_PRODUCT_VIDEO_DRAFT,
  type ProductVideoDraft,
} from "./VideoProdukCMSContent"

export type DetailProdukActiveMenu =
  | "dp_hero"
  | "dp_fitur"
  | "dp_dapur"
  | "dp_margin"
  | "dp_video"

const MENUS: { key: DetailProdukActiveMenu; label: string }[] = [
  { key: "dp_hero", label: "Hero" },
  { key: "dp_fitur", label: "Spesifikasi dan Fitur" },
  { key: "dp_dapur", label: "Dapur Modern" },
  { key: "dp_margin", label: "Margin & Akurasi" },
  { key: "dp_video", label: "Video Demo" },
]

const SECTION_KEYS: DpKey[] = ["dp_hero", "dp_fitur", "dp_dapur", "dp_margin"]
const IMAGE_FIELDS: DpImageField[] = ["dp_hero_image", "dp_dapur_image", "dp_margin_image"]

const toHighlightDrafts = (list: ProductHighlight[]): HighlightDraft[] =>
  list.map((h) => ({
    ...h,
    localKey: h.id || `item-${Math.random().toString(36).slice(2)}`,
  }))

export default function DetailProdukCMS() {
  const [activeMenu, setActiveMenu] = useState<DetailProdukActiveMenu>("dp_hero")
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [highlights, setHighlights] = useState<HighlightDraft[]>([])
  const [deletedHighlightIds, setDeletedHighlightIds] = useState<string[]>([])
  const [featurePages, setFeaturePages] = useState<FeaturePage[]>([])
  const [videoDraft, setVideoDraft] = useState<ProductVideoDraft>(DEFAULT_PRODUCT_VIDEO_DRAFT)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [settingsRec, highlightRecs, featureRecs, videoRec] = await Promise.all([
        pb.collection("site_settings").getFirstListItem("", { sort: "-updated", requestKey: null }),
        pb
          .collection("product_highlights")
          .getFullList({ sort: "sort_order,created", requestKey: null })
          .catch(() => []),
        pb
          .collection("feature_pages")
          .getFullList({ sort: "sort_order,created", requestKey: null })
          .catch(() => []),
        pb
          .collection("videos")
          .getFirstListItem('placement="produk:pos-fnb"', { requestKey: null })
          .catch(() => null),
      ])

      setSettings(settingsRec as unknown as SiteSettings)
      setHighlights(toHighlightDrafts(highlightRecs as unknown as ProductHighlight[]))
      setDeletedHighlightIds([])
      setFeaturePages(featureRecs as unknown as FeaturePage[])

      if (videoRec) {
        const v = videoRec as unknown as VideoItem
        setVideoDraft({
          id: v.id,
          placement: v.placement || "produk:pos-fnb",
          title: v.title || DEFAULT_PRODUCT_VIDEO_DRAFT.title,
          subtitle: v.subtitle || DEFAULT_PRODUCT_VIDEO_DRAFT.subtitle,
          youtube_url: v.youtube_url || "",
          active: v.active ?? true,
        })
      } else {
        setVideoDraft(DEFAULT_PRODUCT_VIDEO_DRAFT)
      }
    } catch (err) {
      console.error("Gagal load data DetailProdukCMS:", err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const handleSave = async () => {
    if (!settings?.id) return
    setSaving(true)
    setMessage(null)
    try {
      // 1. Simpan site_settings (teks section & gambar Hero/Dapur/Margin)
      const formData = new FormData()
      for (const key of SECTION_KEYS) {
        if (settings[key] != null) formData.append(key, JSON.stringify(dpSection(settings, key)))
      }
      for (const field of IMAGE_FIELDS) {
        const v = settings[field]
        if (v instanceof File) formData.append(field, v)
        else if (v === "") formData.append(field, "")
      }
      const updated = await pb.collection("site_settings").update(settings.id, formData)
      setCachedSiteSettings(updated as unknown as SiteSettings)
      setSettings(updated as unknown as SiteSettings)

      // 2. Simpan perubahan kartu Spesifikasi & Fitur (product_highlights)
      for (const delId of deletedHighlightIds) {
        await pb.collection("product_highlights").delete(delId, { requestKey: null })
      }
      const nextDrafts: HighlightDraft[] = []
      for (let i = 0; i < highlights.length; i++) {
        const h = highlights[i]
        const fd = new FormData()
        fd.append("label", h.label || "")
        fd.append("title", h.title || "Fitur")
        fd.append("description", h.description || "")
        fd.append("button_label", h.button_label || "")
        fd.append("feature_slug", h.feature_slug || "")
        fd.append("image_path", h.image_path || "")
        fd.append("sort_order", String(h.sort_order ?? i + 1))
        fd.append("active", String(h.active !== false))
        if (h.pendingFile) {
          fd.append("image", h.pendingFile)
        } else if (h.clearImage) {
          fd.append("image", "")
        }

        const savedRec =
          h.id && !h.isNew
            ? await pb.collection("product_highlights").update(h.id, fd, { requestKey: null })
            : await pb.collection("product_highlights").create(fd, { requestKey: null })

        nextDrafts.push({
          ...(savedRec as unknown as ProductHighlight),
          localKey: savedRec.id,
        })
      }
      setHighlights(nextDrafts)
      setDeletedHighlightIds([])
      setCachedProductHighlights(
        nextDrafts.filter((x) => x.active !== false) as unknown as ProductHighlight[],
      )

      // 3. Simpan Video Demo Detail Produk (collection `videos`, placement `produk:pos-fnb`)
      const videoPayload = {
        placement: "produk:pos-fnb",
        title: videoDraft.title.trim() || DEFAULT_PRODUCT_VIDEO_DRAFT.title,
        subtitle: videoDraft.subtitle.trim() || DEFAULT_PRODUCT_VIDEO_DRAFT.subtitle,
        youtube_url: videoDraft.youtube_url.trim(),
        active: true,
      }
      const savedVideo = videoDraft.id
        ? await pb.collection("videos").update(videoDraft.id, videoPayload, { requestKey: null })
        : await pb.collection("videos").create(videoPayload, { requestKey: null })

      const savedV = savedVideo as unknown as VideoItem
      setVideoDraft({
        id: savedV.id,
        placement: savedV.placement || "produk:pos-fnb",
        title: savedV.title || DEFAULT_PRODUCT_VIDEO_DRAFT.title,
        subtitle: savedV.subtitle || DEFAULT_PRODUCT_VIDEO_DRAFT.subtitle,
        youtube_url: savedV.youtube_url || "",
        active: savedV.active ?? true,
      })

      try {
        window.localStorage.setItem("sj_cache_dp_video_pos_fnb_v1", JSON.stringify(savedV))
      } catch {
        // abaikan error kuota storage
      }

      setMessage({ ok: true, text: "Semua perubahan Detail Produk tersimpan." })
    } catch (err) {
      console.error("Gagal simpan Detail Produk:", err)
      setMessage({ ok: false, text: formatPbError(err) })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] text-slate-400">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mr-3" />
        Memuat konten Detail Produk CMS...
      </div>
    )
  }

  if (!settings) {
    return (
      <div className="p-8 text-center text-slate-400">
        Pengaturan situs belum ada / gagal dimuat.
      </div>
    )
  }

  return (
    <div className="flex flex-col md:flex-row gap-6">
      <div className="w-full md:w-64 flex flex-col gap-2 bg-slate-900 rounded-2xl p-4 border border-white/10 shrink-0 h-fit">
        <h2 className="font-bold mb-2 px-2 text-sm uppercase tracking-wider text-slate-500">
          Detail Produk (POS F&amp;B)
        </h2>

        {MENUS.map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => setActiveMenu(m.key)}
            className={`flex items-center justify-between text-left px-4 py-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              activeMenu === m.key
                ? "bg-white/10 text-white"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <span>{m.label}</span>
            {m.key === "dp_fitur" && (
              <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">
                {highlights.length}
              </span>
            )}
          </button>
        ))}

        <p className="px-2 pt-2 text-[11px] leading-relaxed text-slate-500">
          Paket harga dikelola di tab 💰 Paket Harga.
        </p>

        <div className="mt-2 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-lg font-bold disabled:opacity-50 shadow-[0_4px_12px_rgba(16,185,129,0.3)] hover:shadow-[0_4px_16px_rgba(16,185,129,0.4)] transition-all cursor-pointer"
          >
            <Save size={16} /> {saving ? "Menyimpan…" : "Simpan"}
          </button>
          {message && (
            <p className={`mt-2 text-xs ${message.ok ? "text-emerald-400" : "text-red-400"}`}>
              {message.text}
            </p>
          )}
        </div>
      </div>

      <div className="flex-1 bg-slate-900 rounded-2xl border border-white/10 overflow-hidden min-h-[400px]">
        {activeMenu === "dp_hero" && (
          <HeroCMSContent settings={settings} setSettings={setSettings} />
        )}
        {activeMenu === "dp_fitur" && (
          <FiturCMSContent
            settings={settings}
            setSettings={setSettings}
            highlights={highlights}
            setHighlights={setHighlights}
            deletedHighlightIds={deletedHighlightIds}
            setDeletedHighlightIds={setDeletedHighlightIds}
            featurePages={featurePages}
          />
        )}
        {activeMenu === "dp_dapur" && (
          <DapurCMSContent settings={settings} setSettings={setSettings} />
        )}
        {activeMenu === "dp_margin" && (
          <MarginCMSContent settings={settings} setSettings={setSettings} />
        )}
        {activeMenu === "dp_video" && (
          <VideoProdukCMSContent videoDraft={videoDraft} setVideoDraft={setVideoDraft} />
        )}
      </div>
    </div>
  )
}
