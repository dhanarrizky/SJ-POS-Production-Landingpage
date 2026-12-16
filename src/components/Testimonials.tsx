import { Star } from "lucide-react"
import SectionLabel from "./SectionLabel"
import type { Testimonial } from "../types/cms"

export interface TestimonialsProps {
  testimonials?: Testimonial[]
  siteSettings?: any
}

export default function Testimonials({
  testimonials = [],
  siteSettings,
}: TestimonialsProps) {
  if (!testimonials || testimonials.length === 0) return null

  const statsList = [
    { num: siteSettings?.stats_umkm || "5.000+", label: "UMKM Global" },
    {
      num: siteSettings?.stats_transaksi || "2.5 Juta+",
      label: "Transaksi/Bulan",
    },
    { num: siteSettings?.stats_rating || "4.9 ⭐", label: "Kepuasan Layanan" },
    { num: siteSettings?.stats_uptime || "99.9%", label: "Uptime Cloud" },
  ]

  const displayTestimonials = testimonials

  return (
    <section id="testimoni" className="py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <SectionLabel>Kisah Sukses UMKM</SectionLabel>
          <h2 className="text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
            Ribuan Pemilik Usaha Sudah
            <br />
            <span className="text-gradient-emerald">Merasakan Manfaatnya</span>
          </h2>
        </div>

        {/* Testimonials Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayTestimonials.map((t) => (
            <div
              key={t.name}
              className="bg-white rounded-3xl p-8 border border-slate-100 shadow-card feature-card"
            >
              {/* Stars */}
              <div className="flex gap-0.5 mb-5 select-none">
                {Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className="text-amber-500 fill-amber-500"
                    />
                  ))}
              </div>

              {/* Quote */}
              <p className="text-slate-700 text-sm leading-relaxed mb-6 italic">
                &ldquo;{t.quote || ""}&rdquo;
              </p>

              {/* Author Info */}
              <div className="flex items-center gap-3 pt-5 border-t border-slate-100">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-sm flex-shrink-0"
                  style={{ backgroundColor: t.bg || "#10B981" }}
                >
                  {t.initials || t.name.slice(0, 2).toUpperCase() || "?"}
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-sm">
                    {t.name}
                  </div>
                  {t.role && (
                    <div className="text-xs text-slate-400">{t.role}</div>
                  )}
                  {t.loc && (
                    <div className="font-mono text-xs font-semibold mt-0.5 text-brand">
                      📍 {t.loc}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Social proof numbers */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 p-8 bg-slate-50 rounded-3xl border border-slate-200">
          {statsList.map((s) => (
            <div key={s.label} className="text-center">
              <div className="font-mono text-3xl font-black text-slate-900 mb-1">
                {s.num}
              </div>
              <div className="text-slate-500 text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
