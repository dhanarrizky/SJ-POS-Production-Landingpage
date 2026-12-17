/// <reference path="../pb_data/types.d.ts" />
migrate(
  (app) => {
    const dao = new Dao(app)
    try {
      const record = dao.findFirstRecordByFilter("site_settings", "1=1")
      let currentMenu = record.get("header_menu")
      if (typeof currentMenu === "string") {
        try {
          currentMenu = JSON.parse(currentMenu)
        } catch {
          currentMenu = null
        }
      }
      const alreadyManaged =
        Array.isArray(currentMenu) && currentMenu.some((item) => item && item.managed === true)

      if (!alreadyManaged) {
        record.set("header_menu", [
          {
            label: record.getString("nav_tentang_kami_text") || "Tentang Kami",
            href: "/#tentang",
            hide: Boolean(record.getBool("nav_tentang_kami_hide")),
            highlight: false,
            managed: true,
          },
          {
            label: record.getString("nav_produk_text") || "Produk",
            href: "/#produk",
            hide: Boolean(record.getBool("nav_produk_hide")),
            highlight: false,
            managed: true,
          },
          {
            label: record.getString("nav_harga_text") || "Harga",
            href: "/#harga",
            hide: Boolean(record.getBool("nav_harga_hide")),
            highlight: false,
            managed: true,
          },
          {
            label: record.getString("nav_cara_mulai_text") || "Cara Mulai",
            href: "/#caramulai",
            hide: Boolean(record.getBool("nav_cara_mulai_hide")),
            highlight: false,
            managed: true,
          },
          {
            label: record.getString("nav_faq_text") || "FAQ",
            href: "/#faq",
            hide: Boolean(record.getBool("nav_faq_hide")),
            highlight: false,
            managed: true,
          },
          {
            label: record.getString("nav_blog_text") || "Blog",
            href: "/#blog",
            hide: Boolean(record.getBool("nav_blog_hide")),
            highlight: false,
            managed: true,
          },
          {
            label: record.getString("nav_dokumentasi_text") || "Dokumentasi",
            href: "/fitur",
            hide: Boolean(record.getBool("nav_dokumentasi_hide")),
            highlight: false,
            managed: true,
          },
          {
            label: record.getString("nav_coba_gratis_text") || "[Coba Gratis]",
            href: "/#harga",
            hide: Boolean(record.getBool("nav_coba_gratis_hide")),
            highlight: true,
            managed: true,
          },
        ])
        if (!record.getString("header_login_label")) record.set("header_login_label", "Log in")
        if (!record.getString("header_login_link") || record.getString("header_login_link") === "#") {
          record.set("header_login_link", "/bandingkan-paket")
        }
        if (!record.getString("header_register_label")) record.set("header_register_label", "Daftar")
        if (
          !record.getString("header_register_link") ||
          record.getString("header_register_link") === "#" ||
          record.getString("header_register_link") === "#harga"
        ) {
          record.set("header_register_link", "/bandingkan-paket")
        }
        dao.saveRecord(record)
      }
    } catch (e) {
      console.log("Note: Could not sync navbar CMS defaults:", e)
    }
  },
  () => {
    // No destructive rollback needed
  },
)
