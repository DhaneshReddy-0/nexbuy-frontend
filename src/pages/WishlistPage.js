// ─── WishlistPage ───────────────────────────────────────────────────────────
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import CartDrawer from "../components/CartDrawer";
import ToastProvider, { useToast } from "../components/Toast";
import { WishlistAPI } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import styles from "./InnerPage.module.css";

function WishlistContent() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { show } = useToast();
  const navigate = useNavigate();
  const [items,     setItems]    = useState([]);
  const [cartOpen,  setCartOpen] = useState(false);
  const [loading,   setLoading]  = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    WishlistAPI.get(user.id)
      .then(r => setItems(r.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [user]);

  const remove = async (productId) => {
    setItems(prev => prev.filter(i => i.productId !== productId));
    try { await WishlistAPI.remove(user.id, productId); } catch {}
    show("Removed from wishlist", "info");
  };

  const moveToCart = (item) => {
    addToCart({ id: item.productId, name: item.productName, brand: item.productBrand, price: item.price, imageUrl: item.productImage, originalPrice: item.price });
    remove(item.productId);
    show("Moved to cart 🛒", "cart");
  };

  return (
    <div className={styles.page}>
      <Navbar onCartOpen={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <div className={styles.inner}>
        <div className={styles.pageHead}>
          <h1 className={styles.pageTitle}>♥ My Wishlist</h1>
          <span className={styles.pageCount}>{items.length} item{items.length !== 1 ? "s" : ""}</span>
        </div>
        {loading ? (
          <div className={styles.grid}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 180, borderRadius: "var(--r-lg)" }} />)}
          </div>
        ) : items.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>♡</div>
            <div className={styles.emptyTitle}>Your wishlist is empty</div>
            <div className={styles.emptySub}>Save items you love for later</div>
            <button className="btn btn-primary" onClick={() => navigate("/")}>Explore Products</button>
          </div>
        ) : (
          <div className={styles.grid}>
            {items.map(item => (
              <div key={item.id} className={styles.wishCard}>
                <div className={styles.wishImg} onClick={() => navigate(`/product/${item.productId}`)}>
                  <span>{item.productImage}</span>
                </div>
                <div className={styles.wishInfo}>
                  <div className={styles.wishBrand}>{item.productBrand}</div>
                  <div className={styles.wishName}>{item.productName}</div>
                  <div className={styles.wishPrice}>₹{item.price?.toLocaleString()}</div>
                  <div className={styles.wishActions}>
                    <button className="btn btn-teal btn-sm" onClick={() => moveToCart(item)}>Move to Cart</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => remove(item.productId)}>Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function WishlistPage() { return <ToastProvider><WishlistContent /></ToastProvider>; }
export default WishlistPage;
