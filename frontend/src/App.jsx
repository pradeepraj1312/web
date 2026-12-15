import { useEffect, useState } from "react";
import "./App.css";

import Profile from "./Profile";
import MedicalReports from "./MedicalReports";
import Prescription from "./Prescription";
import Food from "./Food.jsx";
import Menstrual from "./Menstrual.jsx";
import Diet from "./Diet.jsx";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("mediassist_token")
  );

  const [showDiet, setShowDiet] = useState(false);
  const openDiet = () => {
  setShowProfile(false);
  setShowReports(false);
  setShowPrescription(false);
  setShowFood(false);
  setShowMenstrual(false);
  setShowDiet(true);

  setError("");
  setSuccess("");
};

  const [showMenstrual, setShowMenstrual] =
  useState(false);
  const openMenstrual = () => {
  setShowProfile(false);
  setShowReports(false);
  setShowPrescription(false);
  setShowFood(false);
  setShowMenstrual(true);

  setError("");
  setSuccess("");
};

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("mediassist_user");

    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [isRegistering, setIsRegistering] = useState(false);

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

  const [loadingDashboard, setLoadingDashboard] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showProfile, setShowProfile] = useState(false);
  const [showReports, setShowReports] = useState(false);
  const [showPrescription, setShowPrescription] = useState(false);
  const [showFood, setShowFood] = useState(false);

  /*
   * ---------------------------------------------------------
   * LOAD DASHBOARD DATA
   * ---------------------------------------------------------
   */

  useEffect(() => {
    if (token) {
      loadDashboardData();
    }
  }, [token]);

  const loadDashboardData = async () => {
    setLoadingDashboard(true);

    try {
      await Promise.all([
        loadProfile(),
        loadReports(),
      ]);
    } catch (error) {
      console.error("Dashboard loading error:", error);
    } finally {
      setLoadingDashboard(false);
    }
  };

  /*
   * ---------------------------------------------------------
   * LOAD PROFILE
   * ---------------------------------------------------------
   */

  const loadProfile = async () => {
    const currentToken =
      localStorage.getItem("mediassist_token");

    if (!currentToken) {
      return;
    }

    try {
      const response = await fetch(
        "/api/patient/profile",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        setShowFood(false);
        setShowMenstrual(false);
        setShowDiet(false);
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      } else {
        setProfile(null);
      }
    } catch (error) {
      console.error("Profile loading error:", error);
    }
  };

  /*
   * ---------------------------------------------------------
   * LOAD MEDICAL REPORTS
   * ---------------------------------------------------------
   */

  const loadReports = async () => {
    const currentToken =
      localStorage.getItem("mediassist_token");

    if (!currentToken) {
      return;
    }

    try {
      const response = await fetch(
        "/api/patient/reports",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        setShowFood(false);
        setShowMenstrual(false);
        setShowDiet(false);
        return;
      }

      if (response.ok) {
        const data = await response.json();

        if (Array.isArray(data)) {
          setReports(data);
        } else {
          setReports([]);
        }
      } else {
        setReports([]);
      }
    } catch (error) {
      console.error("Reports loading error:", error);
      setReports([]);
    }
  };

  /*
   * ---------------------------------------------------------
   * LOGIN FORM
   * ---------------------------------------------------------
   */

  const handleLoginChange = (event) => {
    const { name, value } = event.target;

    setLoginForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /*
   * ---------------------------------------------------------
   * REGISTER FORM
   * ---------------------------------------------------------
   */

  const handleRegisterChange = (event) => {
    const { name, value } = event.target;

    setRegisterForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /*
   * ---------------------------------------------------------
   * LOGIN
   * ---------------------------------------------------------
   */

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!loginForm.email || !loginForm.password) {
      setError(
        "Please enter your email and password."
      );
      return;
    }

    try {
      const response = await fetch(
        "/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: loginForm.email,
            password: loginForm.password,
          }),
        }
      );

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
            : data.message ||
              "Invalid email or password."
        );
      }

      /*
       * Your backend may return token,
       * jwtToken, or accessToken.
       */

      const receivedToken =
        data.token ||
        data.jwtToken ||
        data.accessToken;

      if (!receivedToken) {
        throw new Error(
          "Login succeeded, but no JWT token was returned by the server."
        );
      }

      const receivedUser =
        data.user || {
          email: loginForm.email,
        };

      localStorage.setItem(
        "mediassist_token",
        receivedToken
      );

      localStorage.setItem(
        "mediassist_user",
        JSON.stringify(receivedUser)
      );

      setToken(receivedToken);
      setUser(receivedUser);

      setLoginForm({
        email: "",
        password: "",
      });

      setSuccess("Login successful.");
    } catch (error) {
      setError(
        error.message || "Login failed."
      );
    }
  };

  /*
   * ---------------------------------------------------------
   * REGISTER
   * ---------------------------------------------------------
   */

  const handleRegister = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !registerForm.fullName ||
      !registerForm.email ||
      !registerForm.password
    ) {
      setError(
        "Please fill in all registration fields."
      );
      return;
    }

    try {
      const response = await fetch(
        "/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: registerForm.fullName,
            email: registerForm.email,
            password: registerForm.password,
          }),
        }
      );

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
            : data.message ||
              "Registration failed."
        );
      }

      setSuccess(
        "Registration successful. Please log in."
      );

      setRegisterForm({
        fullName: "",
        email: "",
        password: "",
      });

      setIsRegistering(false);
    } catch (error) {
      setError(
        error.message || "Registration failed."
      );
    }
  };

  /*
   * ---------------------------------------------------------
   * LOGOUT
   * ---------------------------------------------------------
   */

  const handleLogout = () => {
    localStorage.removeItem("mediassist_token");
    localStorage.removeItem("mediassist_user");

    setToken(null);
    setUser(null);
    setProfile(null);
    setReports([]);

    setShowProfile(false);
    setShowReports(false);
    setShowPrescription(false);
    setShowFood(false);

    setError("");
    setSuccess("");
  };

  /*
   * ---------------------------------------------------------
   * NAVIGATION
   * ---------------------------------------------------------
   */

const openDashboard = () => {
  setShowProfile(false);
  setShowReports(false);
  setShowPrescription(false);
  setShowFood(false);
  setShowMenstrual(false);
  setShowDiet(false);

  setError("");
  setSuccess("");
};

  const openProfile = () => {
    setShowProfile(true);
    setShowReports(false);
    setShowPrescription(false);

    setError("");
    setSuccess("");
  };

  const openReports = () => {
    setShowProfile(false);
    setShowReports(true);
    setShowPrescription(false);

    setError("");
    setSuccess("");
  };

  const openPrescription = () => {
    setShowProfile(false);
    setShowReports(false);
    setShowPrescription(true);

    setError("");
    setSuccess("");
  };
  const openFood = () => {
  setShowProfile(false);
  setShowReports(false);
  setShowPrescription(false);
  setShowFood(true);

  setError("");
  setSuccess("");
};

  /*
   * ---------------------------------------------------------
   * BMI CALCULATION
   * ---------------------------------------------------------
   */

  const calculateBMI = () => {
    if (!profile) {
      return null;
    }

    const height = Number(profile.height);
    const weight = Number(profile.weight);

    if (
      !height ||
      !weight ||
      height <= 0 ||
      weight <= 0
    ) {
      return null;
    }

    const heightInMeters = height / 100;

    return weight /
      (heightInMeters * heightInMeters);
  };

  const bmi = calculateBMI();

  const getBMICategory = (value) => {
    if (value === null || value === undefined) {
      return "Not available";
    }

    if (value < 18.5) {
      return "Underweight";
    }

    if (value < 25) {
      return "Normal weight";
    }

    if (value < 30) {
      return "Overweight";
    }

    return "Obesity";
  };

  /*
   * ---------------------------------------------------------
   * AUTHENTICATION PAGE
   * ---------------------------------------------------------
   */

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">

          <div className="auth-logo">
            <div className="auth-logo-icon">
              +
            </div>

            <div>
              <h1>MediAssist AI</h1>

              <p>
                Intelligent Healthcare Assistant
              </p>
            </div>
          </div>

          {!isRegistering ? (
            <>
              <div className="auth-heading">
                <h2>Welcome Back</h2>

                <p>
                  Sign in to access your health dashboard.
                </p>
              </div>

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              {success && (
                <div className="success-message">
                  {success}
                </div>
              )}

              <form
                onSubmit={handleLogin}
                className="auth-form"
              >
                <div className="form-group">
                  <label>
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={loginForm.email}
                    onChange={handleLoginChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Password
                  </label>

                  <input
                    type="password"
                    name="password"
                    value={loginForm.password}
                    onChange={handleLoginChange}
                    placeholder="Enter your password"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="primary-btn"
                >
                  Login
                </button>
              </form>

              <div className="auth-switch">
                <span>
                  Don't have an account?
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setIsRegistering(true);
                    setError("");
                    setSuccess("");
                  }}
                >
                  Create Account
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="auth-heading">
                <h2>Create Account</h2>

                <p>
                  Register for your MediAssist AI account.
                </p>
              </div>

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              {success && (
                <div className="success-message">
                  {success}
                </div>
              )}

              <form
                onSubmit={handleRegister}
                className="auth-form"
              >
                <div className="form-group">
                  <label>
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="fullName"
                    value={registerForm.fullName}
                    onChange={handleRegisterChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={registerForm.email}
                    onChange={handleRegisterChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Password
                  </label>

                  <input
                    type="password"
                    name="password"
                    value={registerForm.password}
                    onChange={handleRegisterChange}
                    placeholder="Create a password"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="primary-btn"
                >
                  Create Account
                </button>
              </form>

              <div className="auth-switch">
                <span>
                  Already have an account?
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setIsRegistering(false);
                    setError("");
                    setSuccess("");
                  }}
                >
                  Login
                </button>
              </div>
            </>
          )}

          <div className="auth-footer">
            <p>
              MediAssist AI provides educational
              health information and does not replace
              professional medical advice.
            </p>
          </div>
        </div>
      </div>
    );
  }

  /*
   * ---------------------------------------------------------
   * PROFILE PAGE
   * ---------------------------------------------------------
   */

  if (showProfile) {
    return (
      <Profile
        onBack={() => {
          openDashboard();
          loadProfile();
        }}
      />
    );
  }

  /*
   * ---------------------------------------------------------
   * MEDICAL REPORTS PAGE
   * ---------------------------------------------------------
   */

  if (showReports) {
    return (
      <MedicalReports
        onBack={() => {
          openDashboard();
          loadReports();
        }}
      />
    );
  }

  /*
   * ---------------------------------------------------------
   * PRESCRIPTION PAGE
   * ---------------------------------------------------------
   */

  if (showPrescription) {
    return (
      <Prescription
        onBack={() => {
          openDashboard();
        }}
      />
    );
  }
  if (showFood) {
  return (
 <Food
  onBack={() => {
    openDashboard();
  }}
  onLogout={handleLogout}
/>
  );
}
if (showMenstrual) {
  return (
    <Menstrual
      onBack={() => {
        openDashboard();
      }}
      onLogout={handleLogout}
    />
  );
}
if (showDiet) {
  return (
    <Diet
      onBack={() => {
        openDashboard();
      }}
      onLogout={handleLogout}
    />
  );
}

  /*
   * ---------------------------------------------------------
   * DASHBOARD
   * ---------------------------------------------------------
   */

  const displayName =
    profile?.fullName ||
    user?.fullName ||
    user?.name ||
    user?.email ||
    "Patient";

  return (
    <div className="dashboard-page">

      {/* -------------------------------------------------
          TOP BAR
      ------------------------------------------------- */}

      <header className="dashboard-topbar">

        <div
          className="brand-area"
          onClick={openDashboard}
          style={{ cursor: "pointer" }}
        >
          <div className="brand-icon">
            +
          </div>

          <div>
            <h1>MediAssist AI</h1>

            <span>
              Healthcare Assistant
            </span>
          </div>
        </div>

        <div className="topbar-right">

          <div className="user-info">
            <div className="user-avatar">
              {displayName
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <strong>
                {displayName}
              </strong>

              <span>
                Patient
              </span>
            </div>
          </div>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

      </header>

      {/* -------------------------------------------------
          MAIN CONTENT
      ------------------------------------------------- */}

      <main className="dashboard-container">

        <section className="dashboard-welcome">

          <div>
            <span className="dashboard-badge">
              PATIENT DASHBOARD
            </span>

            <h2>
              Welcome, {displayName}
            </h2>

            <p>
              Manage your health information,
              medical reports and healthcare tools
              from one place.
            </p>
          </div>

          <button
            className="profile-btn"
            onClick={openProfile}
          >
            View Profile
          </button>

        </section>

        {error && (
          <div className="error-message dashboard-message">
            {error}
          </div>
        )}

        {success && (
          <div className="success-message dashboard-message">
            {success}
          </div>
        )}

        {/* -------------------------------------------------
            QUICK STATS
        ------------------------------------------------- */}

        <section className="stats-grid">

          <div className="stat-card">

            <div className="stat-icon">
              ⚕
            </div>

            <div>
              <span>
                BMI
              </span>

              <strong>
                {bmi
                  ? bmi.toFixed(2)
                  : "--"}
              </strong>

              <small>
                {getBMICategory(bmi)}
              </small>
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon">
              ⚖
            </div>

            <div>
              <span>
                Weight
              </span>

              <strong>
                {profile?.weight
                  ? `${profile.weight} kg`
                  : "--"}
              </strong>

              <small>
                Current weight
              </small>
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon">
              ↕
            </div>

            <div>
              <span>
                Height
              </span>

              <strong>
                {profile?.height
                  ? `${profile.height} cm`
                  : "--"}
              </strong>

              <small>
                Current height
              </small>
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon">
              📄
            </div>

            <div>
              <span>
                Medical Reports
              </span>

              <strong>
                {reports.length}
              </strong>

              <small>
                Uploaded reports
              </small>
            </div>

          </div>

        </section>

        {/* -------------------------------------------------
            MAIN FEATURE CARDS
        ------------------------------------------------- */}

        <section className="dashboard-section">

          <div className="section-title">

            <span>
              HEALTHCARE TOOLS
            </span>

            <h2>
              What would you like to do?
            </h2>

            <p>
              Access MediAssist AI healthcare
              features from the dashboard.
            </p>

          </div>

          <div className="feature-grid">

            {/* MEDICAL REPORT */}

            <div className="feature-card">

              <div className="feature-icon">
                📋
              </div>

              <div className="feature-content">

                <h3>
                  Medical Reports
                </h3>

                <p>
                  Upload medical reports and receive
                  an educational AI explanation of
                  the information in the report.
                </p>

                <button
                  className="feature-btn"
                  onClick={openReports}
                >
                  Open Medical Reports
                </button>

              </div>
            </div>

            {/* PRESCRIPTION */}

            <div className="feature-card">

              <div className="feature-icon">
                💊
              </div>

              <div className="feature-content">

                <h3>
                  Prescription Analysis
                </h3>

                <p>
                  Upload a prescription PDF to identify
                  medicines and view their composition,
                  uses and safety information.
                </p>

                <button
                  className="feature-btn"
                  onClick={openPrescription}
                >
                  Analyze Prescription
                </button>

              </div>
            </div>

            {/* FOOD */}

            <div className="feature-card">

              <div className="feature-icon">
                🍎
              </div>

              <div className="feature-content">

                <h3>
                  Food & Calories
                </h3>

                <p>
                  Calculate approximate food calories,
                  check food suitability and explore
                  personalized calorie guidance.
                </p>

               <button
                    className="feature-btn"
                    onClick={openFood}
                  >
                    Open Food Assistant
                </button>

              </div>
            </div>

            {/* MENSTRUAL */}

            <div className="feature-card">

              <div className="feature-icon">
                📅
              </div>

              <div className="feature-content">

                <h3>
                  Menstrual Tracking
                </h3>

                <p>
                  Track menstrual cycle information,
                  expected dates and reminders.
                </p>

                <button
                  className="feature-btn"
                  onClick={openMenstrual}
                >
                  Track Menstrual Cycle
                </button>

              </div>
            </div>

            {/* DIET */}

            <div className="feature-card">

              <div className="feature-icon">
                🥗
              </div>

              <div className="feature-content">

                <h3>
                  Diet Guidance
                </h3>

                <p>
                  Get health-oriented food guidance
                  based on your profile and available
                  health information.
                </p>

               <button
  className="feature-btn"
  onClick={openDiet}
>
  View Diet Guidance
</button>

              </div>
            </div>

            {/* HEALTH PROFILE */}

            <div className="feature-card">

              <div className="feature-icon">
                👤
              </div>

              <div className="feature-content">

                <h3>
                  Health Profile
                </h3>

                <p>
                  Manage your personal information,
                  height, weight, blood group,
                  address and emergency contact.
                </p>

                <button
                  className="feature-btn"
                  onClick={openProfile}
                >
                  Manage Profile
                </button>

              </div>
            </div>

          </div>

        </section>

        {/* -------------------------------------------------
            PROFILE SUMMARY
        ------------------------------------------------- */}

        <section className="dashboard-section">

          <div className="section-title">

            <span>
              YOUR INFORMATION
            </span>

            <h2>
              Health Profile Summary
            </h2>

          </div>

          {loadingDashboard ? (
            <div className="dashboard-loading">
              Loading your health information...
            </div>
          ) : profile ? (
            <div className="profile-summary-grid">

              <div className="summary-item">
                <span>Full Name</span>
                <strong>
                  {profile.fullName || "--"}
                </strong>
              </div>

              <div className="summary-item">
                <span>Date of Birth</span>
                <strong>
                  {profile.dateOfBirth || "--"}
                </strong>
              </div>

              <div className="summary-item">
                <span>Gender</span>
                <strong>
                  {profile.gender || "--"}
                </strong>
              </div>

              <div className="summary-item">
                <span>Blood Group</span>
                <strong>
                  {profile.bloodGroup || "--"}
                </strong>
              </div>

              <div className="summary-item">
                <span>Phone</span>
                <strong>
                  {profile.phone || "--"}
                </strong>
              </div>

              <div className="summary-item">
                <span>Emergency Contact</span>
                <strong>
                  {profile.emergencyContact || "--"}
                </strong>
              </div>

            </div>
          ) : (
            <div className="profile-empty">

              <div>
                <h3>
                  Your health profile is not completed yet.
                </h3>

                <p>
                  Add your basic health information to
                  enable personalized features.
                </p>
              </div>

              <button
                className="feature-btn"
                onClick={openProfile}
              >
                Complete Profile
              </button>

            </div>
          )}

        </section>

        {/* -------------------------------------------------
            REPORT SUMMARY
        ------------------------------------------------- */}

        <section className="dashboard-section">

          <div className="section-title">

            <span>
              MEDICAL DOCUMENTS
            </span>

            <h2>
              Recent Medical Reports
            </h2>

          </div>

          {reports.length === 0 ? (
            <div className="profile-empty">

              <div>
                <h3>
                  No medical reports uploaded.
                </h3>

                <p>
                  Upload a PDF medical report to start
                  using the AI report analysis feature.
                </p>
              </div>

              <button
                className="feature-btn"
                onClick={openReports}
              >
                Upload Report
              </button>

            </div>
          ) : (
            <div className="recent-reports">

              {reports
                .slice(0, 3)
                .map((report) => (
                  <div
                    className="recent-report-item"
                    key={report.id}
                  >

                    <div className="recent-report-icon">
                      📄
                    </div>

                    <div className="recent-report-info">

                      <strong>
                        {report.fileName ||
                          "Medical Report"}
                      </strong>

                      <span>
                        {report.fileType ||
                          "PDF"}
                        {" • "}
                        {report.fileSize
                          ? `${(
                              report.fileSize / 1024
                            ).toFixed(1)} KB`
                          : "Unknown size"}
                      </span>

                    </div>

                  </div>
                ))}

              <button
                className="feature-btn"
                onClick={openReports}
              >
                View All Reports
              </button>

            </div>
          )}

        </section>

        {/* -------------------------------------------------
            SAFETY NOTICE
        ------------------------------------------------- */}

        <section className="dashboard-safety">

          <div className="dashboard-safety-icon">
            !
          </div>

          <div>
            <strong>
              Health Information Notice
            </strong>

            <p>
              MediAssist AI provides educational
              information to help you understand
              health-related documents and data.
              It does not provide a medical diagnosis
              and does not replace advice from a
              qualified healthcare professional.
            </p>
          </div>

        </section>

      </main>

      {/* -------------------------------------------------
          FOOTER
      ------------------------------------------------- */}

      <footer className="dashboard-footer">

        <p>
          © 2026 MediAssist AI
        </p>

        <p>
          Intelligent Healthcare Assistance
        </p>

      </footer>

    </div>
  );
}

export default App;