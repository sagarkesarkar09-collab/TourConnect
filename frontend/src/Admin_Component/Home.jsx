/* eslint-disable no-unused-vars */
/* eslint-disable no-useless-assignment */

import React, { useState } from "react";
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";

const adminMenu = [
  { label: "Dashboard", path: "/admin", icon: "bi-grid-1x2-fill", end: true },
  { label: "Users", path: "/admin/users", icon: "bi-people-fill" },
  { label: "Tourists", path: "/admin/tourists", icon: "bi-person-walking" },
  { label: "Guides", path: "/admin/guides", icon: "bi-person-badge-fill" },
  { label: "Hotels", path: "/admin/hotels", icon: "bi-buildings-fill" },
  { label: "Bookings", path: "/admin/bookings", icon: "bi-calendar-check-fill" },
  { label: "Tour Packages", path: "/admin/tour-packages", icon: "bi-backpack-fill" },
  { label: "Destinations", path: "/admin/destinations", icon: "bi-geo-alt-fill" },
  { label: "Payments", path: "/admin/payments", icon: "bi-credit-card-fill" },
  { label: "Reviews", path: "/admin/reviews", icon: "bi-star-fill" },
];

const ownerMenu = [
  { label: "Dashboard", path: "/hotel-owner", icon: "bi-grid-1x2-fill", end: true },
  { label: "My Hotels", path: "/hotel-owner/hotels", icon: "bi-buildings-fill" },
  { label: "My Rooms", path: "/hotel-owner/rooms", icon: "bi-door-open-fill" },
  { label: "Hotel Bookings", path: "/hotel-owner/bookings", icon: "bi-calendar-check-fill" },
  { label: "My Profile", path: "/hotel-owner/profile", icon: "bi-person-circle" },
];

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  let storedUser = {};

  try {
    storedUser = JSON.parse(localStorage.getItem("userData") || "{}");
  } catch {
    storedUser = {};
  }

  const role = String(
    localStorage.getItem("role") ||
      localStorage.getItem("userRole") ||
      storedUser.role ||
      ""
  )
    .replace(/"/g, "")
    .toUpperCase();

  const isAdmin = role === "ADMIN";
  const isOwner = role === "HOTEL_OWNER";

  const menu = isAdmin ? adminMenu : isOwner ? ownerMenu : [];

  const currentItem =
    menu.find((item) =>
      item.end
        ? location.pathname === item.path
        : location.pathname === item.path ||
          location.pathname.startsWith(`${item.path}/`)
    ) || menu[0];

  const logout = () => {
    localStorage.removeItem("role");
    localStorage.removeItem("userRole");
    localStorage.removeItem("token");
    localStorage.removeItem("id");
    localStorage.removeItem("userData");

    navigate("/login", { replace: true });
  };

  if (!isAdmin && !isOwner) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: "24px",
          background: "#f4f7fc",
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "430px",
            padding: "40px 28px",
            textAlign: "center",
            background: "#ffffff",
            border: "1px solid #e7ecf4",
            borderRadius: "22px",
            boxShadow: "0 15px 50px rgba(25,42,75,.08)",
          }}
        >
          <div
            style={{
              width: "76px",
              height: "76px",
              margin: "0 auto 20px",
              display: "grid",
              placeItems: "center",
              background: "#eef2ff",
              color: "#4058d6",
              borderRadius: "22px",
              fontSize: "32px",
            }}
          >
            <i className="bi bi-shield-lock-fill" />
          </div>

          <h2 style={{ fontWeight: 800, color: "#202d46" }}>
            Login required
          </h2>

          <p style={{ color: "#77839a", margin: "12px 0 24px" }}>
            Sign in with your Admin or Hotel Owner account to continue.
          </p>

          <button
            type="button"
            onClick={() => navigate("/login")}
            style={{
              border: 0,
              padding: "12px 24px",
              color: "#ffffff",
              background: "#4058d6",
              borderRadius: "10px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        :root {
          --hc-primary: #465de0;
          --hc-primary-dark: #3549c2;
          --hc-text: #202c43;
          --hc-muted: #8490a5;
          --hc-border: #e9edf5;
          --hc-sidebar: #17233d;
        }

        .hc-shell, .hc-shell * {
          box-sizing: border-box;
        }

        .hc-shell {
          min-height: 100vh;
          background: #f5f7fc;
          color: var(--hc-text);
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        .hc-sidebar {
          position: fixed;
          inset: 0 auto 0 0;
          width: 258px;
          display: flex;
          flex-direction: column;
          background: var(--hc-sidebar);
          color: #fff;
          z-index: 1050;
          transition: transform .25s ease;
          box-shadow: 8px 0 30px rgba(17,30,54,.06);
          overflow-y: auto;
        }

        .hc-brand {
          min-height: 88px;
          padding: 22px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid rgba(255,255,255,.08);
        }

        .hc-brand-icon {
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          color: white;
          font-size: 22px;
          border-radius: 14px;
          background: linear-gradient(135deg,#6378ff,#394dcc);
        }

        .hc-brand-name {
          display: block;
          font-size: 17px;
          font-weight: 800;
          letter-spacing: -.3px;
        }

        .hc-brand-caption {
          display: block;
          color: #9ca9c2;
          font-size: 11px;
          margin-top: 3px;
        }

        .hc-sidebar-close {
          display: none;
          margin-left: auto;
          border: 0;
          background: transparent;
          color: white;
          font-size: 20px;
          cursor: pointer;
        }

        .hc-section-label {
          padding: 27px 22px 12px;
          color: #7f8eaa;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .hc-nav {
          padding: 0 12px 12px;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .hc-nav-link {
          position: relative;
          display: flex;
          align-items: center;
          gap: 13px;
          min-height: 43px;
          padding: 0 14px;
          border-radius: 11px;
          color: #aeb9cf;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          transition: background .2s ease, color .2s ease;
        }

        .hc-nav-link i {
          width: 20px;
          font-size: 17px;
          text-align: center;
        }

        .hc-nav-link:hover {
          background: rgba(255,255,255,.06);
          color: white;
        }

        .hc-nav-link.active {
          background: linear-gradient(100deg,#4b61e3,#394fc6);
          color: white;
          box-shadow: 0 7px 18px rgba(49,68,181,.22);
        }

        .hc-nav-link.active::after {
          content: "";
          position: absolute;
          right: 11px;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #a8f2d0;
        }

        .hc-sidebar-bottom {
          margin-top: auto;
          padding: 16px 14px 20px;
          border-top: 1px solid rgba(255,255,255,.08);
          flex-shrink: 0;
        }

        .hc-profile {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 10px 8px 16px;
        }

        .hc-avatar {
          width: 39px;
          height: 39px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: #34456b;
          color: #dbe4ff;
          font-size: 19px;
        }

        .hc-profile-name {
          display: block;
          font-size: 12px;
          font-weight: 750;
          color: #fff;
        }

        .hc-profile-role {
          display: block;
          margin-top: 4px;
          font-size: 10px;
          color: #98a7c2;
        }

        .hc-logout {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 11px;
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 10px;
          padding: 11px 13px;
          background: transparent;
          color: #c0cbe0;
          font-size: 12px;
          font-weight: 650;
          text-align: left;
          cursor: pointer;
          transition: background .2s ease, color .2s ease;
        }

        .hc-logout:hover {
          background: rgba(255,255,255,.07);
          color: white;
        }

        .hc-main {
          min-height: 100vh;
          margin-left: 258px;
          display: flex;
          flex-direction: column;
        }

        .hc-topbar {
          position: sticky;
          top: 0;
          z-index: 100;
          min-height: 78px;
          padding: 0 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          background: rgba(255,255,255,.94);
          border-bottom: 1px solid var(--hc-border);
          backdrop-filter: blur(14px);
        }

        .hc-topbar-left {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .hc-mobile-menu {
          display: none;
          border: 1px solid var(--hc-border);
          background: white;
          border-radius: 10px;
          padding: 8px 11px;
          font-size: 20px;
          color: var(--hc-text);
          cursor: pointer;
        }

        .hc-eyebrow {
          display: block;
          font-size: 10px;
          letter-spacing: 1.3px;
          font-weight: 800;
          color: var(--hc-primary);
          text-transform: uppercase;
        }

        .hc-page-title {
          display: block;
          margin-top: 3px;
          font-size: 18px;
          font-weight: 800;
          letter-spacing: -.3px;
        }

        .hc-topbar-right {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-wrap: wrap;
        }

        .hc-role-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border: 1px solid #e1e7ff;
          border-radius: 25px;
          padding: 8px 12px;
          background: #f3f5ff;
          color: #4055c7;
          font-size: 11px;
          font-weight: 750;
        }

        .hc-home-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 13px;
          border: 1px solid var(--hc-border);
          border-radius: 10px;
          background: #fff;
          color: #4c5870;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: border-color .2s ease, color .2s ease, background .2s ease;
        }

        .hc-home-button:hover {
          border-color: #cbd4ff;
          color: var(--hc-primary);
          background: #f9faff;
        }

        .hc-page {
          flex: 1;
          width: 100%;
          max-width: 1700px;
          margin: 0 auto;
          padding: 28px 30px 36px;
        }

        .hc-breadcrumb {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #97a1b3;
          font-size: 11px;
          margin-bottom: 20px;
        }

        .hc-breadcrumb strong {
          color: #52617b;
          font-weight: 700;
        }

        .hc-page-footer {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-top: 28px;
          color: #98a2b3;
          font-size: 10px;
        }

        .hc-backdrop {
          display: none;
        }

        @media (max-width: 1050px) {
          .hc-sidebar {
            transform: translateX(-100%);
          }

          .hc-sidebar.hc-sidebar-open {
            transform: translateX(0);
          }

          .hc-main {
            margin-left: 0;
          }

          .hc-mobile-menu,
          .hc-sidebar-close {
            display: inline-grid;
            place-items: center;
          }

          .hc-backdrop {
            display: block;
            position: fixed;
            inset: 0;
            z-index: 1040;
            border: 0;
            background: rgba(10,20,40,.48);
          }
        }

        @media (max-width: 600px) {
          .hc-topbar {
            padding: 0 12px;
            min-height: 70px;
          }

          .hc-topbar-right {
            gap: 6px;
          }

          .hc-page {
            padding: 20px 14px 28px;
          }

          .hc-page-title {
            font-size: 15px;
          }

          .hc-role-badge {
            display: none;
          }

          .hc-home-button {
            padding: 9px 10px;
          }

          .hc-home-button span {
            display: none;
          }

          .hc-page-footer {
            flex-direction: column;
          }
        }
      `}</style>

      <div className="hc-shell">
        {sidebarOpen && (
          <button
            type="button"
            className="hc-backdrop"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* SIDEBAR */}
        <aside
          className={`hc-sidebar ${
            sidebarOpen ? "hc-sidebar-open" : ""
          }`}
        >
          <div className="hc-brand">
            <span className="hc-brand-icon">
              <i className="bi bi-globe-americas" />
            </span>

            <span>
              <span className="hc-brand-name">TourConnect</span>
              <span className="hc-brand-caption">
                {isAdmin
                  ? "ADMINISTRATION PORTAL"
                  : "HOTEL PARTNER PORTAL"}
              </span>
            </span>

            <button
              type="button"
              className="hc-sidebar-close"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>

          <div className="hc-section-label">MAIN MENU</div>

          <nav className="hc-nav">
            {menu.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `hc-nav-link ${isActive ? "active" : ""}`
                }
              >
                <i className={`bi ${item.icon}`} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* SIDEBAR PROFILE AND SIGN OUT */}
          <div className="hc-sidebar-bottom">
            <div className="hc-profile">
              <div className="hc-avatar">
                <i className="bi bi-person-fill" />
              </div>

              <div>
                <span className="hc-profile-name">
                  {isAdmin ? "Administrator" : "Hotel Owner"}
                </span>

                <span className="hc-profile-role">
                  {role.replace(/_/g, " ")}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="hc-logout"
              onClick={logout}
            >
              <i className="bi bi-box-arrow-left" />
              Sign out
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <div className="hc-main">
          {/* TOP NAVBAR */}
          <header className="hc-topbar">
            <div className="hc-topbar-left">
              <button
                type="button"
                className="hc-mobile-menu"
                aria-label="Open sidebar"
                onClick={() => setSidebarOpen(true)}
              >
                <i className="bi bi-list" />
              </button>

              <div>
                <span className="hc-eyebrow">
                  {isAdmin ? "ADMINISTRATION" : "PARTNER WORKSPACE"}
                </span>

                <span className="hc-page-title">
                  {currentItem?.label || "Dashboard"}
                </span>
              </div>
            </div>

            <div className="hc-topbar-right">
              <span className="hc-role-badge">
                <i className="bi bi-shield-check" />
                {isAdmin ? "Administrator" : "Hotel Owner"}
              </span>

              <button
                type="button"
                className="hc-home-button"
                onClick={() =>
                  navigate(isAdmin ? "/admin" : "/hotel-owner")
                }
              >
                <i className="bi bi-house-door-fill" />
                <span>Home</span>
              </button>

              <button
                type="button"
                onClick={logout}
                aria-label="Logout"
                title="Logout"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  padding: "10px 13px",
                  border: "1px solid #fecaca",
                  borderRadius: "10px",
                  backgroundColor: "#fff1f2",
                  color: "#dc2626",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  transition: "background-color 0.2s ease",
                }}
                onMouseEnter={(event) => {
                  event.currentTarget.style.backgroundColor = "#ffe4e6";
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.backgroundColor = "#fff1f2";
                }}
              >
                <i className="bi bi-box-arrow-right" />
                <span>Logout</span>
              </button>
            </div>
          </header>

          {/* PAGE CONTENT */}
          <main className="hc-page">
            <div className="hc-breadcrumb">
              <i className="bi bi-house" />
              <span>Workspace</span>
              <i className="bi bi-chevron-right" />
              <strong>{currentItem?.label || "Dashboard"}</strong>
            </div>

            <Outlet />

            <footer className="hc-page-footer">
              <span>© {new Date().getFullYear()} TourConnect</span>
              <span>Tourism Management System</span>
            </footer>
          </main>
        </div>
      </div>
    </>
  );
}