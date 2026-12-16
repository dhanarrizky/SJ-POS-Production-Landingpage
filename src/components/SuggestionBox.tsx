import { useState } from "react"
import { Send, CheckCircle2, AlertCircle } from "lucide-react"
import { pb } from "../lib/pocketbase"
import SectionLabel from "./SectionLabel"

export default function SuggestionBox() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [status, setStatus] =
    useState<"idle" | "loading" | "success" | "error">("idle")
  const [validationError, setValidationError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError("")

    const trimmedMsg = message.trim()
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()

    if (!trimmedMsg) {
      setValidationError("Saran / Pesan tidak boleh kosong.")
      return
    }

    // Input length constraints validation
    if (trimmedName.length > 100) {
      setValidationError("Nama tidak boleh melebihi 100 karakter.")
      return
    }
    if (trimmedEmail.length > 100) {
      setValidationError("Email tidak boleh melebihi 100 karakter.")
      return
    }
    if (trimmedMsg.length > 2000) {
      setValidationError("Saran / Pesan tidak boleh melebihi 2000 karakter.")
      return
    }

    // Email format validation (optional check only if not empty)
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setValidationError("Format email tidak valid.")
      return
    }

    // Rate Limiting validation (1 suggestion per 60 seconds)
    const lastSubmitTime = localStorage.getItem("last_suggestion_time")
    if (lastSubmitTime) {
      const elapsed = Date.now() - parseInt(lastSubmitTime, 10)
      if (elapsed < 60000) {
        const remaining = Math.ceil((60000 - elapsed) / 1000)
        setValidationError(
          `Harap tunggu ${remaining} detik sebelum mengirim saran lagi.`,
        )
        return
      }
    }

    setStatus("loading")
    try {
      await pb.collection("suggestions").create({
        name: trimmedName || "Anonim",
        email: trimmedEmail || "anonim@spontanjualan.com",
        message: trimmedMsg,
      })
      localStorage.setItem("last_suggestion_time", Date.now().toString())
      setStatus("success")
      setName("")
      setEmail("")
      setMessage("")
    } catch (err) {
      console.error("Gagal mengirim saran:", err)
      setStatus("error")
    }
  }

  return (
    <section
      id="saran"
      className="py-24 bg-slate-900 border-t border-white/8 relative overflow-hidden"
    >
      {/* Light glow effects */}
      <div className="absolute -left-48 bottom-0 w-[400px] h-[400px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute -right-48 top-0 w-[400px] h-[400px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center mb-12">
          <SectionLabel>Hubungi &amp; Berikan Masukan</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mt-2">
            Kotak Saran &amp; Kritik
          </h2>
          <p className="text-slate-400 text-sm mt-3 max-w-md mx-auto">
            Bantu kami meningkatkan kualitas layanan SpontanJualan agar lebih
            mendukung UMKM Indonesia menuju pasar global.
          </p>
        </div>

        <div className="glass rounded-[32px] p-8 sm:p-12 border border-white/10 shadow-screen">
          {status === "success" ? (
            <div className="flex flex-col items-center justify-center text-center py-8 animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-6">
                <CheckCircle2 size={36} />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                Terima Kasih atas Saran Anda!
              </h3>
              <p className="text-slate-400 text-sm max-w-sm">
                Masukan Anda sangat berharga bagi kami untuk terus
                menyempurnakan fitur-fitur SpontanJualan.
              </p>
              <button
                onClick={() => setStatus("idle")}
                className="mt-8 px-6 py-2.5 rounded-xl border border-white/20 text-slate-300 hover:text-white text-xs font-semibold hover:bg-white/5 transition-all"
              >
                Kirim Saran Lainnya
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Nama input */}
                <div>
                  <label
                    htmlFor="saran-name"
                    className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2"
                  >
                    Nama Anda{" "}
                    <span className="text-slate-500 text-[10px] lowercase font-normal">
                      (opsional)
                    </span>
                  </label>
                  <input
                    id="saran-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masukkan nama"
                    disabled={status === "loading"}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand/40 focus:bg-white/8 transition-all"
                  />
                </div>

                {/* Email input */}
                <div>
                  <label
                    htmlFor="saran-email"
                    className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2"
                  >
                    Email Kontak{" "}
                    <span className="text-slate-500 text-[10px] lowercase font-normal">
                      (opsional)
                    </span>
                  </label>
                  <input
                    id="saran-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Masukkan email aktif"
                    disabled={status === "loading"}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand/40 focus:bg-white/8 transition-all"
                  />
                </div>
              </div>

              {/* Message input */}
              <div>
                <label
                  htmlFor="saran-message"
                  className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2"
                >
                  Saran / Pesan <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="saran-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tuliskan masukan, saran fitur, atau kritik Anda di sini..."
                  rows={4}
                  required
                  disabled={status === "loading"}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand/40 focus:bg-white/8 transition-all resize-none"
                />
              </div>

              {validationError && (
                <div className="flex items-center gap-2 text-amber-400 bg-amber-500/10 border border-amber-500/20 px-4 py-3 rounded-xl text-xs font-medium">
                  <AlertCircle size={16} />
                  <span>{validationError}</span>
                </div>
              )}

              {status === "error" && (
                <div className="flex items-center gap-2 text-rose-400 bg-rose-500/10 border border-rose-500/20 px-4 py-3 rounded-xl text-xs font-medium">
                  <AlertCircle size={16} />
                  <span>
                    Gagal mengirim pesan. Silakan periksa koneksi internet Anda
                    atau coba lagi nanti.
                  </span>
                </div>
              )}

              {/* Submit button */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={status === "loading" || !message.trim()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 text-white font-bold px-8 py-4 rounded-2xl text-[0.95rem] btn-shimmer shadow-emerald-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {status === "loading" ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Mengirim...
                    </>
                  ) : (
                    <>
                      Kirim Masukan <Send size={15} />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
