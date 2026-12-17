import Navbar from "../layout/Navbar"
import Footer from "../layout/Footer"

interface PageSkeletonProps {
  /** Opsional: background wrapper, default bg-[#F5FFF6] */
  bgClass?: string
  /** Tampilkan Navbar & Footer skeleton atau tidak */
  withLayout?: boolean
}

export default function PageSkeleton({
  bgClass = "bg-[#F5FFF6]",
  withLayout = true,
}: PageSkeletonProps) {
  return (
    <div className={`min-h-screen flex flex-col font-sans ${bgClass}`}>
      {withLayout && <Navbar />}
      <main id="main-content" tabIndex={-1} className="flex-grow">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-[71px] py-16 md:py-24 animate-pulse">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="h-10 w-3/4 bg-emerald-100/80 rounded-xl" />
              <div className="h-10 w-2/3 bg-emerald-100/80 rounded-xl" />
              <div className="space-y-3 pt-2">
                <div className="h-4 w-full max-w-[460px] bg-emerald-100/60 rounded-lg" />
                <div className="h-4 w-5/6 max-w-[420px] bg-emerald-100/60 rounded-lg" />
              </div>
              <div className="h-12 w-48 bg-emerald-200/70 rounded-full mt-4" />
            </div>
            <div className="hidden lg:block h-[380px] w-full bg-emerald-100/60 rounded-3xl" />
          </div>
        </div>
      </main>
      {withLayout && <Footer />}
    </div>
  )
}
