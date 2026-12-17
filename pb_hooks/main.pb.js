// pb_hooks/main.pb.js

routerAdd("GET", "/sitemap.xml", (c) => {
  const SITE_DOMAIN = "https://spontanjualan.id"
  const FALLBACK_FEATURE_SLUGS = [
    "customer-ui",
    "bayar-dari-meja",
    "kasir",
    "display-kitchen",
    "owner",
    "laporan-penjualan",
    "laporan-bisnis",
    "manajemen-pengguna",
    "poin-bisnis",
    "manajemen-meja",
    "shift-kasir",
    "deteksi-inventori",
    "resep",
  ]
  const FALLBACK_PRIVACY_SLUGS = [
    "kebijakan-privasi",
    "data-yang-dikumpulkan",
    "cara-pengumpulan-data",
    "tujuan-penggunaan-data",
    "pengungkapan-data",
    "penyimpanan-data",
    "keamanan-data",
    "cookie",
    "hak-subjek-data",
    "data-anak",
    "tautan-pihak-ketiga",
    "perubahan-kebijakan",
    "hubungi-kami-privasi",
  ]
  const FALLBACK_TERMS_SLUGS = [
    "syarat-ketentuan",
    "penerimaan-akun",
    "layanan-paket",
    "pembayaran-masa-gratis",
    "kewajiban-larangan",
    "data-merchant",
    "kekayaan-intelektual",
    "batasan-tanggung-jawab",
    "penangguhan-pengakhiran",
    "perubahan-syarat",
    "hukum-sengketa",
    "hubungi-kami-syarat",
  ]
  const FALLBACK_BLOG_SLUGS = [
    "tren-umkm-indonesia-2026",
    "ai-jadi-senjata-baru-umkm-2026",
    "kelola-umkm-lebih-efisien-sistem-digital",
    "strategi-keuangan-umkm-bisnis-berkelanjutan",
    "teknologi-digital-wajib-dipahami-umkm",
  ]

  const escapeXml = (str) => {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;")
  }

  const formatLastMod = (raw) => {
    if (!raw) return ""
    const s = String(raw).trim()
    const m = s.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}:\d{2})/)
    if (m) return `${m[1]}T${m[2]}Z`
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
    return ""
  }

  const dao = $app.dao()

  let siteUpdated = ""
  try {
    const settings = dao.findRecordsByFilter("site_settings", "id != ''", "-updated", 1, 0)
    if (settings && settings.length > 0) {
      siteUpdated = formatLastMod(settings[0].getString("updated"))
    }
  } catch (e) {}

  let featureRecords = []
  try {
    featureRecords = dao.findRecordsByFilter(
      "feature_pages",
      "active = true",
      "sort_order,created",
      50000,
      0,
    )
  } catch (e) {}

  let blogRecords = []
  try {
    blogRecords = dao.findRecordsByFilter(
      "blog_posts",
      "active = true",
      "-created",
      50000,
      0,
    )
  } catch (e) {}

  let legalRecords = []
  try {
    legalRecords = dao.findRecordsByFilter(
      "legal_pages",
      "active = true",
      "sort_order,created",
      50000,
      0,
    )
  } catch (e) {}

  const urls = []
  const seen = {}
  const addUrl = (loc, lastmod) => {
    if (!loc || seen[loc]) return
    seen[loc] = true
    urls.push({ loc, lastmod: lastmod || "" })
  }

  // Core landing & main product pages
  addUrl(`${SITE_DOMAIN}/`, siteUpdated)
  addUrl(`${SITE_DOMAIN}/produk-baru/pos-fnb`, siteUpdated)
  addUrl(`${SITE_DOMAIN}/tentang-kami`, siteUpdated)

  // Fitur (item 0 canonical = /fitur; item 1..N = /fitur/<slug>)
  const firstFeatureLastMod =
    featureRecords.length > 0
      ? formatLastMod(featureRecords[0].getString("updated"))
      : ""
  addUrl(`${SITE_DOMAIN}/fitur`, firstFeatureLastMod)
  if (featureRecords.length > 0) {
    featureRecords.forEach((f, idx) => {
      if (idx === 0) return
      const slug = (f.getString("slug") || "").trim()
      if (slug) {
        addUrl(
          `${SITE_DOMAIN}/fitur/${encodeURIComponent(slug)}`,
          formatLastMod(f.getString("updated")),
        )
      }
    })
  } else {
    FALLBACK_FEATURE_SLUGS.slice(1).forEach((slug) => {
      addUrl(`${SITE_DOMAIN}/fitur/${encodeURIComponent(slug)}`, "")
    })
  }

  // Berita / Blog
  const newestBlogLastMod =
    blogRecords.length > 0
      ? formatLastMod(blogRecords[0].getString("updated"))
      : ""
  addUrl(`${SITE_DOMAIN}/berita`, newestBlogLastMod)
  if (blogRecords.length > 0) {
    blogRecords.forEach((b) => {
      const slug = (b.getString("slug") || b.getId() || "").trim()
      if (slug) {
        addUrl(
          `${SITE_DOMAIN}/berita/${encodeURIComponent(slug)}`,
          formatLastMod(b.getString("updated")),
        )
      }
    })
  } else {
    FALLBACK_BLOG_SLUGS.forEach((slug) => {
      addUrl(`${SITE_DOMAIN}/berita/${encodeURIComponent(slug)}`, "")
    })
  }

  // Bandingkan Paket
  addUrl(`${SITE_DOMAIN}/bandingkan-paket`, "")

  // Legal: Kebijakan Privasi & Syarat & Ketentuan (item 0 = path dasar)
  const privacyItems = legalRecords.filter(
    (l) => l.getString("doc_group") === "Kebijakan Privasi",
  )
  const termsItems = legalRecords.filter(
    (l) => l.getString("doc_group") === "Syarat & Ketentuan",
  )

  addUrl(
    `${SITE_DOMAIN}/kebijakan-privasi`,
    privacyItems.length > 0
      ? formatLastMod(privacyItems[0].getString("updated"))
      : "",
  )
  if (privacyItems.length > 0) {
    privacyItems.forEach((l, idx) => {
      if (idx === 0) return
      const slug = (l.getString("slug") || "").trim()
      if (slug) {
        addUrl(
          `${SITE_DOMAIN}/kebijakan-privasi/${encodeURIComponent(slug)}`,
          formatLastMod(l.getString("updated")),
        )
      }
    })
  } else {
    FALLBACK_PRIVACY_SLUGS.slice(1).forEach((slug) => {
      addUrl(`${SITE_DOMAIN}/kebijakan-privasi/${encodeURIComponent(slug)}`, "")
    })
  }

  addUrl(
    `${SITE_DOMAIN}/syarat-ketentuan`,
    termsItems.length > 0
      ? formatLastMod(termsItems[0].getString("updated"))
      : "",
  )
  if (termsItems.length > 0) {
    termsItems.forEach((l, idx) => {
      if (idx === 0) return
      const slug = (l.getString("slug") || "").trim()
      if (slug) {
        addUrl(
          `${SITE_DOMAIN}/syarat-ketentuan/${encodeURIComponent(slug)}`,
          formatLastMod(l.getString("updated")),
        )
      }
    })
  } else {
    FALLBACK_TERMS_SLUGS.slice(1).forEach((slug) => {
      addUrl(`${SITE_DOMAIN}/syarat-ketentuan/${encodeURIComponent(slug)}`, "")
    })
  }

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  urls.forEach((u) => {
    xml += "  <url>\n"
    xml += `    <loc>${escapeXml(u.loc)}</loc>\n`
    if (u.lastmod) {
      xml += `    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n`
    }
    xml += "  </url>\n"
  })
  xml += "</urlset>"

  c.response().header().set("Content-Type", "application/xml; charset=utf-8")
  c.response().header().set("Cache-Control", "public, max-age=3600")
  return c.string(200, xml)
})

// Endpoint POST /api/track untuk tracking page views secara server-side
routerAdd("POST", "/api/track", (c) => {
  let data = {}
  try {
    data = $apis.requestInfo(c).data || {}
  } catch (e) {
    // Fallback
  }

  // Input validation & length constraints
  const rawPath = String(data.path || "/")
  const rawUserAgent = String(
    data.user_agent || c.request().header.get("User-Agent") || "",
  )
  const rawBrowser = String(data.browser || "Lainnya")
  const rawOs = String(data.os || "Lainnya")

  const path = rawPath.substring(0, 255)
  const userAgent = rawUserAgent.substring(0, 500)
  const browser = rawBrowser.substring(0, 50)
  const os = rawOs.substring(0, 50)

  // Field analitik tambahan (dibatasi panjang & karakternya)
  const referrer = String(data.referrer || "").substring(0, 255)
  const rawDevice = String(data.device || "")
  const device =
    ["mobile", "tablet", "desktop"].indexOf(rawDevice) >= 0
      ? rawDevice
      : "desktop"
  const idPattern = /[^a-zA-Z0-9-]/g
  const visitorId = String(data.visitor_id || "")
    .replace(idPattern, "")
    .substring(0, 64)
  const sessionId = String(data.session_id || "")
    .replace(idPattern, "")
    .substring(0, 64)

  // Membaca IP dari request header/connection server-side secara akurat
  const ip = c.realIP() || "Unknown"

  // Geo dari header reverse proxy/CDN bila tersedia (mis. Cloudflare).
  // Tanpa header tersebut nilainya tetap "Unknown".
  const readHeader = (name) => {
    try {
      return String(c.request().header.get(name) || "").substring(0, 100)
    } catch (e) {
      return ""
    }
  }
  const country =
    readHeader("CF-IPCountry") || readHeader("X-Vercel-IP-Country") || "Unknown"
  const region = readHeader("CF-Region") || "Unknown"
  const city = readHeader("CF-IPCity") || "Unknown"

  try {
    const collection = $app.dao().findCollectionByNameOrId("page_views")
    const record = new Record(collection)
    record.set("path", path)
    record.set("user_agent", userAgent)
    record.set("ip", ip)
    record.set("country", country)
    record.set("region", region)
    record.set("city", city)
    record.set("browser", browser)
    record.set("os", os)
    record.set("referrer", referrer)
    record.set("device", device)
    record.set("visitor_id", visitorId)
    record.set("session_id", sessionId)

    $app.dao().saveRecord(record)
  } catch (e) {
    return c.json(500, { error: e.message || "Gagal menyimpan log kunjungan" })
  }

  // Security: Do not leak the visitor's IP address back in the response
  return c.json(200, { success: true })
})

// Endpoint DELETE /api/clear-traffic untuk mengosongkan log page views (hanya untuk admin)
routerAdd("DELETE", "/api/clear-traffic", (c) => {
  const admin = c.get("admin")
  if (!admin) {
    return c.json(403, { error: "Forbidden: Admin access required" })
  }

  try {
    $app.dao().db().newQuery("DELETE FROM page_views").execute()
  } catch (e) {
    return c.json(500, {
      error: e.message || "Gagal mengosongkan log page views",
    })
  }

  return c.json(200, { success: true })
})

// Event hook sebelum create suggestions untuk mencatat IP pengirim dan menerapkan rate limiting
onRecordBeforeCreateRequest(
  (e) => {
    const dao = $app.dao()
    const ip = e.httpContext.realIP() || "Unknown"

    // Simpan IP client pada record suggestion
    e.record.set("ip", ip)

    // Terapkan rate limit: Maksimal 1 saran per IP per 60 detik
    const oneMinuteAgo = new Date(Date.now() - 60000)
      .toISOString()
      .replace("T", " ")
      .substring(0, 19)

    let count = 0
    try {
      const row = {}
      const query = dao
        .db()
        .newQuery(
          "SELECT COUNT(*) as total FROM suggestions WHERE ip = {:ip} AND created > {:time}",
        )
      query.bind({ ip: ip, time: oneMinuteAgo })
      query.one(row)
      count = parseInt(row.total || "0", 10)
    } catch (err) {
      // Abaikan validasi jika query gagal (misalnya saat migrasi kolom belum selesai)
    }

    if (count > 0) {
      throw new BadRequestError(
        "Harap tunggu 60 detik sebelum mengirim saran lagi.",
      )
    }
  },
  "suggestions",
)

// Global middleware: proteksi file sensitif, security headers, caching, dan HTTP 404 SPA handling
routerUse((next) => {
  return (c) => {
    const SITE_DOMAIN = "https://spontanjualan.id"

    const FALLBACK_FEATURE_SLUGS = [
      "customer-ui",
      "bayar-dari-meja",
      "kasir",
      "display-kitchen",
      "owner",
      "laporan-penjualan",
      "laporan-bisnis",
      "manajemen-pengguna",
      "poin-bisnis",
      "manajemen-meja",
      "shift-kasir",
      "deteksi-inventori",
      "resep",
    ]

    const FALLBACK_PRIVACY_SLUGS = [
      "kebijakan-privasi",
      "data-yang-dikumpulkan",
      "cara-pengumpulan-data",
      "tujuan-penggunaan-data",
      "pengungkapan-data",
      "penyimpanan-data",
      "keamanan-data",
      "cookie",
      "hak-subjek-data",
      "data-anak",
      "tautan-pihak-ketiga",
      "perubahan-kebijakan",
      "hubungi-kami-privasi",
    ]

    const FALLBACK_TERMS_SLUGS = [
      "syarat-ketentuan",
      "penerimaan-akun",
      "layanan-paket",
      "pembayaran-masa-gratis",
      "kewajiban-larangan",
      "data-merchant",
      "kekayaan-intelektual",
      "batasan-tanggung-jawab",
      "penangguhan-pengakhiran",
      "perubahan-syarat",
      "hukum-sengketa",
      "hubungi-kami-syarat",
    ]

    const FALLBACK_BLOG_SLUGS = [
      "tren-umkm-indonesia-2026",
      "ai-jadi-senjata-baru-umkm-2026",
      "kelola-umkm-lebih-efisien-sistem-digital",
      "strategi-keuangan-umkm-bisnis-berkelanjutan",
      "teknologi-digital-wajib-dipahami-umkm",
      "sjzytd9s364vzqn",
      "q6k9nkm6oynq2ho",
      "9lomm7ygcs1s3o8",
      "z1hovcuxtqs8ots",
      "5u3vjl3ehsdd889",
    ]

    const decodeUtf8 = (bytes) => {
      let out = ""
      let i = 0
      while (i < bytes.length) {
        const b1 = bytes[i++] & 0xff
        if (b1 < 0x80) {
          out += String.fromCharCode(b1)
        } else if ((b1 & 0xe0) === 0xc0 && i < bytes.length) {
          const b2 = bytes[i++] & 0x3f
          out += String.fromCharCode(((b1 & 0x1f) << 6) | b2)
        } else if ((b1 & 0xf0) === 0xe0 && i + 1 < bytes.length) {
          const b2 = bytes[i++] & 0x3f
          const b3 = bytes[i++] & 0x3f
          out += String.fromCharCode(((b1 & 0x0f) << 12) | (b2 << 6) | b3)
        } else if ((b1 & 0xf8) === 0xf0 && i + 2 < bytes.length) {
          const b2 = bytes[i++] & 0x3f
          const b3 = bytes[i++] & 0x3f
          const b4 = bytes[i++] & 0x3f
          const cp =
            (((b1 & 0x07) << 18) | (b2 << 12) | (b3 << 6) | b4) - 0x10000
          out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff))
        }
      }
      return out
    }

    const getPublicDir = () => {
      try {
        const bytes = $os.readFile("./pb_public/index.html")
        if (bytes && bytes.length > 0) return "./pb_public"
      } catch (e) {}
      try {
        const bytes = $os.readFile("./dist/index.html")
        if (bytes && bytes.length > 0) return "./dist"
      } catch (e) {}
      return "./pb_public"
    }

    const publicFileExists = (relPath) => {
      const dir = getPublicDir()
      try {
        const bytes = $os.readFile(dir + relPath)
        return Boolean(bytes)
      } catch (e) {
        return false
      }
    }

    const readIndexHtml = () => {
      const dir = getPublicDir()
      try {
        const bytes = $os.readFile(dir + "/index.html")
        return decodeUtf8(bytes)
      } catch (e) {
        return ""
      }
    }

    const escapeHtmlAttr = (str) => {
      return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
    }

    const applySecurityHeaders = (res, isHtml) => {
      if (!res) return
      res.header().set("X-Content-Type-Options", "nosniff")
      res.header().set("X-Frame-Options", "DENY")
      res.header().set("Referrer-Policy", "strict-origin-when-cross-origin")
      res
        .header()
        .set(
          "Content-Security-Policy",
          "default-src 'self'; " +
            "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://static.cloudflareinsights.com; " +
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
            "font-src 'self' https://fonts.gstatic.com data:; " +
            "img-src 'self' data: https:; " +
            "connect-src 'self' https://www.google-analytics.com https://cloudflareinsights.com; " +
            "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com; " +
            "base-uri 'self'; " +
            "form-action 'self'; " +
            "object-src 'none'; " +
            "frame-ancestors 'none';",
        )
      res
        .header()
        .set(
          "Strict-Transport-Security",
          "max-age=31536000; includeSubDomains",
        )
      res
        .header()
        .set(
          "Permissions-Policy",
          "camera=(), microphone=(), geolocation=(), payment=()",
        )
      if (isHtml) {
        res.header().set("Cache-Control", "no-cache")
      }
    }

    const isSensitiveOrHiddenPath = (rawPath) => {
      let decoded = rawPath
      try {
        decoded = decodeURIComponent(rawPath)
      } catch (e) {
        return "forbidden"
      }

      const lower = decoded.toLowerCase()

      if (
        lower.indexOf("..") >= 0 ||
        lower.indexOf("\\") >= 0 ||
        lower.indexOf("\0") >= 0
      ) {
        return "forbidden"
      }

      const segments = lower.split("/")
      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i]
        if (!seg) continue
        if (seg.charAt(0) === "." && seg !== ".well-known") {
          return "forbidden"
        }
      }

      const blockedPrefixes = [
        "/pb_data",
        "/pb_hooks",
        "/pb_migrations",
        "/pocketbase",
        "/node_modules",
        "/src",
        "/scripts",
      ]
      for (let i = 0; i < blockedPrefixes.length; i++) {
        const p = blockedPrefixes[i]
        if (
          lower === p ||
          lower.indexOf(p + "/") === 0 ||
          lower.indexOf(p + ".") === 0
        ) {
          return "forbidden"
        }
      }

      const blockedExact = [
        "/package.json",
        "/package-lock.json",
        "/pnpm-lock.yaml",
        "/tsconfig.json",
        "/vite.config.ts",
        "/dockerfile",
        "/schema.json",
        "/changelog.md",
        "/agents.md",
        "/license.md",
        "/readme.md",
      ]
      for (let i = 0; i < blockedExact.length; i++) {
        if (lower === blockedExact[i]) {
          return "forbidden"
        }
      }

      const sensitiveExts = [
        ".env",
        ".sql",
        ".zip",
        ".tar",
        ".gz",
        ".tgz",
        ".7z",
        ".rar",
        ".bak",
        ".old",
        ".orig",
        ".swp",
        ".swo",
        ".php",
        ".asp",
        ".aspx",
        ".jsp",
        ".cgi",
        ".pl",
        ".py",
        ".sh",
        ".ps1",
        ".bat",
        ".ini",
        ".conf",
        ".log",
        ".yml",
        ".yaml",
        ".toml",
        ".pem",
        ".key",
        ".crt",
        ".p12",
        ".db",
        ".sqlite",
        ".sqlite3",
        ".cjs",
        ".mjs",
        ".ts",
        ".tsx",
      ]
      for (let i = 0; i < sensitiveExts.length; i++) {
        const ext = sensitiveExts[i]
        if (lower.length >= ext.length && lower.slice(-ext.length) === ext) {
          return "not_found"
        }
      }

      return null
    }

    const hasActiveRecordBySlug = (collection, slug, extraFilter) => {
      try {
        const dao = $app.dao()
        const filter = extraFilter
          ? `active = true && (slug = {:s} || id = {:s}) && ${extraFilter}`
          : `active = true && (slug = {:s} || id = {:s})`
        const rec = dao.findFirstRecordByFilter(collection, filter, { s: slug })
        return rec || null
      } catch (e) {
        return null
      }
    }

    const getSiteShellDefaults = () => {
      let siteName = "SpontanJualan"
      let heroTitle = "Bantu Bisnis Anda Tumbuh Lebih Mudah"
      let heroSubtitle =
        "Spontan Jualan menyediakan berbagai solusi digital untuk membantu bisnis menjalankan operasional, mengelola transaksi, dan berkembang mengikuti kebutuhan zaman."
      let logoSrc = "/favicon.png"
      let footerCopyright = "© 2026 Spontan Jualan. Semua hak dilindungi."
      let navItems = [
        { href: "/#tentang", label: "Tentang Kami", hide: false },
        { href: "/#produk", label: "Produk", hide: false },
        { href: "/#harga", label: "Harga", hide: false },
        { href: "/#caramulai", label: "Cara Mulai", hide: false },
        { href: "/#faq", label: "FAQ", hide: false },
        { href: "/#blog", label: "Blog", hide: false },
        { href: "/#harga", label: "[Coba Gratis]", hide: false },
      ]
      try {
        const records = $app
          .dao()
          .findRecordsByFilter("site_settings", "id != ''", "-updated", 1, 0)
        if (records && records.length > 0) {
          const s = records[0]
          if (s.getString("site_name")) siteName = s.getString("site_name")
          if (s.getString("hero_title")) heroTitle = s.getString("hero_title")
          if (s.getString("hero_subtitle")) {
            heroSubtitle = s.getString("hero_subtitle")
          }
          if (s.getString("logo")) {
            logoSrc = `/api/files/site_settings/${s.getId()}/${encodeURIComponent(s.getString("logo"))}`
          }
          if (s.getString("footer_copyright")) {
            footerCopyright = s.getString("footer_copyright")
          }
          let parsedMenu = s.get("header_menu")
          if (typeof parsedMenu === "string") {
            try {
              parsedMenu = JSON.parse(parsedMenu)
            } catch (err) {
              parsedMenu = null
            }
          }
          if (Array.isArray(parsedMenu) && parsedMenu.some((item) => item && item.managed === true)) {
            navItems = parsedMenu.map((item) => ({
              href: item.href || "/",
              label: item.label || "",
              hide: Boolean(item.hide),
            }))
          } else {
            navItems = [
              {
                href: "/#tentang",
                label: s.getString("nav_tentang_kami_text") || "Tentang Kami",
                hide: Boolean(s.getBool("nav_tentang_kami_hide")),
              },
              {
                href: "/#produk",
                label: s.getString("nav_produk_text") || "Produk",
                hide: Boolean(s.getBool("nav_produk_hide")),
              },
              {
                href: "/#harga",
                label: s.getString("nav_harga_text") || "Harga",
                hide: Boolean(s.getBool("nav_harga_hide")),
              },
              {
                href: "/#caramulai",
                label: s.getString("nav_cara_mulai_text") || "Cara Mulai",
                hide: Boolean(s.getBool("nav_cara_mulai_hide")),
              },
              {
                href: "/#faq",
                label: s.getString("nav_faq_text") || "FAQ",
                hide: Boolean(s.getBool("nav_faq_hide")),
              },
              {
                href: "/#blog",
                label: s.getString("nav_blog_text") || "Blog",
                hide: Boolean(s.getBool("nav_blog_hide") || s.getBool("blog_hide")),
              },
              {
                href: "/fitur",
                label: s.getString("nav_dokumentasi_text") || "Dokumentasi",
                hide: Boolean(s.getBool("nav_dokumentasi_hide")),
              },
              {
                href: "/#harga",
                label: s.getString("nav_coba_gratis_text") || "[Coba Gratis]",
                hide: Boolean(s.getBool("nav_coba_gratis_hide")),
              },
            ]
          }
        }
      } catch (e) {}
      return {
        siteName,
        heroTitle,
        heroSubtitle,
        logoSrc,
        footerCopyright,
        navItems: navItems.filter((n) => !n.hide),
      }
    }

    const resolveSpaRoute = (cleanPath) => {
      if (cleanPath === "/") {
        const d = getSiteShellDefaults()
        return {
          valid: true,
          isHome: true,
          title: "Spontan Jualan - Kelola Usaha Lebih Mudah",
          description:
            "Aplikasi kasir pintar dan manajemen UMKM dari Spontan Jualan untuk mencatat transaksi, mengelola stok, dan memantau operasional bisnis.",
          canonical: `${SITE_DOMAIN}/`,
          robots: "index, follow",
          h1: d.heroTitle,
          subtitle: d.heroSubtitle,
          siteName: d.siteName,
        }
      }

      if (cleanPath === "/produk-baru/pos-fnb") {
        return {
          valid: true,
          title: "Spontan Jualan - POS F&B — Detail & Spesifikasi Produk",
          description:
            "Operasional restoran & kafe jadi lebih cepat, akurat, dan rapi dengan POS F&B dari Spontan Jualan.",
          canonical: `${SITE_DOMAIN}/produk-baru/pos-fnb`,
          robots: "index, follow",
          h1: "POS F&B — Kasir Pintar Restoran & Kafe",
        }
      }

      if (cleanPath === "/tentang-kami") {
        return {
          valid: true,
          title: "Spontan Jualan - Tentang Kami",
          description:
            "Mengenal lebih dekat tim dan perjalanan Spontan Jualan.",
          canonical: `${SITE_DOMAIN}/tentang-kami`,
          robots: "index, follow",
          h1: "Kenalan dengan Tim Spontan Jualan",
        }
      }

      if (cleanPath === "/bandingkan-paket") {
        return {
          valid: true,
          title: "Spontan Jualan - Bandingkan Paket",
          description:
            "Pilih paket yang paling sesuai dengan kebutuhan bisnis Anda.",
          canonical: `${SITE_DOMAIN}/bandingkan-paket`,
          robots: "index, follow",
          h1: "Produk dan Paket Coming Soon!",
        }
      }

      if (cleanPath === "/berita") {
        return {
          valid: true,
          title: "Spontan Jualan - Blog",
          description: "Kumpulan artikel, tips, dan trik seputar bisnis dan UMKM.",
          canonical: `${SITE_DOMAIN}/berita`,
          robots: "index, follow",
          h1: "Blog & Artikel Spontan Jualan",
        }
      }

      if (cleanPath.indexOf("/berita/") === 0) {
        const slug = cleanPath.slice("/berita/".length)
        if (slug && slug.indexOf("/") < 0) {
          const dbPost = hasActiveRecordBySlug("blog_posts", slug, "")
          if (dbPost) {
            const postTitle = dbPost.getString("title") || "Detail Blog"
            return {
              valid: true,
              title: `Spontan Jualan - ${postTitle}`,
              description:
                dbPost.getString("excerpt") ||
                "Baca artikel menarik seputar bisnis, UMKM, dan teknologi kasir.",
              canonical: `${SITE_DOMAIN}/berita/${dbPost.getString("slug") || slug}`,
              robots: "index, follow",
              h1: postTitle,
            }
          }
          const isNumFallback = /^[1-5]$/.test(slug)
          if (isNumFallback || FALLBACK_BLOG_SLUGS.indexOf(slug) >= 0) {
            const resolvedSlug = isNumFallback
              ? FALLBACK_BLOG_SLUGS[parseInt(slug, 10) - 1] || slug
              : slug
            return {
              valid: true,
              title: "Spontan Jualan - Detail Blog",
              description:
                "Baca artikel menarik seputar bisnis, UMKM, dan teknologi kasir.",
              canonical: `${SITE_DOMAIN}/berita/${resolvedSlug}`,
              robots: "index, follow",
              h1: "Artikel Spontan Jualan",
            }
          }
        }
        return {
          valid: false,
          title: "Spontan Jualan - Halaman Tidak Ditemukan (404)",
          description:
            "Halaman yang Anda cari tidak ditemukan di Spontan Jualan.",
          canonical: "",
          robots: "noindex, nofollow",
          h1: "Halaman Tidak Ditemukan",
        }
      }

      if (cleanPath === "/fitur" || cleanPath.indexOf("/fitur/") === 0) {
        const slug =
          cleanPath === "/fitur" ? "" : cleanPath.slice("/fitur/".length)
        if (!slug) {
          return {
            valid: true,
            title: "Spontan Jualan - Fitur Unggulan",
            description:
              "Kenali fitur-fitur unggulan Spontan Jualan yang membantu UMKM mengelola usaha lebih mudah dan terorganisir.",
            canonical: `${SITE_DOMAIN}/fitur`,
            robots: "index, follow",
            h1: "Fitur Customer UI Spontan Jualan",
          }
        }
        if (slug.indexOf("/") < 0) {
          const dbFeature = hasActiveRecordBySlug("feature_pages", slug, "")
          if (dbFeature || FALLBACK_FEATURE_SLUGS.indexOf(slug) >= 0) {
            const name = dbFeature ? dbFeature.getString("name") : "Detail Fitur"
            let isFirst = slug === FALLBACK_FEATURE_SLUGS[0]
            try {
              const firstList = $app.dao().findRecordsByFilter(
                "feature_pages",
                "active = true",
                "sort_order,created",
                1,
                0,
              )
              if (firstList && firstList.length > 0) {
                isFirst = firstList[0].getString("slug") === slug
              }
            } catch (e) {}
            return {
              valid: true,
              title: `Spontan Jualan - ${name}`,
              description:
                "Kenali fitur-fitur unggulan Spontan Jualan yang membantu UMKM mengelola usaha lebih mudah dan terorganisir.",
              canonical: isFirst
                ? `${SITE_DOMAIN}/fitur`
                : `${SITE_DOMAIN}/fitur/${slug}`,
              robots: "index, follow",
              h1: `${name} Spontan Jualan`,
            }
          }
        }
        return {
          valid: false,
          title: "Spontan Jualan - Halaman Tidak Ditemukan (404)",
          description:
            "Halaman yang Anda cari tidak ditemukan di Spontan Jualan.",
          canonical: "",
          robots: "noindex, nofollow",
          h1: "Halaman Tidak Ditemukan",
        }
      }

      if (
        cleanPath === "/kebijakan-privasi" ||
        cleanPath.indexOf("/kebijakan-privasi/") === 0
      ) {
        const slug =
          cleanPath === "/kebijakan-privasi"
            ? ""
            : cleanPath.slice("/kebijakan-privasi/".length)
        if (!slug) {
          return {
            valid: true,
            title: "Spontan Jualan - Kebijakan Privasi",
            description:
              "Kami menghargai privasi Anda. Halaman ini menjelaskan bagaimana Spontan Jualan mengumpulkan, menggunakan, dan melindungi data pribadi Anda.",
            canonical: `${SITE_DOMAIN}/kebijakan-privasi`,
            robots: "index, follow",
            h1: "Kebijakan Privasi",
          }
        }
        if (slug.indexOf("/") < 0) {
          const dbLegal = hasActiveRecordBySlug(
            "legal_pages",
            slug,
            "doc_group = 'Kebijakan Privasi'",
          )
          if (dbLegal || FALLBACK_PRIVACY_SLUGS.indexOf(slug) >= 0) {
            let isFirst = slug === FALLBACK_PRIVACY_SLUGS[0]
            try {
              const firstList = $app.dao().findRecordsByFilter(
                "legal_pages",
                "active = true && doc_group = 'Kebijakan Privasi'",
                "sort_order,created",
                1,
                0,
              )
              if (firstList && firstList.length > 0) {
                isFirst = firstList[0].getString("slug") === slug
              }
            } catch (e) {}
            return {
              valid: true,
              title: "Spontan Jualan - Kebijakan Privasi",
              description:
                "Kami menghargai privasi Anda. Halaman ini menjelaskan bagaimana Spontan Jualan mengumpulkan, menggunakan, dan melindungi data pribadi Anda.",
              canonical: isFirst
                ? `${SITE_DOMAIN}/kebijakan-privasi`
                : `${SITE_DOMAIN}/kebijakan-privasi/${slug}`,
              robots: "index, follow",
              h1: "Kebijakan Privasi",
            }
          }
        }
        return {
          valid: false,
          title: "Spontan Jualan - Halaman Tidak Ditemukan (404)",
          description:
            "Halaman yang Anda cari tidak ditemukan di Spontan Jualan.",
          canonical: "",
          robots: "noindex, nofollow",
          h1: "Halaman Tidak Ditemukan",
        }
      }

      if (
        cleanPath === "/syarat-ketentuan" ||
        cleanPath.indexOf("/syarat-ketentuan/") === 0
      ) {
        const slug =
          cleanPath === "/syarat-ketentuan"
            ? ""
            : cleanPath.slice("/syarat-ketentuan/".length)
        if (!slug) {
          return {
            valid: true,
            title: "Spontan Jualan - Syarat & Ketentuan",
            description:
              "Ketentuan yang berlaku saat Anda mendaftar dan menggunakan layanan Spontan Jualan.",
            canonical: `${SITE_DOMAIN}/syarat-ketentuan`,
            robots: "index, follow",
            h1: "Syarat & Ketentuan",
          }
        }
        if (slug.indexOf("/") < 0) {
          const dbLegal = hasActiveRecordBySlug(
            "legal_pages",
            slug,
            "doc_group = 'Syarat & Ketentuan'",
          )
          if (dbLegal || FALLBACK_TERMS_SLUGS.indexOf(slug) >= 0) {
            let isFirst = slug === FALLBACK_TERMS_SLUGS[0]
            try {
              const firstList = $app.dao().findRecordsByFilter(
                "legal_pages",
                "active = true && doc_group = 'Syarat & Ketentuan'",
                "sort_order,created",
                1,
                0,
              )
              if (firstList && firstList.length > 0) {
                isFirst = firstList[0].getString("slug") === slug
              }
            } catch (e) {}
            return {
              valid: true,
              title: "Spontan Jualan - Syarat & Ketentuan",
              description:
                "Ketentuan yang berlaku saat Anda mendaftar dan menggunakan layanan Spontan Jualan.",
              canonical: isFirst
                ? `${SITE_DOMAIN}/syarat-ketentuan`
                : `${SITE_DOMAIN}/syarat-ketentuan/${slug}`,
              robots: "index, follow",
              h1: "Syarat & Ketentuan",
            }
          }
        }
        return {
          valid: false,
          title: "Spontan Jualan - Halaman Tidak Ditemukan (404)",
          description:
            "Halaman yang Anda cari tidak ditemukan di Spontan Jualan.",
          canonical: "",
          robots: "noindex, nofollow",
          h1: "Halaman Tidak Ditemukan",
        }
      }

      if (cleanPath === "/dashboard") {
        return {
          valid: true,
          skipShell: true,
          title: "Spontan Jualan - Dashboard Admin",
          description: "Halaman khusus admin dan pengelola Spontan Jualan.",
          canonical: "",
          robots: "noindex, nofollow",
          h1: "Admin SpontanJualan",
        }
      }

      return {
        valid: false,
        title: "Spontan Jualan - Halaman Tidak Ditemukan (404)",
        description:
          "Halaman yang Anda cari tidak ditemukan di Spontan Jualan.",
        canonical: "",
        robots: "noindex, nofollow",
        h1: "Halaman Tidak Ditemukan",
      }
    }

    const buildInitialShell = (meta) => {
      if (meta.skipShell) return ""
      const shellDefaults = getSiteShellDefaults()
      const brand = escapeHtmlAttr(meta.siteName || shellDefaults.siteName || "SpontanJualan")
      const logoSrc = escapeHtmlAttr(shellDefaults.logoSrc || "/favicon.png")
      const h1 = escapeHtmlAttr(meta.h1 || "Spontan Jualan")
      const sub = escapeHtmlAttr(
        meta.subtitle || shellDefaults.heroSubtitle,
      )
      const navListHtml = shellDefaults.navItems
        .map(
          (item) =>
            `<li><a href="${escapeHtmlAttr(item.href)}">${escapeHtmlAttr(item.label)}</a></li>`,
        )
        .join("")
      const copyright = escapeHtmlAttr(shellDefaults.footerCopyright)
      return (
        `<div class="min-h-screen flex flex-col bg-[#F5FFF6] text-slate-900 font-sans">` +
        `<header class="w-full bg-white flex flex-col font-sans">` +
        `<a href="#main-content" class="skip-link">Lewati ke konten utama</a>` +
        `<div class="w-full bg-white shadow-[0_4px_10px_rgba(0,0,0,0.25)]">` +
        `<div class="max-w-[1440px] mx-auto px-4 lg:px-[71px] h-16 flex justify-between items-center">` +
        `<a href="/" class="flex items-center gap-2"><img src="${logoSrc}" alt="${brand} Logo" width="37" height="40" class="h-10 w-auto" /><span class="font-bold text-black text-[16px] tracking-tight">${brand}</span></a>` +
        `<nav aria-label="Navigasi utama" class="hidden md:block"><ul class="flex items-center gap-4 lg:gap-7 text-[14px] lg:text-[16px] font-bold text-black">${navListHtml}</ul></nav>` +
        `</div></div></header>` +
        `<main id="main-content" tabindex="-1" class="flex-grow">` +
        `<section class="w-full bg-[#F5FFF6] py-16 md:py-24 font-sans">` +
        `<div class="max-w-[1440px] mx-auto px-4 lg:px-[71px]">` +
        `<h1 class="text-[40px] font-bold leading-[1.15] text-black mb-6">${h1}</h1>` +
        (meta.isHome
          ? `<p class="text-[16px] font-normal text-gray-800 mb-8 max-w-[480px] leading-relaxed">${sub}</p>`
          : "") +
        `</div></section></main>` +
        `<footer class="bg-[#012708] text-white py-6 px-4 text-center text-xs"><p>${copyright}</p></footer>` +
        `</div>`
      )
    }

    const injectRouteHead = (html, meta) => {
      let out = html
      out = out.replace(
        /<title>[\s\S]*?<\/title>/i,
        `<title>${escapeHtmlAttr(meta.title)}</title>`,
      )
      out = out.replace(
        /<meta\s+name=["']description["']\s+content=["'][^"']*["']\s*\/?>/i,
        `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`,
      )
      out = out.replace(
        /<meta\s+name=["']robots["']\s+content=["'][^"']*["']\s*\/?>/i,
        `<meta name="robots" content="${escapeHtmlAttr(meta.robots)}" />`,
      )
      if (meta.canonical) {
        if (/<link\s+rel=["']canonical["'][^>]*>/i.test(out)) {
          out = out.replace(
            /<link\s+rel=["']canonical["'][^>]*>/i,
            `<link rel="canonical" href="${escapeHtmlAttr(meta.canonical)}" />`,
          )
        } else {
          out = out.replace(
            /<\/head>/i,
            `  <link rel="canonical" href="${escapeHtmlAttr(meta.canonical)}" />\n</head>`,
          )
        }
      } else {
        out = out.replace(/<link\s+rel=["']canonical["'][^>]*>\s*/i, "")
      }
      const shell = buildInitialShell(meta)
      if (shell) {
        out = out.replace(
          /<div id=["']root["']><\/div>/i,
          `<div id="root">${shell}</div>`,
        )
      }
      return out
    }

    let path = "/"
    let method = "GET"
    try {
      const req = c.request()
      method = (req && req.method) || "GET"
      path =
        (req && req.url && req.url.path) ||
        (req && req.uRL && req.uRL.path) ||
        (req && req.URL && req.URL.Path) ||
        "/"
    } catch (err) {
      path = "/"
    }

    const isSystemRoute =
      path.indexOf("/_/") === 0 || path.indexOf("/api/") === 0
    if (isSystemRoute) {
      return next(c)
    }

    const res = c.response()

    // 1. Blokir akses ke file tersembunyi, direktori internal, dan file sensitif
    const sensitiveAction = isSensitiveOrHiddenPath(path)
    if (sensitiveAction) {
      applySecurityHeaders(res, false)
      if (res) {
        res.header().set("X-Robots-Tag", "noindex, nofollow")
        res.header().set("Cache-Control", "no-store")
      }
      if (sensitiveAction === "forbidden") {
        return c.string(403, "403 Forbidden")
      }
      return c.string(404, "404 Not Found")
    }

    // 2. Sitemap ditangani route khusus
    if (path === "/sitemap.xml") {
      applySecurityHeaders(res, false)
      return next(c)
    }

    // 3. Jika file statis ada di pb_public (assets, robots.txt, favicon.png, og-image.jpg, dll.)
    if (path !== "/" && path !== "/index.html" && publicFileExists(path)) {
      applySecurityHeaders(res, false)
      if (res) {
        if (path.indexOf("/assets/") === 0 || path.indexOf("/fonts/") === 0) {
          res.header().set("Cache-Control", "public, max-age=31536000, immutable")
        } else {
          res.header().set("Cache-Control", "public, max-age=3600")
        }
      }
      return next(c)
    }

    // 4. Jika request mengarah ke asset yang tidak ada (bukan halaman), kembalikan 404 plain text
    const isAssetPath =
      path.indexOf("/assets/") === 0 ||
      /\.(js|css|png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|eot|map|json|xml|txt)$/i.test(
        path,
      )
    if (isAssetPath) {
      applySecurityHeaders(res, false)
      if (res) {
        res.header().set("X-Robots-Tag", "noindex, nofollow")
      }
      return c.string(404, "404 Not Found")
    }

    // 5. Route SPA (GET/HEAD): validasi route dan kembalikan status 200 atau 404 asli
    if (method === "GET" || method === "HEAD") {
      const cleanPath = path.length > 1 ? path.replace(/\/+$/, "") : path
      const routeMeta = resolveSpaRoute(cleanPath)
      const baseHtml = readIndexHtml()

      applySecurityHeaders(res, true)
      if (res && routeMeta.robots.indexOf("noindex") >= 0) {
        res.header().set("X-Robots-Tag", "noindex, nofollow")
      }

      if (baseHtml) {
        const finalHtml = injectRouteHead(baseHtml, routeMeta)
        return c.html(routeMeta.valid ? 200 : 404, finalHtml)
      }

      if (!routeMeta.valid) {
        return c.string(404, "404 Not Found")
      }
    }

    applySecurityHeaders(res, false)
    return next(c)
  }
})
