import { useCallback, useEffect, useState } from "react";
import { apiUrl } from "./api";
import "./App.css";

import Profile from "./Profile";
import MedicalReports from "./MedicalReports";
import Prescription from "./Prescription";
import Food from "./Food.jsx";
import Menstrual from "./Menstrual.jsx";
import Diet from "./Diet.jsx";

function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem("mediassist_token")
  );

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("mediassist_user");
    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [activeView, setActiveView] = useState("dashboard");
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [rxSearchSeed, setRxSearchSeed] = useState("");
  const [quickRxQuery, setQuickRxQuery] = useState("");

  const [isRegistering, setIsRegistering] = useState(false);
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [showRegisterPwd, setShowRegisterPwd] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const [profile, setProfile] = useState(null);
  const [reports, setReports] = useState([]);
  const [dietSummary, setDietSummary] = useState(null);
  const [cycleSummary, setCycleSummary] = useState(null);

  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleLogout = useCallback(() => {
    localStorage.removeItem("mediassist_token");
    localStorage.removeItem("mediassist_user");

    setToken(null);
    setUser(null);
    setProfile(null);
    setReports([]);
    setDietSummary(null);
    setCycleSummary(null);
    setActiveView("dashboard");
    setSelectedReportId(null);
    setError("");
    setSuccess("");
  }, []);

  const loadProfile = useCallback(async () => {
    const currentToken = localStorage.getItem("mediassist_token");
    if (!currentToken) return;

    try {
      const response = await fetch(apiUrl("/api/patient/profile"), {
        method: "GET",
        headers: { Authorization: `Bearer ${currentToken}` },
      });

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      } else {
        setProfile(null);
      }
    } catch {
      setProfile(null);
    }
  }, [handleLogout]);

  const loadReports = useCallback(async () => {
    const currentToken = localStorage.getItem("mediassist_token");
    if (!currentToken) return;

    try {
      const response = await fetch(apiUrl("/api/patient/reports"), {
        method: "GET",
        headers: { Authorization: `Bearer ${currentToken}` },
      });

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setReports(Array.isArray(data) ? data : []);
      } else {
        setReports([]);
      }
    } catch {
      setReports([]);
    }
  }, [handleLogout]);

  const loadDietSummary = useCallback(async () => {
    const currentToken = localStorage.getItem("mediassist_token");
    if (!currentToken) return;

    try {
      const response = await fetch(apiUrl("/api/food/daily-diet"), {
        method: "GET",
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDietSummary(data);
      } else {
        setDietSummary(null);
      }
    } catch {
      setDietSummary(null);
    }
  }, []);

  const loadCycleSummary = useCallback(async () => {
    const currentToken = localStorage.getItem("mediassist_token");
    if (!currentToken) return;

    try {
      const response = await fetch(apiUrl("/api/patient/menstrual"), {
        method: "GET",
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setCycleSummary(data);
      } else {
        setCycleSummary(null);
      }
    } catch {
      setCycleSummary(null);
    }
  }, []);

  const loadDashboardData = useCallback(async () => {
    setLoadingDashboard(true);
    try {
      await Promise.all([
        loadProfile(),
        loadReports(),
        loadDietSummary(),
        loadCycleSummary(),
      ]);
    } finally {
      setLoadingDashboard(false);
    }
  }, [loadProfile, loadReports, loadDietSummary, loadCycleSummary]);

  useEffect(() => {
    if (token) {
      loadDashboardData();
    }
  }, [token, loadDashboardData]);

  const navigateTo = (view) => {
    setActiveView(view);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegisterChange = (event) => {
    const { name, value } = event.target;
    setRegisterForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!loginForm.email || !loginForm.password) {
      setError("Please enter your email and password.");
      return;
    }

    setAuthSubmitting(true);
    try {
      const response = await fetch(apiUrl("/api/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginForm.email.trim(),
          password: loginForm.password,
        }),
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data?.message || "Invalid email or password."
        );
      }

      const receivedToken =
        data.token || data.jwtToken || data.accessToken;

      if (!receivedToken) {
        throw new Error(
          "Login succeeded, but no JWT token was returned by the server."
        );
      }

      const receivedUser = data.user || {
        email: data.email || loginForm.email.trim(),
        fullName: data.fullName || "",
        role: data.role || "PATIENT",
      };

      localStorage.setItem("mediassist_token", receivedToken);
      localStorage.setItem(
        "mediassist_user",
        JSON.stringify(receivedUser)
      );

      setToken(receivedToken);
      setUser(receivedUser);
      setLoginForm({ email: "", password: "" });
      setActiveView("dashboard");
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      !registerForm.fullName.trim() ||
      !registerForm.email.trim() ||
      !registerForm.password
    ) {
      setError("Please fill in all registration fields.");
      return;
    }

    if (registerForm.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setAuthSubmitting(true);
    try {
      const response = await fetch(apiUrl("/api/auth/register"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: registerForm.fullName.trim(),
          email: registerForm.email.trim(),
          password: registerForm.password,
        }),
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data?.message || "Registration failed."
        );
      }

      setSuccess("Account created successfully. Please sign in to continue.");
      setLoginForm((prev) => ({
        ...prev,
        email: registerForm.email.trim(),
      }));
      setRegisterForm({ fullName: "", email: "", password: "" });
      setIsRegistering(false);
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { label: "", pct: 0, color: "#e2e8f0" };
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 10) score += 1;
    if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    if (score <= 1) return { label: "Weak", pct: 28, color: "#ef4444" };
    if (score === 2) return { label: "Fair", pct: 55, color: "#f59e0b" };
    if (score === 3) return { label: "Good", pct: 80, color: "#0284c7" };
    return { label: "Strong", pct: 100, color: "#10b981" };
  };

  /* =========================================================
     CALCULATED HEALTH METRICS
  ========================================================= */

  const calculateBMI = () => {
    if (!profile) return null;
    const height = Number(profile.height);
    const weight = Number(profile.weight);
    if (!height || !weight || height <= 0 || weight <= 0) return null;
    const hMeters = height / 100;
    return weight / (hMeters * hMeters);
  };

  const bmi = calculateBMI();

  const getBMICategory = (value) => {
    if (value === null || value === undefined) return "Not available";
    if (value < 18.5) return "Underweight";
    if (value < 25) return "Normal weight";
    if (value < 30) return "Overweight";
    return "Obesity";
  };

  const calculateAge = (dob) => {
    if (!dob) return null;
    const birth = new Date(dob);
    if (Number.isNaN(birth.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age -= 1;
    }
    return age;
  };

  const getProfileCompleteness = () => {
    if (!profile) return 0;
    const fields = [
      profile.fullName,
      profile.dateOfBirth,
      profile.gender,
      profile.height,
      profile.weight,
      profile.bloodGroup,
      profile.phone,
      profile.emergencyContact,
    ];
    const filled = fields.filter(
      (f) => f !== null && f !== undefined && String(f).trim() !== ""
    ).length;
    return Math.round((filled / fields.length) * 100);
  };

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return "Good morning";
    if (hr < 17) return "Good afternoon";
    return "Good evening";
  };

  const getTodayLoggedCalories = () => {
    const email = user?.email || "patient";
    const todayKey = new Date().toISOString().slice(0, 10);
    try {
      const raw = localStorage.getItem(`mediassist_meal_log_${email}_${todayKey}`);
      if (!raw) return 0;
      const items = JSON.parse(raw);
      if (!Array.isArray(items)) return 0;
      return Math.round(
        items.reduce((sum, item) => sum + (Number(item.calories) || 0), 0)
      );
    } catch {
      return 0;
    }
  };

  /* =========================================================
     AUTHENTICATION VIEW
  ========================================================= */

  if (!token) {
    const pwdStrength = getPasswordStrength(registerForm.password);

    return (
      <div className="auth-page">
        <div className="auth-shell">
          <aside className="auth-showcase">
            <div>
              <div className="auth-showcase-brand">
                <div className="auth-logo-icon">+</div>
                <div>
                  <h1>MediAssist AI</h1>
                  <p>Personal Clinical &amp; Wellness Companion</p>
                </div>
              </div>
            </div>

            <div className="auth-hero-copy">
              <h2>Understand your health records with clarity.</h2>
              <p>
                Upload lab reports and prescriptions, calculate meal nutrition
                against your personal BMR targets, and track cycle health inside
                one unified patient portal.
              </p>
            </div>

            <div className="auth-feature-list">
              <div className="auth-feature-pill">
                <strong>AI Report Simplifier</strong>
                <span>Breaks down lab PDFs into clear findings and doctor questions.</span>
              </div>
              <div className="auth-feature-pill">
                <strong>Prescription &amp; Rx Lookup</strong>
                <span>Identifies medicines, compositions, uses, and safety warnings.</span>
              </div>
              <div className="auth-feature-pill">
                <strong>Nutrition &amp; Calorie Lab</strong>
                <span>Daily meal log, personalized BMR guidance, and food photo vision.</span>
              </div>
              <div className="auth-feature-pill">
                <strong>Cycle &amp; Medical ID</strong>
                <span>Cycle calendar predictions alongside your emergency health card.</span>
              </div>
            </div>

            <div className="auth-trust-strip">
              <span className="auth-trust-badge">JWT Protected Session</span>
              <span className="auth-trust-badge">PDF &amp; Vision Ready</span>
              <span className="auth-trust-badge">Educational Guidance</span>
            </div>
          </aside>

          <div className="auth-card">
            <div className="auth-mode-tabs">
              <button
                type="button"
                className={`auth-mode-tab ${!isRegistering ? "active" : ""}`}
                onClick={() => {
                  setIsRegistering(false);
                  setError("");
                  setSuccess("");
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`auth-mode-tab ${isRegistering ? "active" : ""}`}
                onClick={() => {
                  setIsRegistering(true);
                  setError("");
                  setSuccess("");
                }}
              >
                Create Account
              </button>
            </div>

            {!isRegistering ? (
              <>
                <div className="auth-heading">
                  <h2>Welcome Back</h2>
                  <p>Sign in to access your MediAssist AI health dashboard.</p>
                </div>

                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                <form onSubmit={handleLogin} className="auth-form">
                  <div className="form-group">
                    <label htmlFor="login-email">Email Address</label>
                    <input
                      id="login-email"
                      type="email"
                      name="email"
                      value={loginForm.email}
                      onChange={handleLoginChange}
                      placeholder="name@example.com"
                      autoComplete="email"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="login-password">Password</label>
                    <div className="input-with-action">
                      <input
                        id="login-password"
                        type={showLoginPwd ? "text" : "password"}
                        name="password"
                        value={loginForm.password}
                        onChange={handleLoginChange}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        required
                      />
                      <button
                        type="button"
                        className="toggle-password-btn"
                        onClick={() => setShowLoginPwd((v) => !v)}
                      >
                        {showLoginPwd ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="primary-btn"
                    disabled={authSubmitting}
                  >
                    {authSubmitting ? "Signing In..." : "Sign In to Dashboard"}
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="auth-heading">
                  <h2>Create Patient Account</h2>
                  <p>Set up your personal portal for reports, Rx, and wellness.</p>
                </div>

                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                <form onSubmit={handleRegister} className="auth-form">
                  <div className="form-group">
                    <label htmlFor="reg-name">Full Name</label>
                    <input
                      id="reg-name"
                      type="text"
                      name="fullName"
                      value={registerForm.fullName}
                      onChange={handleRegisterChange}
                      placeholder="e.g. Ananya Sharma"
                      autoComplete="name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="reg-email">Email Address</label>
                    <input
                      id="reg-email"
                      type="email"
                      name="email"
                      value={registerForm.email}
                      onChange={handleRegisterChange}
                      placeholder="name@example.com"
                      autoComplete="email"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="reg-password">Password</label>
                    <div className="input-with-action">
                      <input
                        id="reg-password"
                        type={showRegisterPwd ? "text" : "password"}
                        name="password"
                        value={registerForm.password}
                        onChange={handleRegisterChange}
                        placeholder="Minimum 6 characters"
                        autoComplete="new-password"
                        required
                      />
                      <button
                        type="button"
                        className="toggle-password-btn"
                        onClick={() => setShowRegisterPwd((v) => !v)}
                      >
                        {showRegisterPwd ? "Hide" : "Show"}
                      </button>
                    </div>
                    {registerForm.password && (
                      <div className="password-strength-row">
                        <div className="password-strength-bar">
                          <div
                            className="password-strength-fill"
                            style={{
                              width: `${pwdStrength.pct}%`,
                              background: pwdStrength.color,
                            }}
                          />
                        </div>
                        <span className="password-strength-label">
                          {pwdStrength.label}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="primary-btn"
                    disabled={authSubmitting}
                  >
                    {authSubmitting ? "Creating Account..." : "Create Account"}
                  </button>
                </form>
              </>
            )}

            <div className="auth-footer">
              <p>
                MediAssist AI provides educational health information only. It does
                not diagnose conditions or replace qualified medical care.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     AUTHENTICATED APP SHELL
  ========================================================= */

  const displayName =
    profile?.fullName ||
    user?.fullName ||
    user?.name ||
    user?.email ||
    "Patient";

  const completeness = getProfileCompleteness();
  const age = calculateAge(profile?.dateOfBirth);
  const todayCalories = getTodayLoggedCalories();

  const navItems = [
    { id: "dashboard", label: "Overview", icon: "🏠" },
    {
      id: "reports",
      label: "Medical Reports",
      icon: "📋",
      badge: reports.length > 0 ? reports.length : null,
    },
    { id: "prescription", label: "Prescriptions & Rx", icon: "💊" },
    { id: "food", label: "Food & Calories", icon: "🍎" },
    { id: "diet", label: "Diet Plan", icon: "🥗" },
    { id: "menstrual", label: "Cycle Tracker", icon: "📅" },
    { id: "profile", label: "Health Profile", icon: "👤" },
  ];

  const handleQuickRxSearch = (event) => {
    event.preventDefault();
    setRxSearchSeed(quickRxQuery.trim());
    navigateTo("prescription");
  };

  return (
    <div className="dashboard-page">
      {/* TOP BAR */}
      <header className="dashboard-topbar">
        <div
          className="brand-area"
          onClick={() => navigateTo("dashboard")}
        >
          <div className="brand-icon">+</div>
          <div>
            <h1>MediAssist AI</h1>
            <span>Patient Health Portal</span>
          </div>
        </div>

        <div className="topbar-right">
          <button
            type="button"
            className={`topbar-status-pill ${bmi ? "" : "warning"}`}
            onClick={() => navigateTo("profile")}
            title="View Health Profile"
          >
            {bmi
              ? `BMI ${bmi.toFixed(1)} · ${getBMICategory(bmi)}`
              : "Complete Health Profile"}
          </button>

          <div
            className="user-info"
            onClick={() => navigateTo("profile")}
            title="Manage Profile"
          >
            <div className="user-avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{displayName}</strong>
              <span>{user?.email || "Patient"}</span>
            </div>
          </div>

          <button
            type="button"
            className="logout-btn"
            onClick={handleLogout}
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* PERSISTENT MODULE NAVIGATION */}
      <nav className="dashboard-nav-bar" aria-label="Primary modules">
        <div className="dashboard-nav-inner">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-tab-btn ${activeView === item.id ? "active" : ""}`}
              onClick={() => {
                if (item.id !== "reports") setSelectedReportId(null);
                if (item.id !== "prescription") setRxSearchSeed("");
                navigateTo(item.id);
              }}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
              {item.badge !== null && item.badge !== undefined && (
                <span className="nav-tab-badge">{item.badge}</span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* ACTIVE VIEW CONTENT */}
      <div className="dashboard-main-wrap">
        {activeView === "profile" && (
          <Profile
            onBack={() => {
              navigateTo("dashboard");
              loadDashboardData();
            }}
            onProfileUpdated={() => loadDashboardData()}
            onLogout={handleLogout}
          />
        )}

        {activeView === "reports" && (
          <MedicalReports
            initialReportId={selectedReportId}
            onBack={() => {
              setSelectedReportId(null);
              navigateTo("dashboard");
              loadReports();
            }}
            onReportsChanged={() => loadReports()}
            onLogout={handleLogout}
          />
        )}

        {activeView === "prescription" && (
          <Prescription
            initialQuery={rxSearchSeed}
            onBack={() => {
              setRxSearchSeed("");
              navigateTo("dashboard");
            }}
            onLogout={handleLogout}
          />
        )}

        {activeView === "food" && (
          <Food
            userEmail={user?.email}
            onBack={() => navigateTo("dashboard")}
            onLogout={handleLogout}
          />
        )}

        {activeView === "menstrual" && (
          <Menstrual
            userEmail={user?.email}
            onBack={() => {
              navigateTo("dashboard");
              loadCycleSummary();
            }}
            onCycleUpdated={() => loadCycleSummary()}
            onLogout={handleLogout}
          />
        )}

        {activeView === "diet" && (
          <Diet
            onBack={() => navigateTo("dashboard")}
            onOpenProfile={() => navigateTo("profile")}
            onLogout={handleLogout}
          />
        )}

        {activeView === "dashboard" && (
          <main className="dashboard-container">
            {/* HERO & MEDICAL ID */}
            <section className="dashboard-hero">
              <div className="dashboard-welcome-card">
                <div>
                  <span className="dashboard-badge">PATIENT DASHBOARD</span>
                  <h2>
                    {getGreeting()}, {displayName}
                  </h2>
                  <p>
                    Review your clinical reports, verify prescription medicines,
                    track daily calories, and keep your emergency medical profile
                    ready.
                  </p>
                </div>

                <div className="hero-actions-row">
                  <button
                    type="button"
                    className="hero-btn-primary"
                    onClick={() => navigateTo("reports")}
                  >
                    + Upload Medical Report
                  </button>
                  <button
                    type="button"
                    className="hero-btn-secondary"
                    onClick={() => navigateTo("prescription")}
                  >
                    Analyze Prescription
                  </button>
                  <button
                    type="button"
                    className="hero-btn-secondary"
                    onClick={() => navigateTo("food")}
                  >
                    Log Today&apos;s Meal
                  </button>
                </div>
              </div>

              <div className="medical-id-card">
                <div className="medical-id-header">
                  <h3>Emergency Medical ID</h3>
                  <span className="blood-pill">
                    Blood: {profile?.bloodGroup || "Not set"}
                  </span>
                </div>

                <div className="completeness-wrap">
                  <div className="completeness-top">
                    <span>Profile Completeness</span>
                    <span>{completeness}%</span>
                  </div>
                  <div className="completeness-track">
                    <div
                      className="completeness-fill"
                      style={{ width: `${completeness}%` }}
                    />
                  </div>
                </div>

                <div className="medical-id-meta">
                  <div className="medical-id-cell">
                    <span>Age / Gender</span>
                    <strong>
                      {age !== null ? `${age} yrs` : "--"}
                      {profile?.gender ? ` · ${profile.gender}` : ""}
                    </strong>
                  </div>
                  <div className="medical-id-cell">
                    <span>Emergency Contact</span>
                    <strong>{profile?.emergencyContact || "Not added"}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="panel-link-btn"
                  style={{ alignSelf: "flex-start" }}
                  onClick={() => navigateTo("profile")}
                >
                  {profile ? "Edit Medical Profile →" : "Complete Your Profile →"}
                </button>
              </div>
            </section>

            {error && (
              <div className="error-message dashboard-message">{error}</div>
            )}
            {success && (
              <div className="success-message dashboard-message">{success}</div>
            )}

            {/* VITAL STATS */}
            <section className="stats-grid">
              <div
                className="stat-card"
                onClick={() => navigateTo("profile")}
              >
                <div className="stat-icon">⚕</div>
                <div>
                  <span>Body Mass Index</span>
                  <strong>{bmi ? bmi.toFixed(1) : "--"}</strong>
                  <small>{getBMICategory(bmi)}</small>
                </div>
              </div>

              <div
                className="stat-card"
                onClick={() => navigateTo("diet")}
              >
                <div className="stat-icon">🔥</div>
                <div>
                  <span>Daily Calorie Target</span>
                  <strong>
                    {dietSummary?.estimatedDailyCalories
                      ? `${Math.round(dietSummary.estimatedDailyCalories)} kcal`
                      : "--"}
                  </strong>
                  <small>
                    {todayCalories > 0
                      ? `${todayCalories} kcal logged today`
                      : "Mifflin-St Jeor estimate"}
                  </small>
                </div>
              </div>

              <div
                className="stat-card"
                onClick={() => navigateTo("reports")}
              >
                <div className="stat-icon">📄</div>
                <div>
                  <span>Medical Reports</span>
                  <strong>{reports.length}</strong>
                  <small>
                    {reports.length > 0
                      ? "Click to review AI summaries"
                      : "No PDFs uploaded yet"}
                  </small>
                </div>
              </div>

              <div
                className="stat-card"
                onClick={() => navigateTo("menstrual")}
              >
                <div className="stat-icon">📅</div>
                <div>
                  <span>Next Cycle Estimate</span>
                  <strong>
                    {cycleSummary?.nextExpectedPeriod
                      ? cycleSummary.nextExpectedPeriod
                      : "--"}
                  </strong>
                  <small>
                    {cycleSummary?.daysUntilNextPeriod !== undefined &&
                    cycleSummary?.daysUntilNextPeriod !== null
                      ? cycleSummary.daysUntilNextPeriod >= 0
                        ? `In ${cycleSummary.daysUntilNextPeriod} days`
                        : "Update cycle start date"
                      : "Set up cycle tracking"}
                  </small>
                </div>
              </div>
            </section>

            {/* QUICK MEDICINE LOOKUP */}
            <section className="quick-rx-bar">
              <div className="quick-rx-copy">
                <strong>Quick Medicine Lookup</strong>
                <span>
                  Search our clinical database for composition, uses, side
                  effects, and safety alerts.
                </span>
              </div>
              <form className="quick-rx-form" onSubmit={handleQuickRxSearch}>
                <input
                  type="text"
                  value={quickRxQuery}
                  onChange={(e) => setQuickRxQuery(e.target.value)}
                  placeholder="Search medicine (e.g. Paracetamol, Metformin, Omeprazole)..."
                />
                <button type="submit">Search Rx</button>
              </form>
            </section>

            {/* HEALTHCARE MODULES */}
            <section className="dashboard-section">
              <div className="section-title">
                <span>HEALTHCARE WORKSPACE</span>
                <h2>All Clinical &amp; Wellness Modules</h2>
                <p>
                  Select any tool below or use the top navigation bar to switch
                  between workflows seamlessly.
                </p>
              </div>

              <div className="feature-grid">
                <div className="feature-card">
                  <div className="feature-card-top">
                    <div className="feature-icon">📋</div>
                    <span className="feature-tag">
                      {reports.length} Saved
                    </span>
                  </div>
                  <div className="feature-content">
                    <h3>Medical Report Analysis</h3>
                    <p>
                      Upload lab or diagnostic PDFs to get structured,
                      easy-to-read findings, term explanations, and questions
                      for your doctor.
                    </p>
                    <button
                      type="button"
                      className="feature-btn"
                      onClick={() => navigateTo("reports")}
                    >
                      Open Medical Reports
                    </button>
                  </div>
                </div>

                <div className="feature-card">
                  <div className="feature-card-top">
                    <div className="feature-icon">💊</div>
                    <span className="feature-tag">PDF + Text + Directory</span>
                  </div>
                  <div className="feature-content">
                    <h3>Prescription &amp; Medicine Rx</h3>
                    <p>
                      Scan prescription PDFs, check typed medicine lists, or
                      browse the medicine encyclopedia for composition and
                      safety warnings.
                    </p>
                    <button
                      type="button"
                      className="feature-btn"
                      onClick={() => navigateTo("prescription")}
                    >
                      Open Rx Assistant
                    </button>
                  </div>
                </div>

                <div className="feature-card">
                  <div className="feature-card-top">
                    <div className="feature-icon">🍎</div>
                    <span className="feature-tag">
                      {todayCalories > 0 ? `${todayCalories} kcal today` : "Nutrition Lab"}
                    </span>
                  </div>
                  <div className="feature-content">
                    <h3>Food, Calories &amp; Meal Log</h3>
                    <p>
                      Calculate calories &amp; macros, verify portion
                      suitability for your BMI, track daily meals, and analyze
                      meal photos.
                    </p>
                    <button
                      type="button"
                      className="feature-btn"
                      onClick={() => navigateTo("food")}
                    >
                      Open Food Assistant
                    </button>
                  </div>
                </div>

                <div className="feature-card">
                  <div className="feature-card-top">
                    <div className="feature-icon">🥗</div>
                    <span className="feature-tag">Personalized</span>
                  </div>
                  <div className="feature-content">
                    <h3>Diet &amp; Health Guidance</h3>
                    <p>
                      View your calculated daily calorie target, macro balance,
                      and BMI-tailored nutrition and lifestyle recommendations.
                    </p>
                    <button
                      type="button"
                      className="feature-btn"
                      onClick={() => navigateTo("diet")}
                    >
                      View Diet Plan
                    </button>
                  </div>
                </div>

                <div className="feature-card">
                  <div className="feature-card-top">
                    <div className="feature-icon">📅</div>
                    <span className="feature-tag">Calendar + Phases</span>
                  </div>
                  <div className="feature-content">
                    <h3>Menstrual Cycle Tracker</h3>
                    <p>
                      Visualize cycle phases, fertile windows, and upcoming
                      period dates on an interactive calendar with symptom
                      notes.
                    </p>
                    <button
                      type="button"
                      className="feature-btn"
                      onClick={() => navigateTo("menstrual")}
                    >
                      Open Cycle Tracker
                    </button>
                  </div>
                </div>

                <div className="feature-card">
                  <div className="feature-card-top">
                    <div className="feature-icon">👤</div>
                    <span className="feature-tag">{completeness}% Complete</span>
                  </div>
                  <div className="feature-content">
                    <h3>Health Profile &amp; Medical ID</h3>
                    <p>
                      Update height, weight, blood group, contact details, and
                      print or review your personal Emergency Medical ID card.
                    </p>
                    <button
                      type="button"
                      className="feature-btn"
                      onClick={() => navigateTo("profile")}
                    >
                      Manage Health Profile
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* LOWER TWO-COLUMN ACTIVITY & SNAPSHOT */}
            <section className="dashboard-two-col">
              <div className="panel-card">
                <div className="panel-card-header">
                  <h3>Recent Medical Reports</h3>
                  <button
                    type="button"
                    className="panel-link-btn"
                    onClick={() => navigateTo("reports")}
                  >
                    View All →
                  </button>
                </div>

                {loadingDashboard ? (
                  <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>
                    Loading your medical reports...
                  </p>
                ) : reports.length === 0 ? (
                  <div className="profile-empty">
                    <div>
                      <h4>No medical reports uploaded</h4>
                      <p>
                        Upload a lab or imaging PDF to generate an educational
                        AI breakdown.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="feature-btn"
                      onClick={() => navigateTo("reports")}
                    >
                      Upload PDF
                    </button>
                  </div>
                ) : (
                  reports.slice(0, 4).map((report) => (
                    <div
                      className="recent-report-item"
                      key={report.id}
                      onClick={() => {
                        setSelectedReportId(report.id);
                        navigateTo("reports");
                      }}
                    >
                      <div className="recent-report-left">
                        <div className="recent-report-icon">📄</div>
                        <div className="recent-report-info">
                          <strong>{report.fileName || "Medical Report"}</strong>
                          <span>
                            {report.fileSize
                              ? `${(report.fileSize / 1024).toFixed(1)} KB`
                              : "PDF"}
                            {report.uploadedAt
                              ? ` • ${new Date(report.uploadedAt).toLocaleDateString()}`
                              : ""}
                          </span>
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 700,
                          color: "var(--brand-primary)",
                        }}
                      >
                        Open →
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="panel-card">
                <div className="panel-card-header">
                  <h3>Vitals &amp; Personal Snapshot</h3>
                  <button
                    type="button"
                    className="panel-link-btn"
                    onClick={() => navigateTo("profile")}
                  >
                    Edit →
                  </button>
                </div>

                {!profile ? (
                  <div className="profile-empty">
                    <div>
                      <h4>Profile not completed yet</h4>
                      <p>
                        Add height, weight, and DOB to unlock BMI and calorie
                        guidance.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="feature-btn"
                      onClick={() => navigateTo("profile")}
                    >
                      Complete Profile
                    </button>
                  </div>
                ) : (
                  <div className="snapshot-list">
                    <div className="snapshot-row">
                      <span>Height &amp; Weight</span>
                      <strong>
                        {profile.height ? `${profile.height} cm` : "--"} /{" "}
                        {profile.weight ? `${profile.weight} kg` : "--"}
                      </strong>
                    </div>
                    <div className="snapshot-row">
                      <span>Date of Birth</span>
                      <strong>{profile.dateOfBirth || "--"}</strong>
                    </div>
                    <div className="snapshot-row">
                      <span>Blood Group</span>
                      <strong>{profile.bloodGroup || "--"}</strong>
                    </div>
                    <div className="snapshot-row">
                      <span>Phone</span>
                      <strong>{profile.phone || "--"}</strong>
                    </div>
                    <div className="snapshot-row">
                      <span>Address</span>
                      <strong>{profile.address || "--"}</strong>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* SAFETY NOTICE */}
            <section className="dashboard-safety">
              <div className="dashboard-safety-icon">!</div>
              <div>
                <strong>Clinical &amp; Educational Safety Notice</strong>
                <p>
                  MediAssist AI provides educational explanations for medical
                  documents, medications, nutrition, and cycle tracking. It does
                  not establish a medical diagnosis or replace personalized care
                  from a licensed physician or pharmacist.
                </p>
              </div>
            </section>
          </main>
        )}
      </div>

      {/* FOOTER */}
      <footer className="dashboard-footer">
        <p>© 2026 MediAssist AI · Personal Health Portal</p>
        <p>Educational Healthcare Intelligence · Not a Substitute for Clinical Care</p>
      </footer>
    </div>
  );
}

export default App;
