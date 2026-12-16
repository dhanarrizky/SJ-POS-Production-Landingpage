import { ReactNode } from "react"

export interface SectionLabelProps {
  children: ReactNode
  dark?: boolean
}

export default function SectionLabel({ children, dark }: SectionLabelProps) {
  return (
    <div
      className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold font-mono mb-5 border ${
        dark
          ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
          : "border-emerald-200 text-emerald-700 bg-emerald-50"
      }`}
    >
      {children}
    </div>
  )
}
