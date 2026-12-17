import { getYouTubeEmbedUrl } from "../../lib/media"
import type { VideoItem } from "../../types/cms"

export interface ProductVideoShowcaseProps {
  video?: VideoItem | null
}

const DEFAULT_PRODUCT_VIDEO_URL =
  "https://www.youtube.com/embed/BJxfee8_Q4k?si=TR19zEbsUgioPslX"

export default function ProductVideoShowcase({
  video,
}: ProductVideoShowcaseProps) {
  const title =
    video?.title || "Lihat Cara Spontan Jualan Kelola Bisnis F&B Anda"
  const desc =
    video?.subtitle ||
    "Dari catat pesanan pelanggan, atur varian menu, sampai kontrol stok bahan baku semuanya tersaji dalam satu sistem yang simpel dan siap tingkatkan kecepatan layanan resto Anda."
  const embedUrl = getYouTubeEmbedUrl(
    video?.youtube_url,
    DEFAULT_PRODUCT_VIDEO_URL,
  )

  return (
    <section className="bg-brand-lightest py-[50px] px-6 sm:px-8 lg:px-[71px] overflow-x-clip">
      <div className="max-w-7xl mx-auto flex flex-col items-center gap-[50px]">
        <div className="w-full flex flex-col lg:flex-row lg:justify-between lg:items-start gap-8 lg:gap-12 xl:gap-[140px] 2xl:gap-[216px]">
          <h2 className="font-poppins text-[28px] sm:text-[40px] leading-[1.3] sm:leading-[55px] font-semibold text-brand max-w-[546px] whitespace-pre-line">
            {title}
          </h2>
          <p className="font-poppins text-lg leading-[30px] text-slate-900 max-w-[536px] whitespace-pre-line">
            {desc}
          </p>
        </div>

        <div className="relative w-full max-w-[916px] aspect-[916/500] rounded-[20px] overflow-hidden shadow-[0_4px_50px_rgba(0,0,0,0.25)] bg-slate-900">
          <iframe
            src={embedUrl}
            title={title}
            className="w-full h-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  )
}
