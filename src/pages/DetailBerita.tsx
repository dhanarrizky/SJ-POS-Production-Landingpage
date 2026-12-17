import { useEffect, useState, useMemo, useRef } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import PageSkeleton from "../components/common/PageSkeleton";
import HeaderDetailBerita from "../components/detail-berita/HeaderDetailBerita";
import ContentDetailBerita from "../components/detail-berita/ContentDetailBerita";
import { useSEO, pageTitle, canonicalUrl, SITE_ORIGIN, DEFAULT_OG_IMAGE } from "../hooks/useSEO";
import { pb } from "../lib/pocketbase";
import { useBlogPosts, useSiteSettings } from "../lib/cmsCache";
import { filterPostsByVisibleCategories, isBlogCategoryVisible } from "../lib/blogCategories";
import type { BlogPost } from "../types/cms";
import NotFound from "./NotFound";

const DEFAULT_POSTS: BlogPost[] = [
  {
    id: "sjzytd9s364vzqn",
    slug: "tren-umkm-indonesia-2026",
    title: "Tren UMKM Indonesia di 2026",
    category: "Bisnis",
    published_date: "29 September 2026",
    excerpt: "Rangkuman tren dan strategi terkini yang membentuk arah pertumbuhan bisnis UMKM di era digital.",
    content: `# Tren UMKM Indonesia di 2026\n\nPerkembangan ekonomi digital di Indonesia membuka peluang luar biasa bagi para pelaku usaha mikro, kecil, dan menengah (UMKM). Di tahun 2026, adopsi teknologi bukan lagi sekadar pilihan alternatif, melainkan kebutuhan mendasar untuk bertahan dan bertumbuh secara berkelanjutan.\n\n## 1. Digitalisasi Pencatatan Kasir & Keuangan\n\nBanyak pelaku usaha yang sebelumnya bergantung pada pembukuan kertas mulai beralih menggunakan aplikasi kasir pintar berbasis cloud. Dengan sistem digital, pemilik usaha dapat memantau transaksi harian, mengontrol stok barang secara real-time, dan meminimalisir risiko selisih kas.\n\n## 2. Pemanfaatan Artificial Intelligence (AI) untuk Operasional\n\nPenerapan kecerdasan buatan kini semakin terjangkau dan ramah pengguna. UMKM dapat menggunakan AI untuk menganalisis kebiasaan belanja pelanggan, memprediksi kebutuhan stok menjelang periode puncak belanja, hingga membuat konten promosi menarik secara otomatis.\n\n> "Kunci keberhasilan UMKM di era modern adalah kemampuan beradaptasi cepat dengan teknologi tanpa meninggalkan sentuhan pelayanan personal kepada pelanggan."\n\n## 3. Strategi Pembayaran Digital Terpadu\n\nMetode pembayaran digital seperti QRIS, e-wallet, dan transfer bank instan semakin diminati oleh konsumen. Menyediakan beragam pilihan pembayaran yang cepat dan aman terbukti mampu meningkatkan volume penjualan serta memberikan kenyamanan maksimal bagi para pembeli.`,
    cover_image: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=800&auto=format&fit=crop",
    author_name: "Admin",
    author_role: "Spontan Jualan Team",
    author_avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop",
    author_quote: "Spontan Jualan berkomitmen memberikan solusi digital yang sederhana, praktis, dan sesuai dengan kebutuhan UMKM Indonesia.",
    active: true,
  },
  {
    id: "q6k9nkm6oynq2ho",
    slug: "ai-jadi-senjata-baru-umkm-2026",
    title: "AI Jadi Senjata Baru UMKM di 2026",
    category: "AI",
    published_date: "29 September 2026",
    excerpt: "Bagaimana pelaku UMKM mulai memanfaatkan AI untuk mempercepat operasional dan pengambilan keputusan.",
    content: `# AI Jadi Senjata Baru UMKM di 2026\n\nKecerdasan Buatan (AI) kini bukan lagi konsumsi perusahaan teknologi raksasa saja. Pelaku UMKM di berbagai sektor mulai merasakan efisiensi nyata berkat pemanfaatan teknologi cerdas ini dalam aktivitas bisnis sehari-hari.\n\n## Otomasi Percakapan & Pelayanan Konsumen\n\nDengan chatbot cerdas dan balasan otomatis, pertanyaan pelanggan seputar ketersediaan produk, jam operasional, dan info harga dapat dijawab dalam hitungan detik 24/7 tanpa henti.\n\n## Prediksi Pembelian & Analisis Data\n\nAI membantu membedah riwayat transaksi penjualan untuk mengetahui produk apa yang paling laris, jam-jam sibuk toko, hingga pola belanja pelanggan setia.`,
    cover_image: "https://images.unsplash.com/photo-1485217988980-11786ced9454?q=80&w=800&auto=format&fit=crop",
    author_name: "Admin",
    author_role: "Spontan Jualan Team",
    author_avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop",
    author_quote: "Kecerdasan buatan dirancang bukan untuk menggantikan manusia, melainkan untuk melipatgandakan kecepatan dan efisiensi usaha Anda.",
    active: true,
  },
  {
    id: "9lomm7ygcs1s3o8",
    slug: "kelola-umkm-lebih-efisien-sistem-digital",
    title: "Kelola UMKM Lebih Efisien dengan Sistem Digital",
    category: "Manajemen",
    published_date: "29 September 2026",
    excerpt: "Sistem digital membantu pemilik usaha mengelola operasional harian dengan lebih rapi dan efisien.",
    content: `# Kelola UMKM Lebih Efisien dengan Sistem Digital\n\nManajemen operasional yang rapi adalah fondasi utama bagi bisnis yang ingin membuka cabang baru atau memperluas skala usaha.\n\n## Monitoring dari Mana Saja\n\nSistem kasir berbasis cloud memungkinkan pemilik usaha memantau kinerja toko langsung dari ponsel secara real-time, baik saat sedang bepergian maupun beristirahat di rumah.\n\n## Pengelolaan Inventaris Akurat\n\nStok barang masuk dan keluar langsung terpotong otomatis setiap kali terjadi transaksi penjualan, mencegah kehabisan barang maupun kerugian akibat selisih stok.`,
    cover_image: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=800&auto=format&fit=crop",
    author_name: "Admin",
    author_role: "Spontan Jualan Team",
    author_avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop",
    author_quote: "Pengelolaan yang tertib dan transparan adalah kunci utama agar bisnis kecil dapat berkembang menjadi bisnis besar.",
    active: true,
  },
  {
    id: "z1hovcuxtqs8ots",
    slug: "strategi-keuangan-umkm-bisnis-berkelanjutan",
    title: "Strategi Keuangan UMKM untuk Bisnis Berkelanjutan",
    category: "Keuangan",
    published_date: "29 September 2026",
    excerpt: "Langkah-langkah pengelolaan keuangan yang membantu usaha bertahan dan berkembang jangka panjang.",
    content: `# Strategi Keuangan UMKM untuk Bisnis Berkelanjutan\n\nBanyak usaha yang memiliki omzet besar namun mengalami masalah likuiditas karena pengelolaan arus kas yang kurang disiplin.\n\n## Pisahkan Rekening Usaha dan Pribadi\n\nLangkah pertama yang wajib dilakukan adalah memisahkan uang pribadi dengan uang kas operasional usaha agar perhitungan laba bersih menjadi akurat.\n\n## Siapkan Dana Darurat Usaha\n\nSisihkan 10-15% dari keuntungan bulanan sebagai dana cadangan darurat untuk mengantisipasi penurunan penjualan mendadak atau perbaikan mesin operasional.`,
    cover_image: "https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=800&auto=format&fit=crop",
    author_name: "Admin",
    author_role: "Spontan Jualan Team",
    author_avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop",
    author_quote: "Disiplin finansial hari ini adalah jaminan ketahanan dan kemakmuran usaha Anda di masa depan.",
    active: true,
  },
  {
    id: "5u3vjl3ehsdd889",
    slug: "teknologi-digital-wajib-dipahami-umkm",
    title: "Teknologi Digital yang Wajib Dipahami UMKM",
    category: "Teknologi",
    published_date: "29 September 2026",
    excerpt: "Beberapa teknologi digital dasar yang sebaiknya dipahami pemilik usaha di era sekarang.",
    content: `# Teknologi Digital yang Wajib Dipahami UMKM\n\nMemahami teknologi tepat guna akan memberikan keunggulan kompetitif bagi usaha Anda di tengah persaingan pasar yang kian ketat.\n\n## Point of Sale (POS) Modern\n\nAplikasi POS modern tidak hanya mencetak struk belanja, tetapi juga terhubung langsung dengan laporan laba rugi, manajemen meja, dan sistem pesanan dapur.\n\n## Integrasi Saluran Penjualan (Omnichannel)\n\nMenghubungkan toko fisik dengan penjualan online di marketplace dan media sosial mempermudah pelanggan menemukan dan membeli produk Anda.`,
    cover_image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=800&auto=format&fit=crop",
    author_name: "Admin",
    author_role: "Spontan Jualan Team",
    author_avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop",
    author_quote: "Jangan takut mencoba teknologi baru. Mulailah dari langkah kecil yang langsung berdampak nyata pada toko Anda.",
    active: true,
  },
];

export default function DetailBerita() {
  const { slug } = useParams<{ slug: string }>();
  const safeSlug = (slug || "").replace(/[^a-zA-Z0-9_-]/g, "").substring(0, 120);

  // Match initial fallback post synchronously based on slug or numeric index
  const matchedFallback = useMemo(() => {
    if (!safeSlug) return DEFAULT_POSTS[0];

    // Check if slug is a number (e.g. "1", "2", "3")
    const numIdx = parseInt(safeSlug, 10);
    if (!isNaN(numIdx) && numIdx >= 1 && numIdx <= DEFAULT_POSTS.length) {
      return DEFAULT_POSTS[numIdx - 1];
    }

    // Match exact slug or ID in default list
    return (
      DEFAULT_POSTS.find(
        (p) => p.slug === safeSlug || p.id === safeSlug
      ) || null
    );
  }, [safeSlug]);

  const initialFallback = matchedFallback || DEFAULT_POSTS[0];

  const { items: cachedPosts, isReady: postsReady } = useBlogPosts();
  const { settings: siteSettings, isReady: settingsReady } = useSiteSettings();
  const [post, setPost] = useState<BlogPost | null>(() => {
    if (cachedPosts.length > 0 && safeSlug) {
      const num = parseInt(safeSlug, 10);
      if (!isNaN(num) && num >= 1 && cachedPosts.length >= num) {
        return cachedPosts[num - 1];
      }
      const found = cachedPosts.find((p) => p.slug === safeSlug || p.id === safeSlug);
      if (found) return found;
    }
    return null;
  });
  const [allPosts, setAllPosts] = useState<BlogPost[]>(() =>
    cachedPosts.length > 0 ? cachedPosts : DEFAULT_POSTS
  );
  const [postResolved, setPostResolved] = useState<boolean>(() => Boolean(post));
  const [notFound, setNotFound] = useState(false);

  const postPath = safeSlug ? `/berita/${post?.slug || safeSlug}` : "/berita";
  useSEO({
    title: pageTitle(post?.title || "Detail Blog"),
    description: post?.excerpt || "Baca artikel menarik seputar bisnis, UMKM, dan teknologi kasir.",
    canonical: canonicalUrl(postPath),
    noCanonical: notFound,
    robots: notFound ? "noindex, nofollow" : "index, follow",
    ogType: "article",
    ogImage: post?.cover_image || DEFAULT_OG_IMAGE,
    jsonLd: !notFound
      ? [
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post?.title || "Detail Blog",
            description: post?.excerpt || "",
            image: post?.cover_image || DEFAULT_OG_IMAGE,
            author: {
              "@type": "Organization",
              name: post?.author_name || "Spontan Jualan",
            },
            publisher: {
              "@type": "Organization",
              name: "Spontan Jualan",
              url: `${SITE_ORIGIN}/`,
            },
            mainEntityOfPage: canonicalUrl(postPath),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_ORIGIN}/` },
              { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_ORIGIN}/berita` },
              { "@type": "ListItem", position: 3, name: post?.title || "Detail Blog", item: canonicalUrl(postPath) },
            ],
          },
        ]
      : undefined,
  });

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [safeSlug]);

  // Sinkronkan post langsung saat berpindah antar artikel/topik bila data sudah ada di cache/list
  useEffect(() => {
    if (!safeSlug) return;
    const pool = cachedPosts.length > 0 ? cachedPosts : allPosts;
    const num = parseInt(safeSlug, 10);
    if (!isNaN(num) && num >= 1 && pool.length >= num) {
      setPost(pool[num - 1]);
      setPostResolved(true);
      setNotFound(false);
      return;
    }
    const matched = pool.find((p) => p.slug === safeSlug || p.id === safeSlug);
    if (matched) {
      setPost(matched);
      setPostResolved(true);
      setNotFound(false);
    }
  }, [safeSlug, cachedPosts]);

  useEffect(() => {
    let isMounted = true;
    setNotFound(false);

    const loadData = async () => {
      try {
        // 1. Load all active posts for the sidebar/topic navigation
        const allRecords = await pb
          .collection("blog_posts")
          .getFullList({
            sort: "-created",
            filter: "active = true",
            requestKey: null,
          })
          .catch(() => []);

        if (isMounted && allRecords.length > 0) {
          setAllPosts(allRecords as unknown as BlogPost[]);
        }

        // 2. Resolve target post
        let resolved: BlogPost | null = null;

        if (safeSlug) {
          const num = parseInt(safeSlug, 10);
          if (!isNaN(num) && num >= 1) {
            if (allRecords.length >= num) {
              resolved = allRecords[num - 1] as unknown as BlogPost;
            } else if (DEFAULT_POSTS.length >= num) {
              resolved = DEFAULT_POSTS[num - 1];
            }
          }

          if (!resolved) {
            const inLoaded = (allRecords as unknown as BlogPost[]).find(
              (p) => p.slug === safeSlug || p.id === safeSlug
            );
            if (inLoaded) resolved = inLoaded;
          }

          if (!resolved) {
            try {
              const bySlug = await pb
                .collection("blog_posts")
                .getFirstListItem(pb.filter("slug = {:slug}", { slug: safeSlug }), { requestKey: null });
              if (bySlug) resolved = bySlug as unknown as BlogPost;
            } catch {
              try {
                const byId = await pb
                  .collection("blog_posts")
                  .getOne(safeSlug, { requestKey: null });
                if (byId) resolved = byId as unknown as BlogPost;
              } catch {
                resolved = null;
              }
            }
          }
        }

        if (isMounted) {
          if (resolved) {
            setPost(resolved);
          } else if (matchedFallback) {
            setPost(matchedFallback);
          } else if (!safeSlug) {
            setPost(initialFallback);
          } else {
            setNotFound(true);
          }
          setPostResolved(true);
        }
      } catch (err) {
        console.warn("Gagal memuat artikel detail dari database, menggunakan fallback:", err);
        if (isMounted) {
          setPost((prev) => prev || initialFallback);
          setPostResolved(true);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [safeSlug, matchedFallback, initialFallback]);

  if (notFound) {
    return <NotFound />;
  }

  if (!postResolved || !postsReady || !settingsReady || !post) {
    return <PageSkeleton bgClass="bg-white" />;
  }

  if (!isBlogCategoryVisible(post.category, siteSettings)) {
    return <NotFound />;
  }

  const visiblePostsForTopics = filterPostsByVisibleCategories(allPosts, siteSettings);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-white overflow-x-clip">
      <Navbar siteSettings={siteSettings} />

      <main id="main-content" tabIndex={-1} className="flex-grow">
        {/* Bagian Atas: Background hijau muda */}
        <div className="bg-[#F5FFF6] w-full">
          <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-[71px] pt-[50px] pb-[50px]">
            {/* Header Artikel Judul */}
            <HeaderDetailBerita post={post} />
          </div>
        </div>

        {/* Bagian Bawah: Background putih */}
        <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-[71px] py-[50px]">
          {/* Konten Artikel */}
          <ContentDetailBerita post={post} allPosts={visiblePostsForTopics} siteSettings={siteSettings} />
        </div>
      </main>

      <Footer siteSettings={siteSettings} />
    </div>
  );
}
