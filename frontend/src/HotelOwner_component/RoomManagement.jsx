/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const API = "http://localhost:8080/api/v1";

const initialForm = {
  roomNumber: "",
  roomType: "Standard",
  capacity: "2",
  pricePerNight: "",
  available: true,
};

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f6fb",
    color: "#1e293b",
    fontFamily: "Arial, sans-serif",
  },
  navbar: {
    minHeight: 54,
    background: "linear-gradient(100deg, #0860ed, #2166f5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 3%",
    gap: 15,
    flexWrap: "wrap",
    color: "#fff",
  },
  brand: {
    color: "#fff",
    fontSize: 21,
    fontWeight: 700,
    textDecoration: "none",
    whiteSpace: "nowrap",
  },
  navLinks: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 5,
    flexWrap: "wrap",
  },
  navLink: {
    color: "#fff",
    textDecoration: "none",
    padding: "10px 12px",
    borderRadius: 8,
    fontSize: 13,
  },
  logout: {
    border: "none",
    background: "#fff",
    color: "#dc2626",
    padding: "10px 15px",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 600,
    marginLeft: 5,
  },
  content: {
    width: "94%",
    maxWidth: 1600,
    margin: "0 auto",
    padding: "25px 0 45px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 15,
    flexWrap: "wrap",
    marginBottom: 25,
  },
  heading: {
    fontSize: 34,
    fontWeight: 700,
    margin: "0 0 8px",
  },
  subtitle: {
    color: "#64748b",
    fontSize: 14,
    margin: 0,
  },
  card: {
    background: "#fff",
    border: "1px solid #e1e8f2",
    borderRadius: 13,
    padding: 22,
    marginBottom: 20,
    boxShadow: "0 4px 15px rgba(15,23,42,.045)",
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: 700,
    margin: "0 0 20px",
  },
  label: {
    display: "block",
    fontSize: 13,
    marginBottom: 9,
    color: "#334155",
  },
  input: {
    width: "100%",
    minWidth: 0,
    height: 41,
    boxSizing: "border-box",
    border: "1px solid #d4dfef",
    borderRadius: 7,
    padding: "0 12px",
    fontSize: 13,
    background: "#fff",
    color: "#1e293b",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
    gap: 16,
  },
  primaryButton: {
    border: "none",
    borderRadius: 7,
    padding: "11px 16px",
    background: "#176bb0",
    color: "#fff",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 13,
  },
  secondaryButton: {
    border: "1px solid #cbd5e1",
    borderRadius: 7,
    padding: "10px 14px",
    background: "#e2e8f0",
    color: "#26364b",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 13,
  },
  dangerButton: {
    border: "none",
    borderRadius: 6,
    padding: "8px 11px",
    background: "#fee2e2",
    color: "#b91c1c",
    cursor: "pointer",
    fontWeight: 600,
  },
  editButton: {
    border: "none",
    borderRadius: 6,
    padding: "8px 11px",
    background: "#176bb0",
    color: "#fff",
    cursor: "pointer",
    fontWeight: 600,
    marginRight: 7,
  },
  alert: {
    borderRadius: 7,
    padding: "13px 16px",
    marginBottom: 20,
    fontSize: 13,
    overflowWrap: "anywhere",
  },
  tableWrap: {
    width: "100%",
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 13,
    textAlign: "left",
  },
  th: {
    padding: "14px 10px",
    borderBottom: "1px solid #dbe3ee",
    background: "#f8fafc",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "14px 10px",
    borderBottom: "1px solid #e2e8f0",
  },
  empty: {
    padding: "45px 15px",
    textAlign: "center",
    color: "#64748b",
  },
};

// Handles CustomResponse, nested objects, and JSON strings.
function parseNested(value) {
  let result = value;

  for (let i = 0; i < 10 && typeof result === "string"; i++) {
    try {
      result = JSON.parse(result);
    } catch {
      return result;
    }
  }

  return result;
}

function extractList(response, resourceName) {
  const root = parseNested(response);
  const visited = new Set();

  function findArray(value, depth = 0) {
    value = parseNested(value);

    if (depth > 12 || value == null) return null;
    if (Array.isArray(value)) return value;
    if (typeof value !== "object") return null;
    if (visited.has(value)) return null;

    visited.add(value);

    const preferredKeys = [
      resourceName,
      "data",
      "content",
      "items",
      "results",
      "records",
    ];

    for (const key of preferredKeys) {
      if (value[key] !== undefined && value[key] !== null) {
        const found = findArray(value[key], depth + 1);
        if (found) return found;
      }
    }

    for (const child of Object.values(value)) {
      const found = findArray(child, depth + 1);
      if (found) return found;
    }

    return null;
  }

  const list = findArray(root);

  return Array.isArray(list) ? list : [];
}

function getErrorMessage(result, status) {
  const parsed = parseNested(result);

  return (
    parsed?.message ||
    parsed?.error ||
    (typeof parsed === "string" && parsed) ||
    `Request failed (${status})`
  );
}

export default function RoomManagement() {
  const navigate = useNavigate();

  const [hotels, setHotels] = useState([]);
  const [selectedHotelId, setSelectedHotelId] = useState("");
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  const [loadingHotels, setLoadingHotels] = useState(true);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const request = useCallback(async (path, options = {}) => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      throw new Error("Please log in again.");
    }

    let response;

    try {
      response = await fetch(`${API}${path}`, {
        ...options,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...options.headers,
          Authorization: `Bearer ${token}`,
        },
      });
    } catch {
      throw new Error(
        "Cannot connect to the backend. Make sure Spring Boot is running on port 8080."
      );
    }

    const text = await response.text();
    let result = text;

    try {
      result = text ? JSON.parse(text) : null;
    } catch {
      // Preserve plain-text responses.
    }

    if (!response.ok) {
      throw new Error(getErrorMessage(result, response.status));
    }

    return result;
  }, [navigate]);

  const loadHotels = useCallback(async () => {
    setLoadingHotels(true);
    setError("");

    try {
      const result = await request("/hotel/all");
      console.log("Hotel API response:", result);

      const list = extractList(result, "hotels").filter(
        hotel => hotel && hotel.id != null
      );

      console.log("Extracted hotels:", list);
      setHotels(list);

      setSelectedHotelId(current => {
        if (current && list.some(h => String(h.id) === String(current))) {
          return current;
        }

        return list.length ? String(list[0].id) : "";
      });

      if (list.length === 0) {
        setRooms([]);
      }
    } catch (err) {
      console.error("Loading hotels failed:", err);
      setHotels([]);
      setSelectedHotelId("");
      setRooms([]);
      setError(`Could not load hotels: ${err.message}`);
    } finally {
      setLoadingHotels(false);
    }
  }, [request]);

  const loadRooms = useCallback(async hotelId => {
    if (!hotelId) {
      setRooms([]);
      return;
    }

    setLoadingRooms(true);
    setError("");

    try {
      // Exact endpoint from your RoomController.
      const result = await request(
        `/room/hotel/${encodeURIComponent(hotelId)}`
      );

      console.log("Raw room API response:", result);

      const list = extractList(result, "rooms").filter(
        room => room && room.id != null
      );

      console.log("Extracted rooms:", list);
      setRooms(list);
    } catch (err) {
      console.error("Loading rooms failed:", err);
      setRooms([]);
      setError(`Could not load rooms: ${err.message}`);
    } finally {
      setLoadingRooms(false);
    }
  }, [request]);

  useEffect(() => {
    loadHotels();
  }, [loadHotels]);

  useEffect(() => {
    if (selectedHotelId) {
      loadRooms(selectedHotelId);
    } else {
      setRooms([]);
    }
  }, [selectedHotelId, loadRooms]);

  const handleFormChange = event => {
    const { name, value, checked, type } = event.target;

    setForm(current => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async event => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedHotelId) {
      setError("Please add and select a hotel first.");
      return;
    }

    const payload = {
      roomNumber: String(form.roomNumber).trim(),
      roomType: form.roomType,
      capacity: Number(form.capacity),
      price: Number(form.pricePerNight),
      availability: Boolean(form.available),
      hotel: {
        id: Number(selectedHotelId),
      },
    };

    if (
      !payload.roomNumber ||
      !payload.roomType ||
      !Number.isFinite(payload.capacity) ||
      payload.capacity < 1 ||
      !Number.isFinite(payload.price) ||
      payload.price < 0
    ) {
      setError("Please enter valid room details.");
      return;
    }

    setSaving(true);

    try {
      if (editingId !== null) {
        await request(`/room/update/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        setSuccess("Room updated successfully.");
      } else {
        const result = await request("/room/add", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        console.log("Add room response:", result);
        setSuccess("Room added successfully.");
      }

      resetForm();
      await loadRooms(selectedHotelId);
    } catch (err) {
      console.error("Saving room failed:", err);
      setError(err.message || "Could not save room.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = room => {
    setError("");
    setSuccess("");
    setEditingId(room.id);

    setForm({
      roomNumber: String(room.roomNumber ?? ""),
      roomType: room.roomType ?? "Standard",
      capacity: String(room.capacity ?? 2),
      pricePerNight: String(room.price ?? ""),
      available: Boolean(room.availability),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async room => {
    if (!window.confirm(`Delete room ${room.roomNumber || room.id}?`)) {
      return;
    }

    setError("");
    setSuccess("");
    setDeletingId(room.id);

    try {
      await request(`/room/delete/${room.id}`, {
        method: "DELETE",
      });

      if (String(editingId) === String(room.id)) {
        resetForm();
      }

      setSuccess("Room deleted successfully.");
      await loadRooms(selectedHotelId);
    } catch (err) {
      console.error("Deleting room failed:", err);
      setError(err.message || "Could not delete room.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredRooms = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return rooms;

    return rooms.filter(room =>
      [
        room.roomNumber,
        room.roomType,
        room.capacity,
        room.price,
        room.availability ? "available" : "unavailable",
      ].some(value =>
        String(value ?? "").toLowerCase().includes(query)
      )
    );
  }, [rooms, search]);

  const selectedHotel = hotels.find(
    hotel => String(hotel.id) === String(selectedHotelId)
  );

  const logout = () => {
    ["token", "role", "user", "userData", "id"].forEach(key =>
      localStorage.removeItem(key)
    );

    navigate("/login");
  };

  return (
    <div style={styles.page}>
      <nav style={styles.navbar}>
        <NavLink to="/hotel-owner" style={styles.brand}>
          <i className="bi bi-buildings" /> TourConnect
        </NavLink>

        <div style={styles.navLinks}>
          {[
            { to: "/hotel-owner", label: "Dashboard", icon: "bi-grid" },
            { to: "/hotel-owner/hotels", label: "My Hotels", icon: "bi-buildings" },
            { to: "/hotel-owner/rooms", label: "Rooms", icon: "bi-door-closed" },
            { to: "/hotel-owner/bookings", label: "Bookings", icon: "bi-calendar-check" },
          ].map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/hotel-owner"}
              style={({ isActive }) => ({
                ...styles.navLink,
                background: isActive ? "rgba(255,255,255,.18)" : "transparent",
              })}
            >
              <i className={`bi ${item.icon}`} /> {item.label}
            </NavLink>
          ))}

          <button onClick={logout} style={styles.logout}>
            <i className="bi bi-box-arrow-right" /> Logout
          </button>
        </div>
      </nav>

      <main style={styles.content}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.heading}>Room Management</h1>
            <p style={styles.subtitle}>
              Manage room details, prices and availability.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/hotel-owner")}
            style={{
              ...styles.primaryButton,
              background: "transparent",
              color: "#0860ed",
              border: "1px solid #0860ed",
            }}
          >
            ← Dashboard
          </button>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              ...styles.alert,
              background: "#fee2e2",
              border: "1px solid #fecaca",
              color: "#991b1b",
            }}
          >
            <i className="bi bi-exclamation-circle" /> {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            style={{
              ...styles.alert,
              background: "#dcfce7",
              border: "1px solid #bbf7d0",
              color: "#166534",
            }}
          >
            <i className="bi bi-check-circle" /> {success}
          </div>
        )}

        <section style={styles.card}>
          <label htmlFor="hotelSelect" style={styles.label}>
            Select Hotel
          </label>

          <select
            id="hotelSelect"
            value={selectedHotelId}
            onChange={event => {
              setSelectedHotelId(event.target.value);
              setSearch("");
              resetForm();
              setSuccess("");
              setError("");
            }}
            style={styles.input}
            disabled={loadingHotels || hotels.length === 0}
          >
            <option value="">
              {loadingHotels ? "Loading hotels..." : "Choose a hotel"}
            </option>

            {hotels.map(hotel => (
              <option key={hotel.id} value={String(hotel.id)}>
                {hotel.name || `Hotel ${hotel.id}`} — {hotel.city || ""}
              </option>
            ))}
          </select>

          {!loadingHotels && hotels.length === 0 && (
            <p style={{ ...styles.subtitle, marginTop: 12 }}>
              No hotels found. Add a hotel under My Hotels first.
            </p>
          )}

          {selectedHotel && (
            <p style={{ ...styles.subtitle, marginTop: 12 }}>
              Managing rooms for <strong>{selectedHotel.name}</strong>
              {selectedHotel.city ? ` · ${selectedHotel.city}` : ""}
            </p>
          )}
        </section>

        <section style={styles.card}>
          <h2 style={styles.cardTitle}>
            <i
              className={`bi ${editingId !== null ? "bi-pencil-square" : "bi-plus-circle"}`}
              style={{ color: "#0860ed" }}
            />{" "}
            {editingId !== null ? "Edit Room" : "Add New Room"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div style={styles.grid}>
              <div>
                <label htmlFor="roomNumber" style={styles.label}>
                  Room Number
                </label>
                <input
                  id="roomNumber"
                  name="roomNumber"
                  value={form.roomNumber}
                  onChange={handleFormChange}
                  placeholder="101"
                  style={styles.input}
                  required
                />
              </div>

              <div>
                <label htmlFor="roomType" style={styles.label}>
                  Room Type
                </label>
                <select
                  id="roomType"
                  name="roomType"
                  value={form.roomType}
                  onChange={handleFormChange}
                  style={styles.input}
                  required
                >
                  <option value="Standard">Standard</option>
                  <option value="Deluxe">Deluxe</option>
                  <option value="Suite">Suite</option>
                  <option value="Family">Family</option>
                  <option value="Single">Single</option>
                  <option value="Double">Double</option>
                </select>
              </div>

              <div>
                <label htmlFor="capacity" style={styles.label}>
                  Guest Capacity
                </label>
                <input
                  id="capacity"
                  name="capacity"
                  type="number"
                  min="1"
                  value={form.capacity}
                  onChange={handleFormChange}
                  style={styles.input}
                  required
                />
              </div>

              <div>
                <label htmlFor="pricePerNight" style={styles.label}>
                  Price per Night (₹)
                </label>
                <input
                  id="pricePerNight"
                  name="pricePerNight"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.pricePerNight}
                  onChange={handleFormChange}
                  placeholder="2500"
                  style={styles.input}
                  required
                />
              </div>
            </div>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                margin: "18px 0",
                fontSize: 13,
              }}
            >
              <input
                type="checkbox"
                name="available"
                checked={form.available}
                onChange={handleFormChange}
              />
              Room is available for booking
            </label>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                type="submit"
                disabled={saving || !selectedHotelId}
                style={{
                  ...styles.primaryButton,
                  opacity: saving || !selectedHotelId ? 0.65 : 1,
                }}
              >
                <i className={`bi ${editingId !== null ? "bi-check-lg" : "bi-plus-lg"}`} />{" "}
                {saving
                  ? "Saving..."
                  : editingId !== null
                  ? "Update Room"
                  : "Add Room"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={resetForm}
                  style={styles.secondaryButton}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section style={styles.card}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 14,
              marginBottom: 20,
            }}
          >
            <div>
              <h2 style={{ ...styles.cardTitle, marginBottom: 8 }}>
                Your Rooms
              </h2>
              <p style={{ ...styles.subtitle, fontSize: 13 }}>
                {filteredRooms.length} room(s)
                {search.trim() ? " found" : ""}
              </p>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input
                aria-label="Search rooms"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search room number or type..."
                style={{ ...styles.input, width: 250 }}
              />

              <button
                type="button"
                style={styles.secondaryButton}
                disabled={loadingRooms || !selectedHotelId}
                onClick={() => loadRooms(selectedHotelId)}
              >
                <i className="bi bi-arrow-clockwise" /> Refresh
              </button>
            </div>
          </div>

          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Room</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Capacity</th>
                  <th style={styles.th}>Price/Night</th>
                  <th style={styles.th}>Availability</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loadingRooms ? (
                  <tr>
                    <td colSpan="6" style={styles.empty}>
                      <i className="bi bi-arrow-repeat" /> Loading rooms...
                    </td>
                  </tr>
                ) : filteredRooms.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={styles.empty}>
                      <i
                        className="bi bi-door-closed"
                        style={{ fontSize: 30 }}
                      />
                      <p style={{ margin: "12px 0 5px", color: "#334155" }}>
                        {rooms.length === 0
                          ? "No rooms found for this hotel."
                          : "No rooms match your search."}
                      </p>
                      {rooms.length === 0 && selectedHotelId && (
                        <small>Add a room using the form above.</small>
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredRooms.map(room => (
                    <tr key={room.id}>
                      <td style={styles.td}>{room.roomNumber}</td>
                      <td style={styles.td}>{room.roomType}</td>
                      <td style={styles.td}>{room.capacity}</td>
                      <td style={styles.td}>
                        ₹{Number(room.price ?? 0).toLocaleString("en-IN")}
                      </td>
                      <td style={styles.td}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "5px 9px",
                            borderRadius: 20,
                            fontSize: 12,
                            background: room.availability ? "#dcfce7" : "#fee2e2",
                            color: room.availability ? "#166534" : "#991b1b",
                          }}
                        >
                          {room.availability ? "Available" : "Unavailable"}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <button
                          type="button"
                          style={styles.editButton}
                          onClick={() => handleEdit(room)}
                        >
                          <i className="bi bi-pencil" /> Edit
                        </button>

                        <button
                          type="button"
                          disabled={deletingId === room.id}
                          style={{
                            ...styles.dangerButton,
                            opacity: deletingId === room.id ? 0.6 : 1,
                          }}
                          onClick={() => handleDelete(room)}
                        >
                          <i className="bi bi-trash" />{" "}
                          {deletingId === room.id ? "Deleting..." : "Delete"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
