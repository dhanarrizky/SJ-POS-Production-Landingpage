import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import PageSkeleton from "../components/common/PageSkeleton";
import HeaderBerita from "../components/berita/HeaderBerita";
import DaftarBerita from "../components/berita/DaftarBerita";
import { useSEO, pageTitle, canonicalUrl, SITE_ORIGIN } from "../hooks/useSEO";
import { useBlogPosts, useSiteSettings } from "../lib/cmsCache";

export default function Berita() {
  const { items: posts, isReady: postsReady } = useBlogPosts();
  const { settings: siteSettings, isReady: settingsReady } = useSiteSettings();

  useSEO({
    title: pageTitle("Blog"),
    description: "Kumpulan artikel, tips, dan trik seputar bisnis dan UMKM.",
    canonical: canonicalUrl("/berita"),
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_ORIGIN}/berita` },
      ],
    },
  });

  if (!postsReady || !settingsReady) {
    return <PageSkeleton bgClass="bg-[#F5FFF6]" />;
  }

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#F5FFF6] overflow-x-clip">
      <Navbar siteSettings={siteSettings} />

      <main id="main-content" tabIndex={-1} className="flex-grow w-full">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-[71px] pt-[40px] pb-[20px]">
          <div className="mb-8">
            <h1 className="text-[32px] md:text-[40px] font-bold text-black leading-tight">
              Blog &amp; Artikel <span className="text-[#0CAD31]">Spontan Jualan</span>
            </h1>
            <p className="text-gray-700 text-base mt-2">
              Kumpulan artikel, tips, dan strategi seputar pengelolaan bisnis dan UMKM.
            </p>
          </div>
          {/* Hero Blog Section */}
          <HeaderBerita posts={posts} />
        </div>

        {/* Daftar Semua Berita */}
        <DaftarBerita posts={posts} />
      </main>

      <Footer siteSettings={siteSettings} />
    </div>
  );
}
