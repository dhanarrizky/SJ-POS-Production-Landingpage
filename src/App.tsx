import { useEffect, lazy, Suspense } from "react"
import { Routes, Route, useLocation } from "react-router-dom"
import { pb } from "./lib/pocketbase"
import { parseUserAgent } from "./lib/utils"

// Route-based code splitting — each page is a separate JS chunk
const Home = lazy(() => import("./pages/Home"))
const ProductDetail = lazy(() => import("./pages/ProductDetail"))
const Dashboard = lazy(() => import("./pages/Dashboard"))

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a1628] text-white">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
        <p className="font-mono text-xs tracking-widest text-slate-400 uppercase">
          Memuat...
        </p>
      </div>
    </div>
  )
}

export default function App() {
  const location = useLocation()

  useEffect(() => {
    // SECURITY: Avoid logging dashboard visits in page_views
    // This prevents leaking administrator access patterns to public logs
    if (location.pathname.startsWith("/dashboard")) return

    async function logVisit() {
      const ua = navigator.userAgent
      const { browser, os } = parseUserAgent(ua)

      fetch(`${pb.baseUrl}/api/track`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          path: location.pathname,
          user_agent: ua,
          browser,
          os,
        }),
      }).catch((err) =>
        console.warn("Failed to log page view server-side:", err),
      )
    }

    logVisit()
  }, [location.pathname])

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:slug" element={<ProductDetail />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Suspense>
  )
}
