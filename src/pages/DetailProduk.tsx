import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { pb } from "../lib/pocketbase"
import { useProductHighlights, useSiteSettings } from "../lib/cmsCache"
import type { VideoItem } from "../types/cms"
import Navbar from "../components/layout/Navbar"
import Footer from "../components/layout/Footer"
import PageSkeleton from "../components/common/PageSkeleton"
import PaketHarga from "../components/landing-page-utama/PaketHarga"
import ProductHero from "../components/detail-produk/ProductHero"
import FeatureHighlights from "../components/detail-produk/FeatureHighlights"
import KitchenModernization from "../components/detail-produk/KitchenModernization"
import MarginTransparency from "../components/detail-produk/MarginTransparency"
import ProductVideoShowcase from "../components/detail-produk/ProductVideoShowcase"
import { canonicalUrl, pageTitle, SITE_ORIGIN, useSEO } from "../hooks/useSEO"
import NotFound from "./NotFound"

export default function DetailProduk() {
  const { slug } = useParams<{ slug: string }>()
  // Security: sanitize slug to prevent filter injection
  const safeSlug = (slug || "").replace(/[^a-zA-Z0-9-]/g, "").substring(0, 100)

  if (safeSlug !== "pos-fnb") {
    return <NotFound />
  }

  return <DetailProdukContent safeSlug={safeSlug} />
}

function readCachedProductVideo(slug: string): VideoItem | null {
  if (typeof window === "undefined" || slug !== "pos-fnb") return null
  try {
    const raw = window.localStorage.getItem("sj_cache_dp_video_pos_fnb_v1")
    return raw ? (JSON.parse(raw) as VideoItem) : null
  } catch {
    return null
  }
}

function DetailProdukContent({ safeSlug }: { safeSlug: string }) {
  const { settings: siteSettings, isReady: settingsReady } = useSiteSettings()
  const { items: highlights, isReady: highlightsReady } = useProductHighlights()
  const initialVideo = readCachedProductVideo(safeSlug)
  const [video, setVideo] = useState<VideoItem | null>(initialVideo)
  const [videoReady, setVideoReady] = useState<boolean>(!safeSlug || Boolean(initialVideo))

  useSEO({
    title: pageTitle("POS F&B — Detail & Spesifikasi Produk"),
    description:
      "Operasional restoran & kafe jadi lebih cepat, akurat, dan rapi dengan POS F&B dari Spontan Jualan.",
    canonical: canonicalUrl(`/produk-baru/${safeSlug}`),
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Spontan Jualan POS F&B",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web, Android",
        description:
          "Operasional restoran & kafe jadi lebih cepat, akurat, dan rapi dengan POS F&B dari Spontan Jualan.",
        url: `${SITE_ORIGIN}/produk-baru/${safeSlug}`,
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Beranda",
            item: `${SITE_ORIGIN}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "POS F&B",
            item: `${SITE_ORIGIN}/produk-baru/${safeSlug}`,
          },
        ],
      },
    ],
  })

  useEffect(() => {
    let active = true
    if (!safeSlug) {
      setVideoReady(true)
      return
    }
    pb.collection("videos")
      .getFirstListItem(`placement="produk:${safeSlug}" && active = true`, {
        requestKey: null,
      })
      .then((v) => {
        if (active) {
          const item = v as unknown as VideoItem
          setVideo(item)
          if (safeSlug === "pos-fnb") {
            try {
              window.localStorage.setItem("sj_cache_dp_video_pos_fnb_v1", JSON.stringify(item))
            } catch {
              // abaikan kuota storage
            }
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setVideoReady(true)
      })

    return () => {
      active = false
    }
  }, [safeSlug])

  if (!settingsReady || !highlightsReady || !videoReady) {
    return <PageSkeleton bgClass="bg-[#F5FFF6]" />
  }

  return (
    <div className="min-h-screen bg-[#F5FFF6] font-sans antialiased text-slate-800 overflow-x-clip">
      <Navbar siteSettings={siteSettings} />
      <main id="main-content" tabIndex={-1} className="flex-grow">
        <ProductHero settings={siteSettings} />
        <FeatureHighlights highlights={highlights} settings={siteSettings} />
        <KitchenModernization settings={siteSettings} />
        <MarginTransparency settings={siteSettings} />
        <ProductVideoShowcase video={video} />
        <PaketHarga siteSettings={siteSettings} />
      </main>
      <Footer siteSettings={siteSettings} />
    </div>
  )
}
