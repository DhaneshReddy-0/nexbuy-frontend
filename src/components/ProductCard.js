import React from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import styles from "./ProductCard.module.css";

const BADGE_MAP = {
  new:      { label: "New",      cls: "badge-teal"   },
  sale:     { label: "Sale",     cls: "badge-rose"   },
  trending: { label: "Trending", cls: "badge-amber"  },
  limited:  { label: "Limited",  cls: "badge-purple" },
  prime:    { label: "NexPlus",  cls: "badge-purple" },
};

export default function ProductCard({ product, onWishlist, wishlisted }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const discount = product.dealPercent || (product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100) : 0);

  const badge = BADGE_MAP[product.badge] || null;

  const handleAdd = (e) => {
    e.stopPropagation();
    addToCart(product);
  };

  const stars = (r) => {
    const full = Math.floor(r);
    const half = r % 1 >= 0.5;
    return "★".repeat(full) + (half ? "½" : "") + "☆".repeat(5 - Math.ceil(r));
  };

  return (
    <div className={styles.card} onClick={() => navigate(`/product/${product.id}`)}>
      {/* Image area */}
      <div className={styles.imgWrap}>
        <div className={styles.emoji}>{product.imageUrl}</div>
        {discount > 0 && <span className={styles.discPill}>-{discount}%</span>}
        {badge && <span className={`badge ${badge.cls} ${styles.badgePill}`}>{badge.label}</span>}
        {product.nexPlus && <span className={styles.nexPlusBadge}>⚡ NexPlus</span>}
        <button
          className={`${styles.wishBtn} ${wishlisted ? styles.wishlisted : ""}`}
          onClick={(e) => { e.stopPropagation(); onWishlist && onWishlist(product); }}
          title="Wishlist"
        >
          {wishlisted ? "♥" : "♡"}
        </button>
      </div>

      {/* Info */}
      <div className={styles.info}>
        <div className={styles.brand}>{product.brand}</div>
        <div className={styles.name}>{product.name}</div>

        <div className={styles.ratingRow}>
          <span className={styles.stars}>{stars(product.rating || 0)}</span>
          <span className={styles.ratingNum}>{(product.rating || 0).toFixed(1)}</span>
          <span className={styles.reviews}>({(product.reviewCount || 0).toLocaleString()})</span>
        </div>

        <div className={styles.priceRow}>
          <span className={styles.price}>₹{product.price?.toLocaleString()}</span>
          {product.originalPrice > product.price && (
            <span className={styles.origPrice}>₹{product.originalPrice?.toLocaleString()}</span>
          )}
        </div>

        {product.deliveryDays <= 1 && (
          <div className={styles.delivery}>⚡ Express delivery</div>
        )}
        {product.deliveryDays === 2 && (
          <div className={styles.delivery} style={{ color: "var(--teal)" }}>🚀 2-day delivery</div>
        )}

        {product.stockStatus === "LOW_STOCK" && (
          <div className={styles.stock}>🔥 Only a few left</div>
        )}
        {product.stockStatus === "OUT_OF_STOCK" && (
          <div className={styles.outStock}>Out of stock</div>
        )}

        {product.loyaltyPointsReward > 0 && (
          <div className={styles.points}>⭐ Earn {product.loyaltyPointsReward} pts</div>
        )}

        <button
          className={`btn btn-primary btn-sm ${styles.addBtn}`}
          onClick={handleAdd}
          disabled={product.stockStatus === "OUT_OF_STOCK"}
        >
          {product.stockStatus === "OUT_OF_STOCK" ? "Out of Stock" : "+ Add to Cart"}
        </button>
      </div>
    </div>
  );
}
