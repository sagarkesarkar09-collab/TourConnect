/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useCallback, useEffect, useState } from "react";

const API = "http://localhost:8080/api/v1";

const initialForm = {
  name: "",
  address: "",
  city: "",
  rating: "",
  destinationId: "",
};

function getToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("jwtToken") ||
    localStorage.getItem("jwt") ||
    localStorage.getItem("accessToken") ||
    ""
  );
}

async function apiRequest(path, options = {}) {
  const token = getToken();

  const headers = {
    Accept: "application/json",
    ...options.headers,
  };

  if (options.body) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let result = {};

  if (text) {
    try {
      result = JSON.parse(text);
    } catch {
      result = { message: text };
    }
  }

  if (!response.ok) {
    throw new Error(
      result.message || `Request failed with status ${response.status}`
    );
  }

  return result;
}

function extractArray(result) {
  let value = result;

  for (let i = 0; i < 6; i++) {
    if (Array.isArray(value)) {
      return value;
    }

    if (typeof value === "string") {
      try {
        value = JSON.parse(value);
        continue;
      } catch {
        return [];
      }
    }

    if (
      value &&
      typeof value === "object" &&
      Object.prototype.hasOwnProperty.call(value, "data")
    ) {
      value = value.data;
      continue;
    }

    break;
  }

  return [];
}

function getDestinationName(hotel) {
  return hotel.destinationName || hotel.destination?.name || "N/A";
}

function getDestinationId(hotel) {
  return hotel.destinationId ?? hotel.destination?.id ?? "";
}

export default function Hotel() {
  const [hotels, setHotels] = useState([]);
  const [destinations, setDestinations] = useState([]);

  const [formData, setFormData] = useState(initialForm);
  const [editId, setEditId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const getHotels = useCallback(async () => {
    const result = await apiRequest("/hotel/all");
    const list = extractArray(result);

    console.log("Hotels loaded:", list);
    setHotels(list);
  }, []);

  const getDestinations = useCallback(async () => {
    const result = await apiRequest("/destination/all");
    const list = extractArray(result);

    console.log("Destinations loaded:", list);
    setDestinations(list);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        getHotels(),
        getDestinations(),
      ]);

      const errors = results
        .filter((result) => result.status === "rejected")
        .map((result) => result.reason?.message || "Request failed");

      if (errors.length > 0) {
        setError(errors.join(" | "));
      }
    } finally {
      setLoading(false);
    }
  }, [getHotels, getDestinations]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function resetForm() {
    setFormData(initialForm);
    setEditId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!getToken()) {
      setError("JWT token not found. Please log in again.");
      return;
    }

    if (!formData.destinationId) {
      setError("Please select a destination.");
      return;
    }

    const rating = Number(formData.rating);

    if (
      formData.rating === "" ||
      !Number.isFinite(rating) ||
      rating < 0 ||
      rating > 5
    ) {
      setError("Rating must be between 0 and 5.");
      return;
    }

    // Hotel Owner is intentionally omitted from this form.
    const hotelData = {
      name: formData.name.trim(),
      address: formData.address.trim(),
      city: formData.city.trim(),
      rating,
      destination: {
        id: Number(formData.destinationId),
      },
    };

    setSaving(true);

    try {
      const isEditing = editId !== null;
      const path = isEditing
        ? `/hotel/update/${editId}`
        : "/hotel/add";

      const result = await apiRequest(path, {
        method: isEditing ? "PUT" : "POST",
        body: JSON.stringify(hotelData),
      });

      window.alert(
        result.message ||
          (isEditing
            ? "Hotel updated successfully."
            : "Hotel added successfully.")
      );

      resetForm();
      await loadData();
    } catch (err) {
      console.error("Error saving hotel:", err);
      setError(err.message || "Unable to save hotel.");
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(hotel) {
    setEditId(hotel.id);

    setFormData({
      name: hotel.name || "",
      address: hotel.address || "",
      city: hotel.city || "",
      rating: hotel.rating ?? "",
      destinationId: String(getDestinationId(hotel)),
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this hotel?")) {
      return;
    }

    setError("");

    try {
      const result = await apiRequest(`/hotel/delete/${id}`, {
        method: "DELETE",
      });

      window.alert(result.message || "Hotel deleted successfully.");

      if (String(editId) === String(id)) {
        resetForm();
      }

      await loadData();
    } catch (err) {
      console.error("Error deleting hotel:", err);
      setError(err.message || "Unable to delete hotel.");
    }
  }

  return (
    <div className="container mt-4">
      <h2 className="text-center mb-4">Hotel Management</h2>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
          <button
            type="button"
            className="btn btn-link"
            onClick={loadData}
          >
            Retry
          </button>
        </div>
      )}

      {/* Add / Update Hotel Form */}
      <div className="card p-4 mb-4">
        <h4 className="mb-3">
          {editId !== null ? "Update Hotel" : "Add Hotel"}
        </h4>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Hotel Name</label>
            <input
              type="text"
              className="form-control"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter hotel name"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Address</label>
            <input
              type="text"
              className="form-control"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter hotel address"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">City</label>
            <input
              type="text"
              className="form-control"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Enter city"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Rating (0–5)</label>
            <input
              type="number"
              className="form-control"
              name="rating"
              value={formData.rating}
              onChange={handleChange}
              placeholder="Enter rating"
              min="0"
              max="5"
              step="0.1"
              required
            />
          </div>

          {/* Destination dropdown; no Hotel Owner field */}
          <div className="mb-3">
            <label className="form-label">Destination</label>
            <select
              className="form-select"
              name="destinationId"
              value={formData.destinationId}
              onChange={handleChange}
              required
            >
              <option value="">Select Destination</option>

              {destinations.map((destination) => (
                <option key={destination.id} value={destination.id}>
                  {destination.name || `Destination ${destination.id}`}
                </option>
              ))}
            </select>

            {destinations.length === 0 && (
              <small className="text-danger">
                No destinations loaded. Check the destination API.
              </small>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary me-2"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editId !== null
                ? "Update Hotel"
                : "Add Hotel"}
          </button>

          {editId !== null && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      {/* Hotels Table: Hotel Owner column removed */}
      <div className="card p-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="mb-0">All Hotels</h4>

          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={loadData}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        <div className="table-responsive">
          <table className="table table-bordered table-striped">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Address</th>
                <th>City</th>
                <th>Rating</th>
                <th>Destination</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {hotels.length > 0 ? (
                hotels.map((hotel) => (
                  <tr key={hotel.id}>
                    <td>{hotel.id}</td>
                    <td>{hotel.name || "N/A"}</td>
                    <td>{hotel.address || "N/A"}</td>
                    <td>{hotel.city || "N/A"}</td>
                    <td>{hotel.rating ?? "N/A"}</td>
                    <td>{getDestinationName(hotel)}</td>

                    <td>
                      <button
                        type="button"
                        className="btn btn-warning btn-sm me-2 mb-1"
                        onClick={() => handleEdit(hotel)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="btn btn-danger btn-sm mb-1"
                        onClick={() => handleDelete(hotel.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center">
                    {loading ? "Loading hotels..." : "No Hotels Found"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
