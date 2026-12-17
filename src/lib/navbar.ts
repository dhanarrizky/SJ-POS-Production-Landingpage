import type { NavLink, SiteSettings } from "../types/cms"

export interface NavPresetOption {
  label: string
  href: string
}

export const NAV_PAGE_PRESETS: NavPresetOption[] = [
  { label: "Beranda (Atas)", href: "/" },
  { label: "Section Tentang Kami", href: "/#tentang" },
  { label: "Section Produk", href: "/#produk" },
  { label: "Section Harga", href: "/#harga" },
  { label: "Section Cara Mulai", href: "/#caramulai" },
  { label: "Section FAQ", href: "/#faq" },
  { label: "Section Blog", href: "/#blog" },
  { label: "Section Kontak", href: "/#kontak" },
  { label: "Halaman Bandingkan Paket", href: "/bandingkan-paket" },
  { label: "Halaman Dokumentasi / Fitur", href: "/fitur" },
  { label: "Halaman Tentang Kami", href: "/tentang-kami" },
  { label: "Halaman Berita / Artikel", href: "/berita" },
  { label: "Halaman Produk POS F&B", href: "/produk-baru/pos-fnb" },
  { label: "Kebijakan Privasi", href: "/kebijakan-privasi" },
  { label: "Syarat & Ketentuan", href: "/syarat-ketentuan" },
]

export function isExternalNavHref(href: string): boolean {
  return /^(https?:\/\/|mailto:|tel:)/i.test(href.trim())
}

export function normalizeNavHref(href?: string): string {
  const trimmed = (href || "").trim()
  if (!trimmed) return "/"
  if (isExternalNavHref(trimmed)) return trimmed
  if (trimmed.startsWith("#")) {
    return trimmed.length > 1 ? `/${trimmed}` : "/#"
  }
  if (trimmed.startsWith("/")) return trimmed
  return `/${trimmed}`
}

export function buildDefaultNavbarItems(settings?: SiteSettings | null): NavLink[] {
  return [
    {
      label: settings?.nav_tentang_kami_text || "Tentang Kami",
      href: "/#tentang",
      hide: Boolean(settings?.nav_tentang_kami_hide),
      highlight: false,
      managed: true,
    },
    {
      label: settings?.nav_produk_text || "Produk",
      href: "/#produk",
      hide: Boolean(settings?.nav_produk_hide),
      highlight: false,
      managed: true,
    },
    {
      label: settings?.nav_harga_text || "Harga",
      href: "/#harga",
      hide: Boolean(settings?.nav_harga_hide),
      highlight: false,
      managed: true,
    },
    {
      label: settings?.nav_cara_mulai_text || "Cara Mulai",
      href: "/#caramulai",
      hide: Boolean(settings?.nav_cara_mulai_hide),
      highlight: false,
      managed: true,
    },
    {
      label: settings?.nav_faq_text || "FAQ",
      href: "/#faq",
      hide: Boolean(settings?.nav_faq_hide),
      highlight: false,
      managed: true,
    },
    {
      label: settings?.nav_blog_text || "Blog",
      href: "/#blog",
      hide: Boolean(settings?.nav_blog_hide),
      highlight: false,
      managed: true,
    },
    {
      label: settings?.nav_dokumentasi_text || "Dokumentasi",
      href: "/fitur",
      hide: Boolean(settings?.nav_dokumentasi_hide),
      highlight: false,
      managed: true,
    },
    {
      label: settings?.nav_coba_gratis_text || "[Coba Gratis]",
      href: "/#harga",
      hide: Boolean(settings?.nav_coba_gratis_hide),
      highlight: true,
      managed: true,
    },
  ]
}

export function parseHeaderMenu(raw: unknown): NavLink[] | null {
  if (!raw) return null
  let parsed = raw
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed)
    } catch {
      return null
    }
  }
  if (!Array.isArray(parsed)) return null
  return parsed.filter(
    (item): item is NavLink => Boolean(item && typeof item === "object" && "label" in item),
  )
}

export function isManagedNavMenu(raw: unknown): boolean {
  const parsed = parseHeaderMenu(raw)
  if (!parsed || parsed.length === 0) return false
  return parsed.some((item) => item.managed === true)
}

export function allLegacyNavHidden(settings?: SiteSettings | null): boolean {
  return Boolean(
    settings?.nav_tentang_kami_hide &&
      settings?.nav_produk_hide &&
      settings?.nav_harga_hide &&
      settings?.nav_cara_mulai_hide &&
      settings?.nav_faq_hide &&
      settings?.nav_blog_hide &&
      settings?.nav_dokumentasi_hide &&
      settings?.nav_coba_gratis_hide,
  )
}

export function resolveNavbarItems(settings?: SiteSettings | null): NavLink[] {
  const parsed = parseHeaderMenu(settings?.header_menu)
  if (parsed && parsed.some((item) => item.managed === true)) {
    return parsed.map((item) => ({
      label: item.label || "",
      href: item.href || "/",
      hide: Boolean(item.hide),
      highlight: Boolean(item.highlight),
      managed: true,
    }))
  }
  if (parsed && parsed.length === 0 && allLegacyNavHidden(settings)) {
    return []
  }
  return buildDefaultNavbarItems(settings)
}

export function resolveNavbarAuthButtons(settings?: SiteSettings | null) {
  const managed = isManagedNavMenu(settings?.header_menu) || (
    Array.isArray(parseHeaderMenu(settings?.header_menu)) &&
    parseHeaderMenu(settings?.header_menu)!.length === 0 &&
    allLegacyNavHidden(settings)
  )

  const rawLoginLabel = settings?.header_login_label?.trim() || "Log in"
  const rawRegisterLabel = settings?.header_register_label?.trim() || "Daftar"

  const rawLoginLink = settings?.header_login_link?.trim() || ""
  const rawRegisterLink = settings?.header_register_link?.trim() || ""

  const loginLink = managed
    ? normalizeNavHref(rawLoginLink || "/bandingkan-paket")
    : normalizeNavHref(!rawLoginLink || rawLoginLink === "#" ? "/bandingkan-paket" : rawLoginLink)

  const registerLink = managed
    ? normalizeNavHref(rawRegisterLink || "/bandingkan-paket")
    : normalizeNavHref(
        !rawRegisterLink || rawRegisterLink === "#" || rawRegisterLink === "#harga"
          ? "/bandingkan-paket"
          : rawRegisterLink,
      )

  return {
    loginLabel: rawLoginLabel,
    loginLink,
    registerLabel: rawRegisterLabel,
    registerLink,
  }
}
