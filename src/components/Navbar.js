import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import styles from "./Navbar.module.css";

export default function Navbar({ onCartOpen, onSearch }) {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch && onSearch(search);
  };

  const initials = (user?.name || "U").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  const navLinks = [
    { label: "Home",     path: "/" },
    { label: "Wishlist", path: "/wishlist" },
    { label: "Orders",   path: "/orders" },
    { label: "Track",    path: "/track" },
    { label: "Profile",  path: "/profile" },
  ];

  return (
    <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ""}`}>
      <div className={styles.inner}>
        {/* Logo */}
        <div className={styles.logo} onClick={() => navigate("/")}>
          <span className={styles.logoIcon}>⬡</span>
          <span className={styles.logoText}>Nex<strong>Buy</strong></span>
        </div>

        {/* Search */}
        <form className={styles.searchForm} onSubmit={handleSearch}>
          <input
            className={styles.searchInput}
            placeholder="Search products, brands, categories..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button type="submit" className={styles.searchBtn}>🔍</button>
        </form>

        {/* Right side */}
        <div className={styles.right}>
          {/* Wallet chip */}
          {user && (
            <div className={styles.walletChip} onClick={() => navigate("/profile")}>
              <span className={styles.walletIcon}>◈</span>
              <span>₹{(user.walletBalance || 0).toFixed(0)}</span>
            </div>
          )}

          {/* Points chip */}
          {user && (
            <div className={styles.pointsChip}>
              <span>⭐</span>
              <span>{user.loyaltyPoints || 0} pts</span>
            </div>
          )}

          {/* Cart */}
          <button className={styles.cartBtn} onClick={onCartOpen}>
            <span className={styles.cartIcon}>🛒</span>
            {cartCount > 0 && <span className={styles.cartBadge}>{cartCount}</span>}
          </button>

          {/* Avatar / menu */}
          <div className={styles.avatarWrap}>
            <div className={styles.avatar} onClick={() => setMenuOpen(!menuOpen)}>
              {initials}
            </div>
            {menuOpen && (
              <div className={styles.dropdown}>
                <div className={styles.dropHeader}>
                  <div className={styles.dropName}>{user?.name}</div>
                  <div className={styles.dropEmail}>{user?.email}</div>
                  <div className={`badge badge-purple ${styles.tierBadge}`}>
                    {user?.membershipTier || "FREE"}
                  </div>
                </div>
                {navLinks.map(l => (
                  <div key={l.path} className={styles.dropItem}
                    onClick={() => { navigate(l.path); setMenuOpen(false); }}>
                    {l.label}
                  </div>
                ))}
                <div className={styles.dropDivider} />
                <div className={styles.dropItem} style={{ color: "var(--rose)" }}
                  onClick={() => { logout(); navigate("/login"); }}>
                  Sign Out
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Nav links bar */}
      <div className={styles.linksBar}>
        {navLinks.map(l => (
          <button key={l.path}
            className={`${styles.navLink} ${location.pathname === l.path ? styles.active : ""}`}
            onClick={() => navigate(l.path)}>
            {l.label}
          </button>
        ))}
        <button className={`${styles.navLink} ${styles.nexPlusLink}`} onClick={() => navigate("/profile")}>
          ⚡ NexPlus
        </button>
      </div>
    </nav>
  );
}
