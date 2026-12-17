/// <reference path="../pb_data/types.d.ts" />
migrate(
  (app) => {
    const dao = new Dao(app)
    const siteSettingsCol = dao.findCollectionByNameOrId("site_settings")

    if (!siteSettingsCol.schema.getFieldByName("blog_categories")) {
      siteSettingsCol.schema.addField(
        new SchemaField({
          id: "ssblogcat",
          name: "blog_categories",
          type: "json",
          required: false,
          options: { maxSize: 2000000 },
        })
      )
      dao.saveCollection(siteSettingsCol)
    }

    const defaultCategories = [
      { id: "ai", name: "AI", show: true },
      { id: "bisnis", name: "Bisnis", show: true },
      { id: "keuangan", name: "Keuangan", show: true },
      { id: "manajemen", name: "Manajemen", show: true },
      { id: "teknologi", name: "Teknologi", show: true },
    ]

    try {
      const records = dao.findRecordsByFilter("site_settings", "1 = 1", "-updated", 10)
      records.forEach((rec) => {
        if (!rec.get("blog_categories")) {
          rec.set("blog_categories", defaultCategories)
          dao.saveRecord(rec)
        }
      })
    } catch {
      // Abaikan jika belum ada record site_settings
    }
  },
  (app) => {
    const dao = new Dao(app)
    const siteSettingsCol = dao.findCollectionByNameOrId("site_settings")
    const field = siteSettingsCol.schema.getFieldByName("blog_categories")
    if (field) {
      siteSettingsCol.schema.removeField(field.id)
      dao.saveCollection(siteSettingsCol)
    }
  }
)
