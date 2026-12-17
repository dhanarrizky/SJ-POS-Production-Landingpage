import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import MyTim from "../components/tentang-kami/MyTim";
import KenapaKami from "../components/tentang-kami/KenapaKami";
import DariKami from "../components/tentang-kami/DariKami";
import Blog from "../components/landing-page-utama/Blog";
import PageSkeleton from "../components/common/PageSkeleton";
import { useSEO, pageTitle, canonicalUrl, SITE_ORIGIN } from "../hooks/useSEO";
import { useBlogPosts, useSiteSettings } from "../lib/cmsCache";

export default function TentangKami() {
  useSEO({
    title: pageTitle("Tentang Kami"),
    description: "Mengenal lebih dekat tim dan perjalanan Spontan Jualan.",
    canonical: canonicalUrl("/tentang-kami"),
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: "Tentang Kami - Spontan Jualan",
        url: `${SITE_ORIGIN}/tentang-kami`,
        description: "Mengenal lebih dekat tim dan perjalanan Spontan Jualan.",
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Tentang Kami", item: `${SITE_ORIGIN}/tentang-kami` },
        ],
      },
    ],
  });

  const { settings: siteSettings, isReady } = useSiteSettings();
  useBlogPosts();

  if (!isReady) {
    return <PageSkeleton bgClass="bg-[#F5FFF6]" />;
  }

  return (
    <div className="w-full bg-[#F5FFF6] min-h-screen font-sans overflow-x-clip">
      <Navbar siteSettings={siteSettings} />
      <main id="main-content" tabIndex={-1}>
        <MyTim siteSettings={siteSettings} />
        <KenapaKami siteSettings={siteSettings} />
        <DariKami siteSettings={siteSettings} />
        <Blog siteSettings={siteSettings} />
      </main>
      <Footer siteSettings={siteSettings} />
    </div>
  );
}
