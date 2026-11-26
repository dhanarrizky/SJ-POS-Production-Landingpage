/// <reference path="../pb_data/types.d.ts" />
migrate(
  (app) => {
    const dao = new Dao(app)
    const col = dao.findCollectionByNameOrId("site_settings")

    col.schema.addField(new SchemaField({ id: "nvdktxt0", name: "nav_dokumentasi_text", type: "text" }))
    col.schema.addField(new SchemaField({ id: "nvdkhid0", name: "nav_dokumentasi_hide", type: "bool" }))
    dao.saveCollection(col)

    try {
      const record = dao.findFirstRecordByFilter("site_settings", "1=1")
      record.set("nav_dokumentasi_text", "Dokumentasi")
      record.set("nav_dokumentasi_hide", false)
      dao.saveRecord(record)
    } catch (e) {
      console.log("Note: Could not seed nav_dokumentasi fields:", e)
    }
  },
  (app) => {
    const dao = new Dao(app)
    const col = dao.findCollectionByNameOrId("site_settings")
    ;["nav_dokumentasi_text", "nav_dokumentasi_hide"].forEach((name) => {
      try {
        col.schema.removeField(name)
      } catch (e) {}
    })
    dao.saveCollection(col)
  },
)
