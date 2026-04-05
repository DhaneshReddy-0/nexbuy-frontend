import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import CartDrawer from "../components/CartDrawer";
import ToastProvider, { useToast } from "../components/Toast";
import { OrderAPI } from "../api/api";
import { useAuth } from "../context/AuthContext";
import styles from "./InnerPage.module.css";

const STATUS_STEPS = ["PLACED", "CONFIRMED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];
const STATUS_LABELS = { PLACED: "Placed", CONFIRMED: "Confirmed", PACKED: "Packed", SHIPPED: "Shipped", OUT_FOR_DELIVERY: "Out for Delivery", DELIVERED: "Delivered", CANCELLED: "Cancelled" };
const STATUS_ICONS  = { PLACED: "📋", CONFIRMED: "✅", PACKED: "📦", SHIPPED: "🚚", OUT_FOR_DELIVERY: "🏠", DELIVERED: "🎉", CANCELLED: "✕" };

function OrdersContent() {
  const { user } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();
  const [orders, setOrders]   = useState([]);
  const [cartOpen,setCartOpen]= useState(false);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded]= useState(null);

  useEffect(() => {
    if (!user?.id) return;
    OrderAPI.getByUser(user.id)
      .then(r => setOrders(r.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [user]);

  const cancel = async (id) => {
    try {
      await OrderAPI.cancel(id);
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status: "CANCELLED" } : o));
      show("Order cancelled. Refund initiated.", "success");
    } catch {
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status: "CANCELLED" } : o));
      show("Order cancelled", "success");
    }
  };

  const statusIdx = (s) => STATUS_STEPS.indexOf(s);

  return (
    <div className={styles.page}>
      <Navbar onCartOpen={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <div className={styles.inner}>
        <div className={styles.pageHead}>
          <h1 className={styles.pageTitle}>📦 My Orders</h1>
          <span className={styles.pageCount}>{orders.length} order{orders.length !== 1 ? "s" : ""}</span>
        </div>

        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[1,2].map(i => <div key={i} className="skeleton" style={{ height: 120, borderRadius: "var(--r-lg)" }} />)}
          </div>
        ) : orders.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>📦</div>
            <div className={styles.emptyTitle}>No orders yet</div>
            <div className={styles.emptySub}>Start shopping to see your orders here</div>
            <button className="btn btn-primary" onClick={() => navigate("/")}>Shop Now</button>
          </div>
        ) : (
          <div className={styles.orderList}>
            {orders.map(o => {
              const cancelled = o.status === "CANCELLED";
              const idx = statusIdx(o.status);
              return (
                <div key={o.id} className={`${styles.orderCard} ${expanded === o.id ? styles.orderExpanded : ""}`}>
                  <div className={styles.orderHeader} onClick={() => setExpanded(expanded === o.id ? null : o.id)}>
                    <div>
                      <div className={styles.orderId}>Order #{o.trackingId || o.id}</div>
                      <div className={styles.orderDate}>{o.placedAt ? new Date(o.placedAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" }) : "Recent"}</div>
                    </div>
                    <div className={styles.orderMid}>
                      <div className={styles.orderItems}>{o.items?.length || 0} item{(o.items?.length || 0) !== 1 ? "s" : ""}</div>
                      <div className={styles.orderTotal}>₹{o.totalAmount?.toLocaleString()}</div>
                    </div>
                    <div className={`${styles.statusPill} ${cancelled ? styles.statusCancelled : ""}`}>
                      {STATUS_ICONS[o.status]} {STATUS_LABELS[o.status] || o.status}
                    </div>
                    <span className={styles.expandIcon}>{expanded === o.id ? "▲" : "▼"}</span>
                  </div>

                  {expanded === o.id && (
                    <div className={styles.orderDetail}>
                      {!cancelled && (
                        <div className={styles.timeline}>
                          {STATUS_STEPS.map((s, i) => (
                            <div key={s} className={styles.timelineStep}>
                              <div className={`${styles.timelineDot} ${i <= idx ? styles.timelineDotDone : ""}`}>
                                {i < idx ? "✓" : i === idx ? STATUS_ICONS[s] : ""}
                              </div>
                              {i < STATUS_STEPS.length - 1 && (
                                <div className={`${styles.timelineLine} ${i < idx ? styles.timelineLineDone : ""}`} />
                              )}
                              <div className={styles.timelineLabel}>{STATUS_LABELS[s]}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className={styles.orderItems2}>
                        {(o.items || []).map((item, i) => (
                          <div key={i} className={styles.orderItem}>
                            <span className={styles.orderItemImg}>{item.productImage || "📦"}</span>
                            <div>
                              <div className={styles.orderItemName}>{item.productName}</div>
                              <div className={styles.orderItemMeta}>Qty: {item.quantity} · ₹{item.price?.toLocaleString()}</div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className={styles.orderFooterRow}>
                        <div>
                          {o.pointsEarned > 0 && <div className={styles.pointsEarned}>⭐ +{o.pointsEarned} points earned</div>}
                          {o.deliverySlot && <div className={styles.slotNote}>Slot: {o.deliverySlot}</div>}
                        </div>
                        <div className={styles.orderActions}>
                          <button className="btn btn-outline btn-sm" onClick={() => navigate(`/track?id=${o.trackingId || o.id}`)}>Track Order</button>
                          {o.status === "PLACED" && (
                            <button className="btn btn-ghost btn-sm" style={{ color: "var(--rose)" }} onClick={() => cancel(o.id)}>Cancel</button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrdersPage() { return <ToastProvider><OrdersContent /></ToastProvider>; }
