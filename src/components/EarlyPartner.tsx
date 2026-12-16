import { Check, ArrowRight, Star } from "lucide-react"
import SectionLabel from "./SectionLabel"

const commonBenefits = [
  "6 Bulan GRATIS tanpa biaya langganan",
  "Tanpa kartu kredit untuk memulai",
  "Akses web & aplikasi mobile",
]

const earlyPartnerPerks = [
  "Status Business Partner Pengembang",
  "Akses fitur premium tertentu gratis selamanya",
  "Suara Anda menentukan arah pengembangan produk",
  "Komunitas eksklusif mitra awal Spontan Jualan",
]

const whyItems = [
  { text: "Fitur apa yang benar-benar dibutuhkan UMKM" },
  { text: "Bagian mana yang masih bisa dibuat lebih sederhana" },
  { text: "Apa yang perlu kami perbaiki" },
  { text: "Produk seperti apa yang benar-benar membantu bisnis" },
]

export default function EarlyPartner() {
  return (
    <section id="mitra" className="py-28 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <SectionLabel>🎁 Program Mitra Awal</SectionLabel>
          <h2 className="text-4xl lg:text-5xl font-black text-slate-900 leading-tight tracking-tight">
            Mulai GRATIS 6 Bulan. <br />
            <span className="text-gradient-emerald">
              Tapi benefit terbaiknya hanya untuk 100 mitra pertama.
            </span>
          </h2>
          <p className="text-slate-500 text-lg mt-5 max-w-2xl mx-auto leading-relaxed">
            Kami ingin membangun Spontan Jualan{" "}
            <strong className="text-slate-700">bersama pemilik usaha</strong>,
            bukan hanya membuat produk lalu meninggalkannya.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Semua Mitra Card */}
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-card flex flex-col">
            <div className="mb-6">
              <div className="font-mono text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">
                Semua Mitra Baru
              </div>
              <div className="text-2xl font-black text-slate-900">
                Mulai Gratis
              </div>
            </div>

            <div className="mb-8">
              <div className="flex items-end gap-2">
                <span className="font-mono text-5xl font-black text-slate-900">
                  6 Bulan
                </span>
              </div>
              <div className="text-slate-400 text-sm mt-1">
                akses penuh tanpa biaya
              </div>
            </div>

            <ul className="space-y-3 mb-8 flex-1">
              {commonBenefits.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-3 text-sm text-slate-600"
                >
                  <span className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-emerald-100 text-brand">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {b}
                </li>
              ))}
            </ul>

            <a
              href="#"
              className="block w-full text-center font-bold py-3.5 rounded-2xl text-sm border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all text-slate-700"
            >
              Mulai via Web
            </a>
          </div>

          {/* Early Partner Card */}
          <div
            className="relative rounded-3xl p-8 border-2 border-brand shadow-screen flex flex-col"
            style={{
              background: "linear-gradient(135deg, #0a1628 0%, #0f2040 100%)",
            }}
          >
            {/* Badge */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-full text-white text-xs font-bold whitespace-nowrap shadow-emerald bg-brand select-none flex items-center gap-2">
              <Star size={12} fill="currentColor" /> Khusus 100 Mitra Pertama
            </div>

            <div className="mb-6">
              <div className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-400 mb-1">
                Early Business Partner
              </div>
              <div className="text-2xl font-black text-white">
                Bukan Sekadar Pengguna
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-center gap-3">
                <span className="font-mono text-5xl font-black text-white">
                  6 Bulan
                </span>
                <span className="text-emerald-400 font-bold text-sm">
                  + Benefit
                  <br />
                  Lifetime
                </span>
              </div>
              <div className="text-slate-400 text-sm mt-1">
                mitra awal mendapat lebih banyak
              </div>
            </div>

            <ul className="space-y-3 mb-8 flex-1">
              {earlyPartnerPerks.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-3 text-sm text-white"
                >
                  <span className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-brand text-white">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {b}
                </li>
              ))}
            </ul>

            <a
              href="#saran"
              className="block w-full text-center font-bold py-3.5 rounded-2xl text-sm text-white btn-shimmer shadow-emerald-lg"
            >
              Saya Mau Jadi Mitra Awal{" "}
              <ArrowRight size={14} className="inline ml-1" />
            </a>
          </div>
        </div>

        {/* Why section */}
        <div className="mt-16 max-w-3xl mx-auto">
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-card">
            <h3 className="text-xl font-black text-slate-900 mb-3">
              Mengapa kami melakukan ini?
            </h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-6">
              Karena kami ingin mendengar langsung dari orang yang menjalankan
              usaha setiap hari. Feedback Anda akan membantu kami menentukan:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {whyItems.map((item) => (
                <div
                  key={item.text}
                  className="flex items-start gap-2.5 text-sm text-slate-600"
                >
                  <span className="w-5 h-5 rounded-full bg-brand-light text-brand flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {item.text}
                </div>
              ))}
            </div>
            <div className="mt-6 pt-5 border-t border-slate-100">
              <p className="text-sm text-slate-700 font-semibold">
                Anda berkembang bersama bisnis Anda.{" "}
                <span className="text-brand">
                  Kami berkembang bersama masukan Anda.
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Kuota note */}
        <div className="mt-8 text-center">
          <p className="text-slate-400 text-xs italic">
            * Program Early Partner berlaku selama kuota masih tersedia. Detail
            fitur premium lifetime mengikuti ketentuan program yang berlaku.
          </p>
        </div>
      </div>
    </section>
  )
}
