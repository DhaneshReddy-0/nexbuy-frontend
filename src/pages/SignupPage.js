import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "./AuthPage.module.css";

const strength = (p) => {
  let s = 0;
  if (p.length >= 8)          s++;
  if (/[A-Z]/.test(p))        s++;
  if (/[0-9]/.test(p))        s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
};
const STR_LABELS = ["", "Weak", "Fair", "Good", "Strong"];
const STR_COLORS = ["", "var(--rose)", "var(--amber)", "var(--amber)", "var(--green)"];

export default function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step,    setStep]    = useState(1);
  const [name,    setName]    = useState("");
  const [email,   setEmail]   = useState("");
  const [phone,   setPhone]   = useState("");
  const [pass,    setPass]    = useState("");
  const [cpass,   setCpass]   = useState("");
  const [showP,   setShowP]   = useState(false);
  const [agreed,  setAgreed]  = useState(false);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const s = strength(pass);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const goStep2 = () => {
    if (!name.trim()) { setError("Please enter your name."); return; }
    if (!emailOk)     { setError("Please enter a valid email."); return; }
    setError(""); setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (pass.length < 6)   { setError("Password must be at least 6 characters."); return; }
    if (pass !== cpass)     { setError("Passwords do not match."); return; }
    if (!agreed)            { setError("Please accept the terms."); return; }
    setLoading(true);
    try {
      await register(name, email, pass, phone);
      navigate("/");
    } catch (err) {
      setError(err?.response?.data?.error || "Registration failed. Try a different email.");
    }
    setLoading(false);
  };

  const StepDot = ({ n }) => (
    <div className={`${styles.stepDot} ${step > n ? styles.stepDone : step === n ? styles.stepActive : ""}`}>
      {step > n ? "✓" : n}
    </div>
  );

  return (
    <div className={styles.page}>
      <div className={styles.grid} />
      <div className={styles.glow1} /><div className={styles.glow2} />

      <div className={styles.container}>
        {/* Left */}
        <div className={styles.left}>
          <div className={styles.brand}>
            <span className={styles.brandIcon}>⬡</span>
            <span className={styles.brandName}>Nex<strong>Buy</strong></span>
          </div>
          <h1 className={styles.leftTitle}>Join the<br />future of<br /><span>shopping.</span></h1>
          <p className={styles.leftSub}>Create your account in 2 steps and unlock ₹100 wallet credit plus 50 bonus loyalty points.</p>
          <div className={styles.features}>
            {[
              { icon: "🎁", title: "Welcome bonus",         sub: "₹100 wallet + 50 points on signup" },
              { icon: "⚡", title: "NexPlus upgrade",       sub: "Free express delivery on all orders" },
              { icon: "🔔", title: "Price drop alerts",     sub: "Never miss a deal again"             },
              { icon: "📦", title: "Order tracking",        sub: "Real-time status updates"            },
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

        {/* Right */}
        <div className={styles.right}>
          <div className={styles.card}>
            <div className={styles.tabs}>
              <Link to="/login" className={styles.tabItem}>Sign in</Link>
              <div className={`${styles.tabItem} ${styles.tabActive}`}>Create account</div>
            </div>

            {/* Step indicator */}
            <div className={styles.steps}>
              <StepDot n={1} />
              <div className={`${styles.stepLine} ${step > 1 ? styles.stepLineDone : ""}`} />
              <StepDot n={2} />
            </div>

            {error && <div className={styles.errorBox}><span>⚠</span>{error}</div>}

            {step === 1 && (
              <>
                <h2 className={styles.formTitle}>Your details</h2>
                <p className={styles.formSub}>Step 1 of 2 — Basic information</p>
                <div className={styles.form}>
                  <div className={styles.field}>
                    <label className={styles.label}>Full name</label>
                    <input className="input" placeholder="Sreekanth G"
                      value={name} onChange={e => setName(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && goStep2()} />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Email address</label>
                    <div className={styles.inputCheck}>
                      <input className="input" type="email" placeholder="you@example.com"
                        value={email} onChange={e => setEmail(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && goStep2()}
                        style={{ paddingRight: 36 }} />
                      {email && <span className={styles.checkIcon}>{emailOk ? "✅" : "❌"}</span>}
                    </div>
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Phone <span className={styles.optional}>(optional)</span></label>
                    <input className="input" type="tel" placeholder="+91 98765 43210"
                      value={phone} onChange={e => setPhone(e.target.value)} />
                  </div>
                  <button className={`btn btn-primary btn-lg ${styles.submitBtn}`} onClick={goStep2}>
                    Continue →
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2 className={styles.formTitle}>Secure it</h2>
                <p className={styles.formSub}>Step 2 of 2 — Create a password</p>
                <form onSubmit={handleSubmit} className={styles.form}>
                  <div className={styles.field}>
                    <label className={styles.label}>Password</label>
                    <div className={styles.passwordWrap}>
                      <input className="input" type={showP ? "text" : "password"}
                        placeholder="Min. 6 characters" value={pass}
                        onChange={e => setPass(e.target.value)} style={{ paddingRight: 44 }} />
                      <button type="button" className={styles.eyeBtn}
                        onClick={() => setShowP(s => !s)}>{showP ? "🙈" : "👁"}</button>
                    </div>
                    {pass && (
                      <div className={styles.strengthRow}>
                        <div className={styles.strengthBars}>
                          {[1,2,3,4].map(i => (
                            <div key={i} className={styles.strengthBar}
                              style={{ background: i <= s ? STR_COLORS[s] : "var(--surface2)" }} />
                          ))}
                        </div>
                        <span className={styles.strengthLabel} style={{ color: STR_COLORS[s] }}>
                          {STR_LABELS[s]}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Confirm password</label>
                    <div className={styles.inputCheck}>
                      <input className="input" type="password" placeholder="Repeat password"
                        value={cpass} onChange={e => setCpass(e.target.value)}
                        style={{ paddingRight: 36 }} />
                      {cpass && <span className={styles.checkIcon}>{pass === cpass ? "✅" : "❌"}</span>}
                    </div>
                  </div>
                  <label className={styles.checkRow}>
                    <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
                    <span className={styles.checkLabel}>
                      I agree to NexBuy's <span className={styles.switchLink}>Terms</span> and <span className={styles.switchLink}>Privacy Policy</span>
                    </span>
                  </label>
                  <div className={styles.backRow}>
                    <button type="button" className="btn btn-ghost btn-sm"
                      onClick={() => { setStep(1); setError(""); }}>← Back</button>
                    <button type="submit" className={`btn btn-primary btn-lg ${styles.submitBtn}`}
                      disabled={loading} style={{ flex: 1 }}>
                      {loading ? <span className={styles.spinner} /> : "Create Account 🎉"}
                    </button>
                  </div>
                </form>
              </>
            )}

            <div className={styles.bonusNote}>
              🎁 You'll receive <strong>₹100 wallet credit</strong> + <strong>50 loyalty points</strong> on signup
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
