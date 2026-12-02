/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
// src/HotelOwner_component/MyHotels.jsx

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";

const API_URL = "http://localhost:8080/api/v1/hotel";

const HOTEL_IMAGES = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=85",
];

function parseNested(value) {
  for (let i = 0; i < 12; i++) {
    if (typeof value === "string") {
      try {
        value = JSON.parse(value);
        continue;
      } catch {
        return value;
      }
    }

    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return value;
    }

    const keys = [
      "hotels",
      "items",
      "content",
      "results",
      "data",
      "response",
      "result",
    ];

    const key = keys.find(
      (item) => value[item] !== undefined && value[item] !== null
    );

    if (!key) return value;
    value = value[key];
  }

  return value;
}

function extractHotels(response) {
  const parsed = parseNested(response);

  if (Array.isArray(parsed)) {
    return parsed.filter(
      (item) => item && typeof item === "object" && item.id != null
    );
  }

  if (
    parsed &&
    typeof parsed === "object" &&
    parsed.id != null &&
    (parsed.name || parsed.hotelName)
  ) {
    return [parsed];
  }

  return [];
}

function getHotelImage(hotel, index) {
  const image =
    hotel.imageUrl ||
    hotel.imageURL ||
    hotel.image ||
    hotel.photoUrl ||
    hotel.hotelImage ||
    hotel.coverImage;

  if (typeof image === "string" && image.trim()) {
    if (/^https?:\/\//i.test(image)) return image;
    return `http://localhost:8080/${image.replace(/^\/+/, "")}`;
  }

  return HOTEL_IMAGES[index % HOTEL_IMAGES.length];
}

function HotelImage({ src, alt }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div className="mh-image-placeholder">
        <i className="bi bi-buildings-fill" />
        <span>Hotel image unavailable</span>
      </div>
    );
  }

  return (
    <img
      className="mh-hotel-image"
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export default function MyHotels() {
  const navigate = useNavigate();

  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [view, setView] = useState("grid");

  const [form, setForm] = useState({
    name: "",
    address: "",
    city: "",
    rating: "",
  });

  const request = useCallback(
    async (url, options = {}) => {
      const token =
        localStorage.getItem("token") ||
        localStorage.getItem("jwtToken") ||
        localStorage.getItem("accessToken");

      if (!token) {
        navigate("/login");
        throw new Error("Please log in to manage your hotels.");
      }

      const response = await fetch(url, {
        ...options,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
      });

      const text = await response.text();
      let result = text;

      try {
        result = text ? JSON.parse(text) : null;
      } catch {
        // Keep non-JSON responses readable.
      }

      if (!response.ok) {
        const parsed = parseNested(result);
        throw new Error(
          parsed?.message ||
            parsed?.error ||
            (typeof parsed === "string" && parsed) ||
            `Request failed with HTTP ${response.status}.`
        );
      }

      return result;
    },
    [navigate]
  );

  const loadHotels = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await request(`${API_URL}/all`);
      setHotels(extractHotels(result));
    } catch (err) {
      console.error("Loading hotels failed:", err);
      setError(err.message || "Could not load hotels.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    loadHotels();
  }, [loadHotels]);

  const resetForm = () => {
    setForm({ name: "", address: "", city: "", rating: "" });
    setEditingId(null);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim() || !form.address.trim() || !form.city.trim()) {
      setError("Please enter the hotel name, address, and city.");
      return;
    }

    const rating = form.rating.trim() === "" ? null : Number(form.rating);

    if (
      rating !== null &&
      (!Number.isFinite(rating) || rating < 0 || rating > 5)
    ) {
      setError("Hotel rating must be between 0 and 5.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      rating,
    };

    setSaving(true);

    try {
      const isEditing = editingId !== null;

      await request(
        isEditing
          ? `${API_URL}/update/${editingId}`
          : `${API_URL}/add`,
        {
          method: isEditing ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      );

      resetForm();
      await loadHotels();

      setSuccess(
        isEditing
          ? "Hotel updated successfully."
          : "Hotel added successfully."
      );

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message || "Could not save hotel.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (hotel) => {
    setError("");
    setSuccess("");
    setEditingId(hotel.id);

    setForm({
      name: hotel.name || hotel.hotelName || "",
      address: hotel.address || "",
      city: hotel.city || "",
      rating: hotel.rating == null ? "" : String(hotel.rating),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (hotel) => {
    const hotelName = hotel.name || hotel.hotelName || `#${hotel.id}`;

    if (!window.confirm(`Are you sure you want to delete "${hotelName}"?`)) {
      return;
    }

    setError("");
    setSuccess("");
    setDeletingId(hotel.id);

    try {
      await request(`${API_URL}/delete/${hotel.id}`, {
        method: "DELETE",
      });

      if (String(editingId) === String(hotel.id)) resetForm();

      await loadHotels();
      setSuccess("Hotel deleted successfully.");
    } catch (err) {
      setError(err.message || "Could not delete hotel.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredHotels = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = hotels.filter((hotel) =>
      [
        hotel.name || hotel.hotelName,
        hotel.address,
        hotel.city,
      ].some((value) => String(value || "").toLowerCase().includes(query))
    );

    return [...result].sort((a, b) => {
      if (sortBy === "name") {
        return String(a.name || a.hotelName || "").localeCompare(
          String(b.name || b.hotelName || "")
        );
      }

      if (sortBy === "rating") {
        return Number(b.rating || 0) - Number(a.rating || 0);
      }

      return Number(b.id || 0) - Number(a.id || 0);
    });
  }, [hotels, search, sortBy]);

  const ratedHotels = hotels.filter(
    (hotel) => hotel.rating !== null && hotel.rating !== undefined
  ).length;

  const cityCount = new Set(
    hotels
      .map((hotel) => String(hotel.city || "").trim().toLowerCase())
      .filter(Boolean)
  ).size;

  return (
    <>
      <Navbar />

      <div className="mh-page">
        <style>{`
          .mh-page {
            min-height: 100vh;
            padding: 28px 20px 50px;
            background: #f3f6fc;
            color: #1e293b;
            font-family: Arial, Helvetica, sans-serif;
          }

          .mh-container {
            max-width: 1360px;
            margin: auto;
          }

          .mh-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 16px;
            margin-bottom: 24px;
          }

          .mh-eyebrow {
            color: #1769f5;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 1.7px;
            margin-bottom: 8px;
          }

          .mh-title {
            margin: 0 0 8px;
            font-size: clamp(27px, 4vw, 35px);
            font-weight: 800;
            letter-spacing: -.7px;
          }

          .mh-subtitle {
            margin: 0;
            color: #64748b;
            font-size: 14px;
            line-height: 1.6;
          }

          .mh-header-actions {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
          }

          .mh-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 11px 15px;
            border: 1px solid transparent;
            border-radius: 8px;
            cursor: pointer;
            font-size: 13px;
            font-weight: 700;
            transition: all .2s ease;
          }

          .mh-btn:disabled {
            cursor: wait;
            opacity: .65;
          }

          .mh-btn-primary {
            background: #1769aa;
            border-color: #1769aa;
            color: white;
          }

          .mh-btn-primary:hover {
            background: #12558b;
            color: white;
          }

          .mh-btn-light {
            background: white;
            border-color: #1769f5;
            color: #1769f5;
          }

          .mh-btn-light:hover {
            background: #eaf1ff;
          }

          .mh-btn-muted {
            background: #e2e8f0;
            color: #334155;
          }

          .mh-btn-muted:hover {
            background: #cbd5e1;
          }

          .mh-stats {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 15px;
            margin-bottom: 22px;
          }

          .mh-stat {
            display: flex;
            align-items: center;
            gap: 13px;
            padding: 19px;
            background: white;
            border: 1px solid #e5ebf5;
            border-radius: 14px;
            box-shadow: 0 5px 17px rgba(15,23,42,.035);
          }

          .mh-stat-icon {
            display: grid;
            place-items: center;
            width: 47px;
            height: 47px;
            flex-shrink: 0;
            border-radius: 12px;
            background: #e8f2fc;
            color: #1769aa;
            font-size: 22px;
          }

          .mh-stat-label {
            color: #64748b;
            font-size: 13px;
            margin-bottom: 4px;
          }

          .mh-stat-value {
            color: #17324d;
            font-size: 26px;
            font-weight: 800;
          }

          .mh-panel {
            padding: 23px;
            margin-bottom: 22px;
            background: white;
            border: 1px solid #e5ebf5;
            border-radius: 15px;
            box-shadow: 0 5px 17px rgba(15,23,42,.035);
          }

          .mh-panel-heading {
            display: flex;
            align-items: center;
            gap: 9px;
            margin: 0 0 21px;
            color: #17324d;
            font-size: 20px;
            font-weight: 800;
          }

          .mh-panel-heading i {
            color: #1769aa;
          }

          .mh-form-grid {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 15px;
          }

          .mh-label {
            display: block;
            margin-bottom: 8px;
            color: #334155;
            font-size: 12px;
            font-weight: 700;
          }

          .mh-input {
            display: block;
            width: 100%;
            min-width: 0;
            box-sizing: border-box;
            padding: 12px;
            border: 1px solid #cbd8e8;
            border-radius: 8px;
            background: #fff;
            color: #1e293b;
            outline: none;
            font-size: 13px;
            transition: border-color .2s, box-shadow .2s;
          }

          .mh-input:focus {
            border-color: #1769f5;
            box-shadow: 0 0 0 3px #1769f51a;
          }

          .mh-form-actions {
            display: flex;
            gap: 9px;
            flex-wrap: wrap;
            margin-top: 17px;
          }

          .mh-alert {
            padding: 13px 15px;
            border-radius: 9px;
            margin-bottom: 17px;
            font-size: 13px;
            line-height: 1.6;
            overflow-wrap: anywhere;
          }

          .mh-error {
            background: #fee2e2;
            color: #991b1b;
          }

          .mh-success {
            background: #dcfce7;
            color: #166534;
          }

          .mh-collection-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 15px;
            margin-bottom: 20px;
          }

          .mh-collection-title {
            margin: 0 0 7px;
            color: #17324d;
            font-size: 20px;
            font-weight: 800;
          }

          .mh-collection-subtitle {
            margin: 0;
            color: #64748b;
            font-size: 13px;
          }

          .mh-tools {
            display: flex;
            gap: 10px;
            align-items: center;
            flex-wrap: wrap;
          }

          .mh-search-wrap {
            position: relative;
            width: min(290px, 100%);
          }

          .mh-search-icon {
            position: absolute;
            top: 13px;
            left: 13px;
            color: #64748b;
          }

          .mh-search {
            padding-left: 37px;
          }

          .mh-sort {
            width: auto;
            min-width: 135px;
          }

          .mh-view-toggle {
            display: flex;
            padding: 3px;
            gap: 3px;
            border: 1px solid #dbe4f0;
            border-radius: 9px;
            background: #f8fafc;
          }

          .mh-view-btn {
            padding: 9px 11px;
            border: 0;
            border-radius: 6px;
            background: transparent;
            color: #64748b;
            cursor: pointer;
          }

          .mh-view-btn.active {
            background: #1769aa;
            color: white;
          }

          .mh-hotel-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 18px;
          }

          .mh-hotel-grid.list {
            grid-template-columns: 1fr;
          }

          .mh-hotel-card {
            overflow: hidden;
            min-width: 0;
            border: 1px solid #dfe7f2;
            border-radius: 13px;
            background: white;
            transition: transform .2s ease, box-shadow .2s ease;
          }

          .mh-hotel-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 12px 25px rgba(15,23,42,.09);
          }

          .mh-image-wrap {
            position: relative;
            height: 205px;
            overflow: hidden;
            background: #eaf1fb;
          }

          .mh-hotel-image {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: transform .4s ease;
          }

          .mh-hotel-card:hover .mh-hotel-image {
            transform: scale(1.045);
          }

          .mh-image-placeholder {
            display: flex;
            height: 100%;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            gap: 9px;
            color: #1769aa;
            background: linear-gradient(135deg, #1769aa, #7eb9e8);
            font-size: 13px;
          }

          .mh-image-placeholder i {
            font-size: 40px;
          }

          .mh-hotel-number {
            position: absolute;
            top: 11px;
            right: 11px;
            padding: 6px 9px;
            border-radius: 7px;
            background: white;
            color: #1769aa;
            font-size: 12px;
            font-weight: 800;
            box-shadow: 0 2px 7px #00000012;
          }

          .mh-hotel-body {
            padding: 17px;
          }

          .mh-hotel-name {
            margin: 0 0 13px;
            color: #17324d;
            font-size: 18px;
            font-weight: 800;
            overflow-wrap: anywhere;
          }

          .mh-detail {
            display: flex;
            gap: 9px;
            align-items: flex-start;
            margin-bottom: 10px;
            color: #64748b;
            font-size: 13px;
            line-height: 1.5;
            overflow-wrap: anywhere;
          }

          .mh-detail i {
            flex-shrink: 0;
            color: #1769aa;
          }

          .mh-rating {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            margin-top: 14px;
            padding: 11px;
            border-radius: 8px;
            background: #f7f9fc;
            color: #64748b;
            font-size: 12px;
          }

          .mh-rating-value {
            color: #b7791f;
            font-weight: 800;
          }

          .mh-stars {
            display: inline-flex;
            gap: 2px;
            margin-right: 5px;
          }

          .mh-card-actions {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
            margin-top: 15px;
          }

          .mh-edit-btn,
          .mh-delete-btn {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 7px;
            padding: 10px;
            border: 1px solid transparent;
            border-radius: 7px;
            cursor: pointer;
            font-size: 12px;
            font-weight: 800;
            transition: .2s;
          }

          .mh-edit-btn {
            background: #1769aa;
            color: white;
          }

          .mh-edit-btn:hover {
            background: #12558b;
          }

          .mh-delete-btn {
            background: #fee2e2;
            color: #b91c1c;
          }

          .mh-delete-btn:hover {
            background: #fecaca;
          }

          .mh-edit-btn:disabled,
          .mh-delete-btn:disabled {
            opacity: .6;
            cursor: wait;
          }

          .mh-empty {
            padding: 45px 20px;
            border: 1px dashed #d2deed;
            border-radius: 12px;
            background: #f8fafc;
            color: #64748b;
            text-align: center;
          }

          .mh-empty i {
            display: block;
            margin-bottom: 12px;
            color: #94a3b8;
            font-size: 42px;
          }

          .mh-empty h3 {
            margin: 0 0 8px;
            color: #334155;
            font-size: 18px;
          }

          .mh-empty p {
            margin: 0;
            font-size: 13px;
          }

          .mh-footer {
            padding: 20px 10px 0;
            color: #94a3b8;
            text-align: center;
            font-size: 12px;
          }

          @media (max-width: 1000px) {
            .mh-form-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }

            .mh-stats {
              grid-template-columns: repeat(3, minmax(0, 1fr));
            }

            .mh-hotel-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }

            .mh-tools {
              width: 100%;
            }

            .mh-search-wrap {
              flex: 1;
            }
          }

          @media (max-width: 650px) {
            .mh-page {
              padding: 20px 12px 35px;
            }

            .mh-stats {
              grid-template-columns: 1fr;
            }

            .mh-form-grid,
            .mh-hotel-grid,
            .mh-hotel-grid.list {
              grid-template-columns: 1fr;
            }

            .mh-panel {
              padding: 16px;
            }

            .mh-tools {
              align-items: stretch;
            }

            .mh-search-wrap {
              width: 100%;
              flex-basis: 100%;
            }

            .mh-sort {
              flex: 1;
            }

            .mh-image-wrap {
              height: 195px;
            }

            .mh-header-actions {
              width: 100%;
            }

            .mh-header-actions .mh-btn {
              flex: 1;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .mh-hotel-card,
            .mh-hotel-image,
            .mh-btn {
              transition: none;
            }
          }
        `}</style>

        <main className="mh-container">
          <header className="mh-header">
            <div>
              <div className="mh-eyebrow">HOTEL MANAGEMENT</div>
              <h1 className="mh-title">My Hotels</h1>
              <p className="mh-subtitle">
                Manage your hotels, details, and ratings.
              </p>
            </div>

            <div className="mh-header-actions">
              <button
                type="button"
                className="mh-btn mh-btn-light"
                onClick={() => navigate("/hotel-owner")}
              >
                <i className="bi bi-arrow-left" />
                Dashboard
              </button>

              <button
                type="button"
                className="mh-btn mh-btn-muted"
                onClick={loadHotels}
                disabled={loading}
              >
                <i className="bi bi-arrow-clockwise" />
                {loading ? "Refreshing..." : "Refresh"}
              </button>
            </div>
          </header>

          {error && (
            <div className="mh-alert mh-error" role="alert">
              <i className="bi bi-exclamation-circle me-2" />
              {error}
            </div>
          )}

          {success && (
            <div className="mh-alert mh-success" role="status">
              <i className="bi bi-check-circle me-2" />
              {success}
            </div>
          )}

          <section className="mh-stats">
            <div className="mh-stat">
              <div className="mh-stat-icon">
                <i className="bi bi-buildings" />
              </div>
              <div>
                <div className="mh-stat-label">Total Hotels</div>
                <div className="mh-stat-value">{hotels.length}</div>
              </div>
            </div>

            <div className="mh-stat">
              <div className="mh-stat-icon">
                <i className="bi bi-star-fill" />
              </div>
              <div>
                <div className="mh-stat-label">Rated Hotels</div>
                <div className="mh-stat-value">{ratedHotels}</div>
              </div>
            </div>

            <div className="mh-stat">
              <div className="mh-stat-icon">
                <i className="bi bi-geo-alt-fill" />
              </div>
              <div>
                <div className="mh-stat-label">Cities Covered</div>
                <div className="mh-stat-value">{cityCount}</div>
              </div>
            </div>
          </section>

          <section className="mh-panel">
            <h2 className="mh-panel-heading">
              <i
                className={`bi ${
                  editingId !== null ? "bi-pencil-square" : "bi-plus-circle"
                }`}
              />
              {editingId !== null ? "Edit Hotel" : "Add New Hotel"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="mh-form-grid">
                <div>
                  <label className="mh-label" htmlFor="hotelName">
                    Hotel Name *
                  </label>
                  <input
                    className="mh-input"
                    id="hotelName"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter hotel name"
                    required
                  />
                </div>

                <div>
                  <label className="mh-label" htmlFor="hotelAddress">
                    Address *
                  </label>
                  <input
                    className="mh-input"
                    id="hotelAddress"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter hotel address"
                    required
                  />
                </div>

                <div>
                  <label className="mh-label" htmlFor="hotelCity">
                    City *
                  </label>
                  <input
                    className="mh-input"
                    id="hotelCity"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Enter city"
                    required
                  />
                </div>

                <div>
                  <label className="mh-label" htmlFor="hotelRating">
                    Rating (0–5)
                  </label>
                  <input
                    className="mh-input"
                    id="hotelRating"
                    name="rating"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={form.rating}
                    onChange={handleChange}
                    placeholder="e.g. 4.5"
                  />
                </div>
              </div>

              <div className="mh-form-actions">
                <button
                  className="mh-btn mh-btn-primary"
                  type="submit"
                  disabled={saving}
                >
                  <i
                    className={`bi ${
                      saving
                        ? "bi-hourglass-split"
                        : editingId !== null
                        ? "bi-check-lg"
                        : "bi-plus-lg"
                    }`}
                  />
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Update Hotel"
                    : "Add Hotel"}
                </button>

                {editingId !== null && (
                  <button
                    className="mh-btn mh-btn-muted"
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="mh-panel">
            <div className="mh-collection-header">
              <div>
                <h2 className="mh-collection-title">
                  Your Hotel Collection
                </h2>
                <p className="mh-collection-subtitle">
                  {filteredHotels.length}{" "}
                  {filteredHotels.length === 1 ? "hotel" : "hotels"} found
                </p>
              </div>

              <div className="mh-tools">
                <div className="mh-search-wrap">
                  <i className="bi bi-search mh-search-icon" />
                  <input
                    className="mh-input mh-search"
                    aria-label="Search hotels"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search name, address, city..."
                  />
                </div>

                <select
                  className="mh-input mh-sort"
                  aria-label="Sort hotels"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                >
                  <option value="newest">Newest first</option>
                  <option value="name">Name A–Z</option>
                  <option value="rating">Highest rating</option>
                </select>

                <div className="mh-view-toggle">
                  <button
                    type="button"
                    title="Grid view"
                    aria-label="Grid view"
                    className={`mh-view-btn ${
                      view === "grid" ? "active" : ""
                    }`}
                    onClick={() => setView("grid")}
                  >
                    <i className="bi bi-grid-3x3-gap-fill" />
                  </button>

                  <button
                    type="button"
                    title="List view"
                    aria-label="List view"
                    className={`mh-view-btn ${
                      view === "list" ? "active" : ""
                    }`}
                    onClick={() => setView("list")}
                  >
                    <i className="bi bi-list-ul" />
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="mh-empty">
                <div className="spinner-border text-primary" role="status" />
                <p className="mt-3 mb-0">Loading your hotels...</p>
              </div>
            ) : filteredHotels.length === 0 ? (
              <div className="mh-empty">
                <i className="bi bi-buildings" />
                <h3>
                  {search ? "No matching hotels" : "No hotels yet"}
                </h3>
                <p>
                  {search
                    ? "Try another hotel name, address, or city."
                    : "Add your first hotel using the form above."}
                </p>
              </div>
            ) : (
              <div className={`mh-hotel-grid ${view}`}>
                {filteredHotels.map((hotel, index) => (
                  <article className="mh-hotel-card" key={hotel.id}>
                    <div className="mh-image-wrap">
                      <HotelImage
                        src={getHotelImage(hotel, index)}
                        alt={hotel.name || hotel.hotelName || "Hotel"}
                      />

                      <span className="mh-hotel-number">#{hotel.id}</span>
                    </div>

                    <div className="mh-hotel-body">
                      <h3 className="mh-hotel-name">
                        {hotel.name || hotel.hotelName || `Hotel #${hotel.id}`}
                      </h3>

                      <div className="mh-detail">
                        <i className="bi bi-geo-alt-fill" />
                        <span>{hotel.address || "No address provided"}</span>
                      </div>

                      <div className="mh-detail">
                        <i className="bi bi-building" />
                        <span>{hotel.city || "City not provided"}</span>
                      </div>

                      <div className="mh-rating">
                        <span>Hotel rating</span>
                        <strong className="mh-rating-value">
                          {hotel.rating != null ? (
                            <>
                              <span className="mh-stars">
                                {Array.from({ length: 5 }, (_, star) => (
                                  <i
                                    key={star}
                                    className={`bi ${
                                      star < Math.round(Number(hotel.rating))
                                        ? "bi-star-fill"
                                        : "bi-star"
                                    }`}
                                  />
                                ))}
                              </span>
                              {hotel.rating} / 5
                            </>
                          ) : (
                            "Not rated"
                          )}
                        </strong>
                      </div>

                      <div className="mh-card-actions">
                        <button
                          type="button"
                          className="mh-edit-btn"
                          onClick={() => handleEdit(hotel)}
                        >
                          <i className="bi bi-pencil" />
                          Edit
                        </button>

                        <button
                          type="button"
                          className="mh-delete-btn"
                          disabled={deletingId === hotel.id}
                          onClick={() => handleDelete(hotel)}
                        >
                          <i className="bi bi-trash" />
                          {deletingId === hotel.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <footer className="mh-footer">
            © {new Date().getFullYear()} TourConnect. All rights reserved.
          </footer>
        </main>
      </div>
    </>
  );
}