import { Smartphone, Globe, Check } from "lucide-react"
import POSMockup from "./POSMockup"
import type { SiteSettings } from "../types/cms"

export interface HeroProps {
  siteSettings?: SiteSettings | null
}

export default function Hero({ siteSettings }: HeroProps) {
  const displayBenefits = siteSettings?.hero_benefits

  return (
    <section className="hero-bg noise relative overflow-hidden pt-16 min-h-screen flex flex-col">
      {/* Mesh grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(12,173,49,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(12,173,49,0.06) 1px, transparent 1px)`,
          backgroundSize: "64px 64px",
        }}
      />

      {/* Spinning ring decoration */}
      <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full border border-emerald-500/10 animate-spin-slow" />
      <div className="absolute -top-16 -right-16 w-[350px] h-[350px] rounded-full border border-emerald-500/15" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 flex-1 flex flex-col justify-center py-20 z-10">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-20">
          {/* Copy side */}
          <div className="flex-1 text-center lg:text-left max-w-2xl">
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full mb-8 border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-sm font-semibold select-none">
              <span className="w-2 h-2 rounded-full bg-brand pulse-dot" />🎁
              Gratis 6 Bulan Pertama — Khusus 100 Mitra Awal
            </div>

            <h1 className="text-[2.6rem] sm:text-[3.2rem] lg:text-[3.5rem] font-black text-white leading-[1.1] tracking-[-0.02em] mb-6">
              Kelola Usaha Lebih Mudah.{" "}
              <span className="text-gradient-emerald">
                Jualan Lebih Spontan.
              </span>
            </h1>

            <p className="text-slate-300 text-[1.05rem] leading-relaxed mb-4 max-w-[520px] mx-auto lg:mx-0">
              Satu ekosistem digital untuk membantu UMKM mengelola kasir,
              transaksi, pesanan, laundry, dan operasional usaha tanpa ribet.
            </p>
            <p className="text-slate-400 text-sm leading-relaxed mb-10 max-w-[520px] mx-auto lg:mx-0">
              Bisa digunakan langsung lewat{" "}
              <strong className="text-white">web atau aplikasi mobile</strong>.
              Daftar, atur usaha, dan mulai jualan dalam hitungan menit.
            </p>

            {/* CTA row */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start mb-8">
              <a
                id="hero-cta-web"
                href="#"
                className="inline-flex items-center justify-center gap-2.5 text-white font-bold px-8 py-4 rounded-2xl text-[0.95rem] btn-shimmer shadow-emerald-lg"
              >
                <Globe size={16} /> Mulai via Web
              </a>
              <a
                id="hero-cta-app"
                href="#"
                className="inline-flex items-center justify-center gap-2.5 text-white font-semibold px-7 py-4 rounded-2xl text-[0.95rem] border border-white/25 hover:border-white/50 hover:bg-white/10 transition-all"
              >
                <Smartphone size={16} /> Download Aplikasi
              </a>
            </div>

            {/* Trust badges */}
            {displayBenefits && displayBenefits.length > 0 && (
              <div className="flex flex-wrap gap-x-5 gap-y-2 justify-center lg:justify-start mb-8">
                {displayBenefits.map((t) => (
                  <span
                    key={t}
                    className="flex items-center gap-2 text-sm text-slate-400 select-none"
                  >
                    <span className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 bg-brand text-white">
                      <Check size={11} strokeWidth={3} />
                    </span>
                    {t}
                  </span>
                ))}
              </div>
            )}

            {/* Early partner callout */}
            <div className="inline-block border border-emerald-500/30 bg-emerald-500/10 rounded-2xl px-5 py-3 text-left">
              <p className="text-emerald-300 text-xs font-semibold mb-1">
                ⭐ Khusus 100 Mitra Pertama
              </p>
              <p className="text-slate-300 text-xs leading-relaxed">
                Dapatkan kesempatan menjadi{" "}
                <strong className="text-white">
                  Business Partner Pengembang
                </strong>{" "}
                dengan akses ke fitur premium tertentu{" "}
                <strong className="text-emerald-400">gratis selamanya</strong>.
              </p>
            </div>
          </div>

          {/* Visual side */}
          <div className="flex-1 relative w-full max-w-lg lg:max-w-none flex justify-center">
            <div className="relative w-full max-w-[480px]">
              {/* Main POS window */}
              <div className="animate-float-a rounded-[20px] overflow-hidden shadow-screen h-[400px]">
                {/* Window chrome */}
                <div className="flex items-center gap-1.5 px-4 py-3 bg-slate-900 border-b border-white/10 select-none">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <div className="flex-1 mx-3 rounded-md h-6 flex items-center px-3 border border-white/10 bg-white/5">
                    <span className="font-mono text-slate-400 text-[11px]">
                      ⚡ spontanjualan.com
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-brand pulse-dot" />
                    <span className="font-mono text-slate-400 text-[10px]">
                      LIVE
                    </span>
                  </div>
                </div>
                <div className="h-[calc(100%-44px)]">
                  <POSMockup />
                </div>
              </div>

              {/* Floating card: free period */}
              <div className="hidden sm:block absolute -left-6 top-12 glass rounded-2xl px-4 py-3 animate-float-b shadow-screen z-10 min-w-[170px]">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-2 h-2 rounded-full bg-brand pulse-dot" />
                  <span className="text-slate-300 font-medium text-[11px]">
                    Periode Gratis
                  </span>
                </div>
                <div className="font-mono text-xl font-black text-white mb-0.5">
                  6 Bulan
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-emerald-400 font-semibold text-[11px]">
                    Tanpa kartu kredit ✓
                  </span>
                </div>
              </div>

              {/* Floating card: products */}
              <div className="hidden sm:block absolute -right-6 bottom-20 glass rounded-2xl px-4 py-3 animate-float-b-delay shadow-screen z-10 min-w-[190px]">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-emerald-400">🛒</span>
                  <span className="text-slate-300 font-semibold text-[11px]">
                    Pilih Produk Anda
                  </span>
                </div>
                <div className="space-y-1">
                  {["POS Retail", "POS F&B", "POS Laundry"].map((p) => (
                    <div key={p} className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand" />
                      <span className="font-bold text-white text-[12px]">
                        {p}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Floating badge: early partner */}
              <div className="hidden sm:block absolute right-4 top-2 glass rounded-xl px-3 py-2 z-10 animate-float-b-delay2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-brand pulse-dot" />
                  <span className="font-mono text-white font-semibold text-[11px]">
                    100 Mitra Pertama · Early Partner
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wave Footer SVG */}
      <div className="relative h-20 -mb-1 flex-shrink-0 z-10">
        <svg
          viewBox="0 0 1440 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          preserveAspectRatio="none"
        >
          <path
            d="M0 80L1440 80L1440 20C1080 60 720 60 360 20C180 0 0 20 0 20L0 80Z"
            fill="#ffffff"
          />
        </svg>
      </div>
    </section>
  )
}
