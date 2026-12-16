import { useState } from "react"
import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import SectionLabel from "./SectionLabel"
import ProductSelectionModal from "./ProductSelectionModal"
import { Product } from "../types/cms"

export interface FeaturesProps {
  products?: Product[]
}

export default function Features({ products = [] }: FeaturesProps) {
  const [selectedProduct, setSelectedProduct] = useState<any>(null)

  if (!products || products.length === 0) return null

  const displayList = products.map((p, index) => {
    const colors = ["#0cad31", "#0891b2", "#7c3aed", "#e11d48", "#2563eb"]
    const accentColor = p.accent_color || colors[index % colors.length]

    const iconMap: Record<string, string> = {
      Zap: "⚡",
      CreditCard: "💳",
      Package: "📦",
      BarChart3: "📊",
      Users: "👥",
      Store: "🛒",
      Utensils: "🍽️",
      Shirt: "👕",
    }
    const emoji = p.emoji || iconMap[p.icon || ""] || "🚀"

    const specsObj: any = typeof p.specs === "object" && p.specs ? p.specs : {}
    const subtitle = specsObj.subtitle || p.badge || "Fitur Utama"
    const benefit =
      specsObj.benefit ||
      p.desc ||
      "Membantu operasional usaha Anda lebih tertata."

    return {
      emoji,
      title: p.name,
      subtitle,
      slug: p.slug,
      desc: p.desc || "Solusi digital cerdas untuk efisiensi usaha.",
      badge: p.badge || "SaaS",
      badgeClass:
        p.badge_class || "text-emerald-700 border-emerald-200 bg-emerald-50",
      perks: p.features || [],
      benefit,
      span2: p.span2 || false,
      accentColor,
      loginUrl:
        p.login_url || import.meta.env.VITE_DEFAULT_LOGIN_URL || "/login",
    }
  })

  return (
    <section id="produk" className="py-28 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <SectionLabel>Produk Kami</SectionLabel>
          <h2 className="text-4xl lg:text-5xl font-black text-slate-900 leading-tight tracking-tight">
            Satu Platform,{" "}
            <span className="text-gradient-emerald">Tiga Kebutuhan Usaha</span>
          </h2>
          <p className="text-slate-500 text-lg mt-4 max-w-xl mx-auto leading-relaxed">
            Setiap usaha punya cara kerja yang berbeda. Karena itu, Spontan
            Jualan hadir dengan produk yang disesuaikan dengan kebutuhan bisnis
            Anda.
          </p>
        </div>

        {/* Products grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayList.map((f) => (
            <div
              key={f.slug}
              className={`bg-white rounded-3xl p-8 border border-slate-100 shadow-card feature-card group transition-all duration-300 hover:shadow-lg hover:border-slate-200 flex flex-col ${
                f.span2 ? "lg:col-span-2" : ""
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-6">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                  style={{ backgroundColor: f.accentColor + "18" }}
                >
                  {f.emoji}
                </div>
                <span
                  className={`font-mono text-xs font-bold px-3 py-1.5 rounded-full border ${f.badgeClass}`}
                >
                  {f.badge}
                </span>
              </div>

              {/* Title & subtitle */}
              <h3 className="text-xl font-black text-slate-900 mb-1">
                {f.title}
              </h3>
              <p
                className="text-sm font-semibold mb-3"
                style={{ color: f.accentColor }}
              >
                {f.subtitle}
              </p>
              <p className="text-slate-500 text-sm leading-relaxed mb-5">
                {f.desc}
              </p>

              {/* Feature list */}
              <div
                className={`grid gap-x-4 gap-y-1.5 mb-6 flex-1 ${
                  f.span2 ? "grid-cols-2" : "grid-cols-1"
                }`}
              >
                {f.perks.map((perk) => (
                  <div
                    key={perk}
                    className="flex items-start gap-2 text-xs text-slate-600"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-white"
                      style={{ backgroundColor: f.accentColor }}
                    >
                      ✓
                    </span>
                    {perk}
                  </div>
                ))}
              </div>

              {/* Benefit highlight */}
              <div
                className="text-xs leading-relaxed p-3 rounded-xl mb-5 font-medium"
                style={{
                  backgroundColor: f.accentColor + "10",
                  color: f.accentColor,
                }}
              >
                💡 {f.benefit}
              </div>

              {/* CTA Row */}
              <div className="mt-auto flex flex-col gap-3">
                <button
                  onClick={() => setSelectedProduct(f)}
                  className="w-full flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl text-sm font-bold text-white transition-all shadow-md active:scale-[0.98] cursor-pointer hover:brightness-110"
                  style={{
                    backgroundColor: f.accentColor,
                    boxShadow: `0 4px 12px ${f.accentColor}20`,
                  }}
                >
                  Coba {f.title} <ArrowRight size={15} />
                </button>

                <Link
                  to={`/product/${f.slug}`}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-600 transition-colors text-center cursor-pointer hover:underline"
                >
                  Detail &amp; Spesifikasi Produk
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Platform Selection Modal */}
      <ProductSelectionModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  )
}
