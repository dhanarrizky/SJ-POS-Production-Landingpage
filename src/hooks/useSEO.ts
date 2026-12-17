import { useEffect } from "react"

export const SITE_NAME = "Spontan Jualan"
export const SITE_ORIGIN = "https://spontanjualan.id"
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-image.jpg`

/** Bangun canonical URL absolut yang konsisten tanpa query string atau trailing slash berlebih. */
export function canonicalUrl(pathname: string): string {
  const clean =
    pathname && pathname !== "/" ? pathname.replace(/\/+$/, "") : "/"
  return `${SITE_ORIGIN}${clean.startsWith("/") ? clean : `/${clean}`}`
}

interface SEOProps {
  title?: string
  description?: string
  canonical?: string
  noCanonical?: boolean
  robots?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  ogUrl?: string
  ogType?: string
  twitterCard?: string
  twitterTitle?: string
  twitterDescription?: string
  twitterImage?: string
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}

/** Format judul halaman: "Spontan Jualan - {nama halaman}" */
export function pageTitle(name?: string) {
  return name ? `${SITE_NAME} - ${name}` : SITE_NAME
}

export function useSEO({
  title,
  description,
  canonical,
  noCanonical = false,
  robots = "index, follow",
  ogTitle,
  ogDescription,
  ogImage = DEFAULT_OG_IMAGE,
  ogUrl,
  ogType = "website",
  twitterCard = "summary_large_image",
  twitterTitle,
  twitterDescription,
  twitterImage,
  jsonLd,
}: SEOProps) {
  const jsonLdStr = jsonLd ? JSON.stringify(jsonLd) : ""

  useEffect(() => {
    // 1. Title
    if (title) {
      document.title = title
    }

    // Helpers
    const setMetaTag = (
      name: string,
      content: string | undefined,
      isProperty = false,
    ) => {
      const attrName = isProperty ? "property" : "name"
      if (!content) {
        const existing = document.querySelector(`meta[${attrName}="${name}"]`)
        if (existing) existing.remove()
        return
      }
      let meta = document.querySelector(`meta[${attrName}="${name}"]`)
      if (!meta) {
        meta = document.createElement("meta")
        meta.setAttribute(attrName, name)
        document.head.appendChild(meta)
      }
      meta.setAttribute("content", content)
    }

    const setLinkTag = (rel: string, href: string | undefined) => {
      if (!href) {
        const existing = document.querySelector(`link[rel="${rel}"]`)
        if (existing) existing.remove()
        return
      }
      let link = document.querySelector(`link[rel="${rel}"]`)
      if (!link) {
        link = document.createElement("link")
        link.setAttribute("rel", rel)
        document.head.appendChild(link)
      }
      link.setAttribute("href", href)
    }

    const isNoIndex = robots.toLowerCase().includes("noindex")
    const resolvedCanonical =
      noCanonical || isNoIndex
        ? undefined
        : canonical || canonicalUrl(window.location.pathname)

    // 2. Primary Meta Tags
    setMetaTag("description", description)
    setMetaTag("robots", robots)
    setLinkTag("canonical", resolvedCanonical)

    // 3. OpenGraph
    setMetaTag("og:title", ogTitle || title, true)
    setMetaTag("og:description", ogDescription || description, true)
    setMetaTag("og:image", ogImage, true)
    setMetaTag(
      "og:url",
      ogUrl || resolvedCanonical || `${SITE_ORIGIN}${window.location.pathname}`,
      true,
    )
    setMetaTag("og:type", ogType, true)

    // 4. Twitter
    setMetaTag("twitter:card", twitterCard)
    setMetaTag("twitter:title", twitterTitle || ogTitle || title)
    setMetaTag(
      "twitter:description",
      twitterDescription || ogDescription || description,
    )
    setMetaTag("twitter:image", twitterImage || ogImage)

    // 5. Route-level JSON-LD (bila diberikan)
    const scriptId = "route-jsonld"
    const existingJsonLd = document.getElementById(scriptId)
    if (jsonLdStr) {
      const script = existingJsonLd || document.createElement("script")
      script.id = scriptId
      script.setAttribute("type", "application/ld+json")
      script.textContent = jsonLdStr
      if (!existingJsonLd) {
        document.head.appendChild(script)
      }
    } else if (existingJsonLd) {
      existingJsonLd.remove()
    }
  }, [
    title,
    description,
    canonical,
    noCanonical,
    robots,
    ogTitle,
    ogDescription,
    ogImage,
    ogUrl,
    ogType,
    twitterCard,
    twitterTitle,
    twitterDescription,
    twitterImage,
    jsonLdStr,
  ])
}
