/* eslint-disable no-unused-vars */
// src/Guide_component/Navbar.jsx

import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function Navbar() {
  const navigate = useNavigate();

  // eslint-disable-next-line no-useless-assignment
  let user = {};

  try {
    user = JSON.parse(
      localStorage.getItem("userData") ||
        localStorage.getItem("user") ||
        "{}"
    );
  } catch {
    user = {};
  }

  const username =
    user.username ||
    user.name ||
    user.fullName ||
    user.firstName ||
    "Tour Guide";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("id");
    localStorage.removeItem("userData");
    localStorage.removeItem("user");

    toast.success("Logged out successfully");
    navigate("/login", { replace: true });
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm sticky-top">
      <div className="container-fluid px-3 px-md-4">
        {/* Brand */}
        <Link
          to="/guide"
          className="navbar-brand fw-bold text-white"
        >
          <i className="bi bi-compass me-2" />
          TourConnect
        </Link>

        {/* Mobile navigation toggle */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#guideNavbar"
          aria-controls="guideNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        {/* Navigation links */}
        <div
          className="collapse navbar-collapse"
          id="guideNavbar"
        >
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            <li className="nav-item">
              <Link
                to="/guide"
                className="nav-link text-white"
              >
                <i className="bi bi-speedometer2 me-1" />
                Dashboard
              </Link>
            </li>

            <li className="nav-item">
              <Link
                to="/guide/profile"
                className="nav-link text-white"
              >
                <i className="bi bi-person-circle me-1" />
                My Profile
              </Link>
            </li>

            <li className="nav-item">
              <Link
                to="/guide/tours"
                className="nav-link text-white"
              >
                <i className="bi bi-map me-1" />
                My Tours
              </Link>
            </li>

            <li className="nav-item">
              <Link
                to="/guide/bookings"
                className="nav-link text-white"
              >
                <i className="bi bi-calendar-check me-1" />
                My Bookings
              </Link>
            </li>

            {/* User information */}
            <li className="nav-item ms-lg-2">
              <span className="nav-link text-white">
                <i className="bi bi-person-badge me-1" />
                {username}
              </span>
            </li>

            {/* Logout */}
            <li className="nav-item ms-lg-2 py-2 py-lg-0">
              <button
                type="button"
                className="btn btn-light text-danger fw-semibold w-100"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right me-2" />
                Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}