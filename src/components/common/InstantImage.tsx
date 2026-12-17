import { useState } from "react"
import type { ImgHTMLAttributes } from "react"

export interface InstantImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "loading"> {
  /** Gambar di atas lipatan (hero, logo): prioritas fetch tinggi. */
  priority?: boolean
  /** Gambar cadangan lokal bila src utama gagal dimuat. */
  fallbackSrc?: string
}

/**
 * <img> tanpa penundaan loading="lazy" maupun opacity-0 agar gambar langsung
 * tampil seketika di halaman, dengan fallback otomatis bila src utama gagal dimuat.
 */
export default function InstantImage({
  priority = false,
  fallbackSrc,
  src,
  className = "",
  onError,
  alt,
  ...rest
}: InstantImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const [hidden, setHidden] = useState(false)

  const usingPrimary = Boolean(src && src !== failedSrc)
  const currentSrc = usingPrimary ? src! : fallbackSrc || ""

  if (!currentSrc || (hidden && !usingPrimary)) return null

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading="eager"
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      onError={(e) => {
        if (src && currentSrc === src && fallbackSrc && fallbackSrc !== src) {
          setFailedSrc(src)
        } else {
          setHidden(true)
        }
        onError?.(e)
      }}
      className={className}
      {...rest}
    />
  )
}
