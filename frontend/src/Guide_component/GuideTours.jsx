/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar.jsx";

const API_BASE = "http://localhost:8080/api/v1";
const IMAGE_BASE = "http://localhost:8080";

const TOUR_IMAGES = {
  konkan:
    "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=85",
  ladakh:
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85",
  mountain:
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85",
  default:
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=85",
};

function getToken() {
  try {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");

    return (
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      user.token ||
      user.jwtToken ||
      ""
    );
  } catch {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      ""
    );
  }
}

function unwrapResponse(result) {
  let data = result;

  for (let i = 0; i < 5; i++) {
    if (data == null || Array.isArray(data)) break;

    if (data.data !== undefined) {
      data = data.data;
    } else {
      break;
    }
  }

  if (Array.isArray(data)) return data;

  if (data && typeof data === "object") {
    if (Array.isArray(data.tours)) return data.tours;
    if (Array.isArray(data.packages)) return data.packages;
    if (Array.isArray(data.content)) return data.content;
    if (Array.isArray(data.items)) return data.items;
  }

  return [];
}

function getDestination(tour) {
  if (tour.destination && typeof tour.destination === "object") {
    return (
      tour.destination.name ||
      tour.destination.destinationName ||
      tour.destinationName ||
      "Destination not specified"
    );
  }

  return (
    tour.destinationName ||
    tour.destination ||
    "Destination not specified"
  );
}

function getDuration(tour) {
  return tour.durationDays ?? tour.duration ?? "—";
}

function formatPrice(price) {
  const amount = Number(price);

  if (price == null || price === "" || !Number.isFinite(amount)) {
    return "Price unavailable";
  }

  return `₹${amount.toLocaleString("en-IN")}`;
}

function getTourImage(tour) {
  const imageValue =
    tour.imageUrls?.[0] ||
    tour.imageUrl ||
    tour.image ||
    tour.photoUrl ||
    tour.coverImage ||
    tour.thumbnail ||
    "";

  if (typeof imageValue === "string" && imageValue.trim()) {
    const image = imageValue.trim();

    if (
      /^https?:\/\//i.test(image) ||
      image.startsWith("data:") ||
      image.startsWith("blob:")
    ) {
      return image;
    }

    return `${IMAGE_BASE}/${image.replace(/^\/+/, "")}`;
  }

  const text =
    `${tour.name || ""} ${tour.packageName || ""} ${getDestination(tour)}`.toLowerCase();

  if (
    /konkan|kokan|ratnagiri|sindhudurg|coastal|beach|goa/.test(text)
  ) {
    return TOUR_IMAGES.konkan;
  }

  if (/ladakh|leh|kashmir/.test(text)) {
    return TOUR_IMAGES.ladakh;
  }

  if (/mountain|himalaya|manali|shimla|hill/.test(text)) {
    return TOUR_IMAGES.mountain;
  }

  return TOUR_IMAGES.default;
}

function TourImage({ tour }) {
  const [failed, setFailed] = useState(false);
  const imageUrl = getTourImage(tour);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  if (failed) {
    return (
      <div className="gt-image-placeholder">
        <i className="bi bi-map" />
        <span>Explore your next destination</span>
      </div>
    );
  }

  return (
    <img
      className="gt-tour-image"
      src={imageUrl}
      alt={`${tour.name || tour.packageName || "Tour"} destination`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export default function GuideTours() {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchTours = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Your login token is missing. Please log in again.");
      }

      const response = await fetch(`${API_BASE}/guide/tours`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const responseText = await response.text();
      let result = {};

      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error("The server returned an invalid response.");
      }

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            "Access denied. Please log in as a guide and check your backend security permissions."
          );
        }

        throw new Error(
          result.message ||
            `Unable to load tours (HTTP ${response.status}).`
        );
      }

      const data = unwrapResponse(result);

      if (!Array.isArray(data)) {
        throw new Error("The tours API did not return a list.");
      }

      setTours(data);
    } catch (err) {
      console.error("Guide tours loading error:", err);
      setError(err.message || "Unable to load your assigned tours.");
      setTours([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTours();
  }, [fetchTours]);

  const filteredTours = tours.filter((tour) => {
    const term = search.trim().toLowerCase();

    if (!term) return true;

    return [
      tour.name,
      tour.packageName,
      tour.description,
      getDestination(tour),
      tour.hotelName,
      tour.guideName,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(term);
  });

  const destinationCount = new Set(
    tours
      .map((tour) => getDestination(tour))
      .filter((destination) => destination !== "Destination not specified")
      .map((destination) => destination.toLowerCase())
  ).size;

  const totalDays = tours.reduce((total, tour) => {
    const duration = Number(getDuration(tour));
    return total + (Number.isFinite(duration) ? duration : 0);
  }, 0);

  return (
    <div className="gt-page">
      <Navbar />

      <style>{`
        .gt-page {
          min-height: 100vh;
          background: #f4f7fc;
          color: #1e293b;
          padding-bottom: 35px;
        }

        .gt-main {
          width: min(1280px, calc(100% - 36px));
          margin: 26px auto;
          padding: 32px;
          background: #fff;
          border: 1px solid #e8edf5;
          border-radius: 22px;
          box-shadow: 0 8px 35px rgba(20, 40, 80, .055);
        }

        .gt-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 28px;
        }

        .gt-heading {
          display: flex;
          align-items: center;
          gap: 17px;
        }

        .gt-heading-icon {
          font-size: 43px;
          color: #059669;
        }

        .gt-title {
          margin: 0 0 8px;
          font-size: clamp(28px, 4vw, 36px);
          font-weight: 800;
          letter-spacing: -.8px;
        }

        .gt-subtitle {
          margin: 0;
          color: #64748b;
          line-height: 1.6;
        }

        .gt-refresh {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 17px;
          border: 1px solid #1671f9;
          border-radius: 10px;
          background: #fff;
          color: #1671f9;
          font-weight: 700;
          transition: .2s;
        }

        .gt-refresh:hover {
          background: #eff6ff;
        }

        .gt-refresh:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .gt-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 17px;
          margin-bottom: 25px;
        }

        .gt-stat {
          display: flex;
          align-items: center;
          gap: 17px;
          padding: 20px;
          border-radius: 13px;
          min-height: 100px;
          min-width: 0;
        }

        .gt-stat-blue {
          background: #eff6ff;
          border-left: 4px solid #1671f9;
        }

        .gt-stat-red {
          background: #fff1f2;
          border-left: 4px solid #ef4444;
        }

        .gt-stat-green {
          background: #effaf3;
          border-left: 4px solid #059669;
        }

        .gt-stat-icon {
          display: grid;
          place-items: center;
          width: 52px;
          height: 52px;
          flex-shrink: 0;
          border-radius: 50%;
          background: rgba(255,255,255,.8);
          font-size: 23px;
        }

        .gt-stat-label {
          display: block;
          margin-bottom: 7px;
          color: #64748b;
          font-size: 13px;
        }

        .gt-stat-value {
          font-size: 25px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .gt-search {
          position: relative;
          margin-bottom: 25px;
        }

        .gt-search-icon {
          position: absolute;
          top: 50%;
          left: 17px;
          transform: translateY(-50%);
          color: #64748b;
          font-size: 19px;
        }

        .gt-search input {
          width: 100%;
          box-sizing: border-box;
          padding: 15px 18px 15px 47px;
          border: 1px solid #d7e0ed;
          border-radius: 11px;
          outline: none;
          font-size: 14px;
          background: #fff;
        }

        .gt-search input:focus {
          border-color: #1671f9;
          box-shadow: 0 0 0 3px rgba(22,113,249,.1);
        }

        .gt-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
        }

        .gt-card {
          min-width: 0;
          overflow: hidden;
          background: #fff;
          border: 1px solid #e0e8f2;
          border-radius: 16px;
          box-shadow: 0 5px 18px rgba(15,23,42,.05);
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .gt-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 14px 30px rgba(15,23,42,.11);
        }

        .gt-image-wrap {
          height: 245px;
          position: relative;
          overflow: hidden;
          background: #eaf1fb;
        }

        .gt-tour-image {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .4s ease;
        }

        .gt-card:hover .gt-tour-image {
          transform: scale(1.045);
        }

        .gt-image-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 10px;
          color: #1671f9;
          background: linear-gradient(135deg, #e1edff, #f4f7fc);
        }

        .gt-image-placeholder i {
          font-size: 42px;
        }

        .gt-image-placeholder span {
          color: #64748b;
          font-size: 13px;
        }

        .gt-duration {
          position: absolute;
          top: 16px;
          right: 16px;
          padding: 9px 14px;
          color: white;
          background: #1671f9;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 800;
          box-shadow: 0 3px 12px #0002;
        }

        .gt-card-body {
          padding: 22px;
        }

        .gt-card-title {
          margin: 0 0 11px;
          font-size: 22px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .gt-destination {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 13px;
          color: #64748b;
          font-size: 14px;
        }

        .gt-pin {
          color: #1671f9;
          font-size: 18px;
        }

        .gt-description {
          min-height: 45px;
          margin: 0 0 18px;
          color: #64748b;
          font-size: 14px;
          line-height: 1.65;
          overflow-wrap: anywhere;
        }

        .gt-detail {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 13px 0;
          border-top: 1px solid #e8edf5;
          font-size: 13px;
        }

        .gt-detail-label {
          color: #64748b;
        }

        .gt-detail-value {
          text-align: right;
          font-weight: 700;
          overflow-wrap: anywhere;
        }

        .gt-price-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 5px;
          padding-top: 16px;
          border-top: 1px solid #e8edf5;
        }

        .gt-price {
          color: #1671f9;
          font-size: 23px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .gt-empty {
          grid-column: 1 / -1;
          padding: 40px 20px;
          text-align: center;
          background: #f8fafc;
          border: 1px solid #e5eaf2;
          border-radius: 14px;
        }

        .gt-error {
          grid-column: 1 / -1;
          padding: 24px;
          background: #fef2f2;
          color: #b91c1c;
          border-radius: 12px;
          overflow-wrap: anywhere;
        }

        .gt-retry {
          padding: 9px 14px;
          border: 1px solid #b91c1c;
          border-radius: 8px;
          background: white;
          color: #b91c1c;
          font-weight: 700;
        }

        .gt-back {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          margin-top: 26px;
          padding: 12px 18px;
          border-radius: 10px;
          background: #1671f9;
          color: white;
          text-decoration: none;
          font-size: 14px;
          font-weight: 700;
          transition: .2s;
        }

        .gt-back:hover {
          color: white;
          background: #075bd7;
        }

        .gt-loading {
          grid-column: 1 / -1;
          padding: 55px 20px;
          text-align: center;
          color: #64748b;
        }

        @media (max-width: 850px) {
          .gt-main {
            padding: 24px;
          }

          .gt-stats {
            grid-template-columns: 1fr;
          }

          .gt-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 520px) {
          .gt-main {
            width: calc(100% - 20px);
            margin: 12px auto;
            padding: 17px;
            border-radius: 15px;
          }

          .gt-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .gt-heading {
            align-items: flex-start;
            gap: 10px;
          }

          .gt-heading-icon {
            font-size: 32px;
          }

          .gt-image-wrap {
            height: 195px;
          }

          .gt-card-body {
            padding: 17px;
          }

          .gt-card-title {
            font-size: 20px;
          }

          .gt-price-row {
            align-items: flex-start;
          }
        }
      `}</style>

      <main className="gt-main">
        <header className="gt-header">
          <div className="gt-heading">
            <i className="bi bi-map gt-heading-icon" />
            <div>
              <h1 className="gt-title">My Tours</h1>
              <p className="gt-subtitle">
                Discover the tour packages assigned to you.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="gt-refresh"
            onClick={fetchTours}
            disabled={loading}
          >
            <i className="bi bi-arrow-clockwise" />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </header>

        <section className="gt-stats">
          <div className="gt-stat gt-stat-blue">
            <div className="gt-stat-icon">🧳</div>
            <div>
              <span className="gt-stat-label">Assigned packages</span>
              <div className="gt-stat-value">{tours.length}</div>
            </div>
          </div>

          <div className="gt-stat gt-stat-red">
            <div className="gt-stat-icon">📍</div>
            <div>
              <span className="gt-stat-label">Destinations</span>
              <div className="gt-stat-value">{destinationCount}</div>
            </div>
          </div>

          <div className="gt-stat gt-stat-green">
            <div className="gt-stat-icon">📅</div>
            <div>
              <span className="gt-stat-label">Total Duration</span>
              <div className="gt-stat-value">{totalDays} days</div>
            </div>
          </div>
        </section>

        <div className="gt-search">
          <i className="bi bi-search gt-search-icon" />
          <input
            type="search"
            placeholder="Search by package name or destination..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search assigned tours"
          />
        </div>

        <section className="gt-grid">
          {loading ? (
            <div className="gt-loading">
              <div
                className="spinner-border text-primary"
                role="status"
              />
              <p className="mt-3">Loading your assigned tours...</p>
            </div>
          ) : error ? (
            <div className="gt-error" role="alert">
              <strong>Could not load tours.</strong>
              <p className="mt-2 mb-3">{error}</p>
              <button className="gt-retry" onClick={fetchTours}>
                Try again
              </button>
            </div>
          ) : filteredTours.length === 0 ? (
            <div className="gt-empty">
              <i
                className="bi bi-map"
                style={{ fontSize: 44, color: "#1671f9" }}
              />
              <h3 className="mt-3">
                {tours.length === 0
                  ? "No tours assigned yet"
                  : "No matching tours"}
              </h3>
              <p className="gt-subtitle">
                {tours.length === 0
                  ? "Ask your administrator to assign a tour package to your guide account."
                  : "Try searching for another package or destination."}
              </p>
            </div>
          ) : (
            filteredTours.map((tour, index) => (
              <article
                className="gt-card"
                key={tour.id ?? `${tour.name || tour.packageName}-${index}`}
              >
                <div className="gt-image-wrap">
                  <TourImage tour={tour} />
                  <span className="gt-duration">
                    {getDuration(tour)} days
                  </span>
                </div>

                <div className="gt-card-body">
                  <h2 className="gt-card-title">
                    {tour.name || tour.packageName || "Tour Package"}
                  </h2>

                  <div className="gt-destination">
                    <i className="bi bi-geo-alt-fill gt-pin" />
                    <span>{getDestination(tour)}</span>
                  </div>

                  <p className="gt-description">
                    {tour.description ||
                      `Discover the beauty of ${getDestination(tour)} with this assigned tour package.`}
                  </p>

                  <div className="gt-detail">
                    <span className="gt-detail-label">
                      <i className="bi bi-calendar3 me-2" />
                      Duration
                    </span>
                    <strong className="gt-detail-value">
                      {getDuration(tour)} days
                    </strong>
                  </div>

                  <div className="gt-detail">
                    <span className="gt-detail-label">
                      <i className="bi bi-geo-alt me-2" />
                      Destination
                    </span>
                    <strong className="gt-detail-value">
                      {getDestination(tour)}
                    </strong>
                  </div>

                  {tour.hotelName && (
                    <div className="gt-detail">
                      <span className="gt-detail-label">
                        <i className="bi bi-building me-2" />
                        Hotel
                      </span>
                      <strong className="gt-detail-value">
                        {tour.hotelName}
                      </strong>
                    </div>
                  )}

                  <div className="gt-price-row">
                    <div className="gt-price">
                      {formatPrice(tour.price)}
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        <Link to="/guide" className="gt-back">
          <i className="bi bi-arrow-left" />
          Back to Dashboard
        </Link>
      </main>
    </div>
  );
}