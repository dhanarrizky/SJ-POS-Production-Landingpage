/// <reference path="../pb_data/types.d.ts" />
migrate((db) => {
  const dao = new Dao(db)
  const collection = dao.findCollectionByNameOrId("grdqnwz274t1zx1")

  // add
  collection.schema.addField(new SchemaField({
    "system": false,
    "id": "ssblogcat",
    "name": "blog_categories",
    "type": "json",
    "required": false,
    "presentable": false,
    "unique": false,
    "options": {
      "maxSize": 2000000
    }
  }))

  return dao.saveCollection(collection)
}, (db) => {
  const dao = new Dao(db)
  const collection = dao.findCollectionByNameOrId("grdqnwz274t1zx1")

  // remove
  collection.schema.removeField("ssblogcat")

  return dao.saveCollection(collection)
})
