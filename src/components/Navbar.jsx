import { FaUserCircle, FaSignOutAlt, FaBell } from "react-icons/fa"

const Navbar = () => {
  return (
    <div style={styles.navbar}>
      {/* LEFT BRAND */}
      <div style={styles.brand}>
        <div style={styles.logoWrap}>🍔</div>
        <div>
          <div style={styles.title}>Food App Admin</div>
          <div style={styles.subtitle}>Management Console</div>
        </div>
      </div>

      {/* RIGHT ACTIONS */}
      <div style={styles.right}>
        {/* Notification */}
        <div style={styles.bell}>
          <FaBell />
          <span style={styles.dot}></span>
        </div>

        {/* Profile */}
        <div style={styles.profile}>
          <FaUserCircle size={24} />
          <span>Admin</span>
        </div>

        {/* Logout */}
        <button
          style={styles.logout}
          onClick={() => {
            localStorage.clear()
            window.location.href = "/"
          }}
        >
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </div>
  )
}

const styles = {
  navbar: {
    height: "78px",
    display: "flex",
    alignItems: "center",
    padding: "0 36px",
    background:
      "linear-gradient(270deg, #0f9d58, #22c55e, #16a34a)",
    backgroundSize: "400% 400%",
    animation: "gradientMove 8s ease infinite",
    color: "#ffffff",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.25), inset 0 -1px 0 rgba(255,255,255,0.2)"
  },

  brand: {
    display: "flex",
    alignItems: "center",
    gap: "14px"
  },

  logoWrap: {
    width: "44px",
    height: "44px",
    borderRadius: "14px",
    background: "rgba(255,255,255,0.22)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
    boxShadow: "0 6px 18px rgba(0,0,0,0.25)"
  },

  title: {
    fontSize: "18px",
    fontWeight: 800,
    lineHeight: "1.1"
  },

  subtitle: {
    fontSize: "12px",
    opacity: 0.85
  },

  right: {
    marginLeft: "auto",
    display: "flex",
    alignItems: "center",
    gap: "18px"
  },

  bell: {
    position: "relative",
    fontSize: "20px",
    cursor: "pointer",
    padding: "10px",
    borderRadius: "50%",
    background: "rgba(255,255,255,0.2)",
    boxShadow: "0 4px 12px rgba(0,0,0,0.25)"
  },

  dot: {
    position: "absolute",
    top: "7px",
    right: "7px",
    width: "9px",
    height: "9px",
    background: "#ff3b3b",
    borderRadius: "50%",
    boxShadow: "0 0 8px rgba(255,59,59,0.8)"
  },

  profile: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 16px",
    borderRadius: "999px",
    background: "rgba(255,255,255,0.25)",
    fontWeight: 600,
    boxShadow: "0 6px 16px rgba(0,0,0,0.25)"
  },

  logout: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    border: "none",
    background: "#ffffff",
    color: "#0f9d58",
    padding: "8px 18px",
    borderRadius: "999px",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 6px 18px rgba(0,0,0,0.3)"
  }
}

export default Navbar
