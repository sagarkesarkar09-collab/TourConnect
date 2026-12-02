
/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const BASE = "http://localhost:8080/api/v1/admin";

const modules = [
  { title: "Users", key: "users", path: "/admin/users", icon: "bi-people", color: "blue" },
  { title: "Tourists", key: "tourists", path: "/admin/tourists", icon: "bi-person-walking", color: "cyan" },
  { title: "Guides", key: "guides", path: "/admin/guides", icon: "bi-person-badge", color: "violet" },
  { title: "Hotels", key: "hotels", path: "/admin/hotels", icon: "bi-buildings", color: "orange" },
  { title: "Bookings", key: "bookings", path: "/admin/bookings", icon: "bi-calendar-check", color: "violet" },
  { title: "Tour Packages", key: "tourPackages", path: "/admin/tour-packages", icon: "bi-backpack", color: "green" },
  { title: "Payments", key: "payments", path: "/admin/payments", icon: "bi-credit-card", color: "green" },
  { title: "Reviews", key: "reviews", path: "/admin/reviews", icon: "bi-star", color: "orange" },
];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

function unwrapResponse(result) {
  let current = result;

  for (let i = 0; i < 5; i++) {
    if (
      current &&
      typeof current === "object" &&
      !Array.isArray(current) &&
      Object.prototype.hasOwnProperty.call(current, "data")
    ) {
      current = current.data;
    } else {
      break;
    }
  }

  return current || {};
}

export default function AdminDashboard() {
  const [counts, setCounts] = useState({});
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const token =
        localStorage.getItem("token") ||
        localStorage.getItem("jwtToken");

      if (!token) {
        throw new Error(
          "Your login session is missing. Please log in again."
        );
      }

      const response = await fetch(`${BASE}/dashboard`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (response.status === 401) {
        throw new Error(
          "Your session has expired. Please log in again."
        );
      }

      if (response.status === 403) {
        throw new Error(
          "Access denied. Log in with an administrator account."
        );
      }

      if (!response.ok) {
        throw new Error(
          `Dashboard request failed (${response.status}).`
        );
      }

      const result = await response.json();
      const data = unwrapResponse(result);

      setCounts(data);
      setAnalytics(data);
    } catch (err) {
      const message =
        err?.message || "Unable to load dashboard data.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const monthly = Array.isArray(analytics?.monthlyRevenue)
    ? analytics.monthlyRevenue
    : [];

  const statuses = Object.entries(
    analytics?.bookingStatusCounts || {}
  );

  const maxRevenue = Math.max(
    1,
    ...monthly.map((item) => Number(item?.revenue || 0))
  );

  const maxStatus = Math.max(
    1,
    ...statuses.map(([, value]) => Number(value || 0))
  );

  const totalUsers = analytics?.totalUsers ?? counts?.users ?? 0;
  const totalBookings =
    analytics?.totalBookings ?? counts?.bookings ?? 0;
  const totalDestinations =
    analytics?.totalDestinations ?? counts?.destinations ?? 0;
  const totalRevenue =
    analytics?.totalRevenue ?? counts?.totalRevenue ?? 0;

  const recentBookings = Array.isArray(analytics?.recentBookings)
    ? analytics.recentBookings
    : [];

  const popularDestinations = Array.isArray(
    analytics?.popularDestinations
  )
    ? analytics.popularDestinations
    : [];

  return (
    <>
      <DashboardStyles />

      <div className="analytics-dashboard">
        <div className="page-heading">
          <div>
            <div className="eyebrow">TOURCONNECT / OVERVIEW</div>
            <h1>Dashboard Analytics</h1>
            <p>Monitor bookings, revenue and your tourism platform.</p>
          </div>

          <button
            className="refresh-button"
            onClick={() => loadDashboard(true)}
            disabled={loading || refreshing}
            type="button"
          >
            <i
              className={`bi ${
                refreshing
                  ? "bi-arrow-repeat"
                  : "bi-arrow-clockwise"
              }`}
            />
            {refreshing ? "Refreshing..." : "Refresh data"}
          </button>
        </div>

        {error && (
          <div className="dashboard-error" role="alert">
            <i className="bi bi-exclamation-circle" />
            <span>{error}</span>
            <button
              type="button"
              onClick={() => loadDashboard(true)}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="dashboard-loading">
            <span className="spinner-border spinner-border-sm" />
            Loading dashboard data...
          </div>
        ) : (
          <>
            <div className="analytics-stat-grid">
              <StatCard
                title="Total Users"
                value={totalUsers}
                icon="bi-people"
                color="blue"
                note="Registered platform users"
              />

              <StatCard
                title="Total Bookings"
                value={totalBookings}
                icon="bi-calendar-check"
                color="violet"
                note="All recorded bookings"
              />

              <StatCard
                title="Successful Revenue"
                value={money(totalRevenue)}
                icon="bi-currency-rupee"
                color="green"
                note="Revenue reported by the backend"
              />

              <StatCard
                title="Destinations"
                value={totalDestinations}
                icon="bi-geo-alt"
                color="orange"
                note="Recorded destinations"
              />
            </div>

            <div className="analytics-panels">
              <section className="analytics-panel">
                <PanelHeading
                  title="Monthly Revenue"
                  subtitle="Revenue for the months returned by the backend"
                  icon="bi-graph-up-arrow"
                  color="green"
                />

                {monthly.length ? (
                  <div className="revenue-chart">
                    {monthly.map((item, index) => {
                      const value = Number(item?.revenue || 0);

                      const height =
                        value === 0
                          ? 3
                          : Math.max(
                              8,
                              (value / maxRevenue) * 150
                            );

                      return (
                        <div
                          className="revenue-column"
                          key={item?.month || index}
                        >
                          <span className="chart-value">
                            {money(value)}
                          </span>

                          <div className="bar-area">
                            <div
                              className="revenue-bar"
                              style={{ height: `${height}px` }}
                              title={`${item?.month || "Month"}: ${money(value)}`}
                            />
                          </div>

                          <span className="chart-label">
                            {item?.month || "—"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState text="No monthly revenue data returned by the backend." />
                )}
              </section>

              <section className="analytics-panel">
                <PanelHeading
                  title="Booking Status"
                  subtitle="Distribution of recorded bookings"
                  icon="bi-pie-chart"
                  color="violet"
                />

                {statuses.length ? (
                  <div className="status-chart">
                    {statuses.map(([status, value]) => (
                      <div className="status-row" key={status}>
                        <div className="status-label">
                          <span>{status.replace(/_/g, " ")}</span>
                          <strong>{value}</strong>
                        </div>

                        <div className="status-track">
                          <div
                            className="status-fill"
                            style={{
                              width: `${
                                (Number(value || 0) / maxStatus) * 100
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState text="No booking status data returned by the backend." />
                )}
              </section>
            </div>

            <div className="analytics-panels">
              <section className="analytics-panel">
                <PanelHeading
                  title="Popular Destinations"
                  subtitle="Ranked by booking count"
                  icon="bi-geo-alt"
                />

                {popularDestinations.length ? (
                  <div className="popular-list">
                    {popularDestinations.map((item, index) => (
                      <div
                        className="popular-item"
                        key={`${item?.name || "destination"}-${index}`}
                      >
                        <span className="popular-rank">
                          {index + 1}
                        </span>

                        <div className="popular-info">
                          <strong>
                            {item?.name || "Unknown destination"}
                          </strong>
                          <small>{item?.bookings ?? 0} bookings</small>
                        </div>

                        <i className="bi bi-arrow-up-right" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState text="Destinations appear here when analytics data is available." />
                )}
              </section>

              <section className="analytics-panel">
                <PanelHeading
                  title="Manage Your System"
                  subtitle="Quick access to admin modules"
                  icon="bi-grid"
                />

                <div className="shortcut-grid">
                  {modules.map((item) => (
                    <Link
                      to={item.path}
                      className="shortcut-link"
                      key={item.key}
                    >
                      <span className={`shortcut-icon ${item.color}`}>
                        <i className={`bi ${item.icon}`} />
                      </span>

                      <span>{item.title}</span>

                      <strong className="shortcut-count">
                        {counts?.[item.key] ?? 0}
                      </strong>

                      <i className="bi bi-chevron-right shortcut-arrow" />
                    </Link>
                  ))}
                </div>
              </section>
            </div>

            <section className="analytics-panel recent-panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent Bookings</h2>
                  <p>Latest reservation activity</p>
                </div>

                <Link
                  to="/admin/bookings"
                  className="view-all-link"
                >
                  View all <i className="bi bi-arrow-right" />
                </Link>
              </div>

              {recentBookings.length ? (
                <div className="table-responsive">
                  <table className="table analytics-table align-middle">
                    <thead>
                      <tr>
                        <th>Booking ID</th>
                        <th>Tourist</th>
                        <th>Tour Package</th>
                        <th>Booking Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentBookings.map((booking, index) => (
                        <tr key={booking?.id ?? index}>
                          <td>#{booking?.id ?? "—"}</td>
                          <td>{booking?.touristName || "N/A"}</td>
                          <td>
                            {booking?.packageName ||
                              booking?.tourPackageName ||
                              "N/A"}
                          </td>
                          <td>{booking?.bookingDate || "—"}</td>
                          <td>{money(booking?.totalAmount)}</td>
                          <td>
                            <span className="booking-status">
                              {booking?.status || "UNKNOWN"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState text="No recent bookings returned by the backend." />
              )}
            </section>
          </>
        )}
      </div>
    </>
  );
}

function StatCard({ title, value, icon, color, note }) {
  return (
    <div className="analytics-stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <span className={`stat-icon ${color}`}>
          <i className={`bi ${icon}`} />
        </span>
      </div>

      <strong className="stat-value">{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function PanelHeading({ title, subtitle, icon, color = "" }) {
  return (
    <div className="panel-heading">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>

      {icon && (
        <span className={`panel-icon ${color}`}>
          <i className={`bi ${icon}`} />
        </span>
      )}
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="analytics-empty">
      <i className="bi bi-bar-chart" />
      <p>{text}</p>
    </div>
  );
}

function DashboardStyles() {
  return (
    <style>{`
      .analytics-dashboard {
        width: 100%;
        color: #172033;
        font-family: Arial, sans-serif;
      }

      .page-heading {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        margin-bottom: 25px;
      }

      .eyebrow {
        margin-bottom: 7px;
        color: #0f766e;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 1.5px;
      }

      .page-heading h1 {
        margin: 0;
        font-size: 27px;
        font-weight: 700;
      }

      .page-heading p {
        margin: 8px 0 0;
        color: #64748b;
        font-size: 13px;
      }

      .refresh-button {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 11px 15px;
        border: 0;
        border-radius: 9px;
        background: #0f766e;
        color: white;
        cursor: pointer;
      }

      .refresh-button:hover { background: #115e59; }
      .refresh-button:disabled { opacity: .65; cursor: not-allowed; }

      .analytics-stat-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 17px;
        margin-bottom: 22px;
      }

      .analytics-panels {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 20px;
        margin-bottom: 22px;
      }

      .analytics-stat-card,
      .analytics-panel {
        min-width: 0;
        background: #fff;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        box-shadow: 0 3px 12px rgba(15, 23, 42, .025);
      }

      .analytics-stat-card { padding: 17px; }

      .stat-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        color: #64748b;
        font-size: 11px;
      }

      .stat-icon,
      .panel-icon,
      .shortcut-icon {
        display: inline-grid;
        place-items: center;
        flex-shrink: 0;
        border-radius: 9px;
      }

      .stat-icon { width: 37px; height: 37px; font-size: 16px; }

      .stat-value {
        display: block;
        margin: 14px 0 8px;
        font-size: 24px;
        font-weight: 800;
        color: #172033;
        overflow-wrap: anywhere;
      }

      .analytics-stat-card small { color: #8490a5; font-size: 10px; }

      .blue { background: #dbeafe; color: #2563eb; }
      .cyan { background: #cffafe; color: #0891b2; }
      .violet { background: #ede9fe; color: #7c3aed; }
      .green { background: #d1fae5; color: #059669; }
      .orange { background: #ffedd5; color: #ea580c; }

      .analytics-panel { padding: 20px; }

      .panel-heading {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        margin-bottom: 20px;
      }

      .panel-heading h2 {
        margin: 0;
        color: #172033;
        font-size: 16px;
        font-weight: 700;
      }

      .panel-heading p {
        margin: 6px 0 0;
        color: #8490a5;
        font-size: 11px;
      }

      .panel-icon { width: 38px; height: 38px; font-size: 16px; }

      .revenue-chart {
        display: flex;
        align-items: flex-end;
        justify-content: space-around;
        gap: 10px;
        min-height: 220px;
        padding-top: 15px;
      }

      .revenue-column {
        display: flex;
        flex: 1;
        min-width: 0;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }

      .chart-value {
        color: #64748b;
        font-size: 10px;
        text-align: center;
        overflow-wrap: anywhere;
      }

      .bar-area {
        display: flex;
        width: 100%;
        height: 155px;
        align-items: flex-end;
        justify-content: center;
      }

      .revenue-bar {
        width: min(38px, 75%);
        min-height: 3px;
        border-radius: 6px 6px 2px 2px;
        background: linear-gradient(180deg, #14b8a6, #0f766e);
        transition: height .3s ease;
      }

      .chart-label {
        color: #64748b;
        font-size: 10px;
        text-align: center;
      }

      .status-chart {
        display: flex;
        flex-direction: column;
        gap: 20px;
        padding: 10px 0;
      }

      .status-label {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 8px;
        color: #475569;
        font-size: 12px;
        text-transform: capitalize;
      }

      .status-track {
        height: 9px;
        overflow: hidden;
        border-radius: 20px;
        background: #f1f5f9;
      }

      .status-fill {
        height: 100%;
        border-radius: 20px;
        background: #8b5cf6;
        transition: width .3s ease;
      }

      .popular-list { display: flex; flex-direction: column; }

      .popular-item {
        display: flex;
        align-items: center;
        gap: 13px;
        padding: 14px 0;
        border-bottom: 1px solid #f1f5f9;
      }

      .popular-item:last-child { border-bottom: 0; }

      .popular-rank {
        display: grid;
        width: 32px;
        height: 32px;
        place-items: center;
        flex-shrink: 0;
        border-radius: 9px;
        background: #f1f5f9;
        color: #475569;
        font-size: 12px;
        font-weight: 700;
      }

      .popular-info {
        display: flex;
        min-width: 0;
        flex: 1;
        flex-direction: column;
        gap: 5px;
      }

      .popular-info strong { color: #172033; font-size: 12px; }
      .popular-info small { color: #8490a5; font-size: 10px; }
      .popular-item > i { color: #94a3b8; }

      .shortcut-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      .shortcut-link {
        display: flex;
        align-items: center;
        gap: 9px;
        min-width: 0;
        padding: 12px 10px;
        border: 1px solid #e2e8f0;
        border-radius: 9px;
        color: #334155;
        text-decoration: none;
        font-size: 11px;
        transition: border-color .2s, background .2s;
      }

      .shortcut-link:hover {
        border-color: #99f6e4;
        background: #f0fdfa;
        color: #0f766e;
      }

      .shortcut-icon { width: 32px; height: 32px; font-size: 14px; }

      .shortcut-count {
        margin-left: auto;
        color: #64748b;
        font-size: 11px;
      }

      .shortcut-arrow { color: #94a3b8; font-size: 10px; }
      .recent-panel { margin-bottom: 22px; }

      .view-all-link {
        flex-shrink: 0;
        color: #0f766e;
        text-decoration: none;
        font-size: 11px;
        font-weight: 700;
      }

      .view-all-link:hover { color: #115e59; }

      .analytics-table { margin-bottom: 0; font-size: 12px; }

      .analytics-table thead th {
        padding: 12px 10px;
        border-bottom: 1px solid #e2e8f0;
        background: #f8fafc;
        color: #64748b;
        font-size: 10px;
        font-weight: 700;
        white-space: nowrap;
      }

      .analytics-table tbody td {
        padding: 13px 10px;
        color: #475569;
        border-color: #f1f5f9;
      }

      .booking-status {
        display: inline-block;
        padding: 5px 9px;
        border-radius: 20px;
        background: #f1f5f9;
        color: #475569;
        font-size: 10px;
        font-weight: 700;
      }

      .analytics-empty {
        display: flex;
        min-height: 120px;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 15px;
        color: #94a3b8;
        text-align: center;
      }

      .analytics-empty > i { font-size: 25px; }
      .analytics-empty p { margin: 0; font-size: 11px; }

      .dashboard-loading {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        min-height: 220px;
        color: #64748b;
        font-size: 13px;
      }

      .dashboard-error {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 20px;
        padding: 13px 15px;
        border: 1px solid #fecaca;
        border-radius: 9px;
        background: #fef2f2;
        color: #b91c1c;
        font-size: 12px;
      }

      .dashboard-error span { flex: 1; overflow-wrap: anywhere; }

      .dashboard-error button {
        border: 0;
        background: transparent;
        color: #b91c1c;
        font-weight: 700;
        cursor: pointer;
      }

      @media (max-width: 1100px) {
        .analytics-stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .analytics-panels { grid-template-columns: 1fr; }
      }

      @media (max-width: 576px) {
        .page-heading { align-items: flex-start; flex-direction: column; }
        .page-heading h1 { font-size: 23px; }
        .analytics-stat-grid { gap: 10px; }
        .analytics-stat-card { padding: 12px; }
        .stat-value { font-size: 20px; }
        .analytics-panel { padding: 14px; }
        .shortcut-grid { grid-template-columns: 1fr; }
        .revenue-chart { gap: 5px; }
        .chart-value, .chart-label { font-size: 9px; }
        .dashboard-error { align-items: flex-start; flex-wrap: wrap; }
      }
    `}</style>
  );
}
