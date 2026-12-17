import { useEffect, useRef, useState } from "react"
import { useParams } from "react-router-dom"
import { pb } from "../lib/pocketbase"
import { useFeaturePages, useSiteSettings } from "../lib/cmsCache"
import { htmlToText } from "../lib/sanitize"
import type { VideoItem } from "../types/cms"
import Navbar from "../components/layout/Navbar"
import Footer from "../components/layout/Footer"
import PageSkeleton from "../components/common/PageSkeleton"
import FeatureHero from "../components/detail-fitur/FeatureHero"
import FeatureDetailBody from "../components/detail-fitur/FeatureDetailBody"
import { fallbackFeatures } from "../components/detail-fitur/fallbackFeatures"
import { getFeatureImages } from "../components/detail-fitur/featureImages"
import { canonicalUrl, pageTitle, SITE_ORIGIN, useSEO } from "../hooks/useSEO"
import NotFound from "./NotFound"

export default function DetailFitur() {
  const { slug } = useParams<{ slug?: string }>()
  const { items: features, isReady: featuresReady } = useFeaturePages()
  const { settings: siteSettings, isReady: settingsReady } = useSiteSettings()
  const [video, setVideo] = useState<VideoItem | null>(null)

  // Security: sanitize slug to prevent filter injection
  const safeSlug = (slug || "").replace(/[^a-zA-Z0-9-]/g, "").substring(0, 100)

  const loaded = featuresReady && settingsReady
  const list = !loaded
    ? []
    : features.length > 0
      ? features
      : fallbackFeatures
  const current = safeSlug ? list.find((f) => f.slug === safeSlug) : list[0]
  const isInvalidSlug = loaded && Boolean(safeSlug) && !current

  // Video per fitur (CMS: collection `videos`, placement "fitur:<slug>")
  const currentSlug = current?.slug
  useEffect(() => {
    let active = true
    setVideo(null)
    if (!currentSlug) return
    pb.collection("videos")
      .getFirstListItem(`placement="fitur:${currentSlug}" && active = true`)
      .then((v) => {
        if (active) setVideo(v as unknown as VideoItem)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [currentSlug])

  // Konten berganti di halaman yang sama: bawa pengguna ke atas.
  const firstRender = useRef(true)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [currentSlug])

  const name = current?.name
  const isFirstFeature = Boolean(current && list[0] && current.slug === list[0].slug)
  const featurePath =
    !safeSlug || isFirstFeature ? "/fitur" : `/fitur/${current?.slug || safeSlug}`
  useSEO({
    title: pageTitle(name || "Detail Fitur"),
    description:
      htmlToText(current?.description).slice(0, 160) ||
      "Kenali fitur-fitur unggulan Spontan Jualan yang membantu UMKM mengelola usaha lebih mudah dan terorganisir.",
    canonical: canonicalUrl(featurePath),
    noCanonical: isInvalidSlug,
    robots: isInvalidSlug ? "noindex, nofollow" : "index, follow",
    jsonLd: !isInvalidSlug
      ? {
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
              name: "Fitur",
              item: `${SITE_ORIGIN}/fitur`,
            },
            ...(safeSlug
              ? [
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: name || safeSlug,
                    item: canonicalUrl(featurePath),
                  },
                ]
              : []),
          ],
        }
      : undefined,
  })

  // Slug di URL tidak dikenal → halaman 404.
  if (isInvalidSlug) {
    return <NotFound />
  }

  if (!loaded) {
    return <PageSkeleton bgClass="bg-[#F5FFF6]" />
  }

  const images = getFeatureImages(current?.slug)

  return (
    <div className="min-h-screen bg-[#F5FFF6] font-sans antialiased text-slate-800 overflow-x-clip">
      <Navbar siteSettings={siteSettings} />
      <main id="main-content" tabIndex={-1} className="flex-grow">
        <FeatureHero
          name={name}
          title={current?.title}
          description={current?.description}
          image={images.hero}
          video={video}
        />
        <FeatureDetailBody
          features={list}
          active={current}
          screenshot={images.screenshot}
        />
      </main>
      <Footer siteSettings={siteSettings} />
    </div>
  )
}
