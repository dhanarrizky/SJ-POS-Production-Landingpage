import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { renderSocialIcon, InstagramIcon, WhatsAppIcon, YouTubeIcon, TwitterXIcon } from "../common/SocialIcons";
import logoUrl from "../../assets/logo.png";
import { pb } from "../../lib/pocketbase";
import { resolveSiteLogo } from "../../lib/media";
import type { SiteSettings } from "../../types/cms";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    pb.collection("site_settings")
      .getFirstListItem("", { sort: "-updated", requestKey: null })
      .then((res) => setSiteSettings(res as unknown as SiteSettings))
      .catch((err) => console.error("Failed to load site settings for Navbar:", err));
  }, []);

  const logoText = siteSettings?.site_name || "SpontanJualan";
  const contactEmail = siteSettings?.contact_email || "spontanjualan@gmail.com";
  const logoImage = resolveSiteLogo(siteSettings, logoUrl);
  
  // Navigation
  const navTentangText = siteSettings?.nav_tentang_kami_text || "Tentang Kami";
  const navProdukText = siteSettings?.nav_produk_text || "Produk";
  const navHargaText = siteSettings?.nav_harga_text || "Harga";
  const navCaraMulaiText = siteSettings?.nav_cara_mulai_text || "Cara Mulai";
  const navFaqText = siteSettings?.nav_faq_text || "FAQ";
  const navBlogText = siteSettings?.nav_blog_text || "Blog";
  const navDokumentasiText = siteSettings?.nav_dokumentasi_text || "Dokumentasi";
  const navCobaGratisText = siteSettings?.nav_coba_gratis_text || "[Coba Gratis]";

  return (
    <header className="w-full bg-white flex flex-col font-sans sticky top-0 md:top-[-64px] z-50">
      {/* Baris Atas: Logo & Kontak (Hidden on mobile) */}
      <div className="w-full border-b border-gray-200 bg-white hidden md:block">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-[71px] h-16 flex justify-between items-center">
          {/* Kiri: Logo */}
          <Link to="/" className="flex items-center gap-2">
            <img src={logoImage} alt={logoText} className="h-10" />
            <span className="font-bold text-black text-[16px] tracking-tight">{logoText}</span>
          </Link>

          {/* Kanan: Email & Sosial Media */}
          <div className="flex items-center gap-6 text-[16px] font-bold text-black">
            <span>{contactEmail}</span>
            <div className="flex items-center gap-3">
              {(() => {
                let parsedSocial = siteSettings?.social_links;
                if (parsedSocial && Array.isArray(parsedSocial) && parsedSocial.length > 0 && typeof parsedSocial[0] === "number") {
                  parsedSocial = undefined;
                } else if (typeof parsedSocial === "string") {
                  try {
                    parsedSocial = JSON.parse(parsedSocial);
                  } catch {
                    parsedSocial = undefined;
                  }
                }
                
                if (parsedSocial && Array.isArray(parsedSocial)) {
                  if (parsedSocial.length === 0) return null;
                  return parsedSocial.filter((social) => !social.hide).map((social, idx) => (
                    <a key={idx} href={social.url} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:text-[#0CAD31] hover:border-[#0CAD31] transition-colors">
                      {renderSocialIcon(social.platform, 15)}
                    </a>
                  ));
                }

                return (
                  <>
                    {siteSettings?.social_instagram && (
                      <a href={siteSettings.social_instagram} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:text-[#0CAD31] hover:border-[#0CAD31] transition-colors">
                        <InstagramIcon size={15} />
                      </a>
                    )}
                    {siteSettings?.social_whatsapp && (
                      <a href={siteSettings.social_whatsapp} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:text-[#0CAD31] hover:border-[#0CAD31] transition-colors">
                        <WhatsAppIcon size={15} />
                      </a>
                    )}
                    {siteSettings?.social_youtube && (
                      <a href={siteSettings.social_youtube} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:text-[#0CAD31] hover:border-[#0CAD31] transition-colors">
                        <YouTubeIcon size={15} />
                      </a>
                    )}
                    {siteSettings?.social_twitter && (
                      <a href={siteSettings.social_twitter} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:text-[#0CAD31] hover:border-[#0CAD31] transition-colors">
                        <TwitterXIcon size={15} />
                      </a>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* Baris Bawah: Navigasi & Tombol Aksi */}
      <div className="w-full bg-white shadow-[0_4px_10px_rgba(0,0,0,0.25)] relative z-10">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-[71px] h-16 flex justify-between items-center">
          
          {/* Mobile Logo (Visible only on mobile since top bar is hidden) */}
          <div className="md:hidden flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <img src={logoImage} alt={logoText} className="h-10" />
              <span className="font-bold text-black text-[16px] tracking-tight">{logoText}</span>
            </Link>
          </div>

          {/* Link Navigasi Kiri (Desktop) */}
          <ul className="hidden md:flex flex-wrap items-center gap-4 lg:gap-7 text-[14px] lg:text-[16px] font-bold text-black">
            {!siteSettings?.nav_tentang_kami_hide && <li><Link to="/#tentang" className="hover:text-[#0CAD31] transition-colors">{navTentangText}</Link></li>}
            {!siteSettings?.nav_produk_hide && <li><Link to="/#produk" className="hover:text-[#0CAD31] transition-colors">{navProdukText}</Link></li>}
            {!siteSettings?.nav_harga_hide && <li><Link to="/#harga" className="hover:text-[#0CAD31] transition-colors">{navHargaText}</Link></li>}
            {!siteSettings?.nav_cara_mulai_hide && <li><Link to="/#caramulai" className="hover:text-[#0CAD31] transition-colors">{navCaraMulaiText}</Link></li>}
            {!siteSettings?.nav_faq_hide && <li><Link to="/#faq" className="hover:text-[#0CAD31] transition-colors">{navFaqText}</Link></li>}
            {!siteSettings?.nav_blog_hide && <li><Link to="/#blog" className="hover:text-[#0CAD31] transition-colors">{navBlogText}</Link></li>}
            {!siteSettings?.nav_dokumentasi_hide && <li><Link to="/fitur" className="hover:text-[#0CAD31] transition-colors">{navDokumentasiText}</Link></li>}
            {!siteSettings?.nav_coba_gratis_hide && <li><Link to="/#harga" className="text-[#0CAD31] hover:text-green-700 transition-colors">{navCobaGratisText}</Link></li>}
          </ul>

          {/* Tombol Kanan (Desktop) */}
          <div className="hidden md:flex items-center gap-4 lg:gap-6">
            <Link to="/bandingkan-paket" className="font-bold text-black hover:text-[#0CAD31] transition-colors text-[14px] lg:text-[16px]">Log in</Link>
            <Link to="/bandingkan-paket" className="bg-[#0CAD31] hover:bg-[#0a962a] text-white font-bold px-4 lg:px-6 py-2 lg:py-2.5 rounded-lg transition-colors text-[14px] lg:text-[16px]">
              Daftar
            </Link>
          </div>

          {/* Hamburger Menu (Mobile) */}
          <button 
            className="md:hidden flex items-center justify-center text-black hover:text-[#0CAD31] transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-white shadow-xl border-t border-gray-100 flex flex-col z-40">
          <ul className="flex flex-col px-4 py-4 gap-4 text-[16px] font-bold text-black">
            {!siteSettings?.nav_tentang_kami_hide && <li><Link to="/#tentang" onClick={() => setIsMobileMenuOpen(false)} className="block hover:text-[#0CAD31] transition-colors">{navTentangText}</Link></li>}
            {!siteSettings?.nav_produk_hide && <li><Link to="/#produk" onClick={() => setIsMobileMenuOpen(false)} className="block hover:text-[#0CAD31] transition-colors">{navProdukText}</Link></li>}
            {!siteSettings?.nav_harga_hide && <li><Link to="/#harga" onClick={() => setIsMobileMenuOpen(false)} className="block hover:text-[#0CAD31] transition-colors">{navHargaText}</Link></li>}
            {!siteSettings?.nav_cara_mulai_hide && <li><Link to="/#caramulai" onClick={() => setIsMobileMenuOpen(false)} className="block hover:text-[#0CAD31] transition-colors">{navCaraMulaiText}</Link></li>}
            {!siteSettings?.nav_faq_hide && <li><Link to="/#faq" onClick={() => setIsMobileMenuOpen(false)} className="block hover:text-[#0CAD31] transition-colors">{navFaqText}</Link></li>}
            {!siteSettings?.nav_blog_hide && <li><Link to="/#blog" onClick={() => setIsMobileMenuOpen(false)} className="block hover:text-[#0CAD31] transition-colors">{navBlogText}</Link></li>}
            {!siteSettings?.nav_dokumentasi_hide && <li><Link to="/fitur" onClick={() => setIsMobileMenuOpen(false)} className="block hover:text-[#0CAD31] transition-colors">{navDokumentasiText}</Link></li>}
            {!siteSettings?.nav_coba_gratis_hide && <li><Link to="/#harga" onClick={() => setIsMobileMenuOpen(false)} className="block text-[#0CAD31] hover:text-green-700 transition-colors">{navCobaGratisText}</Link></li>}
          </ul>
          <div className="flex flex-col gap-3 px-4 py-6 border-t border-gray-200">
            <Link to="/bandingkan-paket" onClick={() => setIsMobileMenuOpen(false)} className="w-full text-center font-bold text-black hover:text-[#0CAD31] transition-colors py-2 border border-gray-300 rounded-lg">Log in</Link>
            <Link to="/bandingkan-paket" onClick={() => setIsMobileMenuOpen(false)} className="w-full text-center bg-[#0CAD31] hover:bg-[#0a962a] text-white font-bold py-3 rounded-lg transition-colors">
              Daftar
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
