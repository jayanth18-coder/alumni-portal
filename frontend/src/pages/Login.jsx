import React, { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "../hooks/useAuth";
import toast from "react-hot-toast";

const DEMOS = [
  { label: "Admin",   email: "admin@alumniportal.com",    password: "admin123",    role: "admin"   },
  { label: "Alumni",  email: "sarah.johnson@alumni.com",  password: "password123", role: "alumni"  },
  { label: "Alumni",  email: "michael.chen@alumni.com",   password: "password123", role: "alumni"  },
  { label: "Student", email: "alex.martinez@student.com", password: "password123", role: "student" },
  { label: "Student", email: "emily.davis@student.com",   password: "password123", role: "student" },
];

const ROLE_STYLE = {
  admin:   { bg: "#fef9c3", color: "#854d0e" },
  alumni:  { bg: "#ede9fe", color: "#5b21b6" },
  student: { bg: "#dcfce7", color: "#166534" },
};

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [focusEmail, setFocusEmail] = useState(false);
  const [focusPass, setFocusPass]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const ok = await login(email, password);
    if (!ok) toast.error("Invalid email or password");
    setLoading(false);
  };

  const pickDemo = (d) => {
    setEmail(d.email);
    setPassword(d.password);
    setShowDemo(false);
  };

  return (
    <div style={s.page}>

      {/* ── Top nav ── */}
      <nav style={s.nav}>
        <span style={s.navBrand}>EWAP</span>
        <Link href="/register" style={s.navLink}>SIGN UP</Link>
      </nav>

      {/* ── Main card ── */}
      <div style={s.wrapper}>
        <div style={s.card}>

          {/* Left — dark abstract panel */}
          <div style={s.leftPanel}>
            {/* Wavy SVG background */}
            <svg style={s.waveSvg} viewBox="0 0 440 600" preserveAspectRatio="xMidYMid slice">
              <defs>
                <radialGradient id="rg1" cx="60%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.5"/>
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0"/>
                </radialGradient>
                <radialGradient id="rg2" cx="30%" cy="70%" r="50%">
                  <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.35"/>
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0"/>
                </radialGradient>
              </defs>
              <rect width="440" height="600" fill="#0d1224"/>
              <rect width="440" height="600" fill="url(#rg1)"/>
              <rect width="440" height="600" fill="url(#rg2)"/>
              {/* Wavy lines */}
              {[0,1,2,3,4,5,6,7,8].map(i => (
                <path key={i}
                  d={`M-40 ${80 + i*55} C 80 ${60+i*55}, 160 ${110+i*55}, 240 ${80+i*55} S 380 ${50+i*55}, 480 ${80+i*55}`}
                  fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1.5"/>
              ))}
              {[0,1,2,3,4].map(i => (
                <path key={"b"+i}
                  d={`M-40 ${160 + i*80} C 100 ${130+i*80}, 200 ${190+i*80}, 320 ${150+i*80} S 420 ${120+i*80}, 500 ${160+i*80}`}
                  fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2"/>
              ))}
            </svg>

            <div style={s.leftContent}>
              <div style={s.accentBar} />
              <h2 style={s.leftHeading}>
                The Alumni<br />Connection<br />Portal.
              </h2>
              <p style={s.leftQuote}>
                "Connecting students with alumni for mentorship, career opportunities, and lifelong networking."
              </p>
            </div>
          </div>

          {/* Right — form panel */}
          <div style={s.rightPanel}>
            <p style={s.eyebrow}>ACCESS PORTAL</p>
            <h1 style={s.formTitle}>Welcome Back</h1>
            <p style={s.formSub}>Enter your credentials to access the portal.</p>

            <form onSubmit={handleSubmit} style={{ marginTop: "2rem" }}>
              {/* Email */}
              <div style={s.fieldGroup}>
                <label style={s.fieldLabel}>EMAIL ADDRESS</label>
                <input
                  style={{ ...s.input, ...(focusEmail ? s.inputFocus : {}) }}
                  type="email" value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@alumni.com"
                  required
                  onFocus={() => setFocusEmail(true)}
                  onBlur={() => setFocusEmail(false)}
                />
              </div>

              {/* Password */}
              <div style={s.fieldGroup}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <label style={s.fieldLabel}>PASSWORD</label>
                  <button type="button" onClick={() => setShowDemo(v => !v)} style={s.demoBtn}>
                    {showDemo ? "Hide demos ▲" : "Try a demo ▼"}
                  </button>
                </div>
                <div style={{ position:"relative" }}>
                  <input
                    style={{ ...s.input, ...(focusPass ? s.inputFocus : {}), paddingRight:"3.5rem" }}
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    onFocus={() => setFocusPass(true)}
                    onBlur={() => setFocusPass(false)}
                  />
                  <button type="button" onClick={() => setShowPass(v => !v)} style={s.eyeBtn}>
                    {showPass ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Demo dropdown */}
              {showDemo && (
                <div style={s.demoBox}>
                  <p style={s.demoBoxLabel}>Click to auto-fill credentials</p>
                  {DEMOS.map((d, i) => (
                    <button key={i} type="button" style={s.demoRow} onClick={() => pickDemo(d)}
                      onMouseEnter={e => e.currentTarget.style.background = "#f5f3ff"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <div style={s.demoAvatar}>{d.email[0].toUpperCase()}</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={s.demoName}>{d.email.split("@")[0]}</div>
                        <div style={s.demoPass}>password: {d.password}</div>
                      </div>
                      <span style={{ ...s.roleTag, background: ROLE_STYLE[d.role].bg, color: ROLE_STYLE[d.role].color }}>
                        {d.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                style={{ ...s.submitBtn, opacity: loading ? 0.8 : 1 }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.background = "#5b21b6"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "#7c3aed"; }}
              >
                {loading
                  ? <span style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
                      <span style={s.spinner} /> Signing in...
                    </span>
                  : "Log In"
                }
              </button>
            </form>

            {/* Divider */}
            <div style={s.divider}>
              <span style={s.divLine}/><span style={s.divText}>OR CONTINUE WITH</span><span style={s.divLine}/>
            </div>

            {/* Social buttons */}
            <div style={s.socialRow}>
              <button style={s.socialBtn}>
                <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Google
              </button>
              <button style={s.socialBtn}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                Apple
              </button>
            </div>

            <p style={s.footerText}>
              Don't have an account?{" "}
              <Link href="/register" style={s.footerLink}>Sign Up</Link>
            </p>
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <footer style={s.footer}>
        {["MENTORSHIP", "•", "NETWORKING", "•", "CAREERS"].map((t, i) => (
          <span key={i} style={t === "•" ? s.footerDot : s.footerItem}>{t}</span>
        ))}
      </footer>
    </div>
  );
}

const s = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #eef2ff 0%, #f5f3ff 50%, #ede9fe 100%)",
    display: "flex",
    flexDirection: "column",
    fontFamily: "'Inter', sans-serif",
  },

  /* Nav */
  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1.25rem 2.5rem",
  },
  navBrand: {
    fontFamily: "'Outfit', sans-serif",
    fontWeight: 700,
    fontSize: "1.05rem",
    color: "#1e1b4b",
    letterSpacing: "-0.01em",
  },
  navLink: {
    fontSize: "0.78rem",
    fontWeight: 700,
    letterSpacing: "0.1em",
    color: "#1e1b4b",
    textDecoration: "none",
  },

  /* Wrapper */
  wrapper: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "1rem 2rem 2rem",
  },

  /* Card */
  card: {
    display: "grid",
    gridTemplateColumns: "440px 1fr",
    borderRadius: 20,
    overflow: "hidden",
    boxShadow: "0 8px 16px rgba(0,0,0,0.06), 0 32px 80px rgba(0,0,0,0.12)",
    width: "100%",
    maxWidth: 940,
    minHeight: 560,
  },

  /* Left panel */
  leftPanel: {
    position: "relative",
    overflow: "hidden",
    display: "flex",
    alignItems: "flex-end",
  },
  waveSvg: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
  },
  leftContent: {
    position: "relative",
    zIndex: 2,
    padding: "2.5rem",
  },
  accentBar: {
    width: 36,
    height: 3,
    background: "#7c3aed",
    borderRadius: 2,
    marginBottom: "1.25rem",
  },
  leftHeading: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: "2.1rem",
    fontWeight: 800,
    color: "white",
    lineHeight: 1.2,
    marginBottom: "1.5rem",
    letterSpacing: "-0.02em",
  },
  leftQuote: {
    fontSize: "0.85rem",
    color: "rgba(255,255,255,0.5)",
    fontStyle: "italic",
    lineHeight: 1.7,
    maxWidth: 320,
  },

  /* Right panel */
  rightPanel: {
    background: "white",
    padding: "3rem 3rem",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  eyebrow: {
    fontSize: "0.7rem",
    fontWeight: 700,
    letterSpacing: "0.14em",
    color: "#7c3aed",
    marginBottom: "0.6rem",
  },
  formTitle: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: "2rem",
    fontWeight: 700,
    color: "#0f172a",
    marginBottom: "0.35rem",
    letterSpacing: "-0.02em",
  },
  formSub: {
    fontSize: "0.875rem",
    color: "#64748b",
    margin: 0,
  },

  /* Fields */
  fieldGroup: { marginBottom: "1.1rem" },
  fieldLabel: {
    display: "block",
    fontSize: "0.7rem",
    fontWeight: 700,
    letterSpacing: "0.1em",
    color: "#64748b",
    marginBottom: "0.45rem",
  },
  input: {
    width: "100%",
    padding: "0.75rem 1rem",
    background: "#f1f5f9",
    border: "1.5px solid transparent",
    borderRadius: 10,
    fontSize: "0.9rem",
    color: "#0f172a",
    outline: "none",
    transition: "border-color 0.15s, box-shadow 0.15s, background 0.15s",
    boxSizing: "border-box",
  },
  inputFocus: {
    background: "white",
    borderColor: "#7c3aed",
    boxShadow: "0 0 0 3px rgba(124,58,237,0.12)",
  },
  eyeBtn: {
    position: "absolute", right: 12, top: "50%",
    transform: "translateY(-50%)",
    background: "none", border: "none",
    fontSize: "0.72rem", fontWeight: 600,
    color: "#7c3aed", cursor: "pointer",
  },

  /* Demo */
  demoBtn: {
    background: "none", border: "none",
    fontSize: "0.72rem", fontWeight: 600,
    color: "#7c3aed", cursor: "pointer",
    padding: 0,
  },
  demoBox: {
    background: "#faf5ff",
    border: "1.5px solid #ede9fe",
    borderRadius: 10,
    padding: "0.75rem",
    marginBottom: "1.1rem",
  },
  demoBoxLabel: {
    fontSize: "0.65rem", fontWeight: 600,
    textTransform: "uppercase", letterSpacing: "0.1em",
    color: "#a78bfa", marginBottom: "0.5rem",
  },
  demoRow: {
    display: "flex", alignItems: "center", gap: "0.65rem",
    width: "100%", padding: "0.45rem 0.5rem",
    background: "transparent", border: "none",
    borderRadius: 7, cursor: "pointer",
    textAlign: "left", transition: "background 0.12s",
  },
  demoAvatar: {
    width: 28, height: 28, borderRadius: 7,
    background: "linear-gradient(135deg,#7c3aed,#4f46e5)",
    color: "white", fontSize: "0.75rem", fontWeight: 700,
    display: "flex", alignItems: "center", justifyContent: "center",
    flexShrink: 0,
  },
  demoName: { fontSize: "0.78rem", fontWeight: 600, color: "#1e293b" },
  demoPass: { fontSize: "0.68rem", color: "#94a3b8" },
  roleTag: {
    fontSize: "0.6rem", fontWeight: 700,
    textTransform: "uppercase", letterSpacing: "0.06em",
    padding: "0.18rem 0.5rem", borderRadius: 100, flexShrink: 0,
  },

  /* Submit */
  submitBtn: {
    width: "100%", padding: "0.85rem",
    background: "#7c3aed",
    color: "white", border: "none", borderRadius: 10,
    fontSize: "1rem", fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s",
    marginTop: "0.25rem",
    letterSpacing: "0.01em",
  },
  spinner: {
    width: 15, height: 15,
    border: "2px solid rgba(255,255,255,0.3)",
    borderTopColor: "white", borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
    display: "inline-block",
  },

  /* Divider */
  divider: {
    display: "flex", alignItems: "center",
    gap: "0.75rem", margin: "1.5rem 0 1rem",
  },
  divLine: { flex: 1, height: 1, background: "#e2e8f0" },
  divText: {
    fontSize: "0.65rem", fontWeight: 600,
    letterSpacing: "0.1em", color: "#94a3b8",
    whiteSpace: "nowrap",
  },

  /* Social */
  socialRow: { display: "flex", gap: "0.75rem", marginBottom: "1.5rem" },
  socialBtn: {
    flex: 1, display: "flex", alignItems: "center",
    justifyContent: "center", gap: "0.5rem",
    padding: "0.65rem",
    background: "white",
    border: "1.5px solid #e2e8f0",
    borderRadius: 10, cursor: "pointer",
    fontSize: "0.85rem", fontWeight: 600, color: "#1e293b",
    transition: "border-color 0.15s",
  },

  /* Footer text */
  footerText: {
    textAlign: "center",
    fontSize: "0.875rem", color: "#64748b",
    margin: 0,
  },
  footerLink: {
    color: "#7c3aed", fontWeight: 700, textDecoration: "none",
  },

  /* Page footer */
  footer: {
    display: "flex", justifyContent: "center",
    alignItems: "center", gap: "0.75rem",
    padding: "1.25rem",
  },
  footerItem: {
    fontSize: "0.65rem", fontWeight: 600,
    letterSpacing: "0.14em", color: "#94a3b8",
  },
  footerDot: { color: "#c4b5fd", fontSize: "0.5rem" },
};
