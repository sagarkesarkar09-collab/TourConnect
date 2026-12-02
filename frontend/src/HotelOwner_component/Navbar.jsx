// eslint-disable-next-line no-unused-vars
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  const linkStyle = ({ isActive }) => ({
    color: "white",
    textDecoration: "none",
    padding: "10px 13px",
    borderRadius: "8px",
    background: isActive ? "rgba(255,255,255,0.18)" : "transparent",
    fontWeight: isActive ? "600" : "400",
    display: "block",
  });

  const logout = () => {
    ["token", "role", "user", "userData", "id"].forEach((key) =>
      localStorage.removeItem(key)
    );
    navigate("/login");
  };

  return (
    <nav
      style={{
        background: "linear-gradient(110deg,#075bea,#176dff)",
        padding: "12px 4%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px",
        boxShadow: "0 3px 14px rgba(20,60,120,.15)",
      }}
    >
      <NavLink
        to="/hotel-owner"
        style={{
          color: "white",
          fontWeight: "bold",
          fontSize: "23px",
          textDecoration: "none",
        }}
      >
        <i className="bi bi-buildings me-2" />
        TourConnect
      </NavLink>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "5px",
        }}
      >
        <NavLink end to="/hotel-owner" style={linkStyle}>
          <i className="bi bi-grid me-1" /> Dashboard
        </NavLink>

        <NavLink to="/hotel-owner/hotels" style={linkStyle}>
          <i className="bi bi-buildings me-1" /> My Hotels
        </NavLink>

        <NavLink to="/hotel-owner/rooms" style={linkStyle}>
          <i className="bi bi-door-open me-1" /> Rooms
        </NavLink>

        <NavLink to="/hotel-owner/bookings" style={linkStyle}>
          <i className="bi bi-calendar-check me-1" /> Bookings
        </NavLink>

        <button
          onClick={logout}
          style={{
            background: "white",
            color: "#dc3545",
            border: "none",
            padding: "9px 15px",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "600",
            marginLeft: "8px",
          }}
        >
          <i className="bi bi-box-arrow-right me-1" /> Logout
        </button>
      </div>
    </nav>
  );
}