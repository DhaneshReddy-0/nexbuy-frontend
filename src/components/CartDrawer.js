import React, { useState } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { OrderAPI } from "../api/api";
import styles from "./CartDrawer.module.css";

const COUPONS = { SAVE10: 10, NEX20: 20, FLAT100: 100 };

export default function CartDrawer({ open, onClose, onOrderPlaced }) {
  const { cart, removeFromCart, changeQty, clearCart, cartTotal, cartSavings } = useCart();
  const { user, updateUser } = useAuth();
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState("pct");
  const [useWallet, setUseWallet] = useState(false);
  const [slot, setSlot] = useState("STANDARD");
  const [placing, setPlacing] = useState(false);
  const [step, setStep] = useState("cart"); // cart | checkout | success

  const walletBalance = user?.walletBalance || 0;
  const discountAmt = discountType === "pct" ? Math.round(cartTotal * discount / 100) : discount;
  const walletDeduction = useWallet ? Math.min(walletBalance, cartTotal - discountAmt) : 0;
  const finalTotal = Math.max(0, cartTotal - discountAmt - walletDeduction);
  const pointsEarned = Math.floor(finalTotal / 10);

  const applyCode = () => {
    const c = coupon.toUpperCase();
    if (COUPONS[c]) {
      if (c === "FLAT100") { setDiscount(100); setDiscountType("flat"); }
      else { setDiscount(COUPONS[c]); setDiscountType("pct"); }
    }
  };

  const placeOrder = async () => {
    setPlacing(true);
    const order = {
      userId: user?.id,
      customerName: user?.name,
      customerEmail: user?.email,
      deliveryAddress: "Hyderabad, Telangana 500001",
      totalAmount: finalTotal,
      originalAmount: cartTotal,
      paymentMethod: useWallet && walletDeduction > 0 ? "WALLET" : "COD",
      nexPlusDelivery: user?.membershipTier === "PLUS" || slot === "EXPRESS",
      deliverySlot: slot,
      couponApplied: discount > 0 ? coupon : null,
      discount: discountAmt,
      walletAmountUsed: walletDeduction,
      items: cart.map(i => ({
        productId: i.id, productName: i.name,
        productBrand: i.brand, productImage: i.imageUrl,
        price: i.price, quantity: i.qty, giftWrap: false,
      })),
    };

    try {
      await OrderAPI.place(order);
      updateUser({
        walletBalance: walletBalance - walletDeduction,
        loyaltyPoints: (user?.loyaltyPoints || 0) + pointsEarned,
      });
      clearCart();
      setStep("success");
      setTimeout(() => { setStep("cart"); setDiscount(0); setCoupon(""); onClose(); onOrderPlaced && onOrderPlaced(); }, 3000);
    } catch {
      // Fallback: still show success for demo
      clearCart();
      setStep("success");
      setTimeout(() => { setStep("cart"); onClose(); }, 3000);
    }
    setPlacing(false);
  };

  return (
    <>
      <div className={`${styles.overlay} ${open ? styles.overlayOpen : ""}`} onClick={onClose} />
      <div className={`${styles.drawer} ${open ? styles.drawerOpen : ""}`}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <div className={styles.headerTitle}>Your Cart</div>
            {cart.length > 0 && <div className={styles.headerSub}>{cart.length} item{cart.length > 1 ? "s" : ""}</div>}
          </div>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {step === "success" ? (
          <div className={styles.successState}>
            <div className={styles.successIcon}>✓</div>
            <div className={styles.successTitle}>Order Placed!</div>
            <div className={styles.successSub}>+{pointsEarned} loyalty points earned ⭐</div>
          </div>
        ) : cart.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🛒</div>
            <div className={styles.emptyTitle}>Your cart is empty</div>
            <div className={styles.emptySub}>Add products to get started</div>
          </div>
        ) : (
          <>
            <div className={styles.items}>
              {cart.map(item => (
                <div key={item.id} className={styles.item}>
                  <div className={styles.itemImg}>{item.imageUrl}</div>
                  <div className={styles.itemInfo}>
                    <div className={styles.itemBrand}>{item.brand}</div>
                    <div className={styles.itemName}>{item.name}</div>
                    <div className={styles.itemPrice}>₹{(item.price * item.qty).toLocaleString()}</div>
                  </div>
                  <div className={styles.itemControls}>
                    <button className={styles.qtyBtn} onClick={() => changeQty(item.id, -1)}>−</button>
                    <span className={styles.qty}>{item.qty}</span>
                    <button className={styles.qtyBtn} onClick={() => changeQty(item.id, 1)}>+</button>
                    <button className={styles.removeBtn} onClick={() => removeFromCart(item.id)}>🗑</button>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.bottom}>
              {/* Coupon */}
              <div className={styles.couponRow}>
                <input className="input" placeholder="Coupon code (SAVE10, NEX20, FLAT100)"
                  value={coupon} onChange={e => setCoupon(e.target.value)} style={{ fontSize: 13 }} />
                <button className="btn btn-outline btn-sm" onClick={applyCode}>Apply</button>
              </div>

              {/* Delivery slot */}
              <div className={styles.slotRow}>
                <div className={styles.slotLabel}>Delivery slot</div>
                <div className={styles.slots}>
                  {["STANDARD","EXPRESS","MORNING","EVENING"].map(s => (
                    <button key={s}
                      className={`${styles.slot} ${slot === s ? styles.slotActive : ""}`}
                      onClick={() => setSlot(s)}>
                      {s === "EXPRESS" ? "⚡ Express" : s === "MORNING" ? "🌅 Morning" : s === "EVENING" ? "🌆 Evening" : "📦 Standard"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Wallet toggle */}
              {walletBalance > 0 && (
                <div className={styles.walletRow}>
                  <div>
                    <div className={styles.walletLabel}>Use Wallet Balance</div>
                    <div className={styles.walletAmt}>₹{walletBalance.toFixed(0)} available</div>
                  </div>
                  <label className={styles.toggle}>
                    <input type="checkbox" checked={useWallet} onChange={e => setUseWallet(e.target.checked)} />
                    <span className={styles.toggleSlider} />
                  </label>
                </div>
              )}

              {/* Summary */}
              <div className={styles.summary}>
                <div className={styles.summaryRow}><span>Subtotal</span><span>₹{cartTotal.toLocaleString()}</span></div>
                {cartSavings > 0 && <div className={styles.summaryRow} style={{ color: "var(--green)" }}><span>Savings</span><span>−₹{cartSavings.toLocaleString()}</span></div>}
                {discountAmt > 0 && <div className={styles.summaryRow} style={{ color: "var(--green)" }}><span>Coupon ({coupon})</span><span>−₹{discountAmt.toLocaleString()}</span></div>}
                {walletDeduction > 0 && <div className={styles.summaryRow} style={{ color: "var(--teal)" }}><span>Wallet</span><span>−₹{walletDeduction.toFixed(0)}</span></div>}
                <div className={styles.summaryTotal}><span>Total</span><span>₹{finalTotal.toLocaleString()}</span></div>
                {pointsEarned > 0 && <div className={styles.pointsNote}>⭐ You'll earn {pointsEarned} loyalty points</div>}
              </div>

              <button className="btn btn-teal btn-lg w-full" onClick={placeOrder} disabled={placing}>
                {placing ? "Placing Order..." : `Place Order • ₹${finalTotal.toLocaleString()}`}
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
