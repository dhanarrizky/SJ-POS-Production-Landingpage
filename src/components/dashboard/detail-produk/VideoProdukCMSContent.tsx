import { PlaySquare, Video } from "lucide-react"
import { getYouTubeEmbedUrl } from "../../../lib/media"
import { Card, SectionHeader, TextField } from "./shared"

export interface ProductVideoDraft {
  id?: string
  placement: string
  title: string
  subtitle: string
  youtube_url: string
  active: boolean
}

export const DEFAULT_PRODUCT_VIDEO_DRAFT: ProductVideoDraft = {
  placement: "produk:pos-fnb",
  title: "Lihat Cara Spontan Jualan Kelola Bisnis F&B Anda",
  subtitle:
    "Dari catat pesanan pelanggan, atur varian menu, sampai kontrol stok bahan baku semuanya tersaji dalam satu sistem yang simpel dan siap tingkatkan kecepatan layanan resto Anda.",
  youtube_url: "https://www.youtube.com/watch?v=BJxfee8_Q4k",
  active: true,
}

interface Props {
  videoDraft: ProductVideoDraft
  setVideoDraft: React.Dispatch<React.SetStateAction<ProductVideoDraft>>
}

export default function VideoProdukCMSContent({ videoDraft, setVideoDraft }: Props) {
  const set = (patch: Partial<ProductVideoDraft>) =>
    setVideoDraft((prev) => ({ ...prev, ...patch }))

  const embedPreviewUrl = getYouTubeEmbedUrl(
    videoDraft.youtube_url,
    "https://www.youtube.com/embed/BJxfee8_Q4k?si=TR19zEbsUgioPslX",
  )

  return (
    <div className="p-6">
      <SectionHeader
        title="Video Demo Produk (YouTube)"
        desc="Kelola teks judul, deskripsi, dan URL video YouTube khusus halaman Detail Produk POS F&B (terpisah dari Video Demo di Landing Page Utama)."
      />

      <div className="space-y-8 max-w-4xl">
        <Card title="Teks Bagian Video">
          <TextField
            label="Judul Video"
            rows={2}
            value={videoDraft.title}
            onChange={(v) => set({ title: v })}
            placeholder={DEFAULT_PRODUCT_VIDEO_DRAFT.title}
          />
          <TextField
            label="Deskripsi Video"
            rows={3}
            value={videoDraft.subtitle}
            onChange={(v) => set({ subtitle: v })}
            placeholder={DEFAULT_PRODUCT_VIDEO_DRAFT.subtitle}
          />
        </Card>

        <Card title="Sumber Video YouTube">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
              <Video size={16} className="text-red-400" />
              URL Video YouTube
            </label>
            <input
              type="text"
              className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/40 text-sm font-mono placeholder:text-slate-500"
              value={videoDraft.youtube_url}
              onChange={(e) => set({ youtube_url: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=BJxfee8_Q4k"
            />
            <p className="text-xs text-slate-500 mt-1.5">
              Mendukung link YouTube biasa (<code>watch?v=...</code>), link pendek (<code>youtu.be/...</code>), maupun link embed. Tersimpan untuk <code>placement: &quot;produk:pos-fnb&quot;</code>.
            </p>
          </div>

          <div className="pt-2">
            <label className="block text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <PlaySquare size={16} className="text-emerald-400" />
              Preview Pemutar Video
            </label>
            <div className="w-full max-w-2xl aspect-[916/500] rounded-2xl overflow-hidden border border-white/10 bg-slate-950/80 shadow-lg">
              <iframe
                className="w-full h-full"
                src={embedPreviewUrl}
                title="YouTube Preview Detail Produk"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
