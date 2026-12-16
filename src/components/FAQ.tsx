import { useState } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"
import SectionLabel from "./SectionLabel"

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-card overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full text-left flex items-start justify-between gap-4 px-7 py-5 cursor-pointer"
        aria-expanded={open}
      >
        <span className="font-bold text-slate-900 text-sm leading-relaxed">
          {q}
        </span>
        <span className="flex-shrink-0 mt-0.5 text-slate-400">
          {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </span>
      </button>
      {open && (
        <div className="px-7 pb-6">
          <div className="border-t border-slate-100 pt-4">
            {a.split("\n\n").map((para, i) => (
              <p
                key={i}
                className="text-slate-500 text-sm leading-relaxed mb-3 last:mb-0"
              >
                {para}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export interface FAQProps {
  faqs?: {
    question: string
    answer: string
  }[]
}

export default function FAQ({ faqs = [] }: FAQProps) {
  if (!faqs || faqs.length === 0) return null

  const displayFaqs = faqs.map((f) => ({ q: f.question, a: f.answer }))

  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": displayFaqs.map((f) => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a,
      },
    })),
  }

  return (
    <section id="faq" className="py-28 bg-white">
      {/* Dynamic SEO structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMarkup) }}
      />
      
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <SectionLabel>FAQ</SectionLabel>
          <h2 className="text-4xl lg:text-5xl font-black text-slate-900 leading-tight tracking-tight">
            Pertanyaan yang{" "}
            <span className="text-gradient-emerald">Sering Ditanyakan</span>
          </h2>
        </div>

        <div className="space-y-4">
          {displayFaqs.map((faq) => (
            <FAQItem key={faq.q} q={faq.q} a={faq.a} />
          ))}
        </div>
      </div>
    </section>
  )
}
