import { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ChevronDown } from "lucide-react";
import { renderSocialIcon, InstagramIcon, WhatsAppIcon, YouTubeIcon, TwitterXIcon } from "../common/SocialIcons";
import InstantImage from "../common/InstantImage";
import logoUrl from "../../assets/logo.webp";
import { useSiteSettings } from "../../lib/cmsCache";
import { resolveSiteLogo } from "../../lib/media";
import {
  isExternalNavHref,
  normalizeNavHref,
  resolveNavbarAuthButtons,
  resolveNavbarItems,
} from "../../lib/navbar";
import type { SiteSettings } from "../../types/cms";

export interface NavbarProps {
  siteSettings?: SiteSettings | null;
}

export default function Navbar({ siteSettings: propSettings }: NavbarProps = {}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const { settings: siteSettings, isReady } = useSiteSettings(propSettings);
  const location = useLocation();

  const navRef = useRef<HTMLElement>(null);
  const measureListRef = useRef<HTMLUListElement>(null);
  const measureMoreRef = useRef<HTMLSpanElement>(null);
  const moreContainerRef = useRef<HTMLLIElement>(null);

  const visibleNavItems = resolveNavbarItems(siteSettings).filter((item) => !item.hide);
  const [visibleCount, setVisibleCount] = useState<number>(visibleNavItems.length);

  // Tutup dropdown & drawer mobile saat berpindah halaman
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsMoreMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!isMobileMenuOpen && !isMoreMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        setIsMoreMenuOpen(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (
        isMoreMenuOpen &&
        moreContainerRef.current &&
        !moreContainerRef.current.contains(e.target as Node)
      ) {
        setIsMoreMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [isMobileMenuOpen, isMoreMenuOpen]);

  const recalcNavOverflow = useCallback(() => {
    const navEl = navRef.current;
    const measureEl = measureListRef.current;
    if (!navEl || !measureEl) return;

    const available = navEl.clientWidth;
    if (available <= 0) return;

    const itemEls = Array.from(measureEl.children) as HTMLElement[];
    if (itemEls.length === 0) {
      setVisibleCount(0);
      return;
    }

    const vw = window.innerWidth;
    const gapPx = vw >= 1280 ? 28 : vw >= 1024 ? 24 : 16;
    const moreWidth = (measureMoreRef.current?.offsetWidth || 88) + gapPx;

    let totalAll = 0;
    itemEls.forEach((el, i) => {
      totalAll += el.offsetWidth + (i > 0 ? gapPx : 0);
    });

    if (totalAll <= available) {
      setVisibleCount(itemEls.length);
      return;
    }

    const budget = Math.max(0, available - moreWidth);
    let used = 0;
    let count = 0;
    for (let i = 0; i < itemEls.length; i++) {
      const w = itemEls[i].offsetWidth + (i > 0 ? gapPx : 0);
      if (used + w <= budget) {
        used += w;
        count++;
      } else {
        break;
      }
    }
    setVisibleCount(count);
  }, []);

  const navSignature = visibleNavItems.map((i) => `${i.label}|${i.highlight ? 1 : 0}`).join(",");

  useLayoutEffect(() => {
    if (!isReady) return;
    recalcNavOverflow();

    const navEl = navRef.current;
    if (!navEl) return;

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => recalcNavOverflow());
      observer.observe(navEl);
    }
    window.addEventListener("resize", recalcNavOverflow);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => recalcNavOverflow()).catch(() => {});
    }

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", recalcNavOverflow);
    };
  }, [isReady, navSignature, recalcNavOverflow]);

  if (!isReady) {
    return (
      <header className="w-full bg-white flex flex-col font-sans sticky top-0 md:top-[-64px] z-50">
        <div className="w-full border-b border-gray-200 bg-white hidden md:block">
          <div className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-[71px] h-16 flex justify-between items-center">
            <div className="h-8 w-36 bg-slate-100 rounded-md animate-pulse" />
            <div className="h-6 w-56 bg-slate-100 rounded-md animate-pulse" />
          </div>
        </div>
        <div className="w-full bg-white shadow-[0_4px_10px_rgba(0,0,0,0.25)] relative z-10">
          <div className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-[71px] h-16 flex justify-between items-center">
            <div className="h-6 w-64 bg-slate-100 rounded-md animate-pulse hidden md:block" />
            <div className="h-8 w-32 bg-slate-100 rounded-md animate-pulse md:hidden" />
            <div className="h-9 w-28 bg-slate-100 rounded-lg animate-pulse" />
          </div>
        </div>
      </header>
    );
  }

  const logoText = siteSettings?.site_name || "SpontanJualan";
  const contactEmail = siteSettings?.contact_email || "spontanjualan@gmail.com";
  const logoImage = resolveSiteLogo(siteSettings, logoUrl);

  const { loginLabel, loginLink, registerLabel, registerLink } =
    resolveNavbarAuthButtons(siteSettings);

  const safeVisibleCount = Math.min(visibleCount, visibleNavItems.length);
  const inlineNavItems = visibleNavItems.slice(0, safeVisibleCount);
  const overflowNavItems = visibleNavItems.slice(safeVisibleCount);

  return (
    <header className="w-full bg-white flex flex-col font-sans sticky top-0 md:top-[-64px] z-50">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>
      {/* Baris Atas: Logo & Kontak (Hidden on mobile) */}
      <div className="w-full border-b border-gray-200 bg-white hidden md:block">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-[71px] h-16 flex justify-between items-center gap-4">
          {/* Kiri: Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0 whitespace-nowrap" aria-label={`${logoText} Beranda`}>
            <InstantImage priority src={logoImage} fallbackSrc={logoUrl} alt={`${logoText} Logo`} width={37} height={40} className="h-10 w-auto" />
            <span className="font-bold text-black text-[16px] tracking-tight">{logoText}</span>
          </Link>

          {/* Kanan: Email & Sosial Media */}
          <div className="flex items-center gap-6 text-[16px] font-bold text-black shrink-0 whitespace-nowrap">
            <a href={`mailto:${contactEmail}`} className="hover:text-[#0CAD31] transition-colors">{contactEmail}</a>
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
                    <a
                      key={idx}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Kunjungi ${social.platform || "media sosial"} ${logoText}`}
                      className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:text-[#0CAD31] hover:border-[#0CAD31] transition-colors"
                    >
                      {renderSocialIcon(social.platform, 15)}
                    </a>
                  ));
                }

                return (
                  <>
                    {siteSettings?.social_instagram && (
                      <a href={siteSettings.social_instagram} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${logoText}`} className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:text-[#0CAD31] hover:border-[#0CAD31] transition-colors">
                        <InstagramIcon size={15} />
                      </a>
                    )}
                    {siteSettings?.social_whatsapp && (
                      <a href={siteSettings.social_whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${logoText}`} className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:text-[#0CAD31] hover:border-[#0CAD31] transition-colors">
                        <WhatsAppIcon size={15} />
                      </a>
                    )}
                    {siteSettings?.social_youtube && (
                      <a href={siteSettings.social_youtube} target="_blank" rel="noopener noreferrer" aria-label={`YouTube ${logoText}`} className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:text-[#0CAD31] hover:border-[#0CAD31] transition-colors">
                        <YouTubeIcon size={15} />
                      </a>
                    )}
                    {siteSettings?.social_twitter && (
                      <a href={siteSettings.social_twitter} target="_blank" rel="noopener noreferrer" aria-label={`X (Twitter) ${logoText}`} className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:text-[#0CAD31] hover:border-[#0CAD31] transition-colors">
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
        <div className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-[71px] h-16 flex justify-between items-center gap-4 lg:gap-6">
          
          {/* Mobile Logo (Visible only on mobile since top bar is hidden) */}
          <div className="md:hidden flex items-center shrink-0">
            <Link to="/" className="flex items-center gap-2 whitespace-nowrap" aria-label={`${logoText} Beranda`}>
              <InstantImage priority src={logoImage} fallbackSrc={logoUrl} alt={`${logoText} Logo`} width={37} height={40} className="h-10 w-auto" />
              <span className="font-bold text-black text-[16px] tracking-tight">{logoText}</span>
            </Link>
          </div>

          {/* Link Navigasi Kiri (Desktop) - Selalu satu baris, item berlebih masuk dropdown Lainnya */}
          <nav ref={navRef} aria-label="Navigasi utama" className="hidden md:flex items-center flex-1 min-w-0 relative">
            {/* Baris pengukur tersembunyi untuk menentukan jumlah item yang muat tanpa wrap */}
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-0 overflow-hidden invisible pointer-events-none">
              <div className="flex items-center w-max">
                <ul ref={measureListRef} className="flex items-center gap-4 lg:gap-6 xl:gap-7 text-[14px] lg:text-[15px] xl:text-[16px] font-bold whitespace-nowrap">
                  {visibleNavItems.map((item, idx) => (
                    <li key={`measure-${item.label}-${idx}`} className="shrink-0 whitespace-nowrap">
                      <span>{item.label}</span>
                    </li>
                  ))}
                </ul>
                <span ref={measureMoreRef} className="inline-flex items-center gap-1 text-[14px] lg:text-[15px] xl:text-[16px] font-bold whitespace-nowrap ml-4">
                  Lainnya
                  <ChevronDown size={15} />
                </span>
              </div>
            </div>

            <ul className="flex items-center flex-nowrap gap-4 lg:gap-6 xl:gap-7 text-[14px] lg:text-[15px] xl:text-[16px] font-bold text-black">
              {inlineNavItems.map((item, idx) => {
                const target = normalizeNavHref(item.href);
                const linkClass = item.highlight
                  ? "text-[#0CAD31] hover:text-green-700 transition-colors whitespace-nowrap"
                  : "hover:text-[#0CAD31] transition-colors whitespace-nowrap";
                return (
                  <li key={`${item.label}-${idx}`} className="shrink-0 whitespace-nowrap">
                    {isExternalNavHref(target) ? (
                      <a href={target} target="_blank" rel="noopener noreferrer" className={linkClass}>
                        {item.label}
                      </a>
                    ) : (
                      <Link to={target} className={linkClass}>
                        {item.label}
                      </Link>
                    )}
                  </li>
                );
              })}

              {overflowNavItems.length > 0 && (
                <li ref={moreContainerRef} className="relative shrink-0">
                  <button
                    type="button"
                    aria-expanded={isMoreMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-black hover:text-[#0CAD31] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Lainnya</span>
                    <ChevronDown
                      size={15}
                      aria-hidden="true"
                      className={`transition-transform duration-200 ${isMoreMenuOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {isMoreMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 top-full mt-3 min-w-[200px] bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 flex flex-col"
                    >
                      {overflowNavItems.map((item, idx) => {
                        const target = normalizeNavHref(item.href);
                        const itemClass = item.highlight
                          ? "block px-4 py-2.5 text-[14px] font-bold text-[#0CAD31] hover:bg-[#F5FFF6] transition-colors whitespace-nowrap"
                          : "block px-4 py-2.5 text-[14px] font-bold text-black hover:text-[#0CAD31] hover:bg-[#F5FFF6] transition-colors whitespace-nowrap";
                        return isExternalNavHref(target) ? (
                          <a
                            key={`more-${item.label}-${idx}`}
                            role="menuitem"
                            href={target}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setIsMoreMenuOpen(false)}
                            className={itemClass}
                          >
                            {item.label}
                          </a>
                        ) : (
                          <Link
                            key={`more-${item.label}-${idx}`}
                            role="menuitem"
                            to={target}
                            onClick={() => setIsMoreMenuOpen(false)}
                            className={itemClass}
                          >
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </li>
              )}
            </ul>
          </nav>

          {/* Tombol Kanan (Desktop) */}
          <div className="hidden md:flex items-center gap-4 lg:gap-6 shrink-0">
            {isExternalNavHref(loginLink) ? (
              <a
                href={loginLink}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-black hover:text-[#0CAD31] transition-colors text-[14px] lg:text-[16px] whitespace-nowrap"
              >
                {loginLabel}
              </a>
            ) : (
              <Link
                to={loginLink}
                className="font-bold text-black hover:text-[#0CAD31] transition-colors text-[14px] lg:text-[16px] whitespace-nowrap"
              >
                {loginLabel}
              </Link>
            )}
            {isExternalNavHref(registerLink) ? (
              <a
                href={registerLink}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#0CAD31] hover:bg-[#0a962a] text-white font-bold px-4 lg:px-6 py-2 lg:py-2.5 rounded-lg transition-colors text-[14px] lg:text-[16px] whitespace-nowrap"
              >
                {registerLabel}
              </a>
            ) : (
              <Link
                to={registerLink}
                className="bg-[#0CAD31] hover:bg-[#0a962a] text-white font-bold px-4 lg:px-6 py-2 lg:py-2.5 rounded-lg transition-colors text-[14px] lg:text-[16px] whitespace-nowrap"
              >
                {registerLabel}
              </Link>
            )}
          </div>

          {/* Hamburger Menu (Mobile) */}
          <button 
            type="button"
            aria-label={isMobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            className="md:hidden flex items-center justify-center text-black hover:text-[#0CAD31] transition-colors p-2 -mr-2 rounded-lg shrink-0"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <nav id="mobile-navigation" aria-label="Navigasi seluler" className="md:hidden absolute top-full left-0 w-full bg-white shadow-xl border-t border-gray-100 flex flex-col z-40">
          <ul className="flex flex-col px-6 sm:px-8 py-4 gap-4 text-[16px] font-bold text-black">
            {visibleNavItems.map((item, idx) => {
              const target = normalizeNavHref(item.href);
              const linkClass = item.highlight
                ? "block text-[#0CAD31] hover:text-green-700 transition-colors"
                : "block hover:text-[#0CAD31] transition-colors";
              return (
                <li key={`${item.label}-${idx}`}>
                  {isExternalNavHref(target) ? (
                    <a
                      href={target}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={linkClass}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link to={target} onClick={() => setIsMobileMenuOpen(false)} className={linkClass}>
                      {item.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="flex flex-col gap-3 px-6 sm:px-8 py-6 border-t border-gray-200">
            {isExternalNavHref(loginLink) ? (
              <a
                href={loginLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full text-center font-bold text-black hover:text-[#0CAD31] transition-colors py-2 border border-gray-300 rounded-lg"
              >
                {loginLabel}
              </a>
            ) : (
              <Link
                to={loginLink}
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full text-center font-bold text-black hover:text-[#0CAD31] transition-colors py-2 border border-gray-300 rounded-lg"
              >
                {loginLabel}
              </Link>
            )}
            {isExternalNavHref(registerLink) ? (
              <a
                href={registerLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full text-center bg-[#0CAD31] hover:bg-[#0a962a] text-white font-bold py-3 rounded-lg transition-colors"
              >
                {registerLabel}
              </a>
            ) : (
              <Link
                to={registerLink}
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full text-center bg-[#0CAD31] hover:bg-[#0a962a] text-white font-bold py-3 rounded-lg transition-colors"
              >
                {registerLabel}
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
