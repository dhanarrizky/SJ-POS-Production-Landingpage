import { Trash2 } from "lucide-react"
import type { PageView } from "../../types/cms"

interface ChartPoint {
  label: string
  value: number
}

interface DashboardTrafficTabProps {
  analytics: {
    harian: number
    bulanan: number
    per_3_bulan: number
    per_6_bulan: number
    per_1_tahun: number
  }
  pageViews: PageView[]
  onDeleteAllPageViews: () => void
}

export default function DashboardTrafficTab({
  analytics,
  pageViews,
  onDeleteAllPageViews,
}: DashboardTrafficTabProps) {
  // Dynamic SVG Chart coordinates
  const chartPoints: ChartPoint[] = [
    { label: "Hari Ini", value: analytics.harian },
    {
      label: "Rata-rata 30 Hari",
      value: Math.round((analytics.bulanan / 30) * 10) / 10,
    },
    {
      label: "Rata-rata 90 Hari",
      value: Math.round((analytics.per_3_bulan / 90) * 10) / 10,
    },
    {
      label: "Rata-rata 180 Hari",
      value: Math.round((analytics.per_6_bulan / 180) * 10) / 10,
    },
    {
      label: "Rata-rata 365 Hari",
      value: Math.round((analytics.per_1_tahun / 365) * 10) / 10,
    },
  ]

  const maxVal = Math.max(...chartPoints.map((p) => p.value), 1)
  const chartHeight = 160
  const chartWidth = 500
  const padding = 30

  const pointsCoord = chartPoints.map((p, index) => {
    const x =
      padding + (index * (chartWidth - padding * 2)) / (chartPoints.length - 1)
    const y =
      chartHeight - padding - (p.value * (chartHeight - padding * 2)) / maxVal
    return { x, y, val: p.value, label: p.label }
  })

  const pathD = pointsCoord.reduce(
    (acc, p, i) => acc + `${i === 0 ? "M" : "L"} ${p.x} ${p.y} `,
    "",
  )
  const areaD =
    pathD +
    `L ${pointsCoord[pointsCoord.length - 1].x} ${chartHeight - padding} L ${pointsCoord[0].x} ${chartHeight - padding} Z`

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* SVG Traffic Trend Chart */}
      <div className="lg:col-span-2 glass border border-white/8 rounded-3xl p-6 sm:p-8">
        <h3 className="text-base font-bold text-white mb-6 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-brand" /> Tren Kunjungan
          Harian (Rata-rata Terstandardisasi)
        </h3>

        <div className="w-full flex justify-center">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full max-w-[550px] overflow-visible"
          >
            <defs>
              <linearGradient id="emeraldGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0891b2" />
                <stop offset="100%" stopColor="#0cad31" />
              </linearGradient>
              <linearGradient id="emeraldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0cad31" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#0cad31" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Grid Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((p, i) => {
              const y = padding + p * (chartHeight - padding * 2)
              return (
                <line
                  key={i}
                  x1={padding}
                  y1={y}
                  x2={chartWidth - padding}
                  y2={y}
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                  strokeDasharray="4,4"
                />
              )
            })}

            {/* Shaded Area */}
            <path d={areaD} fill="url(#emeraldAreaGrad)" />

            {/* Line Path */}
            <path
              d={pathD}
              fill="none"
              stroke="url(#emeraldGrad)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Interactive Nodes */}
            {pointsCoord.map((p, i) => (
              <g key={i} className="group cursor-pointer">
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="5"
                  fill="#0cad31"
                  stroke="#060d19"
                  strokeWidth="2"
                  className="transition-all duration-300 group-hover:scale-150"
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="12"
                  fill="#0cad31"
                  fillOpacity="0"
                  className="group-hover:fill-opacity-10"
                />
                {/* Tooltip on hover */}
                <rect
                  x={p.x - 35}
                  y={p.y - 28}
                  width="70"
                  height="20"
                  rx="5"
                  fill="#0a1628"
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth="1"
                  className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                />
                <text
                  x={p.x}
                  y={p.y - 14}
                  fill="#fff"
                  fontSize="9"
                  fontWeight="bold"
                  textAnchor="middle"
                  className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none font-mono"
                >
                  {p.val} / hari
                </text>
              </g>
            ))}

            {/* X Axis Labels */}
            {pointsCoord.map((p, i) => (
              <text
                key={i}
                x={p.x}
                y={chartHeight - 8}
                fill="rgba(255,255,255,0.4)"
                fontSize="8"
                fontWeight="bold"
                textAnchor="middle"
                className="font-sans"
              >
                {p.label}
              </text>
            ))}
          </svg>
        </div>
      </div>

      {/* Recent Page views Log list */}
      <div className="glass border border-white/8 rounded-3xl p-6 sm:p-8 flex flex-col justify-between h-[360px] lg:h-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Log
            Kunjungan Terbaru
          </h3>
          <button
            onClick={onDeleteAllPageViews}
            disabled={pageViews.length === 0}
            className="text-slate-500 hover:text-rose-400 transition-colors text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-30"
          >
            <Trash2 size={13} /> Kosongkan
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
          {pageViews.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-500 text-xs">
              Belum ada riwayat kunjungan.
            </div>
          ) : (
            pageViews.slice(0, 10).map((pv, index) => (
              <div
                key={index}
                className="flex justify-between items-center text-xs p-3 rounded-xl border border-white/5 bg-white/2 hover:bg-white/4 transition-all"
              >
                <div className="truncate max-w-[65%]">
                  <span className="text-emerald-400 font-mono font-bold mr-2">
                    {pv.ip || "Unknown"}
                  </span>
                  <span className="text-white font-medium">{pv.path}</span>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5">
                    {pv.city || "Unknown"}, {pv.country || "Unknown"}
                  </p>
                </div>
                <span className="text-[10px] font-mono text-slate-500 flex-shrink-0">
                  {new Date(pv.created).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
