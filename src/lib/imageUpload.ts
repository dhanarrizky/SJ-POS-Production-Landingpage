// Helper upload gambar CMS: validasi batas ukuran (5 MB PocketBase) + kompresi otomatis
// ke WebP bila resolusi besar atau mendekati batas agar tidak ditolak server.

const MAX_PB_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB sesuai skema PocketBase
const COMPRESS_TRIGGER_BYTES = 1.2 * 1024 * 1024 // Kompres jika > 1.2 MB

export async function prepareImageForUpload(
  file: File,
  options?: { maxDim?: number; quality?: number; allowSvg?: boolean },
): Promise<File> {
  const maxDim = options?.maxDim ?? 1600
  const quality = options?.quality ?? 0.85
  const allowSvg = options?.allowSvg ?? false

  if (file.type === "image/svg+xml") {
    if (allowSvg && file.size <= MAX_PB_IMAGE_BYTES) return file
    if (!allowSvg) {
      throw new Error("Format SVG tidak didukung untuk field ini. Gunakan JPG, PNG, atau WebP.")
    }
    throw new Error("Ukuran file SVG melebihi 5 MB.")
  }

  const isSupportedRaster = ["image/jpeg", "image/png", "image/webp"].includes(file.type)

  // Jika format sudah didukung dan ukurannya masih ringan, periksa dimensi atau langsung pakai
  if (isSupportedRaster && file.size <= COMPRESS_TRIGGER_BYTES) {
    return file
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ""))
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."))
    reader.readAsDataURL(file)
  })

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error("File gambar tidak valid atau rusak."))
    el.src = dataUrl
  })

  let w = img.width || maxDim
  let h = img.height || maxDim
  if (w > maxDim || h > maxDim) {
    if (w > h) {
      h = Math.round((h * maxDim) / w)
      w = maxDim
    } else {
      w = Math.round((w * maxDim) / h)
      h = maxDim
    }
  }

  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    if (file.size <= MAX_PB_IMAGE_BYTES && isSupportedRaster) return file
    throw new Error("Browser gagal memproses gambar.")
  }

  ctx.drawImage(img, 0, 0, w, h)
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/webp", quality),
  )

  if (!blob) {
    if (file.size <= MAX_PB_IMAGE_BYTES && isSupportedRaster) return file
    throw new Error("Gagal mengompresi gambar ke WebP.")
  }

  if (blob.size > MAX_PB_IMAGE_BYTES) {
    throw new Error("Ukuran gambar setelah kompresi masih melebihi batas maksimal 5 MB.")
  }

  const baseName = file.name.replace(/\.[^.]+$/, "") || "image"
  return new File([blob], `${baseName}.webp`, { type: "image/webp" })
}
