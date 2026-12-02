/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const API = "http://localhost:8080/api/v1";

const FALLBACK = {
  destination:
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop&q=80",
  package:
    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=900&auto=format&fit=crop&q=80",
  hotel:
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900&auto=format&fit=crop&q=80",
};

function extractArray(result) {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.data)) return result.data.data;
  if (Array.isArray(result?.content)) return result.content;
  return [];
}

function imageFor(item, fallback) {
  const image =
    item?.imageUrl ||
    item?.imageURL ||
    item?.image ||
    item?.photoUrl ||
    item?.imagePath ||
    item?.thumbnail;

  if (!image || typeof image !== "string") return fallback;
  if (/^https?:\/\//i.test(image)) return image;

  return `http://localhost:8080${image.startsWith("/") ? "" : "/"}${image}`;
}

function itemName(item) {
  return (
    item?.name ||
    item?.title ||
    item?.packageName ||
    item?.hotelName ||
    item?.destinationName ||
    "Travel experience"
  );
}

function StatCard({ icon, title, value, color, loading }) {
  return (
    <div className="col-6 col-xl-3">
      <div className="card stat-card h-100">
        <div className="card-body d-flex justify-content-between align-items-center">
          <div>
            <p className="text-secondary small mb-2">{title}</p>
            <h2 className="fw-bold mb-0">
              {loading ? "…" : value}
            </h2>
          </div>
          <span className={`stat-icon ${color}`}>
            <i className={`bi ${icon}`} />
          </span>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ icon, title, message, retry }) {
  return (
    <div className="empty-state text-center p-5">
      <i className={`bi ${icon} display-4 text-primary`} />
      <h5 className="fw-bold mt-3">{title}</h5>
      <p className="text-secondary mb-3">{message}</p>
      {retry && (
        <button className="btn btn-outline-primary" onClick={retry}>
          <i className="bi bi-arrow-clockwise me-2" />
          Try again
        </button>
      )}
    </div>
  );
}

function TravelCard({ item, type, onOpen }) {
  const fallback = FALLBACK[type];

  return (
    <article className="card travel-card h-100 overflow-hidden">
      <div className="travel-image-wrap">
        <img
          src={imageFor(item, fallback)}
          alt={itemName(item)}
          className="travel-image"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = fallback;
          }}
        />
        <span className="image-badge">
          <i
            className={`bi ${
              type === "destination"
                ? "bi-geo-alt"
                : type === "package"
                  ? "bi-map"
                  : "bi-building"
            } me-1`}
          />
          {type === "destination"
            ? "Destination"
            : type === "package"
              ? "Tour package"
              : "Hotel"}
        </span>
      </div>

      <div className="card-body p-4 d-flex flex-column">
        <h5 className="fw-bold">{itemName(item)}</h5>

        {type === "destination" && (
          <p className="small text-secondary">
            <i className="bi bi-geo-alt text-primary me-2" />
            {[
              item.city,
              item.state,
              item.country,
              item.address,
            ]
              .filter(Boolean)
              .join(", ") || "Explore this destination"}
          </p>
        )}

        {type === "hotel" && (
          <p className="small text-secondary">
            <i className="bi bi-geo-alt text-primary me-2" />
            {[item.city, item.address].filter(Boolean).join(", ") ||
              "Location details available soon"}
          </p>
        )}

        <p className="text-secondary small flex-grow-1 description">
          {item.description ||
            "Discover more details and plan your next travel experience."}
        </p>

        {type === "package" && item.price != null && (
          <h5 className="text-primary fw-bold">
            ₹{Number(item.price).toLocaleString("en-IN")}
          </h5>
        )}

        {type === "hotel" && item.rating != null && (
          <p className="small">
            <i className="bi bi-star-fill text-warning me-2" />
            {item.rating} / 5
          </p>
        )}

        <button
          className="btn btn-outline-primary w-100 mt-2"
          onClick={() => onOpen(type, item)}
        >
          View Details <i className="bi bi-arrow-up-right ms-2" />
        </button>
      </div>
    </article>
  );
}

export default function TouristDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("userData") ||
          localStorage.getItem("user") ||
          "{}"
      );
    } catch {
      return {};
    }
  });

  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("destinations");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const username =
    user.username ||
    user.name ||
    user.fullName ||
    user.firstName ||
    "Tourist";

  const token =
    localStorage.getItem("token") || user.jwtToken || user.token;

  const loadDashboardData = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    const endpoints = [
      {
        key: "destinations",
        url: `${API}/destination/all`,
        setter: setDestinations,
      },
      {
        key: "packages",
        url: `${API}/tour-package/all`,
        setter: setPackages,
      },
      {
        key: "hotels",
        url: `${API}/hotel/all`,
        setter: setHotels,
      },
      {
        key: "bookings",
        url: `${API}/booking/all`,
        setter: setBookings,
      },
    ];

    const nextErrors = {};

    await Promise.all(
      endpoints.map(async ({ key, url, setter }) => {
        try {
          const response = await fetch(url, {
            headers: {
              Accept: "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          });

          const text = await response.text();
          let result = {};

          try {
            result = text ? JSON.parse(text) : {};
          } catch {
            result = { message: text };
          }

          if (!response.ok) {
            throw new Error(
              result.message || `${key} request failed (${response.status})`
            );
          }

          setter(extractArray(result));
        } catch (error) {
          console.error(`Failed to load ${key}:`, error);
          nextErrors[key] = error.message || "Unable to load data.";
        }
      })
    );

    setErrors(nextErrors);
    setLoading(false);
    setRefreshing(false);

    if (refresh) {
      if (Object.keys(nextErrors).length === 0) {
        toast.success("Dashboard refreshed");
      } else {
        toast.warning("Some dashboard information could not be refreshed");
      }
    }
  }, [token]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const filteredDestinations = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return destinations;

    return destinations.filter((item) =>
      [
        item.name,
        item.description,
        item.city,
        item.state,
        item.country,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    );
  }, [destinations, search]);

  const filteredPackages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return packages;

    return packages.filter((item) =>
      [
        item.name,
        item.title,
        item.packageName,
        item.description,
        item.destination?.name,
        item.destinationName,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    );
  }, [packages, search]);

  const filteredHotels = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return hotels;

    return hotels.filter((item) =>
      [item.name, item.hotelName, item.address, item.city]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    );
  }, [hotels, search]);

  const handleLogout = () => {
    ["token", "role", "id", "userData", "user"].forEach((key) =>
      localStorage.removeItem(key)
    );
    toast.success("Logged out successfully");
    navigate("/login", { replace: true });
  };

  const openItem = (type, item) => {
    if (item?.id == null) {
      toast.info("Details are not available for this item yet.");
      return;
    }

    const routes = {
      destination: `/destinations/${item.id}`,
      package: `/package/${item.id}`,
      hotel: `/hotels/${item.id}`,
    };

    navigate(routes[type]);
  };

  const changeTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);

    document
      .getElementById("dynamic-content")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const navItems = [
    { label: "Dashboard", icon: "bi-grid-1x2", action: "destinations" },
    { label: "Destinations", icon: "bi-geo-alt", action: "destinations" },
    { label: "Tour Packages", icon: "bi-map", action: "packages" },
    { label: "Hotels", icon: "bi-building", action: "hotels" },
    { label: "My Bookings", icon: "bi-calendar-check", action: "bookings" },
  ];

  const renderCards = (type, items, key) => {
    if (loading && items.length === 0) {
      return (
        <div className="row g-4">
          {[1, 2, 3].map((n) => (
            <div className="col-12 col-md-6 col-xl-4" key={n}>
              <div className="card placeholder-card">
                <div className="placeholder-glow">
                  <span className="placeholder w-100 placeholder-image" />
                </div>
                <div className="card-body">
                  <span className="placeholder col-8" />
                  <br />
                  <span className="placeholder col-12 mt-2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (errors[key] && items.length === 0) {
      return (
        <EmptyState
          icon="bi-cloud-slash"
          title={`${key} unavailable`}
          message={errors[key]}
          retry={() => loadDashboardData(true)}
        />
      );
    }

    if (items.length === 0) {
      return (
        <EmptyState
          icon="bi-search"
          title={search ? "No matching results" : `No ${key} found`}
          message={
            search
              ? "Try a different search term."
              : "Items will appear here when available from the backend."
          }
        />
      );
    }

    return (
      <div className="row g-4">
        {items.slice(0, 6).map((item, index) => (
          <div
            className="col-12 col-md-6 col-xl-4"
            key={item.id ?? item.name ?? index}
          >
            <TravelCard
              item={item}
              type={type}
              onOpen={openItem}
            />
          </div>
        ))}
      </div>
    );
  };

  const touristId = user.id ?? localStorage.getItem("id");

  const myBookings = bookings.filter((booking) => {
    const bookingTouristId =
      booking.tourist?.id ??
      booking.touristId ??
      booking.user?.id ??
      booking.userId;

    return (
      touristId != null &&
      bookingTouristId != null &&
      String(bookingTouristId) === String(touristId)
    );
  });

  return (
    <div className="tourist-dashboard">
      <style>{`
        .tourist-dashboard {
          --primary: #1769ff;
          --ink: #18243b;
          --background: #f5f8ff;
          min-height: 100vh;
          color: var(--ink);
          background: var(--background);
        }
        .tourist-dashboard .topbar {
          position: sticky;
          top: 0;
          z-index: 1020;
          background: #fff;
          border-bottom: 1px solid #e8eef8;
        }
        .tourist-dashboard .brand {
          color: var(--ink);
          font-size: 1.2rem;
          font-weight: 800;
          text-decoration: none;
        }
        .tourist-dashboard .brand-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          border-radius: 12px;
          color: white;
          background: var(--primary);
          box-shadow: 0 6px 15px #1769ff30;
        }
        .tourist-dashboard .dashboard-layout {
          display: grid;
          grid-template-columns: 220px minmax(0, 1fr);
          min-height: calc(100vh - 65px);
        }
        .tourist-dashboard .sidebar {
          padding: 24px 14px;
          background: #fff;
          border-right: 1px solid #e8eef8;
        }
        .tourist-dashboard .sidebar-label {
          padding: 0 12px;
          color: #8994a8;
          font-size: .72rem;
          font-weight: 700;
          letter-spacing: 1.2px;
          text-transform: uppercase;
        }
        .tourist-dashboard .side-link {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px;
          margin-bottom: 5px;
          border: 0;
          border-radius: 11px;
          color: #66738a;
          background: transparent;
          font-weight: 600;
          text-align: left;
          transition: .2s;
        }
        .tourist-dashboard .side-link:hover,
        .tourist-dashboard .side-link.active {
          color: var(--primary);
          background: #eaf1ff;
        }
        .tourist-dashboard .main-content {
          min-width: 0;
          padding: 28px;
        }
        .tourist-dashboard .welcome-banner {
          position: relative;
          overflow: hidden;
          border: 0;
          border-radius: 20px;
          color: white;
          background: linear-gradient(120deg,#1257dc,#348bff);
          box-shadow: 0 14px 35px #1769ff24;
        }
        .tourist-dashboard .welcome-banner::after {
          content: "";
          position: absolute;
          top: -110px;
          right: -50px;
          width: 260px;
          height: 260px;
          border: 35px solid #ffffff12;
          border-radius: 50%;
          pointer-events: none;
        }
        .tourist-dashboard .stat-card,
        .tourist-dashboard .travel-card,
        .tourist-dashboard .section-box {
          border: 1px solid #e8eef8;
          border-radius: 16px;
          background: white;
          box-shadow: 0 5px 18px #183a680b;
        }
        .tourist-dashboard .stat-card,
        .tourist-dashboard .travel-card {
          transition: transform .2s, box-shadow .2s;
        }
        .tourist-dashboard .stat-card:hover,
        .tourist-dashboard .travel-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 15px 30px #183a6818;
        }
        .tourist-dashboard .stat-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          border-radius: 13px;
          font-size: 1.2rem;
        }
        .tourist-dashboard .stat-icon.blue { color:#1769ff;background:#eaf1ff; }
        .tourist-dashboard .stat-icon.green { color:#09976a;background:#e1f8ee; }
        .tourist-dashboard .stat-icon.orange { color:#df7b13;background:#fff0df; }
        .tourist-dashboard .stat-icon.purple { color:#8452d8;background:#f0e8ff; }
        .tourist-dashboard .travel-image-wrap {
          position: relative;
          height: 190px;
          overflow: hidden;
          background: #eaf1ff;
        }
        .tourist-dashboard .travel-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .4s;
        }
        .tourist-dashboard .travel-card:hover .travel-image {
          transform: scale(1.05);
        }
        .tourist-dashboard .image-badge {
          position: absolute;
          bottom: 12px;
          left: 12px;
          padding: 6px 10px;
          border-radius: 30px;
          background: #ffffffed;
          font-size: .75rem;
          font-weight: 700;
        }
        .tourist-dashboard .description {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
          min-height: 54px;
        }
        .tourist-dashboard .empty-state {
          border: 1px solid #e8eef8;
          border-radius: 16px;
          background: white;
        }
        .tourist-dashboard .quick-link {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 14px;
          border: 1px solid #e8eef8;
          border-radius: 13px;
          background: white;
          text-align: left;
          transition: .2s;
        }
        .tourist-dashboard .quick-link:hover {
          border-color: #b8d0ff;
          background: #f7faff;
        }
        .tourist-dashboard .quick-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          width: 42px;
          height: 42px;
          border-radius: 12px;
          color: var(--primary);
          background: #eaf1ff;
          font-size: 1.2rem;
        }
        .tourist-dashboard .placeholder-image {
          display: block;
          height: 190px;
        }
        @media(max-width: 991px) {
          .tourist-dashboard .dashboard-layout { grid-template-columns: 1fr; }
          .tourist-dashboard .sidebar { display:none; }
          .tourist-dashboard .sidebar.show { display:block; }
          .tourist-dashboard .main-content { padding:20px; }
        }
        @media(max-width:575px) {
          .tourist-dashboard .main-content { padding:15px; }
          .tourist-dashboard .travel-image-wrap { height:175px; }
        }
      `}</style>

      <header className="topbar">
        <div className="container-fluid px-3 px-lg-4">
          <div
            className="d-flex align-items-center justify-content-between"
            style={{ minHeight: 65 }}
          >
            <div className="d-flex align-items-center gap-3">
              <button
                className="btn btn-light d-lg-none"
                aria-label="Toggle navigation"
                onClick={() => setSidebarOpen((open) => !open)}
              >
                <i className="bi bi-list fs-5" />
              </button>

              <button
                className="brand border-0 bg-transparent d-flex align-items-center gap-2"
                onClick={() => navigate("/")}
              >
                <span className="brand-icon">
                  <i className="bi bi-airplane-engines" />
                </span>
                <span>
                  Tour<span className="text-primary">Connect</span>
                </span>
              </button>
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                className="btn btn-light btn-sm"
                onClick={() => navigate("/")}
              >
                <i className="bi bi-house me-1" /> Home
              </button>

              <div className="dropdown">
                <button
                  className="btn btn-light d-flex align-items-center gap-2"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <i className="bi bi-person-circle text-primary" />
                  <span className="d-none d-md-inline">{username}</span>
                  <i className="bi bi-chevron-down small" />
                </button>

                <ul className="dropdown-menu dropdown-menu-end shadow border-0">
                  <li>
                    <span className="dropdown-item-text small text-secondary">
                      Signed in as {username}
                    </span>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button
                      className="dropdown-item"
                      onClick={() => navigate("/tourist/profile")}
                    >
                      <i className="bi bi-person-circle me-2" />
                      My Profile
                    </button>
                  </li>
                  <li>
                    <button
                      className="dropdown-item"
                      onClick={() => navigate("/")}
                    >
                      <i className="bi bi-house me-2" />
                      Public Home
                    </button>
                  </li>
                  <li>
                    <button
                      className="dropdown-item text-danger"
                      onClick={handleLogout}
                    >
                      <i className="bi bi-box-arrow-right me-2" />
                      Logout
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="dashboard-layout">
        <aside className={`sidebar ${sidebarOpen ? "show" : ""}`}>
          <p className="sidebar-label">Workspace</p>

          {navItems.map((item, index) => (
            <button
              key={`${item.label}-${index}`}
              className={`side-link ${
                activeTab === item.action &&
                (item.label !== "Dashboard" || index === 0)
                  ? "active"
                  : ""
              }`}
              onClick={() => {
                if (item.label === "Dashboard") {
                  setSearch("");
                  changeTab("destinations");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                } else {
                  changeTab(item.action);
                }
              }}
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.label}</span>
              <i className="bi bi-chevron-right ms-auto small" />
            </button>
          ))}

          <hr className="my-4" />
          <p className="sidebar-label">Account</p>

          <button
            className="side-link"
            onClick={() => {
              setSidebarOpen(false);
              navigate("/tourist/profile");
            }}
          >
            <i className="bi bi-person-circle" />
            My Profile
            <i className="bi bi-arrow-up-right ms-auto small" />
          </button>

          <button className="side-link" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right" />
            Logout
          </button>

          <div className="rounded-4 p-3 mt-4" style={{ background: "#edf4ff" }}>
            <i className="bi bi-stars text-primary fs-4" />
            <h6 className="fw-bold mt-2">Your next adventure</h6>
            <p className="text-secondary small mb-0">
              Explore destinations and discover new travel experiences.
            </p>
          </div>
        </aside>

        <main className="main-content">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <p className="text-primary fw-semibold small mb-1">
                TOURIST WORKSPACE
              </p>
              <h2 className="fw-bold mb-1">Your Travel Dashboard</h2>
              <p className="text-secondary mb-0">
                Welcome back, {username}. Let's plan your next journey.
              </p>
            </div>

            <button
              className="btn btn-outline-primary"
              disabled={refreshing}
              onClick={() => loadDashboardData(true)}
            >
              <i className="bi bi-arrow-clockwise me-2" />
              {refreshing ? "Refreshing..." : "Refresh Data"}
            </button>
          </div>

          <section className="card welcome-banner mb-4">
            <div className="card-body p-4 p-lg-5">
              <div style={{ position: "relative", zIndex: 1, maxWidth: 700 }}>
                <span className="badge rounded-pill border border-light px-3 py-2">
                  <i className="bi bi-compass me-2" />
                  DISCOVER YOUR WORLD
                </span>
                <h1 className="fw-bold mt-3 mb-2">
                  Adventure is calling, {username}!
                </h1>
                <p className="mb-4" style={{ color: "#e7efff", maxWidth: 590 }}>
                  Find beautiful destinations, explore tour packages, and
                  discover places to stay. Your next memorable journey starts
                  here.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <button
                    className="btn btn-light text-primary fw-semibold"
                    onClick={() => changeTab("destinations")}
                  >
                    <i className="bi bi-geo-alt me-2" />
                    Explore Destinations
                  </button>
                  <button
                    className="btn btn-outline-light"
                    onClick={() => changeTab("packages")}
                  >
                    <i className="bi bi-map me-2" />
                    Tour Packages
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="row g-3 mb-4">
            <StatCard
              icon="bi-geo-alt"
              title="Destinations"
              value={destinations.length}
              color="blue"
              loading={loading}
            />
            <StatCard
              icon="bi-map"
              title="Tour Packages"
              value={packages.length}
              color="green"
              loading={loading}
            />
            <StatCard
              icon="bi-building"
              title="Hotels"
              value={hotels.length}
              color="orange"
              loading={loading}
            />
            <StatCard
              icon="bi-calendar-check"
              title="My Bookings"
              value={myBookings.length}
              color="purple"
              loading={loading}
            />
          </section>

          <section className="section-box mb-4">
            <div className="card-body p-3 p-md-4">
              <div className="row align-items-end g-3">
                <div className="col-12 col-lg-7">
                  <label htmlFor="travelSearch" className="form-label fw-semibold">
                    Find your next experience
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <i className="bi bi-search text-primary" />
                    </span>
                    <input
                      id="travelSearch"
                      type="search"
                      className="form-control"
                      placeholder="Search destinations, packages, or hotels..."
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                    />
                    {search && (
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => setSearch("")}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="col-12 col-lg-5">
                  <p className="small text-secondary mb-2">Browse by category</p>
                  <div className="d-flex flex-wrap gap-2">
                    {[
                      ["destinations", "Destinations"],
                      ["packages", "Packages"],
                      ["hotels", "Hotels"],
                      ["bookings", "Bookings"],
                    ].map(([id, label]) => (
                      <button
                        key={id}
                        className={`btn btn-sm ${
                          activeTab === id
                            ? "btn-primary"
                            : "btn-outline-primary"
                        }`}
                        onClick={() => changeTab(id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="dynamic-content" className="mb-5">
            {activeTab === "destinations" && (
              <>
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                  <div>
                    <h4 className="fw-bold mb-1">Explore Destinations</h4>
                    <p className="text-secondary small mb-0">
                      Find your next favorite place.
                    </p>
                  </div>
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => navigate("/destinations")}
                  >
                    See All <i className="bi bi-arrow-right ms-2" />
                  </button>
                </div>
                {renderCards("destination", filteredDestinations, "destinations")}
              </>
            )}

            {activeTab === "packages" && (
              <>
                <div className="mb-3">
                  <h4 className="fw-bold mb-1">Popular Tour Packages</h4>
                  <p className="text-secondary small mb-0">
                    Explore available travel experiences.
                  </p>
                </div>
                {renderCards("package", filteredPackages, "packages")}
              </>
            )}

            {activeTab === "hotels" && (
              <>
                <div className="mb-3">
                  <h4 className="fw-bold mb-1">Discover Hotels</h4>
                  <p className="text-secondary small mb-0">
                    Find accommodation for your trip.
                  </p>
                </div>
                {renderCards("hotel", filteredHotels, "hotels")}
              </>
            )}

            {activeTab === "bookings" && (
              <>
                <div className="mb-3">
                  <h4 className="fw-bold mb-1">My Bookings</h4>
                  <p className="text-secondary small mb-0">
                    Review reservations associated with your account.
                  </p>
                </div>

                {errors.bookings && bookings.length === 0 ? (
                  <EmptyState
                    icon="bi-calendar-x"
                    title="Bookings unavailable"
                    message={errors.bookings}
                    retry={() => loadDashboardData(true)}
                  />
                ) : myBookings.length === 0 ? (
                  <EmptyState
                    icon="bi-calendar-check"
                    title="No bookings to display"
                    message="Bookings linked to your tourist account will appear here."
                  />
                ) : (
                  <div className="table-responsive bg-white rounded-4 shadow-sm">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th className="p-3">Booking</th>
                          <th>Tour / Package</th>
                          <th>Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {myBookings.map((booking, index) => (
                          <tr key={booking.id ?? index}>
                            <td className="p-3">#{booking.id ?? "—"}</td>
                            <td>
                              {booking.tourPackage?.name ||
                                booking.tourPackage?.title ||
                                booking.packageName ||
                                booking.tour?.name ||
                                "Tour booking"}
                            </td>
                            <td>
                              {booking.bookingDate ||
                                booking.date ||
                                booking.travelDate ||
                                "—"}
                            </td>
                            <td>
                              <span className="badge rounded-pill text-bg-primary">
                                {booking.status || "Booked"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>

          <section className="mb-4">
            <h4 className="fw-bold mb-1">Quick Actions</h4>
            <p className="text-secondary small mb-3">
              Get to the things you need faster.
            </p>

            <div className="row g-3">
              {[
                {
                  icon: "bi-compass",
                  title: "Find a Destination",
                  description: "Browse available destinations",
                  action: "destinations",
                },
                {
                  icon: "bi-map",
                  title: "Explore Packages",
                  description: "Find your next travel experience",
                  action: "packages",
                },
                {
                  icon: "bi-calendar-check",
                  title: "Check Bookings",
                  description: "Review your reservations",
                  action: "bookings",
                },
                {
                  icon: "bi-person-circle",
                  title: "My Profile",
                  description: "View and manage your account details",
                  profile: true,
                },
              ].map((item) => (
                <div className="col-12 col-md-6 col-xl-3" key={item.title}>
                  <button
                    className="quick-link h-100"
                    onClick={() =>
                      item.profile
                        ? navigate("/tourist/profile")
                        : changeTab(item.action)
                    }
                  >
                    <span className="quick-icon">
                      <i className={`bi ${item.icon}`} />
                    </span>
                    <span className="flex-grow-1">
                      <span className="d-block fw-bold">{item.title}</span>
                      <span className="d-block small text-secondary mt-1">
                        {item.description}
                      </span>
                    </span>
                    <i className="bi bi-arrow-up-right text-secondary" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <footer className="border-top pt-4 mt-5 d-flex flex-wrap justify-content-between gap-2">
            <p className="small text-secondary mb-0">
              © {new Date().getFullYear()} TourConnect. All rights reserved.
            </p>
            <button
              className="btn btn-link btn-sm text-decoration-none p-0"
              onClick={() => navigate("/")}
            >
              <i className="bi bi-house me-1" />
              Return to Public Home
            </button>
          </footer>
        </main>
      </div>
    </div>
  );
}
