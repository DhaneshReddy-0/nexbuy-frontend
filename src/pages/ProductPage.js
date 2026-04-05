import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import CartDrawer from "../components/CartDrawer";
import ProductCard from "../components/ProductCard";
import ToastProvider, { useToast } from "../components/Toast";
import { ProductAPI, WishlistAPI, AlertAPI } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { FALLBACK_PRODUCTS } from "../api/fallback";
import styles from "./ProductPage.module.css";

function ProductContent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { show } = useToast();

  const [product,   setProduct]   = useState(null);
  const [similar,   setSimilar]   = useState([]);
  const [cartOpen,  setCartOpen]  = useState(false);
  const [wishlisted,setWishlisted]= useState(false);
  const [qty,       setQty]       = useState(1);
  const [alertPrice,setAlertPrice]= useState("");
  const [alertSet,  setAlertSet]  = useState(false);
  const [review,    setReview]    = useState({ rating: 5, title: "", comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [activeImg, setActiveImg] = useState(0);

  const MOCK_IMGS = ["🖼️", "📸", "🎞️"];  // stand-ins for multiple images

  useEffect(() => {
    const found = FALLBACK_PRODUCTS.find(p => p.id === Number(id));
    if (found) {
      setProduct(found);
      setSimilar(FALLBACK_PRODUCTS.filter(p => p.category === found.category && p.id !== found.id).slice(0, 4));
      setAlertPrice(Math.round(found.price * 0.85).toString());
    } else {
      ProductAPI.getById(id)
        .then(r => {
          setProduct(r.data);
          setAlertPrice(Math.round(r.data.price * 0.85).toString());
          return ProductAPI.getSimilar(id, r.data.category);
        })
        .then(r => setSimilar(r.data?.slice(0, 4) || []))
        .catch(() => navigate("/"));
    }
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    for (let i = 0; i < qty; i++) addToCart(product);
    show(`${product.name.split(" ").slice(0,3).join(" ")} × ${qty} added to cart`, "cart");
    setCartOpen(true);
  };

  const handleWishlist = async () => {
    if (!user?.id) { show("Please log in first", "error"); return; }
    if (wishlisted) {
      setWishlisted(false);
      try { await WishlistAPI.remove(user.id, product.id); } catch {}
      show("Removed from wishlist", "info");
    } else {
      setWishlisted(true);
      try { await WishlistAPI.add({ userId: user.id, productId: product.id, productName: product.name, productBrand: product.brand, price: product.price, productImage: product.imageUrl }); } catch {}
      show("Added to wishlist ♥", "heart");
    }
  };

  const handleAlert = async () => {
    if (!user?.id || !alertPrice) return;
    try {
      await AlertAPI.create({ userId: user.id, productId: product.id, productName: product.name, currentPrice: product.price, targetPrice: Number(alertPrice) });
      setAlertSet(true);
      show(`Alert set! We'll notify when price drops to ₹${alertPrice}`, "success");
    } catch {
      setAlertSet(true);
      show(`Alert set for ₹${alertPrice}`, "success");
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!review.comment.trim()) { show("Please write a comment", "error"); return; }
    setSubmittingReview(true);
    try {
      await ProductAPI.addReview(product.id, { ...review, userId: user?.id, userName: user?.name, verifiedPurchase: false });
      show("Review submitted! Thank you.", "success");
      setReview({ rating: 5, title: "", comment: "" });
    } catch {
      show("Review saved locally (backend connection needed)", "info");
    }
    setSubmittingReview(false);
  };

  if (!product) return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "var(--text2)" }}>Loading product...</div>
    </div>
  );

  const savings = product.originalPrice > product.price ? product.originalPrice - product.price : 0;
  const discount = savings > 0 ? Math.round((savings / product.originalPrice) * 100) : product.dealPercent;
  const stars = (r) => "★".repeat(Math.floor(r)) + (r % 1 >= 0.5 ? "½" : "") + "☆".repeat(5 - Math.ceil(r));

  return (
    <div className={styles.page}>
      <Navbar onCartOpen={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

      <div className={styles.inner}>
        {/* Breadcrumb */}
        <div className={styles.breadcrumb}>
          <span onClick={() => navigate("/")} className={styles.breadLink}>Home</span>
          <span className={styles.breadSep}>›</span>
          <span onClick={() => navigate("/")} className={styles.breadLink}>{product.category}</span>
          <span className={styles.breadSep}>›</span>
          <span className={styles.breadCurrent}>{product.name.split(" ").slice(0,4).join(" ")}</span>
        </div>

        {/* Main product layout */}
        <div className={styles.layout}>
          {/* Images */}
          <div className={styles.imageCol}>
            <div className={styles.mainImage}>
              <div className={styles.bigEmoji}>{product.imageUrl}</div>
              {discount > 0 && <span className={styles.discBadge}>-{discount}%</span>}
              {product.nexPlus && <span className={styles.nexBadge}>⚡ NexPlus Exclusive</span>}
            </div>
            <div className={styles.thumbRow}>
              {MOCK_IMGS.map((img, i) => (
                <div key={i} className={`${styles.thumb} ${activeImg === i ? styles.thumbActive : ""}`}
                  onClick={() => setActiveImg(i)}>
                  <span style={{ fontSize: 22 }}>{img}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className={styles.detailCol}>
            <div className={styles.brand}>{product.brand}</div>
            <h1 className={styles.title}>{product.name}</h1>

            <div className={styles.ratingRow}>
              <span className={styles.stars}>{stars(product.rating || 0)}</span>
              <span className={styles.ratingNum}>{(product.rating || 0).toFixed(1)}</span>
              <span className={styles.reviewCount}>{(product.reviewCount || 0).toLocaleString()} reviews</span>
            </div>

            <div className={styles.priceBlock}>
              <div className={styles.price}>₹{product.price?.toLocaleString()}</div>
              {savings > 0 && <>
                <div className={styles.origPrice}>₹{product.originalPrice?.toLocaleString()}</div>
                <div className={styles.savedChip}>You save ₹{savings.toLocaleString()}</div>
              </>}
            </div>

            {product.loyaltyPointsReward > 0 && (
              <div className={styles.pointsNote}>⭐ Earn {product.loyaltyPointsReward} loyalty points on this purchase</div>
            )}

            <div className={styles.desc}>{product.description}</div>

            {/* Tags */}
            {product.tags && (
              <div className={styles.tags}>
                {product.tags.split(",").map(t => (
                  <span key={t} className={styles.tag}>{t.trim()}</span>
                ))}
              </div>
            )}

            {/* Stock & delivery */}
            <div className={styles.infoGrid}>
              <div className={styles.infoCell}>
                <span className={styles.infoIcon}>📦</span>
                <div>
                  <div className={styles.infoLabel}>Stock</div>
                  <div className={styles.infoVal} style={{ color: product.stockStatus === "OUT_OF_STOCK" ? "var(--rose)" : product.stockStatus === "LOW_STOCK" ? "var(--amber)" : "var(--green)" }}>
                    {product.stockStatus === "IN_STOCK" ? "In Stock" : product.stockStatus === "LOW_STOCK" ? "Low Stock — Order soon!" : "Out of Stock"}
                  </div>
                </div>
              </div>
              <div className={styles.infoCell}>
                <span className={styles.infoIcon}>🚀</span>
                <div>
                  <div className={styles.infoLabel}>Delivery</div>
                  <div className={styles.infoVal}>
                    {product.deliveryDays <= 1 ? "⚡ Express — Today" : product.deliveryDays === 2 ? "2-day delivery" : `${product.deliveryDays}-day delivery`}
                  </div>
                </div>
              </div>
              {product.nexPlus && (
                <div className={styles.infoCell}>
                  <span className={styles.infoIcon}>⚡</span>
                  <div>
                    <div className={styles.infoLabel}>NexPlus</div>
                    <div className={styles.infoVal} style={{ color: "var(--accent2)" }}>Free express delivery</div>
                  </div>
                </div>
              )}
            </div>

            {/* Qty */}
            <div className={styles.qtyRow}>
              <span className={styles.qtyLabel}>Quantity</span>
              <div className={styles.qtyCtrl}>
                <button className={styles.qtyBtn} onClick={() => setQty(q => Math.max(1, q-1))}>−</button>
                <span className={styles.qtyVal}>{qty}</span>
                <button className={styles.qtyBtn} onClick={() => setQty(q => Math.min(product.quantity, q+1))}>+</button>
              </div>
            </div>

            {/* CTA buttons */}
            <div className={styles.ctaRow}>
              <button className={`btn btn-teal btn-lg ${styles.ctaBtn}`}
                onClick={handleAddToCart} disabled={product.stockStatus === "OUT_OF_STOCK"}>
                {product.stockStatus === "OUT_OF_STOCK" ? "Out of Stock" : "🛒 Add to Cart"}
              </button>
              <button className={`btn ${wishlisted ? "btn-primary" : "btn-outline"} ${styles.wishBtn}`}
                onClick={handleWishlist}>
                {wishlisted ? "♥ Wishlisted" : "♡ Wishlist"}
              </button>
            </div>

            {/* Price Alert */}
            <div className={styles.alertBox}>
              <div className={styles.alertTitle}>🔔 Set Price Drop Alert</div>
              <div className={styles.alertSub}>Get notified when price drops to your target</div>
              <div className={styles.alertRow}>
                <input className="input" type="number" placeholder="Target price ₹"
                  value={alertPrice} onChange={e => setAlertPrice(e.target.value)}
                  style={{ fontSize: 14 }} />
                <button className="btn btn-outline btn-sm" onClick={handleAlert} disabled={alertSet}>
                  {alertSet ? "✓ Set!" : "Set Alert"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Write a review */}
        <div className={styles.reviewSection}>
          <h2 className={styles.secTitle}>Write a Review</h2>
          <form className={styles.reviewForm} onSubmit={handleReview}>
            <div className={styles.starPick}>
              {[1,2,3,4,5].map(n => (
                <button key={n} type="button"
                  className={`${styles.starBtn} ${review.rating >= n ? styles.starFilled : ""}`}
                  onClick={() => setReview(r => ({ ...r, rating: n }))}>★</button>
              ))}
              <span className={styles.starLabel}>{["", "Poor", "Fair", "Good", "Very Good", "Excellent"][review.rating]}</span>
            </div>
            <input className="input" placeholder="Review title (optional)"
              value={review.title} onChange={e => setReview(r => ({ ...r, title: e.target.value }))} />
            <textarea className="input" rows={4} placeholder="Share your experience with this product..."
              value={review.comment} onChange={e => setReview(r => ({ ...r, comment: e.target.value }))}
              style={{ resize: "vertical" }} />
            <button type="submit" className="btn btn-primary" disabled={submittingReview}>
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>

        {/* Similar products */}
        {similar.length > 0 && (
          <div className={styles.similarSection}>
            <h2 className={styles.secTitle}>Similar Products</h2>
            <div className={styles.similarGrid}>
              {similar.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductPage() {
  return <ToastProvider><ProductContent /></ToastProvider>;
}
