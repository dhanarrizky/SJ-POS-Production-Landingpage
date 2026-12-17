import { useEffect, useRef } from "react"
import { useParams } from "react-router-dom"
import { useLegalPages, useSiteSettings } from "../lib/cmsCache"
import { htmlToText } from "../lib/sanitize"
import Navbar from "../components/layout/Navbar"
import Footer from "../components/layout/Footer"
import PageSkeleton from "../components/common/PageSkeleton"
import LegalHero from "../components/legal/LegalHero"
import LegalBody from "../components/legal/LegalBody"
import { LEGAL_DOCS, fallbackLegal, legalItemPath } from "../components/legal/fallbackLegal"
import { canonicalUrl, pageTitle, SITE_ORIGIN, useSEO } from "../hooks/useSEO"
import NotFound from "./NotFound"

interface LegalProps {
  /** Dokumen yang ditampilkan: Kebijakan Privasi atau Syarat & Ketentuan */
  docKey: keyof typeof LEGAL_DOCS
}

export default function Legal({ docKey }: LegalProps) {
  const doc = LEGAL_DOCS[docKey]
  const { slug } = useParams<{ slug?: string }>()
  const { items: pages, isReady: pagesReady } = useLegalPages()
  const { settings: siteSettings, isReady: settingsReady } = useSiteSettings()
  const loaded = pagesReady && settingsReady

  // Security: sanitize slug (hanya dipakai untuk mencocokkan, bukan filter query)
  const safeSlug = (slug || "").replace(/[^a-zA-Z0-9-]/g, "").substring(0, 100)

  // Hanya item milik dokumen ini. Selama memuat, jangan tampilkan teks cadangan
  // agar tidak berkedip ke isi asli.
  const mine = pages.filter((p) => p.doc_group === doc.group)
  const list = !loaded
    ? []
    : mine.length > 0
      ? mine
      : fallbackLegal.filter((p) => p.doc_group === doc.group)
  // Tanpa slug = item pertama (itulah yang dibuka oleh link footer).
  const current = safeSlug ? list.find((p) => p.slug === safeSlug) : list[0]

  // Konten berganti di halaman yang sama: bawa pengguna ke atas.
  const currentSlug = current?.slug
  const firstRender = useRef(true)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [currentSlug])

  const isInvalidSlug = loaded && Boolean(safeSlug) && !current
  const legalPath = current
    ? legalItemPath(doc, current.slug, list[0]?.slug === current.slug)
    : doc.path

  useSEO({
    title: pageTitle(current ? `${doc.group} - ${current.name}` : doc.group),
    description: doc.description,
    canonical: canonicalUrl(legalPath),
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
              name: doc.group,
              item: canonicalUrl(doc.path),
            },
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

  return (
    <div className="min-h-screen bg-[#F5FFF6] font-sans antialiased text-slate-800 overflow-x-clip">
      <Navbar siteSettings={siteSettings} />
      <main id="main-content" tabIndex={-1} className="flex-grow">
        <LegalHero doc={doc} effectiveDate={htmlToText(current?.effective_date)} />
        <LegalBody doc={doc} pages={list} active={current} />
      </main>
      <Footer siteSettings={siteSettings} />
    </div>
  )
}
