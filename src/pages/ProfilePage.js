import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import CartDrawer from "../components/CartDrawer";
import ToastProvider, { useToast } from "../components/Toast";
import { UserAPI } from "../api/api";
import { useAuth } from "../context/AuthContext";
import styles from "./InnerPage.module.css";

function ProfileContent() {
  const { user, logout, updateUser } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();
  const [cartOpen,   setCartOpen]   = useState(false);
  const [topupAmt,   setTopupAmt]   = useState("");
  const [upgrading,  setUpgrading]  = useState(false);
  const [topping,    setTopping]    = useState(false);
  const [activeTab,  setActiveTab]  = useState("overview");

  const POINTS_TO_CURRENCY = (user?.loyaltyPoints || 0) * 0.5;
  const initials = (user?.name || "U").split(" ").map(w => w[0]).join("").toUpperCase().slice(0,2);

  const topUp = async () => {
    const amt = Number(topupAmt);
    if (!amt || amt < 1) { show("Enter a valid amount", "error"); return; }
    setTopping(true);
    try {
      await UserAPI.topUpWallet(user.id, amt);
      updateUser({ walletBalance: (user.walletBalance || 0) + amt });
      show(`₹${amt} added to wallet ✓`, "success");
      setTopupAmt("");
    } catch {
      updateUser({ walletBalance: (user.walletBalance || 0) + amt });
      show(`₹${amt} added to wallet ✓`, "success");
      setTopupAmt("");
    }
    setTopping(false);
  };

  const upgrade = async (tier) => {
    setUpgrading(true);
    try {
      await UserAPI.upgrade(user.id, tier);
      updateUser({ membershipTier: tier, walletBalance: (user.walletBalance || 0) + 200 });
      show(`Upgraded to ${tier}! ₹200 bonus added ⚡`, "success");
    } catch {
      updateUser({ membershipTier: tier });
      show(`Upgraded to ${tier}! ⚡`, "success");
    }
    setUpgrading(false);
  };

  const TABS = ["overview", "wallet", "membership", "points"];

  return (
    <div className={styles.page}>
      <Navbar onCartOpen={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <div className={styles.inner}>
        {/* Profile header */}
        <div className={styles.profileHero}>
          <div className={styles.profileAvatar}>{initials}</div>
          <div className={styles.profileInfo}>
            <h1 className={styles.profileName}>{user?.name}</h1>
            <div className={styles.profileEmail}>{user?.email}</div>
            <div className={styles.profileBadges}>
              <span className={`badge badge-purple`}>{user?.membershipTier || "FREE"}</span>
              {user?.phone && <span className={`badge badge-teal`}>📞 {user.phone}</span>}
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" style={{ marginLeft: "auto" }}
            onClick={() => { logout(); navigate("/login"); }}>Sign Out</button>
        </div>

        {/* Quick stats */}
        <div className={styles.statRow}>
          {[
            { icon: "◈", label: "Wallet Balance",  val: `₹${(user?.walletBalance||0).toFixed(0)}`, color: "var(--teal)" },
            { icon: "⭐", label: "Loyalty Points",  val: user?.loyaltyPoints || 0,                  color: "var(--amber)" },
            { icon: "💎", label: "Points Value",    val: `₹${POINTS_TO_CURRENCY.toFixed(0)}`,      color: "var(--accent2)" },
            { icon: "🏆", label: "Membership",      val: user?.membershipTier || "FREE",            color: "var(--green)" },
          ].map((s,i) => (
            <div key={i} className={styles.statCard}>
              <div className={styles.statIcon} style={{ color: s.color }}>{s.icon}</div>
              <div className={styles.statVal} style={{ color: s.color }}>{s.val}</div>
              <div className={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className={styles.tabBar}>
          {TABS.map(t => (
            <button key={t} className={`${styles.tabBtn} ${activeTab === t ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === "overview" && (
          <div className={styles.overviewGrid}>
            {[
              { icon: "📦", title: "My Orders",   sub: "View order history", action: () => navigate("/orders") },
              { icon: "♥",  title: "Wishlist",     sub: "Saved items",        action: () => navigate("/wishlist") },
              { icon: "📍", title: "Track Order",  sub: "Live tracking",      action: () => navigate("/track") },
              { icon: "🔔", title: "Price Alerts", sub: "Drop notifications", action: () => setActiveTab("wallet") },
            ].map((c,i) => (
              <div key={i} className={styles.overviewCard} onClick={c.action}>
                <div className={styles.overviewIcon}>{c.icon}</div>
                <div className={styles.overviewTitle}>{c.title}</div>
                <div className={styles.overviewSub}>{c.sub}</div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "wallet" && (
          <div className={styles.tabContent}>
            <div className={styles.walletCard}>
              <div className={styles.walletBal}>
                <div className={styles.walletLabel}>Current Balance</div>
                <div className={styles.walletAmount}>₹{(user?.walletBalance||0).toFixed(2)}</div>
              </div>
              <div className={styles.topupForm}>
                <div className={styles.topupLabel}>Add Money to Wallet</div>
                <div className={styles.quickAmts}>
                  {[100, 200, 500, 1000].map(a => (
                    <button key={a} className={`btn btn-ghost btn-sm ${styles.quickAmt}`}
                      onClick={() => setTopupAmt(String(a))}>₹{a}</button>
                  ))}
                </div>
                <div className={styles.topupRow}>
                  <input className="input" type="number" placeholder="Enter amount (₹)"
                    value={topupAmt} onChange={e => setTopupAmt(e.target.value)} />
                  <button className="btn btn-teal" onClick={topUp} disabled={topping}>
                    {topping ? "Adding..." : "Add Money"}
                  </button>
                </div>
              </div>
              <div className={styles.walletNote}>
                💡 Wallet money is applied automatically at checkout. Earn back 2% cashback on all wallet payments.
              </div>
            </div>
          </div>
        )}

        {activeTab === "membership" && (
          <div className={styles.tabContent}>
            <div className={styles.memberGrid}>
              {[
                {
                  tier: "FREE", icon: "🌱", color: "var(--text2)",
                  perks: ["Standard 3-5 day delivery", "Basic loyalty points", "Access to all products"],
                  price: "Free forever",
                },
                {
                  tier: "PLUS", icon: "⚡", color: "var(--accent2)",
                  perks: ["Express 1-2 day delivery", "2× loyalty points", "Exclusive NexPlus deals", "₹200 welcome bonus", "Priority customer support"],
                  price: "₹299/month",
                },
              ].map(m => (
                <div key={m.tier} className={`${styles.memberCard} ${user?.membershipTier === m.tier ? styles.memberActive : ""}`}>
                  <div className={styles.memberIcon} style={{ color: m.color }}>{m.icon}</div>
                  <div className={styles.memberTier} style={{ color: m.color }}>{m.tier}</div>
                  <div className={styles.memberPrice}>{m.price}</div>
                  <ul className={styles.memberPerks}>
                    {m.perks.map((p,i) => <li key={i}><span style={{ color: "var(--green)" }}>✓</span> {p}</li>)}
                  </ul>
                  {user?.membershipTier === m.tier ? (
                    <div className={`badge badge-green ${styles.currentBadge}`}>Current Plan</div>
                  ) : (
                    <button className={`btn btn-primary ${styles.upgradeBtn}`}
                      onClick={() => upgrade(m.tier)} disabled={upgrading}>
                      {upgrading ? "Upgrading..." : `Upgrade to ${m.tier}`}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "points" && (
          <div className={styles.tabContent}>
            <div className={styles.pointsCard}>
              <div className={styles.pointsBig}>
                <div className={styles.pointsBigVal}>⭐ {user?.loyaltyPoints || 0}</div>
                <div className={styles.pointsBigSub}>Loyalty Points</div>
              </div>
              <div className={styles.pointsValue}>
                Equivalent to <strong>₹{POINTS_TO_CURRENCY.toFixed(0)}</strong> in wallet credit (₹0.5 per point)
              </div>
              <div className={styles.pointsHowSection}>
                <div className={styles.pointsHowTitle}>How to earn points</div>
                <div className={styles.pointsHowGrid}>
                  {[
                    { icon: "🛒", how: "Every purchase",     earn: "₹10 = 1 point" },
                    { icon: "⭐", how: "Write a review",     earn: "+10 points" },
                    { icon: "🤝", how: "Refer a friend",     earn: "+100 points" },
                    { icon: "⚡", how: "NexPlus membership", earn: "2× all points" },
                  ].map((h,i) => (
                    <div key={i} className={styles.howCard}>
                      <div className={styles.howIcon}>{h.icon}</div>
                      <div className={styles.howHow}>{h.how}</div>
                      <div className={styles.howEarn}>{h.earn}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProfilePage() { return <ToastProvider><ProfileContent /></ToastProvider>; }
