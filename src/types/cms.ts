export interface SiteSettings {
  id: string
  site_name: string
  site_title?: string
  site_description?: string
  cta_title?: string
  cta_sub?: string
  social_twitter?: string
  social_instagram?: string
  social_whatsapp?: string
  social_youtube?: string
  brands?: string[]
  header_menu?: NavLink[]
  hero_pill?: string
  hero_benefits?: string[]
  header_cta_label?: string
  header_cta_link?: string
  header_login_label?: string
  header_login_link?: string
  footer_copyright?: string
  footer_bottom_links?: NavLink[]
  footer_status_text?: string
  footer_app_links?: { app_store?: string; google_play?: string }
  cta_whatsapp_url?: string
  show_trust_marquee?: boolean
}

export interface Product {
  id: string
  name: string
  slug: string
  desc?: string
  icon?: string
  badge?: string
  badge_class?: string
  icon_bg?: string
  span2?: boolean
  features?: string[]
  detail_desc?: string
  specs?: Record<string, string>
  seo_title?: string
  seo_description?: string
  active?: boolean
  login_url?: string
  accent_color?: string
  emoji?: string
}

export interface PricingPlan {
  id: string
  tier: string
  sub?: string
  monthly?: number
  annual?: number
  label?: string
  period?: string
  featured?: boolean
  cta?: string
  badge?: string
  perks?: string[]
  active?: boolean
}

export interface Testimonial {
  id: string
  name: string
  role?: string
  loc?: string
  initials?: string
  bg?: string
  quote?: string
  active?: boolean
}

export interface Suggestion {
  id: string
  name?: string
  email?: string
  message: string
  created: string
}

export interface PageView {
  id: string
  path: string
  user_agent?: string
  ip?: string
  country?: string
  region?: string
  city?: string
  browser?: string
  os?: string
  created: string
}

export interface NavLink {
  label: string
  href: string
}

export interface FooterColumn {
  title: string
  links: NavLink[]
}

export interface FAQItem {
  id: string
  question: string
  answer: string
  sort_order?: number
  active?: boolean
}

export interface TeamMember {
  id: string
  name: string
  role: string
  initial?: string
  color?: string
  sort_order?: number
}
