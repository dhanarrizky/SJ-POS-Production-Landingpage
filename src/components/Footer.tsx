import { Link } from "react-router-dom"
import { WhatsAppIcon, InstagramIcon } from "./Icons"
import logoUrl from "../assets/logo.png"

export interface FooterProps {
  siteSettings?: any
}

export default function Footer({ siteSettings }: FooterProps) {
  const brandName = siteSettings?.site_name || "Spontan Jualan"
  const siteDesc =
    siteSettings?.site_description ||
    "Ekosistem produk digital untuk membantu UMKM mengelola bisnis dengan lebih praktis."

  const linkColumns = [
    {
      title: "Produk",
      links: [
        { label: "POS Retail", href: "#produk" },
        { label: "POS F&B", href: "#produk" },
        { label: "POS Laundry", href: "#produk" },
      ],
    },
    {
      title: "Perusahaan",
      links: [
        { label: "Tentang Kami", href: "#tentang" },
        { label: "Early Partner", href: "#mitra" },
        { label: "Hubungi Kami", href: "#saran" },
      ],
    },
    {
      title: "Bantuan",
      links: [
        { label: "FAQ", href: "#faq" },
        { label: "Pusat Bantuan", href: "#" },
        { label: "Syarat & Ketentuan", href: "#" },
        { label: "Kebijakan Privasi", href: "#" },
      ],
    },
  ]

  const accessLinks = [
    {
      icon: "🌐",
      label: "Web App",
      value: siteSettings?.web_app_url || "spontanjualan.com",
      href: siteSettings?.web_app_url || "#",
    },
    {
      icon: "🤖",
      label: "Android",
      value: "Google Play",
      href: siteSettings?.footer_app_links?.google_play || "#",
    },
    {
      icon: "🍎",
      label: "iOS",
      value: "App Store",
      href: siteSettings?.footer_app_links?.app_store || "#",
    },
  ]

  const contactLinks = [
    {
      Icon: null,
      emoji: "✉️",
      label: "Email",
      value: siteSettings?.contact_email || "halo@spontanjualan.com",
      href: `mailto:${siteSettings?.contact_email || "halo@spontanjualan.com"}`,
    },
    {
      Icon: WhatsAppIcon,
      emoji: null,
      label: "WhatsApp",
      value: siteSettings?.social_whatsapp ? "Hubungi kami" : "Segera hadir",
      href: siteSettings?.social_whatsapp || "#",
    },
    {
      Icon: InstagramIcon,
      emoji: null,
      label: "Instagram",
      value: siteSettings?.social_instagram ? "@spontanjualan" : "Segera hadir",
      href: siteSettings?.social_instagram || "#",
    },
  ]

  return (
    <footer className="bg-[#0a1628] border-t border-white/8 pt-16 pb-8 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 mb-14">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-5 select-none">
              <img
                src={logoUrl}
                alt="Spontan Jualan Logo"
                className="w-9 h-9 object-contain"
              />
              <span className="text-white font-bold text-lg">{brandName}</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs mb-4">
              {siteDesc}
            </p>
            <p className="text-slate-600 text-xs mb-6">
              Dibangun secara independen oleh{" "}
              <span className="text-slate-400 font-semibold">
                Dhanar · Riyan · Ricardo
              </span>
            </p>

            {/* Access links */}
            <div className="space-y-2">
              {accessLinks.map((a) => (
                <a
                  key={a.label}
                  href={a.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <span className="text-base">{a.icon}</span>
                  <span>
                    <span className="text-slate-500 text-xs">{a.label}: </span>
                    {a.value}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {linkColumns.map((col) => (
            <div key={col.title}>
              <div className="text-white font-bold text-sm mb-4">
                {col.title}
              </div>
              <ul className="space-y-2.5">
                {col.links.map((l, idx) => (
                  <li key={idx}>
                    <a
                      href={l.href}
                      className="text-slate-400 hover:text-slate-200 text-sm transition-colors"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact column */}
          <div>
            <div className="text-white font-bold text-sm mb-4">
              Hubungi Kami
            </div>
            <ul className="space-y-3">
              {contactLinks.map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm transition-colors"
                  >
                    {c.emoji ? (
                      <span className="text-base">{c.emoji}</span>
                    ) : c.Icon ? (
                      <c.Icon size={14} />
                    ) : null}
                    <span>
                      <span className="text-slate-500 text-xs">
                        {c.label}:{" "}
                      </span>
                      {c.value}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between pt-8 border-t border-white/8 gap-4">
          <div className="space-y-1">
            <p className="font-mono text-xs text-slate-500">
              © 2026 Spontan Jualan. Dibangun secara independen untuk membantu
              UMKM Indonesia.
            </p>
            <p className="text-[10px] text-slate-600">
              🔒 Data kunjungan dicatat secara anonim untuk analitik internal.
              Kami tidak menjual data Anda.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-5">
            {[
              { label: "Kebijakan Privasi", href: "#" },
              { label: "Syarat & Ketentuan", href: "#" },
            ].map((l, idx) => (
              <a
                key={idx}
                href={l.href}
                className="text-slate-500 hover:text-slate-300 text-xs transition-colors"
              >
                {l.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10 select-none">
            <span className="w-2 h-2 rounded-full bg-brand pulse-dot" />
            <span className="font-mono text-slate-400 text-xs font-medium">
              Semua sistem operasional
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
