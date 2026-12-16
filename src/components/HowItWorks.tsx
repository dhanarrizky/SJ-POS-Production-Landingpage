import { ArrowRight } from "lucide-react"
import SectionLabel from "./SectionLabel"

const steps = [
  {
    number: "01",
    title: "Daftar",
    desc: "Buat akun melalui web atau download aplikasi Spontan Jualan.",
    note: "Cepat dan sederhana.",
    color: "#0cad31",
  },
  {
    number: "02",
    title: "Pilih Produk",
    desc: "Pilih sistem yang sesuai dengan usaha Anda.",
    note: "Retail · F&B · Laundry",
    color: "#0891b2",
  },
  {
    number: "03",
    title: "Atur Usaha",
    desc: "Masukkan informasi usaha, produk atau menu, harga, dan data lain yang diperlukan.",
    note: null,
    color: "#7c3aed",
  },
  {
    number: "04",
    title: "Mulai Jualan",
    desc: "Gunakan Spontan Jualan untuk membantu mencatat transaksi dan mengelola operasional usaha Anda.",
    note: "Selesai.",
    color: "#f59e0b",
  },
]

export default function HowItWorks() {
  return (
    <section id="langkah" className="py-28 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <SectionLabel>Cara Mulai</SectionLabel>
          <h2 className="text-4xl lg:text-5xl font-black text-slate-900 leading-tight tracking-tight">
            ⚡ Mulai Jualan dalam{" "}
            <span className="text-gradient-emerald">4 Langkah</span>
          </h2>
          <p className="text-slate-500 text-lg mt-4 max-w-xl mx-auto leading-relaxed">
            Tidak perlu instalasi yang rumit. Tidak perlu menjadi ahli
            teknologi.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {steps.map((step, idx) => (
              <div key={step.number} className="relative">
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-card h-full flex flex-col">
                  {/* Step number */}
                  <div
                    className="font-mono text-5xl font-black mb-4 select-none"
                    style={{ color: step.color, opacity: 0.2 }}
                  >
                    {step.number}
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <h3 className="text-xl font-black text-slate-900 mb-2">
                      {step.title}
                    </h3>
                    <p className="text-slate-500 text-sm leading-relaxed">
                      {step.desc}
                    </p>
                    {step.note && (
                      <p
                        className="mt-2 font-semibold text-sm"
                        style={{ color: step.color }}
                      >
                        {step.note}
                      </p>
                    )}
                  </div>

                  {/* Connector arrow (not on last item) */}
                  {idx < steps.length - 1 && idx % 2 === 0 && (
                    <div className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 bg-slate-50 rounded-full items-center justify-center">
                      <ArrowRight size={14} className="text-slate-300" />
                    </div>
                  )}
                </div>

                {/* Down arrow between rows on mobile */}
                {idx < steps.length - 1 && (
                  <div className="sm:hidden flex justify-center mt-3">
                    <div className="w-8 h-8 rounded-full bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                      <ArrowRight
                        size={14}
                        className="text-slate-300 rotate-90"
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Closing */}
          <div className="mt-12 text-center">
            <p className="text-slate-500 text-base mb-6">
              Dari daftar sampai siap digunakan, dibuat sesederhana mungkin.
            </p>
            <a
              href="#"
              className="inline-flex items-center gap-2.5 text-white font-bold px-8 py-4 rounded-2xl btn-shimmer shadow-emerald-lg"
            >
              Mulai Sekarang — Gratis 6 Bulan <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
