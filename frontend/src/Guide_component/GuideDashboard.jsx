/* eslint-disable no-unused-vars */
/* eslint-disable no-useless-assignment */
// src/Guide_component/GuideDashboard.jsx

import React from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar.jsx";

export default function GuideDashboard() {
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

  const dashboardCards = [
    {
      title: "My Profile",
      description:
        "View your guide account and manage your personal information.",
      icon: "bi-person-circle",
      color: "primary",
      path: "/guide/profile",
      action: "View Profile",
      number: "01",
    },
    {
      title: "My Tours",
      description:
        "Explore your assigned tour packages, discover destinations, and review tour details.",
      icon: "bi-map",
      color: "success",
      path: "/guide/tours",
      action: "Explore Tours",
      number: "02",
    },
    {
      title: "My Bookings",
      description:
        "Review reservations, customer details, travel dates, and booking information.",
      icon: "bi-calendar-check",
      color: "warning",
      path: "/guide/bookings",
      action: "View Bookings",
      number: "03",
    },
  ];

  return (
    <div className="guide-dashboard">
      <Navbar />

      <style>{`
        .guide-dashboard {
          min-height: 100vh;
          background: #f4f7fc;
          color: #1e293b;
          font-family: Arial, Helvetica, sans-serif;
        }

        .gd-container {
          max-width: 1500px;
          margin: 0 auto;
          padding: 24px;
        }

        .gd-hero {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          padding: 45px;
          color: #fff;
          border-radius: 22px;
          background: linear-gradient(115deg, #1268f5 0%, #0d4196 100%);
          box-shadow: 0 12px 30px rgba(22, 86, 190, 0.15);
        }

        .gd-hero::before,
        .gd-hero::after {
          content: "";
          position: absolute;
          z-index: -1;
          border: 1px solid rgba(255,255,255,.15);
          border-radius: 50%;
          pointer-events: none;
        }

        .gd-hero::before {
          width: 340px;
          height: 340px;
          top: -210px;
          right: 8%;
          box-shadow: 0 0 0 35px rgba(255,255,255,.035),
                      0 0 0 70px rgba(255,255,255,.025);
        }

        .gd-hero::after {
          width: 260px;
          height: 260px;
          bottom: -220px;
          right: 25%;
          box-shadow: 0 0 0 35px rgba(255,255,255,.035);
        }

        .gd-brand {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 14px;
          border-radius: 8px;
          color: #1265ef;
          background: white;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .7px;
        }

        .gd-hero h1 {
          margin: 23px 0 13px;
          font-size: clamp(30px, 4vw, 43px);
          font-weight: 800;
          line-height: 1.2;
          overflow-wrap: anywhere;
        }

        .gd-hero p {
          max-width: 650px;
          margin: 0 0 25px;
          color: rgba(255,255,255,.9);
          font-size: 15px;
          line-height: 1.8;
        }

        .gd-hero-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 13px 19px;
          border: 1px solid #fff;
          border-radius: 9px;
          color: #1265ef;
          background: #fff;
          text-decoration: none;
          font-size: 14px;
          font-weight: 700;
          transition: transform .2s, background .2s;
        }

        .gd-hero-btn:hover {
          transform: translateY(-2px);
          color: #0d4196;
          background: #eff6ff;
        }

        .gd-section-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin: 32px 0 22px;
        }

        .gd-section-head h2 {
          margin: 0 0 7px;
          font-size: clamp(25px, 3vw, 31px);
          font-weight: 800;
        }

        .gd-section-head p {
          margin: 0;
          color: #64748b;
          font-size: 14px;
          line-height: 1.6;
        }

        .gd-workspace-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 15px;
          border-radius: 8px;
          color: #145fd0;
          background: #e2edff;
          font-size: 12px;
          font-weight: 800;
        }

        .gd-cards {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px;
        }

        .gd-card {
          position: relative;
          display: flex;
          flex-direction: column;
          min-width: 0;
          padding: 27px 25px 24px;
          overflow: hidden;
          border: 1px solid #e9eef5;
          border-radius: 19px;
          background: #fff;
          box-shadow: 0 4px 12px rgba(15,23,42,.035);
          transition: transform .22s ease, box-shadow .22s ease;
        }

        .gd-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 30px rgba(15,23,42,.09);
        }

        .gd-card::after {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          opacity: 0;
          transition: opacity .2s;
        }

        .gd-card:hover::after {
          opacity: 1;
        }

        .gd-primary::after { background: #1671f9; }
        .gd-success::after { background: #059669; }
        .gd-warning::after { background: #f5a400; }

        .gd-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 24px;
        }

        .gd-icon {
          display: grid;
          place-items: center;
          width: 65px;
          height: 65px;
          border-radius: 17px;
          font-size: 29px;
        }

        .gd-primary .gd-icon {
          color: #1671f9;
          background: #e1edff;
        }

        .gd-success .gd-icon {
          color: #07864e;
          background: #d9f3e6;
        }

        .gd-warning .gd-icon {
          color: #d99100;
          background: #fff1c9;
        }

        .gd-number {
          color: #dbe3ef;
          font-size: 29px;
          font-weight: 800;
        }

        .gd-card h3 {
          margin: 0 0 11px;
          font-size: 23px;
          font-weight: 800;
        }

        .gd-card p {
          flex: 1;
          min-height: 64px;
          margin: 0 0 23px;
          color: #64748b;
          font-size: 14px;
          line-height: 1.75;
        }

        .gd-card-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          align-self: flex-start;
          gap: 10px;
          padding: 11px 14px;
          border: 1px solid currentColor;
          border-radius: 9px;
          background: #fff;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          transition: color .2s, background .2s;
        }

        .gd-primary .gd-card-btn { color: #1671f9; }
        .gd-success .gd-card-btn { color: #07864e; }
        .gd-warning .gd-card-btn { color: #d99100; }

        .gd-primary .gd-card-btn:hover {
          color: white;
          background: #1671f9;
        }

        .gd-success .gd-card-btn:hover {
          color: white;
          background: #07864e;
        }

        .gd-warning .gd-card-btn:hover {
          color: white;
          background: #d99100;
        }

        .gd-workspace {
          margin-top: 24px;
          padding: 30px;
          border: 1px solid #e9eef5;
          border-radius: 19px;
          background: white;
          box-shadow: 0 4px 12px rgba(15,23,42,.035);
        }

        .gd-workspace-title {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 0 0 28px;
          font-size: 22px;
          font-weight: 800;
        }

        .gd-workspace-title i {
          color: #f5a400;
          font-size: 26px;
        }

        .gd-workspace-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 27px;
        }

        .gd-workspace-item {
          display: flex;
          align-items: flex-start;
          gap: 15px;
          min-width: 0;
        }

        .gd-workspace-item > i {
          margin-top: 1px;
          font-size: 27px;
        }

        .gd-workspace-item:nth-child(1) > i { color: #1671f9; }
        .gd-workspace-item:nth-child(2) > i { color: #07864e; }
        .gd-workspace-item:nth-child(3) > i { color: #e9a000; }

        .gd-workspace-item h4 {
          margin: 0 0 8px;
          font-size: 14px;
          font-weight: 800;
        }

        .gd-workspace-item p {
          margin: 0;
          color: #64748b;
          font-size: 13px;
          line-height: 1.7;
        }

        .gd-quick-links {
          display: flex;
          flex-wrap: wrap;
          gap: 11px;
          margin-top: 24px;
        }

        .gd-quick-link {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 11px 15px;
          border: 1px solid #d9e1ec;
          border-radius: 9px;
          color: #334155;
          background: white;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          transition: .2s;
        }

        .gd-quick-link:hover {
          color: #1265ef;
          border-color: #1265ef;
          background: #eff6ff;
        }

        .gd-footer {
          padding: 30px 10px 5px;
          color: #94a3b8;
          text-align: center;
          font-size: 12px;
        }

        @media (max-width: 950px) {
          .gd-cards {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .gd-workspace-grid {
            grid-template-columns: 1fr;
            gap: 22px;
          }
        }

        @media (max-width: 580px) {
          .gd-container {
            padding: 13px;
          }

          .gd-hero {
            padding: 27px 21px;
            border-radius: 16px;
          }

          .gd-hero h1 {
            font-size: 30px;
          }

          .gd-section-head {
            align-items: flex-start;
            flex-direction: column;
          }

          .gd-cards {
            grid-template-columns: 1fr;
            gap: 15px;
          }

          .gd-card {
            padding: 22px;
          }

          .gd-workspace {
            padding: 23px 19px;
          }

          .gd-workspace-title {
            font-size: 19px;
          }

          .gd-quick-links {
            flex-direction: column;
          }

          .gd-quick-link {
            justify-content: center;
          }
        }
      `}</style>

      <main className="gd-container">
        <section className="gd-hero">
          <span className="gd-brand">
            <i className="bi bi-compass" />
            TOURCONNECT GUIDE
          </span>

          <h1>Welcome back, {username}!</h1>

          <p>
            Manage your tours, review bookings, and keep your guide
            profile up to date from one convenient workspace.
          </p>

          <Link to="/guide/tours" className="gd-hero-btn">
            <i className="bi bi-compass" />
            Explore My Tours
            <i className="bi bi-arrow-right" />
          </Link>
        </section>

        <section>
          <div className="gd-section-head">
            <div>
              <h2>Guide Dashboard</h2>
              <p>
                Everything you need to manage your guide activities.
              </p>
            </div>

            <span className="gd-workspace-badge">
              <i className="bi bi-person-workspace" />
              Guide Workspace
            </span>
          </div>

          <div className="gd-cards">
            {dashboardCards.map((card) => (
              <article
                className={`gd-card gd-${card.color}`}
                key={card.title}
              >
                <div className="gd-card-top">
                  <div className="gd-icon">
                    <i className={`bi ${card.icon}`} />
                  </div>
                  <span className="gd-number">{card.number}</span>
                </div>

                <h3>{card.title}</h3>
                <p>{card.description}</p>

                <Link to={card.path} className="gd-card-btn">
                  {card.action}
                  <i className="bi bi-arrow-right" />
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="gd-workspace">
          <h3 className="gd-workspace-title">
            <i className="bi bi-lightbulb" />
            Your Guide Workspace
          </h3>

          <div className="gd-workspace-grid">
            <div className="gd-workspace-item">
              <i className="bi bi-map" />
              <div>
                <h4>Manage Tours</h4>
                <p>
                  Explore tour details and review your assigned packages.
                </p>
              </div>
            </div>

            <div className="gd-workspace-item">
              <i className="bi bi-people" />
              <div>
                <h4>Review Bookings</h4>
                <p>
                  Check reservation details and booking information.
                </p>
              </div>
            </div>

            <div className="gd-workspace-item">
              <i className="bi bi-person-check" />
              <div>
                <h4>Maintain Your Profile</h4>
                <p>
                  Keep your guide account information accurate and up to date.
                </p>
              </div>
            </div>
          </div>
        </section>

        <nav className="gd-quick-links" aria-label="Guide quick links">
          <Link to="/guide/profile" className="gd-quick-link">
            <i className="bi bi-person" />
            My Profile
          </Link>

          <Link to="/guide/tours" className="gd-quick-link">
            <i className="bi bi-map" />
            My Tours
          </Link>

          <Link to="/guide/bookings" className="gd-quick-link">
            <i className="bi bi-calendar-check" />
            My Bookings
          </Link>
        </nav>

        <footer className="gd-footer">
          © {new Date().getFullYear()} TourConnect. All rights reserved.
        </footer>
      </main>
    </div>
  );
}