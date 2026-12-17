import { pb } from "./pocketbase"
import type { BlogCategoryItem, BlogPost, SiteSettings } from "../types/cms"

export const DEFAULT_BLOG_CATEGORIES: BlogCategoryItem[] = [
  { id: "ai", name: "AI", show: true },
  { id: "bisnis", name: "Bisnis", show: true },
  { id: "keuangan", name: "Keuangan", show: true },
  { id: "manajemen", name: "Manajemen", show: true },
  { id: "teknologi", name: "Teknologi", show: true },
]

function slugifyCategory(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "") || `cat-${Date.now()}`
  )
}

export function parseBlogCategories(raw: unknown): BlogCategoryItem[] | null {
  if (raw === null || raw === undefined || raw === "") return null
  let value = raw
  if (typeof value === "string") {
    try {
      value = JSON.parse(value)
    } catch {
      return null
    }
  }
  if (!Array.isArray(value)) return null

  const normalized: BlogCategoryItem[] = []
  const seen = new Set<string>()
  for (const item of value) {
    if (typeof item === "string") {
      const name = item.trim()
      if (!name || seen.has(name.toLowerCase())) continue
      seen.add(name.toLowerCase())
      normalized.push({ id: slugifyCategory(name), name, show: true })
    } else if (item && typeof item === "object" && "name" in item) {
      const rawName = String((item as BlogCategoryItem).name || "").trim()
      if (!rawName || seen.has(rawName.toLowerCase())) continue
      seen.add(rawName.toLowerCase())
      normalized.push({
        id: String((item as BlogCategoryItem).id || slugifyCategory(rawName)),
        name: rawName,
        show: (item as BlogCategoryItem).show !== false,
      })
    }
  }
  return normalized
}

/**
 * Mengembalikan daftar kategori berita yang aktif dikelola CMS (atau default bila CMS belum menyimpan).
 */
export function resolveBlogCategories(
  settings?: SiteSettings | null,
  posts?: BlogPost[] | null,
): BlogCategoryItem[] {
  const parsed = parseBlogCategories(settings?.blog_categories)
  if (parsed !== null) {
    return parsed
  }

  const combined: BlogCategoryItem[] = [...DEFAULT_BLOG_CATEGORIES]
  const seen = new Set(combined.map((c) => c.name.toLowerCase()))
  for (const post of posts || []) {
    const cat = (post?.category || "").trim()
    if (!cat || seen.has(cat.toLowerCase())) continue
    seen.add(cat.toLowerCase())
    combined.push({ id: slugifyCategory(cat), name: cat, show: true })
  }
  return combined
}

/**
 * Mengembalikan daftar nama kategori yang berstatus tampil (`show !== false`) untuk halaman publik.
 */
export function getVisibleBlogCategoryNames(
  settings?: SiteSettings | null,
  posts?: BlogPost[] | null,
): string[] {
  return resolveBlogCategories(settings, posts)
    .filter((cat) => cat.show !== false)
    .map((cat) => cat.name)
}

/**
 * Mengecek apakah kategori artikel berstatus tampil di halaman publik.
 * Bila admin menyembunyikan kategori (`show: false`), artikel dengan kategori
 * tersebut ikut disembunyikan dan akan tampil kembali saat kategori diaktifkan.
 */
export function isBlogCategoryVisible(
  categoryName?: string | null,
  settings?: SiteSettings | null,
): boolean {
  const parsed = parseBlogCategories(settings?.blog_categories)
  if (parsed === null) return true
  const target = (categoryName || "").trim().toLowerCase()
  if (!target) return true
  const matched = parsed.find((c) => c.name.toLowerCase() === target)
  return matched ? matched.show !== false : true
}

/**
 * Menyaring daftar artikel agar hanya artikel dari kategori yang berstatus tampil yang muncul.
 */
export function filterPostsByVisibleCategories<T extends { category?: string | null }>(
  posts: T[],
  settings?: SiteSettings | null,
): T[] {
  return posts.filter((post) => isBlogCategoryVisible(post?.category, settings))
}

/**
 * Memastikan field `blog_categories` tersedia di schema PocketBase `site_settings`
 * saat admin menyimpan dari Dashboard meskipun PocketBase belum di-restart.
 */
export async function ensureBlogCategoriesSchemaField(): Promise<void> {
  try {
    const col = await pb.collections.getOne("site_settings", { requestKey: null })
    const schema = Array.isArray(col.schema) ? col.schema : []
    const exists = schema.some((f: any) => f?.name === "blog_categories")
    if (exists) return

    await pb.collections.update(
      col.id,
      {
        schema: [
          ...schema,
          {
            id: "ssblogcat",
            name: "blog_categories",
            type: "json",
            required: false,
            options: { maxSize: 2000000 },
          },
        ],
      },
      { requestKey: null },
    )
  } catch (err) {
    console.warn("Tidak dapat memverifikasi schema blog_categories otomatis:", err)
  }
}
