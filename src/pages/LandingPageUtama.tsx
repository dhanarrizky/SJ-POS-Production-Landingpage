import Navbar from "../components/layout/Navbar"
import Footer from "../components/layout/Footer"
import Header from "../components/landing-page-utama/Header"
import TentangKami from "../components/landing-page-utama/TentangKami"
import VideoDemo from "../components/landing-page-utama/VideoDemo"
import Produk from "../components/landing-page-utama/Produk"
import PaketHarga from "../components/landing-page-utama/PaketHarga"
import MitraPertama from "../components/landing-page-utama/MitraPertama"
import CaraMulai from "../components/landing-page-utama/CaraMulai"
import FeedbackCustomer from "../components/landing-page-utama/FeedbackCustomer"
import FAQ from "../components/landing-page-utama/FAQ"
import KontakSaran from "../components/landing-page-utama/KontakSaran"
import Blog from "../components/landing-page-utama/Blog"
import PageSkeleton from "../components/common/PageSkeleton"
import { useBlogPosts, useSiteSettings } from "../lib/cmsCache"
import { useSEO, pageTitle, canonicalUrl, SITE_ORIGIN } from "../hooks/useSEO"

export default function LandingPageUtama() {
  useSEO({
    title: pageTitle("Kelola Usaha Lebih Mudah"),
    description:
      "Aplikasi kasir pintar dan manajemen UMKM dari Spontan Jualan untuk mencatat transaksi, mengelola stok, dan memantau operasional bisnis.",
    canonical: canonicalUrl("/"),
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Spontan Jualan - Kelola Usaha Lebih Mudah",
      url: `${SITE_ORIGIN}/`,
      description:
        "Aplikasi kasir pintar dan manajemen UMKM dari Spontan Jualan.",
      isPartOf: {
        "@type": "WebSite",
        name: "Spontan Jualan",
        url: `${SITE_ORIGIN}/`,
      },
    },
  })

  const { settings: siteSettings, isReady } = useSiteSettings()
  // Warm cache artikel blog paralel agar section Blog langsung tampil lengkap tanpa jeda gambar
  useBlogPosts()

  if (!isReady) {
    return <PageSkeleton bgClass="bg-white" />
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 font-sans overflow-x-clip">
      <Navbar siteSettings={siteSettings} />
      <main id="main-content" tabIndex={-1} className="flex-grow">
        <Header siteSettings={siteSettings} />
        <TentangKami siteSettings={siteSettings} />
        <VideoDemo siteSettings={siteSettings} />
        <Produk siteSettings={siteSettings} />
        <PaketHarga siteSettings={siteSettings} />
        <MitraPertama siteSettings={siteSettings} />
        <CaraMulai siteSettings={siteSettings} />
        <FeedbackCustomer siteSettings={siteSettings} />
        <FAQ siteSettings={siteSettings} />
        <KontakSaran siteSettings={siteSettings} />
        <Blog siteSettings={siteSettings} />
      </main>
      <Footer siteSettings={siteSettings} />
    </div>
  )
}
