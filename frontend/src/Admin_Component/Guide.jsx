/* eslint-disable no-unused-vars */
/* eslint-disable no-useless-assignment */
/* eslint-disable react-hooks/set-state-in-effect */
import React, { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = "http://localhost:8080/api/v1/guide";

const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  experience: "",
};

export default function Guide() {
  const [guides, setGuides] = useState([]);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // API helper: attaches the logged-in user's JWT.
  const apiRequest = async (url, options = {}) => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Login token missing. Please log in again.");
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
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
        result.message ||
          result.error ||
          `Request failed with status ${response.status}`
      );
    }

    return result;
  };

  // Your CustomResponse is expected to return its payload in data.
  const getPayload = (result) =>
    result?.data ?? result?.response ?? result?.result ?? null;

  // GET ALL GUIDES
  const getGuides = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest(`${API_URL}/all`);
      const data = getPayload(result);

      if (!Array.isArray(data)) {
        throw new Error("Unexpected guide API response. Check CustomResponse.");
      }

      setGuides(data);
    } catch (err) {
      setError(err.message || "Unable to fetch guides.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getGuides();
  }, [getGuides]);

  // SEARCH
  const filteredGuides = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return guides;

    return guides.filter((guide) =>
      [
        guide.id,
        guide.name,
        guide.phone,
        guide.email,
        guide.experience,
      ].some((value) => String(value ?? "").toLowerCase().includes(query))
    );
  }, [guides, search]);

  // INPUT CHANGE
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // OPEN ADD FORM
  const handleAdd = () => {
    setFormData({ ...EMPTY_FORM });
    setEditId(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // OPEN EDIT FORM
  const handleEdit = (guide) => {
    setFormData({
      name: guide.name ?? "",
      phone: guide.phone ?? "",
      email: guide.email ?? "",
      experience: guide.experience ?? "",
    });

    setEditId(guide.id);
    setShowForm(true);
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // RESET FORM
  const resetForm = () => {
    setFormData({ ...EMPTY_FORM });
    setEditId(null);
    setShowForm(false);
  };

  // ADD OR UPDATE GUIDE
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      !formData.name.trim() ||
      !formData.phone.trim() ||
      !formData.email.trim()
    ) {
      setError("Name, phone, and email are required.");
      return;
    }

    setSaving(true);

    try {
      const isEditing = editId !== null;

      const url = isEditing
        ? `${API_URL}/update/${editId}`
        : `${API_URL}/add`;

      const method = isEditing ? "PUT" : "POST";

      await apiRequest(url, {
        method,
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          experience: formData.experience.trim(),
        }),
      });

      setSuccess(
        isEditing
          ? "Guide updated successfully."
          : "Guide added successfully."
      );

      resetForm();
      await getGuides();
    } catch (err) {
      setError(err.message || "Unable to save guide.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE GUIDE
  const handleDelete = async (id) => {
    const guide = guides.find((item) => item.id === id);

    if (
      !window.confirm(
        `Are you sure you want to delete ${guide?.name || "this guide"}?`
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await apiRequest(`${API_URL}/delete/${id}`, {
        method: "DELETE",
      });

      if (editId === id) {
        resetForm();
      }

      setSuccess("Guide deleted successfully.");
      await getGuides();
    } catch (err) {
      setError(err.message || "Unable to delete guide.");
    }
  };

  const styles = {
    page: {
      padding: "28px",
      minHeight: "100vh",
      background: "#f5f7fb",
      color: "#172033",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "16px",
      flexWrap: "wrap",
      marginBottom: "24px",
    },
    title: {
      fontSize: "28px",
      fontWeight: 800,
      margin: 0,
    },
    subtitle: {
      color: "#68758a",
      marginTop: "7px",
      marginBottom: 0,
    },
    card: {
      background: "#fff",
      border: "1px solid #e5eaf2",
      borderRadius: "14px",
      padding: "22px",
      marginBottom: "22px",
      boxShadow: "0 4px 14px rgba(25,40,70,.04)",
    },
    button: {
      border: 0,
      borderRadius: "8px",
      padding: "10px 15px",
      fontWeight: 700,
      cursor: "pointer",
    },
    primary: {
      background: "#3157d5",
      color: "#fff",
    },
    secondary: {
      background: "#e9edf5",
      color: "#26334b",
    },
    danger: {
      background: "#fff0f0",
      color: "#bd3030",
    },
    formGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
      gap: "16px",
    },
    label: {
      display: "block",
      fontWeight: 700,
      fontSize: "13px",
      marginBottom: "7px",
    },
    input: {
      width: "100%",
      boxSizing: "border-box",
      padding: "12px",
      border: "1px solid #dce2ed",
      borderRadius: "8px",
      fontSize: "14px",
    },
    stats: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
      gap: "16px",
      marginBottom: "22px",
    },
    stat: {
      background: "#fff",
      border: "1px solid #e5eaf2",
      borderRadius: "12px",
      padding: "18px",
    },
    statLabel: {
      color: "#68758a",
      fontSize: "13px",
      fontWeight: 600,
    },
    statValue: {
      fontSize: "27px",
      fontWeight: 800,
      marginTop: "8px",
    },
    alert: {
      padding: "12px 15px",
      borderRadius: "8px",
      marginBottom: "18px",
    },
    tableWrap: {
      overflowX: "auto",
    },
    table: {
      width: "100%",
      minWidth: "800px",
      borderCollapse: "collapse",
    },
    th: {
      padding: "14px 12px",
      background: "#f5f7fb",
      color: "#627089",
      textAlign: "left",
      fontSize: "12px",
      textTransform: "uppercase",
      borderBottom: "1px solid #e6ebf3",
    },
    td: {
      padding: "14px 12px",
      borderBottom: "1px solid #edf0f5",
      fontSize: "14px",
    },
  };

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Guide Management</h1>
          <p style={styles.subtitle}>
            Add and manage guides available to TourConnect tourists.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            style={{ ...styles.button, ...styles.secondary }}
            onClick={getGuides}
            disabled={loading}
          >
            {loading ? "Loading..." : "↻ Refresh"}
          </button>

          <button
            type="button"
            style={{ ...styles.button, ...styles.primary }}
            onClick={showForm ? resetForm : handleAdd}
          >
            {showForm && editId === null ? "Cancel Add" : "+ Add Guide"}
          </button>
        </div>
      </div>

      {/* ALERTS */}
      {error && (
        <div
          role="alert"
          style={{
            ...styles.alert,
            background: "#fff0f0",
            color: "#a52626",
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          style={{
            ...styles.alert,
            background: "#e9f9ef",
            color: "#18713a",
          }}
        >
          {success}
        </div>
      )}

      {/* SUMMARY */}
      <div style={styles.stats}>
        <div style={styles.stat}>
          <div style={styles.statLabel}>TOTAL GUIDES</div>
          <div style={styles.statValue}>{guides.length}</div>
        </div>

        <div style={styles.stat}>
          <div style={styles.statLabel}>SEARCH RESULTS</div>
          <div style={styles.statValue}>{filteredGuides.length}</div>
        </div>

        <div style={styles.stat}>
          <div style={styles.statLabel}>GUIDE DIRECTORY</div>
          <div style={{ ...styles.statValue, fontSize: "20px" }}>
            Connected
          </div>
        </div>
      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <section style={styles.card}>
          <h2 style={{ marginTop: 0, fontSize: "21px" }}>
            {editId !== null ? "Edit Guide" : "Add New Guide"}
          </h2>

          <p style={styles.subtitle}>
            Fields marked * are required.
          </p>

          <form onSubmit={handleSubmit}>
            <div style={styles.formGrid}>
              <div>
                <label style={styles.label} htmlFor="guide-name">
                  Full Name *
                </label>
                <input
                  id="guide-name"
                  className="form-control"
                  style={styles.input}
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter guide name"
                  required
                />
              </div>

              <div>
                <label style={styles.label} htmlFor="guide-phone">
                  Phone *
                </label>
                <input
                  id="guide-phone"
                  className="form-control"
                  style={styles.input}
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <div>
                <label style={styles.label} htmlFor="guide-email">
                  Email *
                </label>
                <input
                  id="guide-email"
                  className="form-control"
                  style={styles.input}
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email"
                  required
                />
              </div>

              <div>
                <label style={styles.label} htmlFor="guide-experience">
                  Experience
                </label>
                <input
                  id="guide-experience"
                  className="form-control"
                  style={styles.input}
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  placeholder="e.g. 5 years"
                />
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: "10px",
                marginTop: "22px",
                flexWrap: "wrap",
              }}
            >
              <button
                type="submit"
                style={{ ...styles.button, ...styles.primary }}
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editId !== null
                  ? "Update Guide"
                  : "Save Guide"}
              </button>

              <button
                type="button"
                style={{ ...styles.button, ...styles.secondary }}
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* GUIDES TABLE */}
      <section style={styles.card}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "14px",
            flexWrap: "wrap",
            marginBottom: "18px",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: "21px" }}>All Guides</h2>
            <p style={styles.subtitle}>
              {filteredGuides.length} guide(s) found
            </p>
          </div>

          <input
            style={{ ...styles.input, maxWidth: "350px" }}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search guides..."
            aria-label="Search guides"
          />
        </div>

        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Phone</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Experience</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading && guides.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ ...styles.td, textAlign: "center" }}>
                    Loading guides...
                  </td>
                </tr>
              ) : filteredGuides.length > 0 ? (
                filteredGuides.map((guide) => (
                  <tr key={guide.id}>
                    <td style={styles.td}>#{guide.id}</td>
                    <td style={styles.td}>
                      <strong>{guide.name || "N/A"}</strong>
                    </td>
                    <td style={styles.td}>{guide.phone || "N/A"}</td>
                    <td style={styles.td}>{guide.email || "N/A"}</td>
                    <td style={styles.td}>
                      {guide.experience || "Not specified"}
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: "flex", gap: "7px" }}>
                        <button
                          type="button"
                          className="btn btn-warning btn-sm"
                          onClick={() => handleEdit(guide)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(guide.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    style={{
                      ...styles.td,
                      textAlign: "center",
                      padding: "35px 12px",
                    }}
                  >
                    {guides.length === 0
                      ? "No guides found. Click Add Guide to create your first guide."
                      : "No guides match your search."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}