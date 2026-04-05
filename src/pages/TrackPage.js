import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import CartDrawer from "../components/CartDrawer";
import { OrderAPI } from "../api/api";
import styles from "./InnerPage.module.css";

const STATUS_STEPS  = ["PLACED","CONFIRMED","PACKED","SHIPPED","OUT_FOR_DELIVERY","DELIVERED"];
const STATUS_LABELS = { PLACED:"Order Placed", CONFIRMED:"Order Confirmed", PACKED:"Packed & Ready", SHIPPED:"Shipped", OUT_FOR_DELIVERY:"Out for Delivery", DELIVERED:"Delivered!" };
const STATUS_ICONS  = { PLACED:"📋", CONFIRMED:"✅", PACKED:"📦", SHIPPED:"🚚", OUT_FOR_DELIVERY:"🏠", DELIVERED:"🎉" };

export default function TrackPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [trackingId, setTrackingId] = useState(params.get("id") || "");
  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [cartOpen,setCartOpen]= useState(false);

  const track = async () => {
    if (!trackingId.trim()) { setError("Please enter a tracking ID"); return; }
    setLoading(true); setError("");
    try {
      const r = await OrderAPI.track(trackingId.trim());
      setOrder(r.data);
    } catch {
      setError("Order not found. Check your tracking ID and try again.");
      setOrder(null);
    }
    setLoading(false);
  };

  const statusIdx = (s) => STATUS_STEPS.indexOf(s);
  const pct = order ? Math.max(10, Math.round(((statusIdx(order.status) + 1) / STATUS_STEPS.length) * 100)) : 0;

  return (
    <div className={styles.page}>
      <Navbar onCartOpen={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <div className={styles.inner} style={{ maxWidth: 680 }}>
        <div className={styles.pageHead}>
          <h1 className={styles.pageTitle}>📍 Track Order</h1>
        </div>

        <div className={styles.trackBox}>
          <div className={styles.trackLabel}>Enter your Tracking ID or Order Number</div>
          <div className={styles.trackRow}>
            <input className="input" placeholder="e.g. NB1748001234567"
              value={trackingId} onChange={e => setTrackingId(e.target.value)}
              onKeyDown={e => e.key === "Enter" && track()} />
            <button className="btn btn-primary" onClick={track} disabled={loading}>
              {loading ? "Tracking..." : "Track"}
            </button>
          </div>
          {error && <div className={styles.trackError}>{error}</div>}
        </div>

        {order && (
          <div className={styles.trackResult}>
            <div className={styles.trackResultHead}>
              <div>
                <div className={styles.trackId}>#{order.trackingId || order.id}</div>
                <div className={styles.trackDate}>{order.placedAt ? new Date(order.placedAt).toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long" }) : ""}</div>
              </div>
              <div className={`badge ${order.status === "DELIVERED" ? "badge-green" : order.status === "CANCELLED" ? "badge-rose" : "badge-purple"}`}>
                {STATUS_ICONS[order.status]} {order.status}
              </div>
            </div>

            {/* Progress bar */}
            <div className={styles.progressWrap}>
              <div className={styles.progressBar}>
                <div className={styles.progressFill} style={{ width: `${pct}%` }} />
              </div>
              <span className={styles.progressPct}>{pct}%</span>
            </div>

            {/* Timeline */}
            <div className={styles.trackTimeline}>
              {STATUS_STEPS.map((s, i) => {
                const done = i <= statusIdx(order.status);
                const current = i === statusIdx(order.status);
                return (
                  <div key={s} className={`${styles.tStep} ${done ? styles.tDone : ""} ${current ? styles.tCurrent : ""}`}>
                    <div className={styles.tDot}>{done ? (current ? STATUS_ICONS[s] : "✓") : ""}</div>
                    <div className={styles.tInfo}>
                      <div className={styles.tLabel}>{STATUS_LABELS[s]}</div>
                      {current && order.expectedDelivery && (
                        <div className={styles.tSub}>Expected: {new Date(order.expectedDelivery).toLocaleDateString("en-IN", { day:"numeric", month:"short" })}</div>
                      )}
                    </div>
                    {i < STATUS_STEPS.length - 1 && <div className={`${styles.tLine} ${i < statusIdx(order.status) ? styles.tLineDone : ""}`} />}
                  </div>
                );
              })}
            </div>

            {/* Order summary */}
            <div className={styles.trackSummary}>
              <div className={styles.trackSummaryRow}><span>Customer</span><span>{order.customerName}</span></div>
              <div className={styles.trackSummaryRow}><span>Delivery to</span><span>{order.deliveryAddress}</span></div>
              <div className={styles.trackSummaryRow}><span>Amount</span><span>₹{order.totalAmount?.toLocaleString()}</span></div>
              {order.deliverySlot && <div className={styles.trackSummaryRow}><span>Slot</span><span>{order.deliverySlot}</span></div>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
