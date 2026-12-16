import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Menu, X, ArrowRight } from "lucide-react"
import logoUrl from "../assets/logo.png"

export interface HeaderProps {
  navLinks: { label: string; href: string }[]
  siteName?: string
  siteSettings?: any
}

export default function Header({
  navLinks,
  siteName = "SpontanJualan",
  siteSettings,
}: HeaderProps) {
  const [navOpen, setNavOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const ctaLabel = siteSettings?.header_cta_label || "Coba Gratis"
  const ctaLink = siteSettings?.header_cta_link || "#mitra"
  const loginLabel = siteSettings?.header_login_label || "Masuk"
  const loginLink = siteSettings?.header_login_link || "#"

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const getHref = (href: string) => {
    const isHome = window.location.pathname === "/"
    if (!isHome && href.startsWith("#")) {
      return "/" + href
    }
    return href
  }

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? "nav-glass" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 flex-shrink-0 group"
          >
            <img
              src={logoUrl}
              alt="Spontan Jualan Logo"
              className="w-9 h-9 object-contain"
            />
            <span className="text-white font-bold text-[17px] tracking-tight">
              {siteName}
            </span>
          </Link>

          {/* Desktop links */}
          <nav role="navigation" aria-label="Navigasi Utama" className="hidden lg:flex items-center">
            <ul className="flex items-center gap-0.5 m-0 p-0 list-none">
              {navLinks.map((l) => (
                <li key={l.label}>
                  <a
                    href={getHref(l.href)}
                    className="text-slate-300 hover:text-white text-sm font-medium px-3 py-2 rounded-lg hover:bg-white/10 transition-all"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden lg:flex items-center gap-2.5">
            <a
              href={getHref(loginLink)}
              className="text-slate-300 hover:text-white text-sm font-semibold px-4 py-2 rounded-xl border border-white/20 hover:border-white/40 hover:bg-white/10 transition-all"
              role="button"
            >
              {loginLabel}
            </a>
            <a
              href={getHref(ctaLink)}
              className="flex items-center gap-2 text-white text-sm font-bold px-5 py-2.5 rounded-xl btn-shimmer cursor-pointer"
              role="button"
            >
              {ctaLabel} <ArrowRight size={14} />
            </a>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setNavOpen((v) => !v)}
            aria-expanded={navOpen}
            aria-label="Toggle menu navigasi"
            className="lg:hidden p-2 rounded-xl text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            {navOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile drawer */}
        {navOpen && (
          <nav role="navigation" aria-label="Navigasi Seluler" className="lg:hidden border-t border-white/10 py-4">
            <ul className="space-y-1 m-0 p-0 list-none">
              {navLinks.map((l) => (
                <li key={l.label}>
                  <a
                    href={getHref(l.href)}
                    onClick={() => setNavOpen(false)}
                    className="block text-slate-300 hover:text-white text-sm font-medium px-3 py-2.5 rounded-xl hover:bg-white/10 transition-all"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex gap-2 pt-3 border-t border-white/10 mt-2">
              <a
                href={getHref(loginLink)}
                className="flex-1 text-center text-white text-sm font-semibold py-2.5 rounded-xl border border-white/20"
                role="button"
              >
                {loginLabel}
              </a>
              <a
                href={getHref(ctaLink)}
                className="flex-1 text-center text-white text-sm font-bold py-2.5 rounded-xl btn-shimmer"
                role="button"
              >
                {ctaLabel}
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
