import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  FaHome,
  FaPlusCircle,
  FaCheckCircle,
  FaStore,
  FaShoppingBag,
  FaBars,
  FaTimes,
  FaClock,
  FaQuestionCircle,
  FaUtensils,
  FaBullhorn,
  FaMoneyBillWave,
  FaBug,FaSuitcaseRolling
} from "react-icons/fa";

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);

      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      {/* Mobile Top Bar */}
      {isMobile && (
        <div style={styles.mobileHeader}>
          <FaBars
            style={{ fontSize: 20, cursor: "pointer" }}
            onClick={() => setMobileOpen(true)}
          />
          <span style={{ fontWeight: 600 }}>Admin Panel</span>
        </div>
      )}

      {/* Overlay */}
      {isMobile && mobileOpen && (
        <div style={styles.overlay} onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <div
        style={{
          ...styles.sidebar,
          width: collapsed ? "80px" : "260px",
          left: isMobile ? (mobileOpen ? "0" : "-260px") : "0",
          position: isMobile ? "fixed" : "relative"
        }}
      >
        {/* Header */}
        <div style={styles.header}>
          {!collapsed && <span style={styles.logo}>Admin Panel</span>}

          {isMobile ? (
            <FaTimes
              style={styles.toggle}
              onClick={() => setMobileOpen(false)}
            />
          ) : (
            <FaBars
              style={styles.toggle}
              onClick={() => setCollapsed(!collapsed)}
            />
          )}
        </div>

        {/* Menu Items */}

        <SideItem
          to="/dashboard"
          icon={<FaHome />}
          text="Dashboard"
          collapsed={collapsed}
        />

        <SideItem
          to="/add-type"
          icon={<FaPlusCircle />}
          text="Add Type"
          collapsed={collapsed}
        />

        <SideItem
          to="/restaurant"
          icon={<FaStore />}
          text="Pending Shops"
          collapsed={collapsed}
        />

        <SideItem
          to="/orders"
          icon={<FaShoppingBag />}
          text="Orders"
          collapsed={collapsed}
        />

        <SideItem
          to="/timing"
          icon={<FaClock />}
          text="Timing"
          collapsed={collapsed}
        />

        <SideItem
          to="/approval"
          icon={<FaCheckCircle />}
          text="Approved Shops"
          collapsed={collapsed}
        />
        <SideItem
          to="/menus"
          icon={<FaUtensils />}
          text="Menus Details"
          collapsed={collapsed}
        />
         <SideItem
  to="/TravelMenuDetails"
  icon={<FaSuitcaseRolling />}
  text="Travel Menu Details"
  collapsed={collapsed}
/>
        <SideItem
          to="/faqs"
          icon={<FaQuestionCircle />}
          text="FAQ"
          collapsed={collapsed}
        />
         <SideItem
  to="/ads"
  icon={<FaBullhorn />}
  text="Ad Creations"
  collapsed={collapsed}
/>
 <SideItem
  to="/payment-report"
  icon={<FaMoneyBillWave />}
  text="Payment Report"
  collapsed={collapsed}
/>
 <SideItem
  to="/ClaimRequest"
  icon={<FaMoneyBillWave />}
  text="Claim Request"
  collapsed={collapsed}
/>
 <SideItem
  to="/WalletReport"
  icon={<FaMoneyBillWave />}
  text="Wallet Report"
  collapsed={collapsed}
/>
 <SideItem
  to="/IssuePage"
  icon={<FaBug />}
  text="Issue Management"
  collapsed={collapsed}
/>

      </div>
    </>
  );
};

const SideItem = ({ to, icon, text, collapsed }) => (
  <NavLink
    to={to}
    style={({ isActive }) => ({
      ...styles.link,
      justifyContent: collapsed ? "center" : "flex-start",
      background: isActive
        ? "linear-gradient(90deg, #2ecc71, #0f9d58)"
        : "transparent",
      boxShadow: isActive
        ? "0 4px 14px rgba(0,0,0,0.25)"
        : "none"
    })}
  >
    <span style={styles.icon}>{icon}</span>
    {!collapsed && <span>{text}</span>}
  </NavLink>
);

const styles = {
  sidebar: {
    height: "100vh",              // full screen
    background: "linear-gradient(180deg, #0b5d3b, #043927)",
    color: "#fff",
    transition: "all 0.3s ease",
    overflowY: "auto",            // ✅ IMPORTANT (scroll)
    overflowX: "hidden",
    zIndex: 1000
  },

  mobileHeader: {
    height: "60px",
    background: "linear-gradient(90deg, #0b5d3b, #043927)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    padding: "0 16px",
    gap: "15px"
  },

  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.5)",
    zIndex: 999
  },

  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 18px",
    borderBottom: "1px solid rgba(255,255,255,0.15)",
    position: "sticky",   // ✅ stays fixed
    top: 0,
    background: "#0b5d3b",
    zIndex: 10
  },

  logo: {
    fontSize: "18px",
    fontWeight: 700
  },

  toggle: {
    fontSize: "18px",
    cursor: "pointer"
  },

  link: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "12px 16px",
    margin: "8px 12px",
    borderRadius: "12px",
    color: "#fff",
    textDecoration: "none",
    transition: "all 0.3s ease",
    fontSize: "15px"
  },

  icon: {
    fontSize: "18px"
  }
};
export default Sidebar;