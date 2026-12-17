import { Link } from "react-router-dom"
import { Home, ArrowLeft, SearchX } from "lucide-react"
import Navbar from "../components/layout/Navbar"
import Footer from "../components/layout/Footer"
import { useSEO, pageTitle } from "../hooks/useSEO"

export default function NotFound() {
  useSEO({
    title: pageTitle("Halaman Tidak Ditemukan (404)"),
    description:
      "Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.",
    robots: "noindex, nofollow",
    noCanonical: true,
  })

  return (
    <div className="min-h-screen flex flex-col bg-[#F5FFF6] text-slate-900 font-sans overflow-x-clip">
      <Navbar />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-grow flex items-center justify-center px-4 py-16 lg:py-24"
      >
        <div className="max-w-xl w-full bg-white rounded-[24px] p-8 sm:p-12 shadow-[0_8px_30px_rgba(0,0,0,0.08)] border border-gray-100 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#0CAD31]/10 text-[#0CAD31] flex items-center justify-center">
            <SearchX size={40} aria-hidden="true" />
          </div>
          <p className="text-sm font-bold uppercase tracking-widest text-[#0CAD31] mb-2">
            Error 404
          </p>
          <h1 className="text-[32px] sm:text-[40px] font-bold text-black leading-tight mb-4">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-base text-gray-700 leading-relaxed mb-8">
            Maaf, halaman yang Anda tuju tidak tersedia, sudah dipindahkan, atau
            alamat URL yang dimasukkan keliru.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0CAD31] hover:bg-[#09992b] text-white font-bold px-7 py-3.5 rounded-full transition-all shadow-lg shadow-[#0CAD31]/25"
            >
              <Home size={18} aria-hidden="true" />
              Kembali ke Beranda
            </Link>
            <Link
              to="/produk-baru/pos-fnb"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#F5FFF6] hover:bg-[#dcfce7] text-[#012708] font-bold px-7 py-3.5 rounded-full border border-[#0CAD31]/30 transition-all"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              Lihat Produk POS F&amp;B
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

