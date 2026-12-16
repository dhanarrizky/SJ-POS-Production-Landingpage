/**
 * Parse browser and OS name from a User-Agent string.
 */
export function parseUserAgent(ua: string): { browser: string; os: string } {
  let browser = "Lainnya"
  let os = "Lainnya"

  if (
    /chrome|crios/i.test(ua) &&
    !/edge|edg/i.test(ua) &&
    !/opr|opios/i.test(ua)
  )
    browser = "Chrome"
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox"
  else if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) browser = "Safari"
  else if (/edge|edg/i.test(ua)) browser = "Edge"
  else if (/opr|opios/i.test(ua)) browser = "Opera"

  if (/windows/i.test(ua)) os = "Windows"
  else if (/android/i.test(ua)) os = "Android"
  else if (/ipad|iphone|ipod/i.test(ua)) os = "iOS"
  else if (/macintosh/i.test(ua)) os = "macOS"
  else if (/linux/i.test(ua)) os = "Linux"

  return { browser, os }
}
