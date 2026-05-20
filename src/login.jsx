import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email_or_phone: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
  `${import.meta.env.VITE_API_BASE_URL}/admin/login`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email_or_phone: formData.email_or_phone,
      password: formData.password,
    }),
  }
);

      const data = await response.json();

      if (!response.ok) {
        // FastAPI returns error details in 'detail'
        throw new Error(data.detail || "Login failed");
      }

      // Save token and role to localStorage
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("role", data.role);

      // Redirect to dashboard
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      {/* LEFT PANEL */}
      <div style={styles.left}>
        <h1 style={styles.logo}>🍔 Food App</h1>
        <p style={styles.tagline}>
          Manage restaurants, orders & approvals in one place
        </p>
      </div>

      {/* RIGHT PANEL */}
      <div style={styles.right}>
        <div style={styles.card}>
          <h3 style={styles.title}>Admin Login</h3>
          <p style={styles.subtitle}>Welcome back 👋</p>

          {error && <div style={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="email_or_phone"
              placeholder="Email or Phone"
              value={formData.email_or_phone}
              onChange={handleChange}
              style={styles.input}
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              style={styles.input}
              required
            />

            <button style={styles.button} disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <p style={styles.footer}>© 2026 Food App Admin</p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    height: "100vh",
    display: "flex",
    fontFamily: "Inter, sans-serif",
  },
  left: {
    flex: 1,
    background: "linear-gradient(135deg, #0f9d58, #16a34a)",
    color: "#fff",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    padding: "60px",
  },
  logo: {
    fontSize: "36px",
    fontWeight: 800,
    marginBottom: "16px",
  },
  tagline: {
    fontSize: "18px",
    maxWidth: "420px",
    opacity: 0.9,
  },
  right: {
    flex: 1,
    background: "#f9fafb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: "360px",
    background: "#fff",
    padding: "32px",
    borderRadius: "12px",
    boxShadow: "0 15px 40px rgba(0,0,0,0.12)",
  },
  title: {
    fontSize: "22px",
    fontWeight: 700,
    marginBottom: "6px",
    color: "#111827",
  },
  subtitle: {
    fontSize: "14px",
    color: "#6b7280",
    marginBottom: "22px",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    marginBottom: "16px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    fontSize: "14px",
  },
  button: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "none",
    background: "#0f9d58",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
    marginTop: "6px",
  },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "10px",
    borderRadius: "8px",
    fontSize: "14px",
    marginBottom: "16px",
  },
  footer: {
    marginTop: "22px",
    textAlign: "center",
    fontSize: "12px",
    color: "#9ca3af",
  },
};

export default Login;
