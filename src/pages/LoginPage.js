import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "./AuthPage.module.css";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      const msg = err?.response?.data?.error || "Invalid email or password.";
      setError(msg);
    }
    setLoading(false);
  };

  return (
    <div className={styles.page}>
      {/* Background grid */}
      <div className={styles.grid} />
      <div className={styles.glow1} /><div className={styles.glow2} />

      <div className={styles.container}>
        {/* Left panel */}
        <div className={styles.left}>
          <div className={styles.brand}>
            <span className={styles.brandIcon}>⬡</span>
            <span className={styles.brandName}>Nex<strong>Buy</strong></span>
          </div>
          <h1 className={styles.leftTitle}>Commerce<br />reimagined<br /><span>for you.</span></h1>
          <p className={styles.leftSub}>A smarter way to shop — with loyalty rewards, wallet payments, price alerts, and delivery slots built in.</p>
          <div className={styles.features}>
            {[
              { icon: "⚡", title: "NexPlus membership",    sub: "Express delivery + exclusive deals" },
              { icon: "◈",  title: "Smart wallet",          sub: "Earn & spend across every order"    },
              { icon: "🔔", title: "Price drop alerts",     sub: "Get notified when prices fall"      },
              { icon: "⭐", title: "Loyalty points",        sub: "₹10 spent = 1 point earned"         },
            ].map((f, i) => (
              <div key={i} className={styles.feature}>
                <div className={styles.featureIcon}>{f.icon}</div>
                <div>
                  <div className={styles.featureTitle}>{f.title}</div>
                  <div className={styles.featureSub}>{f.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel – form */}
        <div className={styles.right}>
          <div className={styles.card}>
            <div className={styles.tabs}>
              <div className={`${styles.tabItem} ${styles.tabActive}`}>Sign in</div>
              <Link to="/signup" className={styles.tabItem}>Create account</Link>
            </div>

            <h2 className={styles.formTitle}>Welcome back</h2>
            <p className={styles.formSub}>Sign in to your NexBuy account</p>

            {error && <div className={styles.errorBox}><span>⚠</span>{error}</div>}

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label className={styles.label}>Email address</label>
                <input className="input" type="email" placeholder="you@example.com"
                  value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Password</label>
                <div className={styles.passwordWrap}>
                  <input className="input" type={showPass ? "text" : "password"}
                    placeholder="Your password" value={password}
                    onChange={e => setPassword(e.target.value)}
                    style={{ paddingRight: 44 }} />
                  <button type="button" className={styles.eyeBtn}
                    onClick={() => setShowPass(s => !s)}>{showPass ? "🙈" : "👁"}</button>
                </div>
              </div>

              <div className={styles.hint}>
                Demo: register first, or use any account you create.
              </div>

              <button type="submit" className={`btn btn-primary btn-lg ${styles.submitBtn}`} disabled={loading}>
                {loading ? <span className={styles.spinner} /> : "Sign in to NexBuy"}
              </button>
            </form>

            <div className={styles.switchText}>
              New to NexBuy? <Link to="/signup" className={styles.switchLink}>Create your account</Link>
            </div>

            {/* Welcome bonus note */}
            <div className={styles.bonusNote}>
              🎁 New accounts get <strong>₹100 wallet credit</strong> + <strong>50 loyalty points</strong> free
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
