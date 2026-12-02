/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
// src/HotelOwner_component/Home.jsx

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";

const API = "http://localhost:8080/api/v1";

const HOTEL_IMAGES = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1000&q=85",
];

const ROOM_IMAGES = [
  "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=85",
];

function readToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("jwtToken") ||
    localStorage.getItem("accessToken") ||
    ""
  );
}

function unwrap(result) {
  let data = result;

  for (let i = 0; i < 4; i++) {
    if (data && !Array.isArray(data) && data.data !== undefined) {
      data = data.data;
    } else {
      break;
    }
  }

  if (Array.isArray(data)) return data;

  if (data && typeof data === "object") {
    for (const key of ["hotels", "rooms", "content", "items", "results"]) {
      if (Array.isArray(data[key])) return data[key];
    }
  }

  return [];
}

function roomIsAvailable(room) {
  const value = room.availability ?? room.available ?? room.status;

  return (
    value === true ||
    String(value).toLowerCase() === "true" ||
    String(value).toUpperCase() === "AVAILABLE"
  );
}

function hotelImage(hotel, index) {
  const value =
    hotel.imageUrl ||
    hotel.image ||
    hotel.photoUrl ||
    hotel.hotelImage ||
    hotel.coverImage;

  if (typeof value === "string" && value.trim()) {
    if (/^https?:\/\//i.test(value)) return value;
    return `http://localhost:8080/${value.replace(/^\/+/, "")}`;
  }

  return HOTEL_IMAGES[index % HOTEL_IMAGES.length];
}

function roomImage(room, index) {
  const value = room.imageUrl || room.image || room.photoUrl;

  if (typeof value === "string" && value.trim()) {
    if (/^https?:\/\//i.test(value)) return value;
    return `http://localhost:8080/${value.replace(/^\/+/, "")}`;
  }

  return ROOM_IMAGES[index % ROOM_IMAGES.length];
}

function ImageWithFallback({ src, alt, className }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return failed ? (
    <div className={`${className} ho-image-fallback`}>
      <i className="bi bi-building" />
      <span>Image unavailable</span>
    </div>
  ) : (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export default function Home() {
  const navigate = useNavigate();

  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("hotels");
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const token = readToken();

      if (!token) {
        navigate("/login");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      };

      const [hotelResponse, roomResponse] = await Promise.all([
        fetch(`${API}/hotel/my-hotels`, { headers }),
        fetch(`${API}/room/my-rooms`, { headers }),
      ]);

      if (hotelResponse.status === 401 || roomResponse.status === 401) {
        navigate("/login");
        return;
      }

      if (!hotelResponse.ok) {
        throw new Error(
          `Failed to load hotels (HTTP ${hotelResponse.status}).`
        );
      }

      if (!roomResponse.ok) {
        throw new Error(
          `Failed to load rooms (HTTP ${roomResponse.status}).`
        );
      }

      const [hotelJson, roomJson] = await Promise.all([
        hotelResponse.json(),
        roomResponse.json(),
      ]);

      setHotels(unwrap(hotelJson));
      setRooms(unwrap(roomJson));
    } catch (err) {
      console.error("Hotel dashboard error:", err);
      setError(err.message || "Could not load dashboard information.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const availableRooms = rooms.filter(roomIsAvailable).length;

  const filteredHotels = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return hotels;

    return hotels.filter((hotel) =>
      [
        hotel.name,
        hotel.hotelName,
        hotel.address,
        hotel.location,
        hotel.city,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [hotels, search]);

  const filteredRooms = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return rooms;

    return rooms.filter((room) =>
      [
        room.name,
        room.roomName,
        room.roomType,
        room.type,
        room.hotelName,
        room.hotel?.name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [rooms, search]);

  const sections = [
    {
      title: "My Hotels",
      description: "Manage your properties and hotel information.",
      icon: "bi-buildings",
      color: "blue",
      path: "/hotel-owner/hotels",
      action: "View Hotels",
    },
    {
      title: "Room Management",
      description: "Add rooms, update prices, and manage availability.",
      icon: "bi-door-open",
      color: "green",
      path: "/hotel-owner/rooms",
      action: "Manage Rooms",
    },
    {
      title: "Bookings",
      description: "Review your guests' reservations and booking details.",
      icon: "bi-calendar-check",
      color: "orange",
      path: "/hotel-owner/bookings",
      action: "View Bookings",
    },
  ];

  return (
    <div className="ho-page">
      <Navbar />

      <style>{`
        .ho-page {
          min-height: 100vh;
          background: #f3f6fc;
          color: #1e293b;
          font-family: Arial, Helvetica, sans-serif;
          padding-bottom: 35px;
        }

        .ho-container {
          width: min(1320px, calc(100% - 36px));
          margin: 0 auto;
          padding: 32px 0;
        }

        .ho-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 18px;
          margin-bottom: 25px;
        }

        .ho-eyebrow {
          color: #1769f5;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.8px;
        }

        .ho-title {
          margin: 9px 0;
          font-size: clamp(27px, 4vw, 36px);
          font-weight: 800;
          letter-spacing: -.7px;
        }

        .ho-subtitle {
          margin: 0;
          color: #64748b;
          font-size: 14px;
          line-height: 1.7;
        }

        .ho-primary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 13px 18px;
          border: 1px solid #1769f5;
          border-radius: 10px;
          background: #1769f5;
          color: white;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s ease;
        }

        .ho-primary-btn:hover {
          color: white;
          background: #0e52cb;
          transform: translateY(-1px);
        }

        .ho-primary-btn:disabled {
          opacity: .65;
          cursor: wait;
        }

        .ho-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 17px;
          margin-bottom: 32px;
        }

        .ho-stat {
          display: flex;
          align-items: center;
          gap: 16px;
          min-width: 0;
          padding: 22px;
          border: 1px solid #e4eaf4;
          border-radius: 15px;
          background: white;
          box-shadow: 0 5px 16px rgba(15,23,42,.035);
        }

        .ho-stat-icon {
          display: grid;
          place-items: center;
          width: 54px;
          height: 54px;
          flex-shrink: 0;
          border-radius: 15px;
          font-size: 25px;
        }

        .ho-blue { color: #1769f5; background: #e8f0ff; }
        .ho-green { color: #16834a; background: #e1f7e9; }
        .ho-orange { color: #d97706; background: #fff2d8; }

        .ho-stat-label {
          margin-bottom: 5px;
          color: #64748b;
          font-size: 13px;
        }

        .ho-stat-value {
          font-size: 29px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .ho-section-heading {
          margin: 0 0 17px;
          font-size: 22px;
          font-weight: 800;
        }

        .ho-management {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 19px;
        }

        .ho-management-card {
          min-width: 0;
          padding: 23px;
          border: 1px solid #e4eaf4;
          border-radius: 16px;
          background: white;
          box-shadow: 0 5px 16px rgba(15,23,42,.035);
          transition: transform .2s, box-shadow .2s;
        }

        .ho-management-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 25px rgba(15,23,42,.08);
        }

        .ho-management-icon {
          display: grid;
          place-items: center;
          width: 49px;
          height: 49px;
          margin-bottom: 17px;
          border-radius: 13px;
          font-size: 23px;
        }

        .ho-management-card h3 {
          margin: 0 0 9px;
          font-size: 18px;
          font-weight: 800;
        }

        .ho-management-card p {
          min-height: 44px;
          margin: 0 0 20px;
          color: #64748b;
          font-size: 13px;
          line-height: 1.7;
        }

        .ho-outline-btn {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 10px 13px;
          border: 1px solid currentColor;
          border-radius: 8px;
          background: white;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          transition: .2s;
        }

        .ho-outline-blue { color: #1769f5; }
        .ho-outline-green { color: #16834a; }
        .ho-outline-orange { color: #d97706; }

        .ho-outline-blue:hover,
        .ho-outline-green:hover,
        .ho-outline-orange:hover {
          color: white;
        }

        .ho-outline-blue:hover { background: #1769f5; }
        .ho-outline-green:hover { background: #16834a; }
        .ho-outline-orange:hover { background: #d97706; }

        .ho-panel {
          margin-top: 25px;
          padding: 24px;
          border: 1px solid #e4eaf4;
          border-radius: 17px;
          background: white;
          box-shadow: 0 5px 16px rgba(15,23,42,.035);
        }

        .ho-panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 20px;
        }

        .ho-panel-title {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0;
          font-size: 21px;
          font-weight: 800;
        }

        .ho-panel-title i {
          color: #1769f5;
        }

        .ho-search {
          width: min(330px, 100%);
          padding: 11px 14px;
          border: 1px solid #dce4f0;
          border-radius: 9px;
          outline: none;
          font-size: 13px;
        }

        .ho-search:focus {
          border-color: #1769f5;
          box-shadow: 0 0 0 3px #1769f51a;
        }

        .ho-tabs {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .ho-tab {
          padding: 10px 15px;
          border: 1px solid #dce4f0;
          border-radius: 9px;
          background: white;
          color: #64748b;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .ho-tab.active {
          border-color: #1769f5;
          background: #eaf1ff;
          color: #1769f5;
        }

        .ho-hotel-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .ho-hotel-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid #e2e8f2;
          border-radius: 14px;
          background: white;
          transition: transform .2s, box-shadow .2s;
        }

        .ho-hotel-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 24px rgba(15,23,42,.08);
        }

        .ho-hotel-image {
          display: block;
          width: 100%;
          height: 205px;
          object-fit: cover;
          background: #eaf1fb;
        }

        .ho-image-fallback {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 9px;
          color: #1769f5;
          background: linear-gradient(135deg, #e4edff, #f5f8ff);
          font-size: 13px;
        }

        .ho-image-fallback i {
          font-size: 38px;
        }

        .ho-hotel-body {
          padding: 18px;
        }

        .ho-hotel-body h3 {
          margin: 0 0 8px;
          font-size: 17px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .ho-location {
          display: flex;
          align-items: flex-start;
          gap: 7px;
          color: #64748b;
          font-size: 13px;
          line-height: 1.6;
        }

        .ho-location i {
          color: #1769f5;
        }

        .ho-hotel-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 17px;
          padding-top: 15px;
          border-top: 1px solid #e9edf5;
        }

        .ho-room-pill {
          padding: 7px 10px;
          border-radius: 20px;
          background: #e9f8ef;
          color: #16834a;
          font-size: 12px;
          font-weight: 700;
        }

        .ho-manage-link {
          color: #1769f5;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
        }

        .ho-manage-link:hover {
          text-decoration: underline;
        }

        .ho-room-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }

        .ho-room-card {
          overflow: hidden;
          border: 1px solid #e2e8f2;
          border-radius: 13px;
          background: white;
        }

        .ho-room-image {
          display: block;
          width: 100%;
          height: 165px;
          object-fit: cover;
          background: #eaf1fb;
        }

        .ho-room-body {
          padding: 16px;
        }

        .ho-room-body h3 {
          margin: 0 0 8px;
          font-size: 16px;
          font-weight: 800;
        }

        .ho-status {
          display: inline-block;
          padding: 6px 9px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 800;
        }

        .ho-status.available {
          color: #16834a;
          background: #e1f7e9;
        }

        .ho-status.unavailable {
          color: #b45309;
          background: #fff2d8;
        }

        .ho-empty {
          grid-column: 1 / -1;
          padding: 38px 20px;
          border: 1px dashed #d6dfec;
          border-radius: 13px;
          color: #64748b;
          text-align: center;
          background: #fafcff;
        }

        .ho-empty i {
          display: block;
          margin-bottom: 12px;
          color: #1769f5;
          font-size: 37px;
        }

        .ho-alert {
          margin-bottom: 22px;
          padding: 15px 17px;
          border: 1px solid #fecaca;
          border-radius: 11px;
          color: #991b1b;
          background: #fef2f2;
          font-size: 14px;
          line-height: 1.6;
        }

        .ho-loading {
          padding: 55px 15px;
          color: #64748b;
          text-align: center;
        }

        .ho-footer {
          padding: 28px 10px 5px;
          color: #94a3b8;
          font-size: 12px;
          text-align: center;
        }

        @media (max-width: 900px) {
          .ho-management {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .ho-room-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .ho-container {
            width: calc(100% - 24px);
            padding-top: 23px;
          }

          .ho-stats,
          .ho-management,
          .ho-hotel-grid,
          .ho-room-grid {
            grid-template-columns: 1fr;
          }

          .ho-panel {
            padding: 17px;
          }

          .ho-panel-header {
            align-items: stretch;
          }

          .ho-search {
            width: 100%;
            box-sizing: border-box;
          }

          .ho-hotel-image {
            height: 195px;
          }

          .ho-primary-btn {
            width: 100%;
          }
        }
      `}</style>

      <main className="ho-container">
        <header className="ho-header">
          <div>
            <div className="ho-eyebrow">HOTEL MANAGEMENT</div>
            <h1 className="ho-title">Hotel Owner Dashboard</h1>
            <p className="ho-subtitle">
              Manage your properties, rooms, and reservations.
            </p>
          </div>

          <button
            className="ho-primary-btn"
            onClick={() => navigate("/hotel-owner/rooms")}
          >
            <i className="bi bi-plus-lg" />
            Manage Rooms
          </button>
        </header>

        {error && (
          <div className="ho-alert" role="alert">
            <i className="bi bi-exclamation-circle me-2" />
            {error}
            <button
              onClick={() => loadData(true)}
              style={{
                marginLeft: 12,
                border: 0,
                background: "transparent",
                color: "inherit",
                textDecoration: "underline",
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="ho-loading">
            <div className="spinner-border text-primary" role="status" />
            <p className="mt-3">Loading your hotel dashboard...</p>
          </div>
        ) : (
          <>
            <section className="ho-stats">
              <div className="ho-stat">
                <div className="ho-stat-icon ho-blue">
                  <i className="bi bi-buildings" />
                </div>
                <div>
                  <div className="ho-stat-label">My Hotels</div>
                  <div className="ho-stat-value">{hotels.length}</div>
                </div>
              </div>

              <div className="ho-stat">
                <div className="ho-stat-icon ho-green">
                  <i className="bi bi-door-open" />
                </div>
                <div>
                  <div className="ho-stat-label">Total Rooms</div>
                  <div className="ho-stat-value">{rooms.length}</div>
                </div>
              </div>

              <div className="ho-stat">
                <div className="ho-stat-icon ho-orange">
                  <i className="bi bi-check-circle" />
                </div>
                <div>
                  <div className="ho-stat-label">Available Rooms</div>
                  <div className="ho-stat-value">{availableRooms}</div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="ho-section-heading">Quick Management</h2>

              <div className="ho-management">
                {sections.map((section) => (
                  <article className="ho-management-card" key={section.title}>
                    <div
                      className={`ho-management-icon ho-${section.color}`}
                    >
                      <i className={`bi ${section.icon}`} />
                    </div>

                    <h3>{section.title}</h3>
                    <p>{section.description}</p>

                    <button
                      className={`ho-outline-btn ho-outline-${section.color}`}
                      onClick={() => navigate(section.path)}
                    >
                      {section.action}
                      <i className="bi bi-arrow-right" />
                    </button>
                  </article>
                ))}
              </div>
            </section>

            <section className="ho-panel">
              <div className="ho-panel-header">
                <h2 className="ho-panel-title">
                  <i className="bi bi-buildings" />
                  Your Properties
                </h2>

                <input
                  className="ho-search"
                  type="search"
                  placeholder="Search hotels or rooms..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label="Search hotels and rooms"
                />
              </div>

              <div className="ho-tabs">
                <button
                  className={`ho-tab ${activeTab === "hotels" ? "active" : ""}`}
                  onClick={() => setActiveTab("hotels")}
                >
                  <i className="bi bi-buildings me-2" />
                  My Hotels ({filteredHotels.length})
                </button>

                <button
                  className={`ho-tab ${activeTab === "rooms" ? "active" : ""}`}
                  onClick={() => setActiveTab("rooms")}
                >
                  <i className="bi bi-door-open me-2" />
                  My Rooms ({filteredRooms.length})
                </button>
              </div>

              {activeTab === "hotels" ? (
                <div className="ho-hotel-grid">
                  {filteredHotels.length === 0 ? (
                    <div className="ho-empty">
                      <i className="bi bi-building" />
                      <strong>
                        {hotels.length === 0
                          ? "No hotels found"
                          : "No matching hotels"}
                      </strong>
                      <p className="mb-0 mt-2">
                        {hotels.length === 0
                          ? "Your registered properties will appear here."
                          : "Try another hotel name or location."}
                      </p>
                    </div>
                  ) : (
                    filteredHotels.map((hotel) => {
                      const originalIndex = hotels.findIndex(
                        (item) => item.id === hotel.id
                      );

                      const hotelRooms = rooms.filter((room) => {
                        const roomHotelId =
                          room.hotelId ?? room.hotel?.id ?? room.hotel?.hotelId;

                        return (
                          roomHotelId != null &&
                          String(roomHotelId) === String(hotel.id)
                        );
                      });

                      return (
                        <article
                          className="ho-hotel-card"
                          key={hotel.id}
                        >
                          <ImageWithFallback
                            className="ho-hotel-image"
                            src={hotelImage(
                              hotel,
                              Math.max(0, originalIndex)
                            )}
                            alt={hotel.name || hotel.hotelName || "Hotel"}
                          />

                          <div className="ho-hotel-body">
                            <h3>
                              {hotel.name ||
                                hotel.hotelName ||
                                `Hotel #${hotel.id}`}
                            </h3>

                            <div className="ho-location">
                              <i className="bi bi-geo-alt-fill" />
                              <span>
                                {hotel.address ||
                                  hotel.location ||
                                  hotel.city ||
                                  "Location not provided"}
                              </span>
                            </div>

                            <div className="ho-hotel-footer">
                              <span className="ho-room-pill">
                                <i className="bi bi-door-open me-1" />
                                {hotelRooms.length
                                  ? `${hotelRooms.length} linked rooms`
                                  : "View rooms"}
                              </span>

                              <button
                                className="ho-manage-link"
                                onClick={() =>
                                  navigate(
                                    `/hotel-owner/rooms?hotelId=${hotel.id}`
                                  )
                                }
                                style={{
                                  padding: 0,
                                  border: 0,
                                  background: "transparent",
                                  cursor: "pointer",
                                }}
                              >
                                Manage rooms →
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              ) : (
                <div className="ho-room-grid">
                  {filteredRooms.length === 0 ? (
                    <div className="ho-empty">
                      <i className="bi bi-door-open" />
                      <strong>
                        {rooms.length === 0
                          ? "No rooms found"
                          : "No matching rooms"}
                      </strong>
                      <p className="mb-0 mt-2">
                        Add rooms or try a different search.
                      </p>
                    </div>
                  ) : (
                    filteredRooms.map((room, index) => {
                      const isAvailable = roomIsAvailable(room);
                      const roomName =
                        room.name ||
                        room.roomName ||
                        room.roomType ||
                        room.type ||
                        `Room #${room.id}`;

                      const hotelName =
                        room.hotelName ||
                        room.hotel?.name ||
                        room.hotel?.hotelName ||
                        "Hotel not specified";

                      return (
                        <article className="ho-room-card" key={room.id ?? index}>
                          <ImageWithFallback
                            className="ho-room-image"
                            src={roomImage(room, index)}
                            alt={roomName}
                          />

                          <div className="ho-room-body">
                            <h3>{roomName}</h3>

                            <p className="ho-location mb-3">
                              <i className="bi bi-building" />
                              {hotelName}
                            </p>

                            <span
                              className={`ho-status ${
                                isAvailable ? "available" : "unavailable"
                              }`}
                            >
                              {isAvailable ? "Available" : "Unavailable"}
                            </span>

                            {room.price != null && (
                              <div className="mt-3 fw-bold">
                                ₹{Number(room.price).toLocaleString("en-IN")}
                                <span className="text-muted fw-normal small">
                                  {" "} / night
                                </span>
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              )}
            </section>

            <div className="d-flex justify-content-end mt-3">
              <button
                className="btn btn-outline-secondary"
                onClick={() => loadData(true)}
                disabled={refreshing}
              >
                <i
                  className={`bi ${
                    refreshing ? "bi-arrow-repeat" : "bi-arrow-clockwise"
                  } me-2`}
                />
                {refreshing ? "Refreshing..." : "Refresh dashboard"}
              </button>
            </div>
          </>
        )}

        <footer className="ho-footer">
          © {new Date().getFullYear()} TourConnect. All rights reserved.
        </footer>
      </main>
    </div>
  );
}