/* eslint-disable no-unused-vars */
// src/Admin_Component/Tourist.jsx

import React, { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = "http://localhost:8080/api/v1/tourist";

export default function Tourist() {
  const [tourists, setTourists] = useState([]);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
  });

  // ================= API REQUEST =================
  const apiRequest = async (url, options = {}) => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Login token not found. Please log in again.");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...(options.body
          ? { "Content-Type": "application/json" }
          : {}),
        ...options.headers,
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("Your session has expired. Please log in again.");
      }

      if (response.status === 403) {
        throw new Error(
          "Access denied. Please verify your Admin login and backend permissions."
        );
      }

      throw new Error(
        result?.message ||
          result?.error ||
          `Request failed with status ${response.status}`
      );
    }

    return result;
  };

  // ================= GET ALL TOURISTS =================
  const getTourists = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest(`${API_URL}/all`);
      const data = result?.data ?? result?.response ?? result?.result;

      if (!Array.isArray(data)) {
        console.error("Unexpected tourist API response:", result);
        throw new Error(
          "Unexpected response format from backend. Check CustomResponse."
        );
      }

      setTourists(data);
    } catch (err) {
      console.error("Error fetching tourists:", err);
      setError(err.message || "Unable to fetch tourists.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getTourists();
  }, [getTourists]);

  // ================= HANDLE INPUT =================
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ================= EDIT TOURIST =================
  const handleEdit = (tourist) => {
    setEditId(tourist.id);

    setFormData({
      name: tourist.name || "",
      phone: tourist.phone || "",
      address: tourist.address || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ================= UPDATE TOURIST =================
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (editId === null) {
      setError("Select a tourist from the table before updating.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await apiRequest(`${API_URL}/update/${editId}`, {
        method: "PUT",
        body: JSON.stringify(formData),
      });

      window.alert("Tourist updated successfully.");
      resetForm();
      await getTourists();
    } catch (err) {
      console.error("Error updating tourist:", err);
      setError(err.message || "Unable to update tourist.");
    } finally {
      setSaving(false);
    }
  };

  // ================= DELETE TOURIST =================
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this tourist profile?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");

    try {
      await apiRequest(`${API_URL}/delete/${id}`, {
        method: "DELETE",
      });

      window.alert("Tourist profile deleted successfully.");

      if (editId === id) {
        resetForm();
      }

      await getTourists();
    } catch (err) {
      console.error("Error deleting tourist:", err);
      setError(err.message || "Unable to delete tourist.");
    } finally {
      setDeletingId(null);
    }
  };

  // ================= RESET FORM =================
  const resetForm = () => {
    setFormData({
      name: "",
      phone: "",
      address: "",
    });
    setEditId(null);
  };

  // ================= SEARCH =================
  const filteredTourists = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tourists.filter((tourist) => {
      const values = [
        tourist.id,
        tourist.name,
        tourist.phone,
        tourist.address,
        tourist.user?.username,
        tourist.user?.email,
      ];

      return values.some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      );
    });
  }, [tourists, search]);

  return (
    <div className="tourist-page">
      <style>{`
        .tourist-page {
          color: #202c43;
          font-family: Inter, "Segoe UI", sans-serif;
        }

        .tourist-title {
          font-size: 28px;
          font-weight: 800;
          letter-spacing: -.7px;
        }

        .tourist-subtitle {
          color: #8490a5;
          font-size: 13px;
        }

        .tourist-card {
          background: #fff;
          border: 1px solid #e7ecf4;
          border-radius: 15px;
          padding: 23px;
          margin-bottom: 22px;
          box-shadow: 0 5px 18px rgba(24,43,75,.035);
        }

        .tourist-card h4 {
          font-size: 17px;
          font-weight: 750;
        }

        .tourist-label {
          display: block;
          margin-bottom: 7px;
          color: #526079;
          font-size: 12px;
          font-weight: 650;
        }

        .tourist-page .form-control {
          min-height: 42px;
          border-color: #dfe6f0;
          border-radius: 9px;
          font-size: 13px;
        }

        .tourist-page .form-control:focus {
          border-color: #6579e8;
          box-shadow: 0 0 0 3px rgba(70,93,224,.1);
        }

        .tourist-page .form-control:disabled {
          background: #f5f7fb;
        }

        .tourist-primary {
          border: 0;
          border-radius: 9px;
          padding: 10px 15px;
          color: #fff;
          background: #465de0;
          font-size: 12px;
          font-weight: 700;
        }

        .tourist-primary:hover { background: #3549c2; }
        .tourist-primary:disabled { opacity: .6; }

        .tourist-refresh {
          padding: 9px 12px;
          border: 1px solid #d9e2f4;
          border-radius: 8px;
          color: #405bd0;
          background: white;
          font-size: 12px;
          font-weight: 650;
        }

        .tourist-table {
          width: 100%;
          border-collapse: collapse;
          white-space: nowrap;
        }

        .tourist-table th {
          padding: 14px;
          background: #f6f8fc;
          color: #77839a;
          font-size: 10px;
          letter-spacing: .7px;
          text-transform: uppercase;
          text-align: left;
        }

        .tourist-table td {
          padding: 14px;
          border-top: 1px solid #edf0f6;
          font-size: 12px;
          color: #45516a;
          vertical-align: middle;
        }

        .tourist-table tbody tr:hover { background: #fafbff; }

        .tourist-error {
          padding: 13px 15px;
          margin-bottom: 18px;
          border: 1px solid #ffd7d7;
          border-radius: 10px;
          background: #fff5f5;
          color: #c33737;
          font-size: 13px;
        }

        .tourist-empty {
          padding: 35px 15px;
          color: #8792a5;
          text-align: center;
          font-size: 13px;
        }

        .tourist-action {
          border: 0;
          border-radius: 7px;
          padding: 7px 10px;
          margin-right: 6px;
          font-size: 11px;
          font-weight: 700;
        }

        .tourist-edit { background: #fff1d6; color: #946000; }
        .tourist-delete { background: #ffe8e8; color: #c63737; }

        .tourist-stat {
          padding: 17px 20px;
          background: #fff;
          border: 1px solid #e7ecf4;
          border-radius: 13px;
        }

        .tourist-stat small {
          display: block;
          color: #8490a5;
          font-size: 11px;
        }

        .tourist-stat strong {
          display: block;
          margin-top: 5px;
          font-size: 24px;
          font-weight: 800;
        }

        @media (max-width: 650px) {
          .tourist-card { padding: 16px; }
          .tourist-title { font-size: 23px; }
        }
      `}</style>

      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="tourist-title mb-1">Tourist Management</h2>
          <p className="tourist-subtitle mb-0">
            View and manage registered tourist profiles.
          </p>
        </div>

        <button
          type="button"
          className="tourist-refresh"
          onClick={getTourists}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise me-1" />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="tourist-error" role="alert">
          <i className="bi bi-exclamation-circle me-2" />
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6">
          <div className="tourist-stat">
            <small>Total Tourists</small>
            <strong>{tourists.length}</strong>
          </div>
        </div>

        <div className="col-12 col-sm-6">
          <div className="tourist-stat">
            <small>Search Results</small>
            <strong>{filteredTourists.length}</strong>
          </div>
        </div>
      </div>

      {/* EDIT FORM */}
      <section className="tourist-card">
        <h4 className="mb-2">
          {editId !== null ? "Update Tourist" : "Tourist Details"}
        </h4>

        {editId === null && (
          <p className="tourist-subtitle mb-4">
            Select a tourist from the table and click Edit to change details.
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label className="tourist-label">Name</label>
              <input
                className="form-control"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={editId === null}
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="tourist-label">Phone</label>
              <input
                type="tel"
                className="form-control"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={editId === null}
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="tourist-label">Address</label>
              <input
                className="form-control"
                name="address"
                value={formData.address}
                onChange={handleChange}
                disabled={editId === null}
                required
              />
            </div>
          </div>

          {editId !== null && (
            <div className="mt-4 d-flex gap-2">
              <button
                type="submit"
                className="tourist-primary"
                disabled={saving}
              >
                {saving ? "Updating..." : "Save Changes"}
              </button>

              <button
                type="button"
                className="btn btn-light border"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          )}
        </form>
      </section>

      {/* TOURIST TABLE */}
      <section className="tourist-card p-0 overflow-hidden">
        <div className="p-3 p-md-4 d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <h4 className="mb-1">All Tourists</h4>
            <span className="tourist-subtitle">
              Registered tourist accounts and profile details
            </span>
          </div>

          <div style={{ width: "min(100%, 280px)" }}>
            <input
              type="search"
              className="form-control"
              placeholder="Search tourists..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search tourists"
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="tourist-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Username</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="tourist-empty">
                    <span className="spinner-border spinner-border-sm me-2" />
                    Loading tourists...
                  </td>
                </tr>
              ) : filteredTourists.length === 0 ? (
                <tr>
                  <td colSpan="6" className="tourist-empty">
                    {error
                      ? "Tourists could not be loaded. Check the error above."
                      : "No tourists found."}
                  </td>
                </tr>
              ) : (
                filteredTourists.map((tourist) => (
                  <tr key={tourist.id}>
                    <td>#{tourist.id}</td>
                    <td>
                      <strong>{tourist.name || "N/A"}</strong>
                    </td>
                    <td>{tourist.phone || "N/A"}</td>
                    <td>{tourist.address || "N/A"}</td>
                    <td>
                      {tourist.user?.username ||
                        tourist.user?.email ||
                        "N/A"}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="tourist-action tourist-edit"
                        onClick={() => handleEdit(tourist)}
                      >
                        <i className="bi bi-pencil me-1" />
                        Edit
                      </button>

                      <button
                        type="button"
                        className="tourist-action tourist-delete"
                        onClick={() => handleDelete(tourist.id)}
                        disabled={deletingId === tourist.id}
                      >
                        <i className="bi bi-trash me-1" />
                        {deletingId === tourist.id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-top px-3 py-3 tourist-subtitle">
          Showing {filteredTourists.length} of {tourists.length} tourists
        </div>
      </section>
    </div>
  );
}