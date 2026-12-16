import SectionLabel from "./SectionLabel"

const teamValues = [
  { emoji: "🧾", text: "Kasir yang mudah dipahami." },
  { emoji: "📋", text: "Pencatatan yang lebih rapi." },
  { emoji: "📦", text: "Stok yang lebih mudah dipantau." },
  { emoji: "🛒", text: "Pesanan yang tidak berantakan." },
  {
    emoji: "⚙️",
    text: "Dan sistem yang membantu pekerjaan — bukan menambah pekerjaan.",
  },
]

export interface TeamSectionProps {
  teamMembers?: {
    name: string
    role: string
    initial?: string
    color?: string
  }[]
}

export default function TeamSection({ teamMembers = [] }: TeamSectionProps) {
  if (!teamMembers || teamMembers.length === 0) return null

  const displayMembers = teamMembers

  return (
    <section id="tentang" className="py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <SectionLabel>Tentang Kami</SectionLabel>
          <h2 className="text-4xl lg:text-5xl font-black text-slate-900 leading-tight tracking-tight">
            👋 Kenalan dengan Orang di{" "}
            <span className="text-gradient-emerald">Balik Spontan Jualan</span>
          </h2>
          <p className="text-slate-500 text-lg mt-4 max-w-xl mx-auto leading-relaxed">
            Dibangun oleh Developer Independen, untuk Membantu Pemilik Usaha.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Team Cards */}
          <div className="flex justify-center gap-6 mb-16 flex-wrap">
            {displayMembers.map((m) => (
              <div
                key={m.name}
                className="flex flex-col items-center gap-3 bg-slate-50 rounded-3xl p-8 border border-slate-100 shadow-card w-48"
              >
                <div
                  className="w-20 h-20 rounded-3xl flex items-center justify-center text-white font-black text-2xl"
                  style={{ backgroundColor: m.color }}
                >
                  {m.initial}
                </div>
                <div className="text-center">
                  <div className="font-black text-slate-900 text-lg">
                    {m.name}
                  </div>
                  <div className="text-slate-400 text-xs font-mono mt-1">
                    {m.role}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Story */}
          <div className="bg-[#0a1628] rounded-3xl p-10 relative overflow-hidden">
            {/* Decorative grid */}
            <div
              className="absolute inset-0 pointer-events-none opacity-30"
              style={{
                backgroundImage: `linear-gradient(rgba(12,173,49,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(12,173,49,0.08) 1px, transparent 1px)`,
                backgroundSize: "48px 48px",
              }}
            />

            <div className="relative">
              <div className="mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-sm font-semibold font-mono mb-4">
                  <span className="w-2 h-2 rounded-full bg-brand pulse-dot" />
                  Kami melihat satu hal sederhana
                </div>
                <blockquote className="text-white text-xl font-bold leading-relaxed">
                  "Banyak UMKM membutuhkan teknologi, tetapi tidak semua
                  membutuhkan teknologi yang rumit."
                </blockquote>
              </div>

              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Pemilik usaha membutuhkan sesuatu yang bisa langsung dipakai.
              </p>

              <div className="space-y-3 mb-8">
                {teamValues.map((v) => (
                  <div
                    key={v.text}
                    className="flex items-start gap-3 text-sm text-slate-300"
                  >
                    <span className="text-base flex-shrink-0">{v.emoji}</span>
                    {v.text}
                  </div>
                ))}
              </div>

              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Dari situlah Spontan Jualan dibangun. Kami ingin membuat
                teknologi yang{" "}
                <span className="text-white font-semibold">
                  praktis, terjangkau, dan benar-benar relevan
                </span>{" "}
                dengan aktivitas usaha sehari-hari.
              </p>

              <div className="border-t border-white/10 pt-6">
                <p className="text-white font-bold text-base">
                  Spontan Jualan bukan hanya aplikasi yang kami bangun.
                </p>
                <p className="text-emerald-400 font-semibold text-sm mt-1">
                  Ini adalah produk yang ingin kami kembangkan bersama para
                  pemilik usaha.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
