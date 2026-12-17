import { useEffect, useState } from "react"
import { pb } from "./pocketbase"
import type {
  BlogPost,
  FeaturePage,
  LegalPage,
  ProductHighlight,
  SiteSettings,
} from "../types/cms"

const CACHE_KEYS = {
  siteSettings: "sj_cache_site_settings_v1",
  blogPosts: "sj_cache_blog_posts_v1",
  featurePages: "sj_cache_feature_pages_v1",
  legalPages: "sj_cache_legal_pages_v1",
  productHighlights: "sj_cache_product_highlights_v1",
} as const

function readStorage<T>(key: string): T | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function writeStorage<T>(key: string, value: T | null): void {
  if (typeof window === "undefined") return
  try {
    if (value === null) {
      window.localStorage.removeItem(key)
    } else {
      window.localStorage.setItem(key, JSON.stringify(value))
    }
  } catch {
    // Abaikan error kuota / private mode
  }
}

// ============================================================
// 1. SITE SETTINGS SINGLETON CACHE
// ============================================================

let memorySiteSettings: SiteSettings | null | undefined = undefined
let siteSettingsLoaded = false
let siteSettingsInFlight: Promise<SiteSettings | null> | null = null
const siteSettingsListeners = new Set<(val: SiteSettings | null) => void>()

function ensureSiteSettingsMemory(): SiteSettings | null {
  if (memorySiteSettings === undefined) {
    memorySiteSettings = readStorage<SiteSettings>(CACHE_KEYS.siteSettings)
    if (memorySiteSettings) {
      siteSettingsLoaded = true
    }
  }
  return memorySiteSettings ?? null
}

export function getCachedSiteSettings(): SiteSettings | null {
  return ensureSiteSettingsMemory()
}

export function setCachedSiteSettings(settings: SiteSettings | null): void {
  memorySiteSettings = settings
  siteSettingsLoaded = true
  writeStorage(CACHE_KEYS.siteSettings, settings)
  siteSettingsListeners.forEach((cb) => cb(settings))
}

export function invalidateSiteSettingsCache(): void {
  memorySiteSettings = undefined
  siteSettingsLoaded = false
  writeStorage(CACHE_KEYS.siteSettings, null)
}

export async function fetchSiteSettings(force = false): Promise<SiteSettings | null> {
  if (siteSettingsInFlight && !force) {
    return siteSettingsInFlight
  }
  if (siteSettingsInFlight && force) {
    await siteSettingsInFlight.catch(() => null)
  }

  const req = pb
    .collection("site_settings")
    .getFirstListItem("", { sort: "-updated", requestKey: null })
    .then((record) => {
      const parsed = record as unknown as SiteSettings
      setCachedSiteSettings(parsed)
      return parsed
    })
    .catch((err: any) => {
      if (err?.status === 404) {
        setCachedSiteSettings(null)
        return null
      }
      siteSettingsLoaded = true
      return ensureSiteSettingsMemory()
    })
    .finally(() => {
      if (siteSettingsInFlight === req) {
        siteSettingsInFlight = null
      }
    })

  siteSettingsInFlight = req
  return req
}

export function useSiteSettings(propSettings?: SiteSettings | null): {
  settings: SiteSettings | null
  isReady: boolean
} {
  const [settings, setSettings] = useState<SiteSettings | null>(() => {
    if (propSettings) return propSettings
    return getCachedSiteSettings()
  })
  const [isReady, setIsReady] = useState<boolean>(() => {
    if (propSettings) return true
    return siteSettingsLoaded || getCachedSiteSettings() !== null
  })

  useEffect(() => {
    if (propSettings) {
      setSettings(propSettings)
      setIsReady(true)
      return
    }

    const onUpdate = (next: SiteSettings | null) => {
      setSettings(next)
      setIsReady(true)
    }
    siteSettingsListeners.add(onUpdate)

    let active = true
    const sync = (force = false) => {
      fetchSiteSettings(force).then((latest) => {
        if (!active) return
        setSettings(latest)
        setIsReady(true)
      })
    }

    sync(false)

    const onFocus = () => sync(true)
    const onStorage = (e: StorageEvent) => {
      if (e.key === CACHE_KEYS.siteSettings) {
        const next = readStorage<SiteSettings>(CACHE_KEYS.siteSettings)
        memorySiteSettings = next
        setSettings(next)
        setIsReady(true)
      }
    }

    window.addEventListener("focus", onFocus)
    window.addEventListener("storage", onStorage)

    return () => {
      active = false
      siteSettingsListeners.delete(onUpdate)
      window.removeEventListener("focus", onFocus)
      window.removeEventListener("storage", onStorage)
    }
  }, [propSettings])

  return {
    settings: propSettings ?? settings,
    isReady: propSettings ? true : isReady,
  }
}

// ============================================================
// 2. GENERIC COLLECTION CACHE FACTORY (Blog, Fitur, Legal, Highlights)
// ============================================================

function createCollectionCache<T>(storageKey: string, fetcher: () => Promise<T[]>) {
  let memData: T[] | null | undefined = undefined
  let loaded = false
  let inFlight: Promise<T[]> | null = null
  const listeners = new Set<(items: T[]) => void>()

  const getCached = (): T[] | null => {
    if (memData === undefined) {
      memData = readStorage<T[]>(storageKey)
      if (memData !== null) {
        loaded = true
      }
    }
    return memData ?? null
  }

  const setCached = (items: T[] | null): void => {
    memData = items
    loaded = items !== null
    writeStorage(storageKey, items)
    if (items !== null) {
      listeners.forEach((cb) => cb(items))
    }
  }

  const invalidate = (): void => {
    memData = undefined
    loaded = false
    writeStorage(storageKey, null)
  }

  const fetchAll = async (force = false): Promise<T[]> => {
    if (inFlight && !force) return inFlight
    if (inFlight && force) await inFlight.catch(() => [])

    const req = fetcher()
      .then((records) => {
        setCached(records)
        return records
      })
      .catch(() => {
        loaded = true
        return getCached() ?? []
      })
      .finally(() => {
        if (inFlight === req) inFlight = null
      })

    inFlight = req
    return req
  }

  const useCollection = (propItems?: T[] | null) => {
    const [items, setItems] = useState<T[]>(() => {
      if (propItems && propItems.length > 0) return propItems
      return getCached() ?? []
    })
    const [isReady, setIsReady] = useState<boolean>(() => {
      if (propItems && propItems.length > 0) return true
      return loaded || getCached() !== null
    })

    useEffect(() => {
      if (propItems && propItems.length > 0) {
        setItems(propItems)
        setIsReady(true)
        return
      }

      const onUpdate = (next: T[]) => {
        setItems(next)
        setIsReady(true)
      }
      listeners.add(onUpdate)

      let active = true
      const sync = (force = false) => {
        fetchAll(force).then((records) => {
          if (!active) return
          setItems(records)
          setIsReady(true)
        })
      }

      sync(false)

      const onFocus = () => sync(true)
      const onStorage = (e: StorageEvent) => {
        if (e.key === storageKey) {
          const next = readStorage<T[]>(storageKey) ?? []
          memData = next
          setItems(next)
          setIsReady(true)
        }
      }

      window.addEventListener("focus", onFocus)
      window.addEventListener("storage", onStorage)

      return () => {
        active = false
        listeners.delete(onUpdate)
        window.removeEventListener("focus", onFocus)
        window.removeEventListener("storage", onStorage)
      }
    }, [propItems])

    return {
      items: propItems && propItems.length > 0 ? propItems : items,
      isReady: propItems && propItems.length > 0 ? true : isReady,
    }
  }

  return { getCached, setCached, invalidate, fetchAll, useCollection }
}

const blogCache = createCollectionCache<BlogPost>(CACHE_KEYS.blogPosts, async () => {
  const res = await pb.collection("blog_posts").getFullList({
    sort: "-created",
    filter: "active = true",
    requestKey: null,
  })
  return res as unknown as BlogPost[]
})

const featureCache = createCollectionCache<FeaturePage>(
  CACHE_KEYS.featurePages,
  async () => {
    const res = await pb.collection("feature_pages").getFullList({
      filter: "active = true",
      sort: "sort_order,created",
      requestKey: null,
    })
    return res as unknown as FeaturePage[]
  },
)

const legalCache = createCollectionCache<LegalPage>(CACHE_KEYS.legalPages, async () => {
  const res = await pb.collection("legal_pages").getFullList({
    filter: "active = true",
    sort: "sort_order,created",
    requestKey: null,
  })
  return res as unknown as LegalPage[]
})

const highlightCache = createCollectionCache<ProductHighlight>(
  CACHE_KEYS.productHighlights,
  async () => {
    const res = await pb.collection("product_highlights").getFullList({
      filter: "active = true",
      sort: "sort_order,created",
      requestKey: null,
    })
    return res as unknown as ProductHighlight[]
  },
)

export const useBlogPosts = blogCache.useCollection
export const fetchBlogPosts = blogCache.fetchAll
export const invalidateBlogPostsCache = blogCache.invalidate

export const useFeaturePages = featureCache.useCollection
export const fetchFeaturePages = featureCache.fetchAll
export const invalidateFeaturePagesCache = featureCache.invalidate

export const useLegalPages = legalCache.useCollection
export const fetchLegalPages = legalCache.fetchAll
export const invalidateLegalPagesCache = legalCache.invalidate

export const useProductHighlights = highlightCache.useCollection
export const fetchProductHighlights = highlightCache.fetchAll
export const setCachedProductHighlights = highlightCache.setCached
export const invalidateProductHighlightsCache = highlightCache.invalidate

/**
 * Invalidate cache berdasarkan nama collection PocketBase setelah mutasi di Dashboard CMS.
 */
export function invalidateCollectionCache(collection: string): void {
  switch (collection) {
    case "site_settings":
      invalidateSiteSettingsCache()
      break
    case "blog_posts":
      invalidateBlogPostsCache()
      break
    case "feature_pages":
      invalidateFeaturePagesCache()
      break
    case "legal_pages":
      invalidateLegalPagesCache()
      break
    case "product_highlights":
      invalidateProductHighlightsCache()
      break
  }
}

export function invalidateAllCmsCaches(): void {
  invalidateSiteSettingsCache()
  invalidateBlogPostsCache()
  invalidateFeaturePagesCache()
  invalidateLegalPagesCache()
  invalidateProductHighlightsCache()
}
