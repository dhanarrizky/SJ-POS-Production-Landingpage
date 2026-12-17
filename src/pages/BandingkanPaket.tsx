import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import ComingSoonTable from "../components/bandingkan-paket/ComingSoonTable";
import { useSiteSettings } from "../lib/cmsCache";
import { useSEO, pageTitle, canonicalUrl, SITE_ORIGIN } from "../hooks/useSEO";

export default function BandingkanPaket() {
  const { settings: siteSettings } = useSiteSettings();
  useSEO({
    title: pageTitle("Bandingkan Paket"),
    description: "Pilih paket yang paling sesuai dengan kebutuhan bisnis Anda.",
    canonical: canonicalUrl("/bandingkan-paket"),
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "Bandingkan Paket", item: `${SITE_ORIGIN}/bandingkan-paket` },
      ],
    },
  });

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#F5FFF6] overflow-x-clip">
      <Navbar siteSettings={siteSettings} />
      
      <main id="main-content" tabIndex={-1} className="flex-grow w-full max-w-[1440px] mx-auto px-4 lg:px-[71px] pt-[50px] pb-[80px]">
        <ComingSoonTable />
      </main>
      
      <Footer siteSettings={siteSettings} />
    </div>
  );
}
