import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, User } from "lucide-react";
import InstantImage from "../common/InstantImage";
import { useSiteSettings } from "../../lib/cmsCache";
import { mediaUrl } from "../../lib/media";
import type { SiteSettings, DariKamiItem } from "../../types/cms";

// Fallback assets
import dariDhanar from "../../assets/team/dari-dhanar.webp";
import dariRian from "../../assets/team/dari-rian.webp";
import dariRicardo from "../../assets/team/dari-ricardo.webp";
import dariBagus from "../../assets/team/dari-bagus.webp";

const DEFAULT_IMAGES_BY_ID: Record<number, string> = {
  1: dariDhanar,
  2: dariRian,
  3: dariRicardo,
  4: dariBagus,
};

const DEFAULT_ITEMS: DariKamiItem[] = [
  {
    id: 1,
    name: "Dhanar Rizky",
    role: "Lead",
    image: "",
    image_path: "",
    tag: "Opsi utama",
    title: "Kami Membangun Spontan\nJualan untuk Membantu Bisnis\nAnda Tumbuh",
    description:
      "Kami percaya teknologi seharusnya membantu, bukan membuat pengelolaan usaha menjadi lebih rumit. Spontan Jualan hadir untuk memberikan solusi digital yang sederhana, praktis, dan sesuai dengan kebutuhan UMKM Indonesia.",
  },
  {
    id: 2,
    name: "Rian Alfatian",
    role: "QA Engineer",
    image: "",
    image_path: "",
    tag: "Fokus Kualitas",
    title: "Kualitas adalah Prioritas\nKami untuk Pengalaman\nTerbaik",
    description:
      "Sebagai QA Engineer, tugas saya memastikan setiap fitur berjalan dengan lancar tanpa hambatan. Kami melakukan pengujian ketat agar Anda bisa menjalankan bisnis tanpa khawatir akan kendala teknis pada aplikasi.",
  },
  {
    id: 3,
    name: "Ricardo Augusto",
    role: "Full stack Developer",
    image: "",
    image_path: "",
    tag: "Inovasi Berkelanjutan",
    title: "Sistem yang Tangguh\nuntuk Pertumbuhan\nJangka Panjang",
    description:
      "Kami mengembangkan infrastruktur yang tidak hanya cepat hari ini, tapi juga siap menghadapi skala bisnis Anda di masa depan. Teknologi yang kami bangun dirancang untuk stabil dan mudah diadaptasi.",
  },
  {
    id: 4,
    name: "Bagus Wikan",
    role: "Full stack Developer",
    image: "",
    image_path: "",
    tag: "Performa Optimal",
    title: "Kecepatan dan Keamanan\nuntuk Kenyamanan\nAnda",
    description:
      "Sebagai pengembang, fokus saya adalah memastikan sistem berjalan dengan cepat, aman, dan tanpa hambatan. Kami merancang arsitektur Spontan Jualan agar data Anda selalu terlindungi dan aplikasi merespons secara instan.",
  },
];

interface DariKamiProps {
  siteSettings?: SiteSettings | null;
}

export default function DariKami({ siteSettings: propSettings }: DariKamiProps = {}) {
  const { settings: siteSettings } = useSiteSettings(propSettings);

  // Resolve items list from CMS or default
  let itemsList: DariKamiItem[] = DEFAULT_ITEMS;
  if (siteSettings?.dari_kami_items) {
    if (Array.isArray(siteSettings.dari_kami_items) && siteSettings.dari_kami_items.length > 0) {
      itemsList = siteSettings.dari_kami_items;
    } else if (typeof siteSettings.dari_kami_items === "string") {
      try {
        const parsed = JSON.parse(siteSettings.dari_kami_items);
        if (Array.isArray(parsed) && parsed.length > 0) {
          itemsList = parsed;
        }
      } catch {
        itemsList = DEFAULT_ITEMS;
      }
    }
  }

  const [activeId, setActiveId] = useState<number | string>(() => itemsList[0]?.id ?? 1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string | number, HTMLButtonElement | null>>({});
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isAtStart, setIsAtStart] = useState(true);
  const [isAtEnd, setIsAtEnd] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setHasOverflow(scrollWidth > clientWidth + 2);
    setIsAtStart(scrollLeft <= 2);
    setIsAtEnd(Math.ceil(scrollLeft + clientWidth) >= scrollWidth - 2);
  }, []);

  useEffect(() => {
    handleScroll();
    const timer = window.setTimeout(handleScroll, 100);
    window.addEventListener("resize", handleScroll);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", handleScroll);
    };
  }, [handleScroll, itemsList.length, activeId]);

  const scrollSlider = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const distance = direction === "left" ? -280 : 280;
    scrollRef.current.scrollBy({ left: distance, behavior: "smooth" });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || !dragStateRef.current.isDown) return;
    const x = e.pageX - el.offsetLeft;
    const walk = x - dragStateRef.current.startX;
    if (Math.abs(walk) > 5) {
      dragStateRef.current.moved = true;
    }
    if (dragStateRef.current.moved) {
      e.preventDefault();
      el.scrollLeft = dragStateRef.current.startScrollLeft - walk;
    }
  };

  const stopDragging = () => {
    dragStateRef.current.isDown = false;
    setIsDragging(false);
    window.setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 50);
  };

  // Helper resolusi foto anggota berdasarkan ID (bukan urutan array) agar tidak tertukar saat di-reorder
  const getMemberFallback = (member: DariKamiItem) => {
    if (typeof member.id === "number" && DEFAULT_IMAGES_BY_ID[member.id]) {
      return DEFAULT_IMAGES_BY_ID[member.id];
    }
    return undefined;
  };

  const getMemberImage = (member: DariKamiItem) => {
    if (member.image) return member.image;
    if (member.image_path) {
      const pathUrl = mediaUrl(member.image_path);
      if (pathUrl) return pathUrl;
    }
    return getMemberFallback(member) || "";
  };

  // Preload semua gambar anggota agar klik tab anggota tidak berkedip
  useEffect(() => {
    itemsList.forEach((member) => {
      const url = getMemberImage(member);
      if (url) {
        const preloader = new window.Image();
        preloader.src = url;
      }
    });
  }, [siteSettings?.dari_kami_items]);

  const activeMember =
    itemsList.find((m, i) => (m.id ?? i) === activeId) || itemsList[0] || DEFAULT_ITEMS[0];
  const activeImage = getMemberImage(activeMember);
  const activeFallback = getMemberFallback(activeMember);

  return (
    <section className="w-full bg-[#F5FFF6] py-[50px] font-sans overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-[71px]">

        <div className="flex flex-col lg:flex-row gap-10 lg:gap-[72px] xl:gap-[94px] items-center lg:items-start justify-center w-full">

          {/* Left: Big Image */}
          <div className="flex-shrink-0 w-full max-w-[415px] sm:w-[415px] lg:w-[360px] xl:w-[415px]">
            {activeImage ? (
              <InstantImage
                priority
                src={activeImage}
                fallbackSrc={activeFallback}
                alt={activeMember.name}
                className="w-full aspect-[415/589] sm:w-[415px] sm:h-[589px] lg:w-full lg:h-auto lg:aspect-[415/589] xl:w-[415px] xl:h-[589px] flex-shrink-0 object-cover rounded-[20px] shadow-[0_4px_50px_rgba(0,0,0,0.25)]"
              />
            ) : (
              <div className="w-full aspect-[415/589] sm:w-[415px] sm:h-[589px] lg:w-full lg:h-auto lg:aspect-[415/589] xl:w-[415px] xl:h-[589px] flex-shrink-0 rounded-[20px] shadow-[0_4px_50px_rgba(0,0,0,0.15)] bg-[#0CAD31]/10 border border-[#0CAD31]/20 flex flex-col items-center justify-center text-[#0CAD31]">
                <User size={72} />
              </div>
            )}
          </div>

          {/* Right: Content */}
          <div className="flex flex-col flex-1 w-full min-w-0 mt-6 lg:mt-0">

            {/* Top: Inline Team Slider Carousel (Kanan/Kiri di Desktop & Laptop, Titik Bawah di Mobile/Tablet) */}
            <div className="flex items-center gap-2 sm:gap-3 w-full pb-2">
              {hasOverflow && (
                <button
                  type="button"
                  onClick={() => scrollSlider("left")}
                  disabled={isAtStart}
                  aria-label="Geser daftar anggota ke kiri"
                  className={`hidden lg:flex w-9 h-9 rounded-full shrink-0 items-center justify-center transition-all active:scale-90 ${isAtStart
                    ? "bg-white/70 text-gray-300 border border-gray-200 cursor-not-allowed"
                    : "bg-[#0CAD31] hover:bg-[#0a8c27] text-white cursor-pointer"
                    }`}
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
              )}

              <div
                ref={scrollRef}
                onScroll={handleScroll}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={stopDragging}
                onMouseLeave={stopDragging}
                className={`flex-1 min-w-0 flex gap-3 sm:gap-4 overflow-x-auto scrollbar-none py-1 px-0.5 snap-x snap-mandatory select-none ${isDragging ? "cursor-grabbing" : "cursor-grab"
                  }`}
              >
                {itemsList.map((member, idx) => {
                  const memberId = member.id ?? idx;
                  const isActive = (activeMember.id ?? itemsList.indexOf(activeMember)) === memberId;
                  const memberAvatar = getMemberImage(member);

                  return (
                    <button
                      type="button"
                      aria-pressed={isActive}
                      key={memberId}
                      ref={(el) => {
                        cardRefs.current[memberId] = el;
                      }}
                      onClick={(e) => {
                        if (dragStateRef.current.moved) return;
                        setActiveId(memberId);
                        e.currentTarget.scrollIntoView({
                          behavior: "smooth",
                          block: "nearest",
                          inline: "nearest",
                        });
                      }}
                      className={`text-left flex items-center gap-[10px] flex-shrink-0 w-max h-[60px] px-[20px] sm:px-[28px] lg:px-[36px] rounded-[10px] cursor-pointer snap-start transition-all duration-300 ${isActive
                        ? "border-[#0CAD31] border-[1px] bg-[#F5FFF6]"
                        : "border-[#E0E0E0] border-[1px] bg-transparent opacity-60 hover:opacity-100"
                        }`}
                    >
                      {memberAvatar ? (
                        <InstantImage
                          src={memberAvatar}
                          fallbackSrc={getMemberFallback(member)}
                          alt={member.name}
                          draggable={false}
                          className="w-[40px] h-[40px] min-w-[40px] flex-shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-[40px] h-[40px] min-w-[40px] flex-shrink-0 rounded-full bg-[#0CAD31]/15 text-[#0CAD31] flex items-center justify-center">
                          <User size={18} />
                        </div>
                      )}
                      <div className="flex flex-col whitespace-nowrap">
                        <span className="text-black text-[16px] font-bold leading-tight">
                          {member.name}
                        </span>
                        <span className="text-gray-800 text-[12px] font-normal leading-tight">
                          {member.role}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {hasOverflow && (
                <button
                  type="button"
                  onClick={() => scrollSlider("right")}
                  disabled={isAtEnd}
                  aria-label="Geser daftar anggota ke kanan"
                  className={`hidden lg:flex w-9 h-9 rounded-full shrink-0 items-center justify-center transition-all active:scale-90 ${isAtEnd
                    ? "bg-white/70 text-gray-300 border border-gray-200 cursor-not-allowed"
                    : "bg-[#0CAD31] hover:bg-[#0a8c27] text-white cursor-pointer"
                    }`}
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Titik navigasi yang bisa diklik (khusus HP / device kecil) */}
            {itemsList.length > 1 && (
              <div className="flex lg:hidden items-center justify-center gap-2 pt-2 pb-3">
                {itemsList.map((member, idx) => {
                  const memberId = member.id ?? idx;
                  const isActive = (activeMember.id ?? itemsList.indexOf(activeMember)) === memberId;
                  return (
                    <button
                      key={memberId}
                      type="button"
                      aria-label={`Pilih ${member.name}`}
                      onClick={() => {
                        setActiveId(memberId);
                        cardRefs.current[memberId]?.scrollIntoView({
                          behavior: "smooth",
                          block: "nearest",
                          inline: "center",
                        });
                      }}
                      className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${isActive
                        ? "w-6 bg-[#0CAD31]"
                        : "w-2.5 bg-gray-300 hover:bg-[#0CAD31]/50"
                        }`}
                    />
                  );
                })}
              </div>
            )}

            {/* Middle: Dynamic Story Text */}
            <div className="flex flex-col mt-4 max-w-[650px]">
              <p className="text-[#0CAD31] text-[14px] lg:text-[16px] font-bold mb-2 lg:mb-4">
                {activeMember.tag}
              </p>
              <h2 className="text-black text-[28px] lg:text-[40px] font-bold leading-tight mb-2 lg:mb-4 whitespace-pre-line">
                {activeMember.title}
              </h2>
              <p className="text-gray-800 text-[14px] lg:text-[16px] font-normal mb-6 lg:mb-8 whitespace-pre-line">
                {activeMember.description}
              </p>

              <Link
                to="/"
                className="w-max px-[30px] h-[40px] lg:h-[44px] bg-[#0CAD31] text-white font-bold text-[14px] lg:text-[16px] rounded-full transition-all duration-300 shadow-[0px_4px_10px_rgba(12,173,49,0.3)] hover:-translate-y-1 hover:shadow-[0px_6px_15px_rgba(12,173,49,0.4)] flex items-center justify-center"
              >
                Kenali Spontan Jualan
              </Link>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
