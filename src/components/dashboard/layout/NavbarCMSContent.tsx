import React from "react"
import type { NavLink, SiteSettings } from "../../../types/cms"
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from "lucide-react"
import {
  NAV_PAGE_PRESETS,
  buildDefaultNavbarItems,
  resolveNavbarAuthButtons,
  resolveNavbarItems,
} from "../../../lib/navbar"

interface Props {
  activeMenu: string
  settings: SiteSettings
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings | null>>
}

function DestinationField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (val: string) => void
  placeholder?: string
}) {
  const isPreset = NAV_PAGE_PRESETS.some((p) => p.href === value)

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-400">{label}</label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <select
          value={isPreset ? value : "__custom__"}
          onChange={(e) => {
            if (e.target.value !== "__custom__") {
              onChange(e.target.value)
            }
          }}
          className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none cursor-pointer"
          aria-label={`Pilih halaman preset untuk ${label}`}
        >
          <option value="__custom__">-- Custom URL / Link Manual --</option>
          {NAV_PAGE_PRESETS.map((preset) => (
            <option key={preset.href} value={preset.href}>
              {preset.label} ({preset.href})
            </option>
          ))}
        </select>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || "/bandingkan-paket atau https://..."}
          className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-lg px-3 py-2 text-sm text-white outline-none"
        />
      </div>
    </div>
  )
}

export default function NavbarCMSContent({ activeMenu, settings, setSettings }: Props) {
  const navItems = resolveNavbarItems(settings)
  const authButtons = resolveNavbarAuthButtons(settings)

  const updateNavItems = (next: NavLink[]) => {
    setSettings((prev) =>
      prev
        ? {
            ...prev,
            header_menu: next.map((item) => ({ ...item, managed: true })),
          }
        : prev,
    )
  }

  const handleAddNavItem = () => {
    updateNavItems([
      ...navItems,
      { label: "Menu Baru", href: "/bandingkan-paket", hide: false, highlight: false, managed: true },
    ])
  }

  const handleUpdateNavItem = (
    index: number,
    field: "label" | "href" | "hide" | "highlight",
    value: string | boolean,
  ) => {
    const next = [...navItems]
    next[index] = { ...next[index], [field]: value, managed: true }
    updateNavItems(next)
  }

  const handleRemoveNavItem = (index: number) => {
    const next = [...navItems]
    next.splice(index, 1)
    updateNavItems(next)
  }

  const handleMoveNavItem = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= navItems.length) return
    const next = [...navItems]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    updateNavItems(next)
  }

  const handleResetDefaultNav = () => {
    updateNavItems(buildDefaultNavbarItems(null))
  }

  const handleFieldChange = (field: keyof SiteSettings, value: string) => {
    setSettings((prev) => (prev ? { ...prev, [field]: value } : prev))
  }

  const handleAddSocial = () => {
    setSettings((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        social_links: [
          ...(prev.social_links || []),
          { platform: "facebook", url: "https://facebook.com/" },
        ],
      }
    })
  }

  const handleUpdateSocial = (
    index: number,
    field: "platform" | "url" | "hide",
    value: string | boolean,
  ) => {
    const newLinks = [...(settings.social_links || [])]
    newLinks[index] = { ...newLinks[index], [field]: value }
    setSettings((prev) => (prev ? { ...prev, social_links: newLinks } : prev))
  }

  const handleRemoveSocial = (index: number) => {
    const newLinks = [...(settings.social_links || [])]
    newLinks.splice(index, 1)
    setSettings((prev) => (prev ? { ...prev, social_links: newLinks } : prev))
  }

  return (
    <>
      {activeMenu === "nav_navigasi" && (
        <div className="p-6 space-y-8">
          {/* Bagian 1: Menu Navigasi (Edit, Tambah, Hapus) */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Edit Menu Navigasi</h3>
                <p className="text-sm text-slate-400">
                  Tambah, edit teks &amp; halaman tujuan, urutkan, sembunyikan, atau hapus item menu navbar.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleResetDefaultNav}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
                  title="Kembalikan daftar menu bawaan"
                >
                  <RotateCcw size={14} /> Reset Bawaan
                </button>
                <button
                  type="button"
                  onClick={handleAddNavItem}
                  className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer"
                >
                  <Plus size={16} /> Tambah Menu
                </button>
              </div>
            </div>

            {navItems.length === 0 ? (
              <div className="text-center py-10 bg-slate-800/30 rounded-xl border border-slate-700/50 border-dashed">
                <p className="text-slate-400 mb-2">Belum ada item menu navigasi.</p>
                <button
                  type="button"
                  onClick={handleAddNavItem}
                  className="text-emerald-500 text-sm font-semibold hover:underline cursor-pointer"
                >
                  Tambah Menu Sekarang
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {navItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-colors space-y-3"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-end gap-3">
                      <div className="lg:w-1/3">
                        <label className="block text-xs font-semibold text-slate-400 mb-1">
                          Teks Menu #{idx + 1}
                        </label>
                        <input
                          type="text"
                          value={item.label}
                          onChange={(e) => handleUpdateNavItem(idx, "label", e.target.value)}
                          placeholder="Nama menu..."
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div className="flex-1">
                        <DestinationField
                          label="Halaman / Link Tujuan"
                          value={item.href || ""}
                          onChange={(val) => handleUpdateNavItem(idx, "href", val)}
                          placeholder="/#tentang, /fitur, atau https://..."
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-700/40">
                      <div className="flex flex-wrap items-center gap-4">
                        <label className="flex items-center gap-2 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={Boolean(item.highlight)}
                            onChange={(e) =>
                              handleUpdateNavItem(idx, "highlight", e.target.checked)
                            }
                            className="w-4 h-4 rounded bg-slate-900 border-slate-600 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                          />
                          <span className="text-xs font-medium text-slate-400 group-hover:text-emerald-400 transition-colors">
                            Teks Hijau (Highlight)
                          </span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={Boolean(item.hide)}
                            onChange={(e) => handleUpdateNavItem(idx, "hide", e.target.checked)}
                            className="w-4 h-4 rounded bg-slate-900 border-slate-600 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                          />
                          <span className="text-xs font-medium text-slate-400 group-hover:text-white transition-colors">
                            Sembunyikan
                          </span>
                        </label>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoveNavItem(idx, -1)}
                          disabled={idx === 0}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                          title="Geser ke atas"
                          aria-label={`Geser ${item.label} ke atas`}
                        >
                          <ArrowUp size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveNavItem(idx, 1)}
                          disabled={idx === navItems.length - 1}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                          title="Geser ke bawah"
                          aria-label={`Geser ${item.label} ke bawah`}
                        >
                          <ArrowDown size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveNavItem(idx)}
                          className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                          title="Hapus menu"
                          aria-label={`Hapus ${item.label}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bagian 2: Tombol Aksi (Log in & Daftar) */}
          <div className="pt-6 border-t border-white/10">
            <h3 className="text-lg font-bold text-white mb-1">Tombol Aksi (Log in &amp; Daftar)</h3>
            <p className="text-sm text-slate-400 mb-5">
              Atur teks dan halaman tujuan untuk tombol Log in dan Daftar di sebelah kanan Navbar.
            </p>

            <div className="grid grid-cols-1 gap-4">
              {/* Tombol Log in */}
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Tombol 1 (Log in)
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Teks Tombol
                    </label>
                    <input
                      type="text"
                      value={settings.header_login_label ?? authButtons.loginLabel}
                      onChange={(e) => handleFieldChange("header_login_label", e.target.value)}
                      placeholder="Log in"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <DestinationField
                      label="Halaman / URL Tujuan"
                      value={settings.header_login_link ?? authButtons.loginLink}
                      onChange={(val) => handleFieldChange("header_login_link", val)}
                      placeholder="/bandingkan-paket atau https://app.spontanjualan.id/login"
                    />
                  </div>
                </div>
              </div>

              {/* Tombol Daftar */}
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Tombol 2 (Daftar — Tombol Hijau)
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Teks Tombol
                    </label>
                    <input
                      type="text"
                      value={settings.header_register_label ?? authButtons.registerLabel}
                      onChange={(e) => handleFieldChange("header_register_label", e.target.value)}
                      placeholder="Daftar"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <DestinationField
                      label="Halaman / URL Tujuan"
                      value={settings.header_register_link ?? authButtons.registerLink}
                      onChange={(val) => handleFieldChange("header_register_link", val)}
                      placeholder="/bandingkan-paket atau https://app.spontanjualan.id/register"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeMenu === "nav_sosmed" && (
        <div className="p-6 flex flex-col h-full">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-1">Sosial Media</h3>
              <p className="text-sm text-slate-400">
                Pilih sosial media untuk diedit atau klik &quot;Tambah&quot; untuk membuat yang baru.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddSocial}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer"
            >
              <Plus size={16} /> Tambah
            </button>
          </div>

          <div className="space-y-4">
            {!settings.social_links || settings.social_links.length === 0 ? (
              <div className="text-center py-12 bg-slate-800/30 rounded-xl border border-slate-700/50 border-dashed">
                <p className="text-slate-400 mb-2">Belum ada link sosial media.</p>
                <button
                  type="button"
                  onClick={handleAddSocial}
                  className="text-emerald-500 text-sm font-semibold hover:underline cursor-pointer"
                >
                  Tambah Sekarang
                </button>
              </div>
            ) : (
              settings.social_links.map((social, index) => (
                <div
                  key={index}
                  className="flex flex-col sm:flex-row gap-4 bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 group"
                >
                  <div className="w-full sm:w-1/3">
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Platform (Nama Ikon)
                    </label>
                    <input
                      type="text"
                      value={social.platform}
                      onChange={(e) =>
                        handleUpdateSocial(index, "platform", e.target.value.toLowerCase())
                      }
                      placeholder="Cth: facebook, instagram, tiktok"
                      className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-lg px-3 py-2 text-sm text-white outline-none"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Otomatis ubah ikon sesuai nama (misal: facebook = ikon fb)
                    </p>
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      URL / Link
                    </label>
                    <input
                      type="text"
                      value={social.url}
                      onChange={(e) => handleUpdateSocial(index, "url", e.target.value)}
                      placeholder="https://..."
                      className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-lg px-3 py-2 text-sm text-white outline-none"
                    />
                  </div>
                  <div className="pt-5 flex items-center gap-2">
                    <label className="flex items-center gap-2 cursor-pointer group/hide">
                      <input
                        type="checkbox"
                        checked={social.hide || false}
                        onChange={(e) => handleUpdateSocial(index, "hide", e.target.checked)}
                        className="w-5 h-5 rounded bg-slate-900 border-slate-600 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-slate-800 cursor-pointer"
                      />
                      <span className="text-sm font-medium text-slate-400 group-hover/hide:text-white transition-colors">
                        Sembunyikan
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRemoveSocial(index)}
                      className="p-2 text-slate-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </>
  )
}
