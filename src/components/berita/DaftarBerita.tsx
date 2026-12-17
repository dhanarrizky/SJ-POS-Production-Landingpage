import { useState, useMemo, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, ArrowRight, FolderOpen, ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import InstantImage from "../common/InstantImage";
import { useBlogPosts, useSiteSettings } from "../../lib/cmsCache";
import { getVisibleBlogCategoryNames, filterPostsByVisibleCategories } from "../../lib/blogCategories";
import { resolveBlogCoverUrl } from "../../lib/media";
import type { BlogPost } from "../../types/cms";

interface DaftarBeritaProps {
  posts?: BlogPost[];
}

const ITEMS_PER_PAGE = 5;

function getPaginationPages(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("ellipsis");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export default function DaftarBerita({ posts: propPosts }: DaftarBeritaProps) {
  const location = useLocation();
  const { items: rawPosts } = useBlogPosts(propPosts);
  const { settings: siteSettings } = useSiteSettings();

  const defaultDummyNews = [
    {
      id: "tren-umkm-indonesia-2026",
      category: "Bisnis",
      title: "Tren UMKM Indonesia di 2026",
      date: "29 September 2026",
      image: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=600&auto=format&fit=crop",
    },
    {
      id: "kelola-umkm-lebih-efisien-sistem-digital",
      category: "Manajemen",
      title: "Kelola UMKM Lebih Efisien dengan sistem Digital",
      date: "9 September 2026",
      image: "https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=600&auto=format&fit=crop",
    },
    {
      id: "ai-jadi-senjata-baru-umkm-2026",
      category: "AI",
      title: "AI jadi Senjata Baru UMKM di 2026",
      date: "9 September 2026",
      image: "https://images.unsplash.com/photo-1485217988980-11786ced9454?q=80&w=600&auto=format&fit=crop",
    },
    {
      id: "strategi-keuangan-umkm-bisnis-berkelanjutan",
      category: "Keuangan",
      title: "Strategi Keuangan UMKM untuk Bisnis Berkelanjutan",
      date: "9 September 2026",
      image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=600&auto=format&fit=crop",
    },
  ];

  const defaultDummyTerbaru = [
    {
      id: "tren-umkm-indonesia-2026",
      category: "Bisnis",
      time: "1 Jam lalu",
      title: "Tren UMKM Indonesia di 2026",
      image: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=300&auto=format&fit=crop",
    },
    {
      id: "kelola-umkm-lebih-efisien-sistem-digital",
      category: "Manajemen",
      time: "1 Jam lalu",
      title: "Kelola UMKM Lebih Efisien dengan sistem Digital",
      image: "https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=300&auto=format&fit=crop",
    },
    {
      id: "ai-jadi-senjata-baru-umkm-2026",
      category: "AI",
      time: "1 Jam lalu",
      title: "AI jadi Senjata Baru UMKM di 2026",
      image: "https://images.unsplash.com/photo-1485217988980-11786ced9454?q=80&w=300&auto=format&fit=crop",
    },
    {
      id: "strategi-keuangan-umkm-bisnis-berkelanjutan",
      category: "Keuangan",
      time: "1 Jam lalu",
      title: "Strategi Keuangan UMKM untuk Bisnis Berkelanjutan",
      image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=300&auto=format&fit=crop",
    },
  ];

  const categories = useMemo(() => {
    const visibleNames = getVisibleBlogCategoryNames(siteSettings, rawPosts);
    return ["Semua", ...visibleNames];
  }, [siteSettings, rawPosts]);

  const initialCategoryFromQuery = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const paramCat = params.get("kategori")?.trim();
    if (!paramCat) return "Semua";
    const matched = categories.find((c) => c.toLowerCase() === paramCat.toLowerCase());
    return matched || "Semua";
  }, [location.search, categories]);

  const [activeCategory, setActiveCategory] = useState<string>(initialCategoryFromQuery);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Sync bila query parameter kategori berubah (mis. diklik dari detail berita saat belum ada artikel)
  useEffect(() => {
    if (initialCategoryFromQuery !== "Semua") {
      setActiveCategory(initialCategoryFromQuery);
      setCurrentPage(1);
    }
  }, [initialCategoryFromQuery]);

  // Pastikan activeCategory tetap valid jika kategori disembunyikan/dihapus dari CMS
  useEffect(() => {
    if (
      activeCategory !== "Semua" &&
      !categories.some((c) => c.toLowerCase() === activeCategory.toLowerCase())
    ) {
      setActiveCategory("Semua");
    }
  }, [categories, activeCategory]);

  // Priority+ Overflow untuk tab kategori agar tidak merusak layout saat kategori banyak
  const catContainerRef = useRef<HTMLDivElement>(null);
  const catMeasureListRef = useRef<HTMLDivElement>(null);
  const catMeasureMoreRef = useRef<HTMLSpanElement>(null);
  const catMoreWrapperRef = useRef<HTMLDivElement>(null);
  const sectionTopRef = useRef<HTMLElement>(null);

  const [visibleCatCount, setVisibleCatCount] = useState<number>(categories.length);
  const [isCatMoreOpen, setIsCatMoreOpen] = useState(false);

  useEffect(() => {
    if (!isCatMoreOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsCatMoreOpen(false);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (catMoreWrapperRef.current && !catMoreWrapperRef.current.contains(e.target as Node)) {
        setIsCatMoreOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [isCatMoreOpen]);

  const recalcCatOverflow = useCallback(() => {
    const containerEl = catContainerRef.current;
    const measureEl = catMeasureListRef.current;
    if (!containerEl || !measureEl) return;

    const available = containerEl.clientWidth;
    if (available <= 0) return;

    const itemEls = Array.from(measureEl.children) as HTMLElement[];
    if (itemEls.length === 0) {
      setVisibleCatCount(0);
      return;
    }

    const gapPx = 8;
    const moreWidth = (catMeasureMoreRef.current?.offsetWidth || 104) + gapPx;

    let totalAll = 0;
    itemEls.forEach((el, i) => {
      totalAll += el.offsetWidth + (i > 0 ? gapPx : 0);
    });

    if (totalAll <= available) {
      setVisibleCatCount(itemEls.length);
      return;
    }

    const budget = Math.max(0, available - moreWidth);
    let used = 0;
    let count = 0;
    for (let i = 0; i < itemEls.length; i++) {
      const w = itemEls[i].offsetWidth + (i > 0 ? gapPx : 0);
      if (used + w <= budget) {
        used += w;
        count++;
      } else {
        break;
      }
    }
    setVisibleCatCount(Math.max(1, count));
  }, []);

  const catSignature = categories.join("|");

  useLayoutEffect(() => {
    recalcCatOverflow();

    const containerEl = catContainerRef.current;
    if (!containerEl) return;

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => recalcCatOverflow());
      observer.observe(containerEl);
    }
    window.addEventListener("resize", recalcCatOverflow);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => recalcCatOverflow()).catch(() => {});
    }

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", recalcCatOverflow);
    };
  }, [catSignature, recalcCatOverflow]);

  const DEFAULT_COVER_FALLBACK =
    "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=600&auto=format&fit=crop";

  // Helper resolve cover
  const resolveCover = (post: any) => {
    return resolveBlogCoverUrl(post, DEFAULT_COVER_FALLBACK);
  };

  // Convert rawPosts or fallback, menyembunyikan berita dari kategori yang di-hide CMS
  const newsList = useMemo(() => {
    if (rawPosts && rawPosts.length > 0) {
      return filterPostsByVisibleCategories(rawPosts, siteSettings).map((p) => ({
        id: p.slug || p.id,
        category: p.category || "Bisnis",
        title: p.title,
        date: p.published_date || "Terbaru",
        image: resolveCover(p),
      }));
    }
    return filterPostsByVisibleCategories(defaultDummyNews, siteSettings);
  }, [rawPosts, siteSettings]);

  const terbaruList = useMemo(() => {
    if (rawPosts && rawPosts.length > 0) {
      return filterPostsByVisibleCategories(rawPosts, siteSettings)
        .slice(0, 4)
        .map((p) => ({
          id: p.slug || p.id,
          title: p.title,
          time: p.published_date || "Terbaru",
          image: resolveCover(p),
        }));
    }
    return filterPostsByVisibleCategories(defaultDummyTerbaru, siteSettings).slice(0, 4);
  }, [rawPosts, siteSettings]);

  const filteredNews = useMemo(() => {
    return newsList.filter((news) => {
      const matchCategory =
        activeCategory === "Semua" ||
        news.category.toLowerCase() === activeCategory.toLowerCase();
      const matchSearch = news.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [newsList, activeCategory, searchQuery]);

  // Reset ke halaman 1 setiap kali kategori atau kata kunci pencarian berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchQuery]);

  const totalPages = Math.ceil(filteredNews.length / ITEMS_PER_PAGE);
  const safePage = Math.min(Math.max(1, currentPage), Math.max(1, totalPages));
  const paginatedNews = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredNews.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredNews, safePage]);

  const paginationItems = useMemo(
    () => getPaginationPages(safePage, totalPages),
    [safePage, totalPages],
  );

  const handleSelectCategory = (cat: string) => {
    setActiveCategory(cat);
    setIsCatMoreOpen(false);
  };

  const handleChangePage = (page: number) => {
    const clamped = Math.min(Math.max(1, page), Math.max(1, totalPages));
    setCurrentPage(clamped);
    if (sectionTopRef.current) {
      const top = sectionTopRef.current.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  };

  const safeVisibleCatCount = Math.min(visibleCatCount, categories.length);
  const inlineCategories = categories.slice(0, safeVisibleCatCount);
  const overflowCategories = categories.slice(safeVisibleCatCount);
  const isOverflowActive = overflowCategories.some(
    (c) => c.toLowerCase() === activeCategory.toLowerCase(),
  );

  return (
    <section ref={sectionTopRef} className="w-full pt-[16px] md:pt-[20px] pb-[50px] font-sans relative bg-[#F5FFF6]">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-[71px]">
        {/* Container for menu & search */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 lg:gap-6 pb-[18px] pt-[8px] border-b border-gray-300 mb-[28px] md:mb-[34px]">
          {/* Categories with Priority+ Overflow ("Lainnya") */}
          <div
            ref={catContainerRef}
            className="flex items-center flex-nowrap gap-2 w-full lg:flex-1 lg:min-w-0 relative"
            role="group"
            aria-label="Filter kategori artikel"
          >
            {/* Baris pengukur tersembunyi untuk menentukan jumlah tab yang muat satu baris */}
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-0 overflow-hidden invisible pointer-events-none">
              <div className="flex items-center w-max">
                <div ref={catMeasureListRef} className="flex items-center gap-2 whitespace-nowrap">
                  {categories.map((cat) => (
                    <span
                      key={`measure-cat-${cat}`}
                      className="shrink-0 text-[14px] sm:text-[15px] font-bold px-4 sm:px-5 py-1.5 whitespace-nowrap"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
                <span
                  ref={catMeasureMoreRef}
                  className="inline-flex items-center gap-1 text-[14px] sm:text-[15px] font-bold px-4 sm:px-5 py-1.5 whitespace-nowrap ml-2"
                >
                  Lainnya
                  <ChevronDown size={15} />
                </span>
              </div>
            </div>

            {inlineCategories.map((cat) => {
              const isActive = activeCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  type="button"
                  aria-pressed={isActive}
                  key={cat}
                  onClick={() => handleSelectCategory(cat)}
                  className={`shrink-0 text-[14px] sm:text-[15px] font-bold px-4 sm:px-5 py-1.5 flex items-center justify-center rounded-full transition-all duration-300 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-[#0CAD31] text-white"
                      : "text-black hover:bg-emerald-50 hover:text-[#0CAD31]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}

            {overflowCategories.length > 0 && (
              <div ref={catMoreWrapperRef} className="lg:relative shrink-0">
                <button
                  type="button"
                  aria-expanded={isCatMoreOpen}
                  aria-haspopup="menu"
                  onClick={() => setIsCatMoreOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1 text-[14px] sm:text-[15px] font-bold px-4 sm:px-5 py-1.5 rounded-full transition-all duration-300 cursor-pointer whitespace-nowrap ${
                    isOverflowActive
                      ? "bg-[#0CAD31] text-white"
                      : "text-black hover:bg-emerald-50 hover:text-[#0CAD31]"
                  }`}
                >
                  <span>Lainnya</span>
                  <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${isCatMoreOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {isCatMoreOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-2 min-w-[190px] max-w-full max-h-[280px] overflow-y-auto bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-30 flex flex-col"
                  >
                    {overflowCategories.map((cat) => {
                      const isActive = activeCategory.toLowerCase() === cat.toLowerCase();
                      return (
                        <button
                          type="button"
                          role="menuitem"
                          key={`more-cat-${cat}`}
                          onClick={() => handleSelectCategory(cat)}
                          className={`text-left px-4 py-2 text-[14px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                            isActive
                              ? "text-[#0CAD31] bg-emerald-50"
                              : "text-black hover:text-[#0CAD31] hover:bg-[#F5FFF6]"
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Search */}
          <div className="relative w-full lg:w-[320px] xl:w-[356px] h-[44px] sm:h-[48px] shrink-0">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-black" size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Cari artikel blog"
              placeholder="Cari Blog"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-full pl-[40px] pr-4 rounded-[10px] border border-gray-300 bg-transparent focus-visible:border-[#0CAD31] text-[12px] font-normal text-black placeholder-gray-500"
            />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex flex-col xl:flex-row gap-[50px] w-full">
          {/* Left Column - Article List */}
          <div className="flex-1 flex flex-col">
            {paginatedNews.length > 0 ? (
              paginatedNews.map((news) => (
                <Link
                  to={`/berita/${news.id}`}
                  state={location.state}
                  key={news.id}
                  className="flex flex-col md:flex-row items-center md:items-start gap-[20px] pb-[30px] mb-[30px] border-b border-gray-300 last:border-b-0 group cursor-pointer"
                >
                  <div className="w-full sm:w-[262px] h-[180px] sm:h-[156px] shrink-0 overflow-hidden rounded-[5px] bg-gray-100">
                    <InstantImage
                      src={news.image}
                      fallbackSrc={DEFAULT_COVER_FALLBACK}
                      alt={news.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="flex flex-col items-start justify-center py-2">
                    <span className="px-[20px] py-[4px] bg-[#0CAD31] text-white text-[8px] font-bold rounded-full mb-[10px]">
                      {news.category}
                    </span>
                    <h3 className="text-[24px] font-bold text-black leading-tight mb-[5px] transition-colors group-hover:text-[#0CAD31]">
                      {news.title}
                    </h3>
                    <p className="text-[12px] font-normal text-gray-500 mb-[15px]">
                      {news.date}
                    </p>
                    <span className="text-[#0CAD31] text-[12px] font-bold flex items-center gap-2 group-hover:underline">
                      Baca Artikel <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="w-full flex flex-col items-center justify-center py-[50px] text-center">
                <FolderOpen className="text-gray-300 mb-[20px]" size={60} strokeWidth={1.5} />
                <h3 className="text-[20px] font-bold text-black mb-[10px]">
                  Berita tidak ditemukan
                </h3>
                <p className="text-[16px] font-normal text-gray-500">
                  {searchQuery
                    ? `Maaf, kami tidak dapat menemukan berita dengan kata kunci "${searchQuery}".`
                    : `Belum ada berita pada kategori "${activeCategory}".`}
                </p>
              </div>
            )}

            {/* Dynamic Pagination (Hanya muncul bila jumlah berita > 5 / lebih dari 1 halaman) */}
            {filteredNews.length > ITEMS_PER_PAGE && totalPages > 1 && (
              <nav aria-label="Navigasi halaman artikel" className="flex justify-center items-center gap-2 sm:gap-3 mt-[10px] mb-[30px] xl:mb-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleChangePage(safePage - 1)}
                  disabled={safePage <= 1}
                  aria-label="Halaman sebelumnya"
                  className={`w-8 h-8 flex items-center justify-center rounded-[5px] transition-all duration-300 ${
                    safePage <= 1
                      ? "text-[#0CAD31]/40 cursor-not-allowed"
                      : "text-[#0CAD31] hover:bg-[#0CAD31] hover:text-white active:scale-90 cursor-pointer"
                  }`}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>

                {paginationItems.map((item, idx) =>
                  item === "ellipsis" ? (
                    <span key={`ellipsis-${idx}`} className="text-[#0CAD31] font-bold px-2" aria-hidden="true">
                      ...
                    </span>
                  ) : (
                    <button
                      type="button"
                      key={`page-${item}`}
                      onClick={() => handleChangePage(item)}
                      aria-label={`Halaman ${item}`}
                      aria-current={item === safePage ? "page" : undefined}
                      className={`w-8 h-8 flex items-center justify-center rounded-[5px] font-bold text-[14px] transition-all duration-300 ${
                        item === safePage
                          ? "text-white bg-[#0CAD31] cursor-default"
                          : "text-[#0CAD31] hover:bg-[#0CAD31] hover:text-white active:scale-90 cursor-pointer"
                      }`}
                    >
                      {item}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  onClick={() => handleChangePage(safePage + 1)}
                  disabled={safePage >= totalPages}
                  aria-label="Halaman berikutnya"
                  className={`w-8 h-8 flex items-center justify-center rounded-[5px] transition-all duration-300 ${
                    safePage >= totalPages
                      ? "text-[#0CAD31]/40 cursor-not-allowed"
                      : "text-[#0CAD31] hover:bg-[#0CAD31] hover:text-white active:scale-90 cursor-pointer"
                  }`}
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </nav>
            )}
          </div>

          {/* Right Column - Terbaru */}
          <div className="hidden xl:block w-full xl:w-[400px] shrink-0">
            <div className="w-full p-[30px_20px] border border-[#0CAD31] rounded-[10px] bg-transparent">
              {/* Title */}
              <div className="flex items-center gap-[10px] mb-[30px]">
                <div className="w-[4px] h-[24px] bg-[#0CAD31] rounded-full"></div>
                <h2 className="text-[20px] font-bold text-black">Terbaru</h2>
              </div>

              <div className="flex flex-col gap-[30px]">
                {terbaruList.map((item) => (
                  <Link
                    to={`/berita/${item.id}`}
                    state={location.state}
                    key={item.id}
                    className="flex justify-between items-start gap-[20px] group cursor-pointer"
                  >
                    <div className="flex flex-col">
                      <h3 className="text-[16px] font-bold text-black leading-tight mb-[10px] transition-colors group-hover:text-[#0CAD31]">
                        {item.title}
                      </h3>
                      <p className="text-[12px] font-normal text-gray-500">{item.time}</p>
                    </div>
                    <div className="w-[133px] h-[100px] shrink-0 overflow-hidden rounded-[5px] bg-gray-100">
                      <InstantImage
                        src={item.image}
                        fallbackSrc={DEFAULT_COVER_FALLBACK}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
