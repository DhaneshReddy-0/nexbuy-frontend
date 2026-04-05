import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import CartDrawer from "../components/CartDrawer";
import ProductCard from "../components/ProductCard";
import ToastProvider, { useToast } from "../components/Toast";
import { ProductAPI, WishlistAPI } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { FALLBACK_PRODUCTS } from "../api/fallback";
import styles from "./HomePage.module.css";

const CATS = ["All", "Electronics", "Fashion", "Kitchen", "Books", "Sports"];
const SORTS = ["Featured", "Price ↑", "Price ↓", "Top Rated", "Best Deals", "Trending"];
const PRICE_RANGES = [
  { label: "All prices", min: 0, max: Infinity },
  { label: "Under ₹1K",  min: 0, max: 1000 },
  { label: "₹1K – ₹5K",  min: 1000, max: 5000 },
  { label: "₹5K – ₹20K", min: 5000, max: 20000 },
  { label: "Above ₹20K", min: 20000, max: Infinity },
];

function HomeContent() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { show } = useToast();
  const navigate = useNavigate();

  const [products, setProducts]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [wishlist, setWishlist]     = useState([]);
  const [cartOpen, setCartOpen]     = useState(false);
  const [search, setSearch]         = useState("");
  const [activeTab, setActiveTab]   = useState("All");
  const [sort, setSort]             = useState("Featured");
  const [priceIdx, setPriceIdx]     = useState(0);
  const [onlyNexPlus, setOnlyNexPlus] = useState(false);
  const [onlyDeals, setOnlyDeals]   = useState(false);
  const [heroBanner, setHeroBanner] = useState(0);

  // Rotating hero banners
  const BANNERS = [
    { title: "Welcome back,",  name: user?.name?.split(" ")[0] || "Shopper", sub: "Today's top picks curated just for you", accent: "var(--accent)", emoji: "✨" },
    { title: "Mega Sale",      name: "Up to 70% Off",  sub: "Limited time deals expiring today", accent: "var(--rose)", emoji: "🔥" },
    { title: "NexPlus Members", name: "Exclusive Access",sub: "Early deals + free express delivery", accent: "var(--teal)", emoji: "⚡" },
  ];

  useEffect(() => {
    const t = setInterval(() => setHeroBanner(b => (b + 1) % BANNERS.length), 4500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    ProductAPI.getAll()
      .then(r => setProducts(r.data?.length ? r.data : FALLBACK_PRODUCTS))
      .catch(() => setProducts(FALLBACK_PRODUCTS))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user?.id) {
      WishlistAPI.get(user.id)
        .then(r => setWishlist((r.data || []).map(w => w.productId)))
        .catch(() => {});
    }
  }, [user]);

  const toggleWishlist = async (product) => {
    if (!user?.id) { show("Please log in to use wishlist", "error"); return; }
    const inList = wishlist.includes(product.id);
    if (inList) {
      setWishlist(prev => prev.filter(id => id !== product.id));
      try { await WishlistAPI.remove(user.id, product.id); } catch {}
      show("Removed from wishlist", "info");
    } else {
      setWishlist(prev => [...prev, product.id]);
      try {
        await WishlistAPI.add({
          userId: user.id, productId: product.id,
          productName: product.name, productBrand: product.brand,
          price: product.price, productImage: product.imageUrl,
        });
      } catch {}
      show("Added to wishlist ♥", "heart");
    }
  };

  const handleAdd = (product) => {
    addToCart(product);
    show(`${product.name.split(" ").slice(0, 3).join(" ")} added to cart 🛒`, "cart");
  };

  const filtered = useMemo(() => {
    let list = [...products];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.tags || "").toLowerCase().includes(q)
      );
    }
    if (activeTab !== "All") list = list.filter(p => p.category === activeTab);
    if (onlyNexPlus) list = list.filter(p => p.nexPlus);
    if (onlyDeals) list = list.filter(p => p.dealPercent > 20);
    const { min, max } = PRICE_RANGES[priceIdx];
    if (min > 0 || max < Infinity) list = list.filter(p => p.price >= min && p.price <= max);
    if (sort === "Price ↑")    list.sort((a, b) => a.price - b.price);
    if (sort === "Price ↓")    list.sort((a, b) => b.price - a.price);
    if (sort === "Top Rated")  list.sort((a, b) => b.rating - a.rating);
    if (sort === "Best Deals") list.sort((a, b) => b.dealPercent - a.dealPercent);
    if (sort === "Trending")   list.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
    return list;
  }, [products, search, activeTab, sort, priceIdx, onlyNexPlus, onlyDeals]);

  const topDeals   = [...products].sort((a, b) => b.dealPercent - a.dealPercent).slice(0, 4);
  const trending   = [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4);
  const nexPlusPicks = products.filter(p => p.nexPlus).slice(0, 4);

  const banner = BANNERS[heroBanner];

  return (
    <div className={styles.page}>
      <Navbar onCartOpen={() => setCartOpen(true)} onSearch={setSearch} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

      {/* ── HERO ── */}
      <section className={styles.hero}>
        <div className={styles.heroBg} style={{ "--accent-col": banner.accent }} />
        <div className={styles.heroContent}>
          <div className={styles.heroLeft}>
            <div className={styles.heroEmoji}>{banner.emoji}</div>
            <div className={styles.heroTitle}>
              <span>{banner.title}</span>
              <strong style={{ color: banner.accent }}> {banner.name}</strong>
            </div>
            <div className={styles.heroSub}>{banner.sub}</div>
            <div className={styles.heroCtas}>
              <button className="btn btn-primary btn-lg" onClick={() => setActiveTab("All")}>Shop Now</button>
              {user?.membershipTier === "FREE" && (
                <button className="btn btn-outline btn-lg" onClick={() => navigate("/profile")}>
                  ⚡ Get NexPlus
                </button>
              )}
            </div>
          </div>
          <div className={styles.heroStats}>
            {[
              { val: products.length, label: "Products" },
              { val: `₹${(user?.walletBalance || 0).toFixed(0)}`, label: "Wallet" },
              { val: user?.loyaltyPoints || 0, label: "Points" },
            ].map((s, i) => (
              <div key={i} className={styles.heroStat}>
                <div className={styles.heroStatVal}>{s.val}</div>
                <div className={styles.heroStatLabel}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Banner dots */}
        <div className={styles.heroDots}>
          {BANNERS.map((_, i) => (
            <button key={i} className={`${styles.dot} ${i === heroBanner ? styles.dotActive : ""}`}
              onClick={() => setHeroBanner(i)} />
          ))}
        </div>
      </section>

      {/* ── CATEGORY PILLS ── */}
      <section className={styles.catSection}>
        <div className={styles.catGrid}>
          {[
            { label: "Electronics", emoji: "⚡", cat: "Electronics" },
            { label: "Fashion",     emoji: "👗", cat: "Fashion" },
            { label: "Kitchen",     emoji: "🍳", cat: "Kitchen" },
            { label: "Books",       emoji: "📚", cat: "Books" },
            { label: "Sports",      emoji: "🏋️", cat: "Sports" },
            { label: "Top Deals",   emoji: "🔥", cat: null, action: () => setOnlyDeals(true) },
            { label: "NexPlus",     emoji: "⭐", cat: null, action: () => setOnlyNexPlus(true) },
          ].map((c, i) => (
            <button key={i} className={`${styles.catCard} ${activeTab === c.cat ? styles.catActive : ""}`}
              onClick={() => { if (c.action) c.action(); else { setActiveTab(c.cat || "All"); setOnlyDeals(false); setOnlyNexPlus(false); } }}>
              <span className={styles.catEmoji}>{c.emoji}</span>
              <span className={styles.catLabel}>{c.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ── FLASH DEALS STRIP ── */}
      {topDeals.length > 0 && !search && (
        <section className={styles.sectionWrap}>
          <div className={styles.sectionHead}>
            <div className={styles.sectionTitle}>🔥 Flash Deals</div>
            <button className={styles.seeAll} onClick={() => setOnlyDeals(true)}>See all</button>
          </div>
          <div className={styles.stripGrid}>
            {topDeals.map(p => (
              <div key={p.id} className={styles.dealCard} onClick={() => navigate(`/product/${p.id}`)}>
                <div className={styles.dealEmoji}>{p.imageUrl}</div>
                <div className={styles.dealInfo}>
                  <div className={styles.dealBrand}>{p.brand}</div>
                  <div className={styles.dealName}>{p.name.split(" ").slice(0, 4).join(" ")}</div>
                  <div className={styles.dealPriceRow}>
                    <span className={styles.dealPrice}>₹{p.price.toLocaleString()}</span>
                    <span className={styles.dealDisc}>-{p.dealPercent}%</span>
                  </div>
                </div>
                <div className={styles.dealBar}>
                  <div className={styles.dealBarFill} style={{ width: `${Math.min(90, 100 - p.dealPercent)}%` }} />
                </div>
                <div className={styles.dealLeft}>Selling fast</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── NEXPLUS PICKS ── */}
      {nexPlusPicks.length > 0 && !search && activeTab === "All" && (
        <section className={styles.sectionWrap}>
          <div className={styles.sectionHead}>
            <div className={styles.sectionTitle}>⚡ NexPlus Picks</div>
            <button className={styles.seeAll} onClick={() => setOnlyNexPlus(true)}>Explore</button>
          </div>
          <div className={styles.productGrid}>
            {nexPlusPicks.map(p => (
              <ProductCard key={p.id} product={p}
                wishlisted={wishlist.includes(p.id)} onWishlist={toggleWishlist} />
            ))}
          </div>
        </section>
      )}

      {/* ── TRENDING ── */}
      {trending.length > 0 && !search && activeTab === "All" && (
        <section className={styles.sectionWrap}>
          <div className={styles.sectionHead}>
            <div className={styles.sectionTitle}>📈 Trending Now</div>
            <button className={styles.seeAll} onClick={() => setSort("Trending")}>See all</button>
          </div>
          <div className={styles.productGrid}>
            {trending.map(p => (
              <ProductCard key={p.id} product={p}
                wishlisted={wishlist.includes(p.id)} onWishlist={toggleWishlist} />
            ))}
          </div>
        </section>
      )}

      {/* ── MAIN CATALOGUE ── */}
      <section className={styles.sectionWrap}>
        {/* Filter bar */}
        <div className={styles.filterBar}>
          <div className={styles.tabs}>
            {CATS.map(c => (
              <button key={c}
                className={`${styles.tab} ${activeTab === c ? styles.tabActive : ""}`}
                onClick={() => { setActiveTab(c); setOnlyDeals(false); setOnlyNexPlus(false); }}>
                {c}
              </button>
            ))}
          </div>
          <div className={styles.filterRight}>
            <select className={styles.select} value={priceIdx}
              onChange={e => setPriceIdx(Number(e.target.value))}>
              {PRICE_RANGES.map((r, i) => <option key={i} value={i}>{r.label}</option>)}
            </select>
            <select className={styles.select} value={sort} onChange={e => setSort(e.target.value)}>
              {SORTS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <button
              className={`${styles.toggleBtn} ${onlyNexPlus ? styles.toggleActive : ""}`}
              onClick={() => setOnlyNexPlus(p => !p)}>
              ⚡ NexPlus
            </button>
            <button
              className={`${styles.toggleBtn} ${onlyDeals ? styles.toggleActive : ""}`}
              onClick={() => setOnlyDeals(p => !p)}>
              🔥 Deals
            </button>
          </div>
        </div>

        {search && (
          <div className={styles.searchInfo}>
            {filtered.length} results for "<strong>{search}</strong>"
            <button className={styles.clearSearch} onClick={() => setSearch("")}>✕ Clear</button>
          </div>
        )}

        {loading ? (
          <div className={styles.productGrid}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={styles.skeletonCard}>
                <div className="skeleton" style={{ height: 180 }} />
                <div style={{ padding: 14 }}>
                  <div className="skeleton" style={{ height: 12, width: "60%", marginBottom: 8 }} />
                  <div className="skeleton" style={{ height: 14, marginBottom: 8 }} />
                  <div className="skeleton" style={{ height: 20, width: "40%", marginBottom: 10 }} />
                  <div className="skeleton" style={{ height: 36 }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className={styles.noResults}>
            <div className={styles.noResultsIcon}>🔍</div>
            <div>No products found</div>
            <button className="btn btn-outline btn-sm" onClick={() => { setSearch(""); setActiveTab("All"); setOnlyDeals(false); setOnlyNexPlus(false); setPriceIdx(0); }}>Clear filters</button>
          </div>
        ) : (
          <div className={styles.productGrid}>
            {filtered.map(p => (
              <ProductCard key={p.id} product={p}
                wishlisted={wishlist.includes(p.id)} onWishlist={toggleWishlist} />
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerLogo}>⬡ NexBuy</div>
        <div className={styles.footerSub}>Shop the Future · Smart Commerce Platform</div>
        <div className={styles.footerLinks}>
          {["About", "Careers", "Privacy", "Terms", "Help"].map(l => (
            <span key={l} className={styles.footerLink}>{l}</span>
          ))}
        </div>
        <div className={styles.footerCopy}>© 2025 NexBuy. Built with Spring Boot + React.</div>
      </footer>
    </div>
  );
}

export default function HomePage() {
  return <ToastProvider><HomeContent /></ToastProvider>;
}
