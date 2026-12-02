/* eslint-disable no-unused-vars */
/* eslint-disable no-useless-assignment */
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useEffect, useMemo, useState } from "react";

const API = "http://localhost:8080/api/v1";

const INITIAL_FORM = {
  name: "",
  description: "",
  price: "",
  durationDays: "",
  destinationIds: [],
  hotelId: "",
  guideId: ""
};

const getToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("jwtToken") ||
  localStorage.getItem("accessToken") ||
  localStorage.getItem("jwt") ||
  "";

async function apiRequest(url, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API}${url}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body && !isFormData
        ? { "Content-Type": "application/json" }
        : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  const text = await response.text();
  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Invalid server response.");
  }

  if (!response.ok) {
    throw new Error(
      data.message || data.error || `HTTP ${response.status}`
    );
  }

  return data;
}

// Your CustomResponse structure is { message, data }
function extractArray(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.result)) return response.result;
  if (Array.isArray(response?.content)) return response.content;
  if (Array.isArray(response?.data?.content)) {
    return response.data.content;
  }
  return [];
}

function unwrap(response) {
  return response?.data ?? response?.result ?? response;
}

function normalizeDestination(item) {
  return {
    id: item.id,
    name: item.name || "",
    description: item.description || "",
    state: item.state || "",
    country: item.country || "",
    touristPlaces: Array.isArray(item.touristPlaces)
      ? item.touristPlaces
      : []
  };
}

function normalizeHotel(item) {
  return {
    id: item.id,
    name: item.name || "",
    address: item.address || "",
    city: item.city || "",
    rating: item.rating ?? null,
    destination: item.destination || null
  };
}

function normalizeGuide(item) {
  return {
    id: item.id,
    name: item.name || "",
    phone: item.phone || "",
    email: item.email || "",
    experience: item.experience || ""
  };
}

function normalizePackage(item) {
  return {
    id: item.id,
    name: item.name || "",
    description: item.description || "",
    price: item.price ?? "",
    durationDays: item.durationDays ?? "",
    destinations: Array.isArray(item.destinations)
      ? item.destinations
      : item.destination
        ? [item.destination]
        : [],
    hotelId: item.hotel?.id ?? item.hotelId ?? "",
    hotelName: item.hotel?.name ?? item.hotelName ?? "",
    guideId: item.guide?.id ?? item.guideId ?? "",
    guideName: item.guide?.name ?? item.guideName ?? "",
    imageUrls: item.imageUrls || []
  };
}

export default function TourPackage() {
  const [form, setForm] = useState({ ...INITIAL_FORM });

  const [destinations, setDestinations] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [guides, setGuides] = useState([]);
  const [packages, setPackages] = useState([]);

  const [files, setFiles] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedDestinations = useMemo(
    () =>
      destinations.filter(item =>
        form.destinationIds.includes(String(item.id))
      ),
    [destinations, form.destinationIds]
  );

  const selectedHotel = useMemo(
    () =>
      hotels.find(
        item => String(item.id) === String(form.hotelId)
      ) || null,
    [hotels, form.hotelId]
  );

  const selectedGuide = useMemo(
    () =>
      guides.find(
        item => String(item.id) === String(form.guideId)
      ) || null,
    [guides, form.guideId]
  );

  // DESTINATIONS
  async function loadDestinations() {
    const response = await apiRequest("/destination/all");
    const data = extractArray(response);

    console.log("DESTINATION RECORDS:", data);

    setDestinations(
      data
        .filter(item => item?.id != null)
        .map(normalizeDestination)
    );
  }

  // HOTELS
  async function loadHotels() {
    const response = await apiRequest("/hotel/all");
    const data = extractArray(response);

    console.log("HOTEL RECORDS:", data);

    setHotels(
      data
        .filter(item =>
          item?.id != null &&
          item?.name &&
          !("phone" in item && "email" in item && "experience" in item)
        )
        .map(normalizeHotel)
    );
  }

  // GUIDES - READ CUSTOM RESPONSE DATA DIRECTLY
  async function loadGuides() {
    try {
      const response = await apiRequest("/guide/all");

      console.log("FULL GUIDE API RESPONSE:", response);

      const data = extractArray(response);

      console.log("GUIDE RECORDS FROM API:", data);

      const validGuides = data
        .filter(item =>
          item &&
          item.id != null &&
          typeof item.name === "string" &&
          item.name.trim() !== "" &&
          !("address" in item && "city" in item && "rating" in item)
        )
        .map(normalizeGuide);

      console.log("GUIDES DISPLAYED IN DROPDOWN:", validGuides);

      setGuides(validGuides);
    } catch (err) {
      console.error("GUIDE FETCH ERROR:", err);
      setGuides([]);
      throw err;
    }
  }

  // PACKAGES
  async function loadPackages() {
    const response = await apiRequest("/tour-package/all");
    const data = extractArray(response);

    console.log("TOUR PACKAGES:", data);

    setPackages(data.map(normalizePackage));
  }

  async function loadAll() {
    setLoading(true);
    setError("");

    const tasks = [
      ["Destinations", loadDestinations],
      ["Hotels", loadHotels],
      ["Guides", loadGuides],
      ["Packages", loadPackages]
    ];

    const results = await Promise.allSettled(
      tasks.map(([, fn]) => fn())
    );

    const errors = results
      .map((result, index) =>
        result.status === "rejected"
          ? `${tasks[index][0]}: ${result.reason?.message || "Failed"}`
          : null
      )
      .filter(Boolean);

    if (errors.length) setError(errors.join(" | "));

    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  function toggleDestination(id) {
    const value = String(id);

    setForm(previous => ({
      ...previous,
      destinationIds: previous.destinationIds.includes(value)
        ? previous.destinationIds.filter(item => item !== value)
        : [...previous.destinationIds, value]
    }));
  }

  function selectAllDestinations() {
    setForm(previous => ({
      ...previous,
      destinationIds:
        previous.destinationIds.length === destinations.length
          ? []
          : destinations.map(item => String(item.id))
    }));
  }

  function handleImages(event) {
    const selected = Array.from(event.target.files || []);

    if (selected.length > 10) {
      setError("Maximum 10 images are allowed.");
      event.target.value = "";
      return;
    }

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif"
    ];

    if (
      selected.some(
        file => !allowed.includes(file.type) ||
          file.size > 5 * 1024 * 1024
      )
    ) {
      setError("Images must be JPG, PNG, WEBP or GIF under 5 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setFiles(selected);
  }

  function resetForm() {
    setForm({ ...INITIAL_FORM });
    setFiles([]);
    setEditingId(null);
    setError("");
    setSuccess("");

    const input = document.getElementById("packageImages");
    if (input) input.value = "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!getToken()) {
      setError("Login token not found. Please log in again.");
      return;
    }

    if (!form.name.trim()) {
      setError("Package name is required.");
      return;
    }

    if (!form.destinationIds.length) {
      setError("Select at least one destination.");
      return;
    }

    const price = Number(form.price);
    const durationDays = Number(form.durationDays);

    if (!Number.isFinite(price) || price < 0) {
      setError("Enter a valid price.");
      return;
    }

    if (!Number.isInteger(durationDays) || durationDays < 1) {
      setError("Duration must be at least one day.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      durationDays,
      destinations: form.destinationIds.map(id => ({
        id: Number(id)
      })),
      hotel: form.hotelId
        ? { id: Number(form.hotelId) }
        : null,
      guide: form.guideId
        ? { id: Number(form.guideId) }
        : null
    };

    setSaving(true);

    try {
      if (editingId !== null) {
        await apiRequest(`/tour-package/update/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload)
        });

        if (files.length) {
          const imageData = new FormData();
          files.forEach(file => imageData.append("images", file));

          await apiRequest(
            `/tour-package/upload-images/${editingId}`,
            {
              method: "POST",
              body: imageData
            }
          );
        }
      } else if (files.length) {
        const imageData = new FormData();

        imageData.append("tourPackage", JSON.stringify(payload));
        files.forEach(file => imageData.append("images", file));

        await apiRequest("/tour-package/add-with-images", {
          method: "POST",
          body: imageData
        });
      } else {
        await apiRequest("/tour-package/add", {
          method: "POST",
          body: JSON.stringify(payload)
        });
      }

      await loadPackages();
      resetForm();
      setSuccess("Tour package saved successfully.");
    } catch (err) {
      setError(err.message || "Unable to save package.");
    } finally {
      setSaving(false);
    }
  }

  async function handleEdit(item) {
    try {
      setError("");
      const response = await apiRequest(`/tour-package/${item.id}`);
      const data = unwrap(response);
      const selected = normalizePackage(data || item);

      const destinationIds = selected.destinations
        .map(destination =>
          typeof destination === "object"
            ? destination.id
            : destination
        )
        .filter(id => id != null && id !== "")
        .map(String);

      setForm({
        name: selected.name,
        description: selected.description,
        price: String(selected.price),
        durationDays: String(selected.durationDays),
        destinationIds,
        hotelId: String(selected.hotelId || ""),
        guideId: String(selected.guideId || "")
      });

      setFiles([]);
      setEditingId(item.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this tour package?")) return;

    try {
      await apiRequest(`/tour-package/delete/${id}`, {
        method: "DELETE"
      });

      if (String(editingId) === String(id)) resetForm();

      await loadPackages();
      setSuccess("Tour package deleted successfully.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="tp-page">
      <style>{`
        .tp-page {
          --primary: #586be8;
          --primary-dark: #4357d5;
          --text: #202b43;
          --muted: #8390a5;
          --border: #e3e8f0;
          background: #f4f6fb;
          min-height: 100vh;
          padding: 30px;
          color: var(--text);
          font-family: inherit;
        }
        .tp-page * { box-sizing: border-box; }
        .tp-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 25px;
        }
        .tp-eyebrow {
          color: var(--primary);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }
        .tp-heading h2 {
          font-size: 27px;
          font-weight: 800;
          margin: 8px 0;
        }
        .tp-heading p, .tp-card-heading p, .tp-section > p,
        .tp-section-title p {
          color: var(--muted);
          font-size: 13px;
          margin: 5px 0;
        }
        .tp-card {
          background: white;
          border: 1px solid var(--border);
          border-radius: 15px;
          padding: 27px;
          margin-bottom: 25px;
          box-shadow: 0 5px 20px rgba(35,50,80,.035);
        }
        .tp-card-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 25px;
        }
        .tp-card-heading h3 {
          font-size: 22px;
          font-weight: 750;
          margin: 0;
        }
        .tp-section {
          border-top: 1px solid #edf0f5;
          padding: 25px 0;
        }
        .tp-section h4, .tp-summary h4 {
          font-size: 16px;
          font-weight: 750;
          margin: 0 0 15px;
        }
        .tp-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 18px;
        }
        .tp-span-2 { grid-column: span 2; }
        .tp-field { display: flex; flex-direction: column; gap: 8px; }
        .tp-field label { font-size: 13px; font-weight: 650; }
        .tp-field input, .tp-field textarea, .tp-field select {
          width: 100%;
          border: 1px solid #dfe5ee;
          border-radius: 9px;
          padding: 12px 14px;
          outline: none;
          color: #26344d;
          background: white;
          font: inherit;
          font-size: 14px;
        }
        .tp-field input:focus, .tp-field textarea:focus,
        .tp-field select:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(88,107,232,.12);
        }
        .tp-field textarea { resize: vertical; }
        .tp-section-title {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 18px;
        }
        .tp-section-title h4 { margin-bottom: 5px; }
        .tp-selection-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .tp-count {
          background: #edf0ff;
          color: var(--primary);
          padding: 7px 13px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }
        .tp-text-button {
          border: none;
          background: transparent;
          color: var(--primary);
          font-weight: 700;
          cursor: pointer;
        }
        .tp-selection-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 12px;
        }
        .tp-select-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 15px;
          border: 1px solid var(--border);
          border-radius: 10px;
          cursor: pointer;
          transition: .2s;
          min-width: 0;
        }
        .tp-select-card:hover { border-color: #8290f5; background: #f9faff; }
        .tp-select-card.selected { border-color: var(--primary); background: #f0f2ff; }
        .tp-select-card input {
          width: 17px;
          height: 17px;
          accent-color: var(--primary);
          flex-shrink: 0;
        }
        .tp-select-card strong, .tp-select-card small {
          display: block;
          overflow-wrap: anywhere;
        }
        .tp-select-card strong { font-size: 14px; }
        .tp-select-card small {
          color: var(--muted);
          margin-top: 4px;
          font-size: 12px;
        }
        .tp-dynamic-details {
          margin-top: 22px;
          padding: 18px;
          border-radius: 12px;
          background: #f7f8fd;
        }
        .tp-dynamic-details > h5 { font-weight: 750; margin: 0 0 15px; }
        .tp-detail-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 12px;
        }
        .tp-detail-card {
          padding: 16px;
          background: white;
          border: 1px solid #e6eaf2;
          border-radius: 10px;
          min-width: 0;
        }
        .tp-detail-card h5 { font-size: 15px; font-weight: 750; margin: 0 0 10px; }
        .tp-detail-card p { color: #78859b; font-size: 13px; line-height: 1.6; }
        .tp-detail-card div {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 8px 0;
          border-top: 1px solid #f0f1f5;
          font-size: 12px;
        }
        .tp-detail-card div span { color: var(--muted); flex-shrink: 0; }
        .tp-detail-card div strong { text-align: right; overflow-wrap: anywhere; }
        .tp-place-list { flex-direction: column; }
        .tp-place-list strong { text-align: left !important; }
        .tp-person-card {
          display: flex;
          gap: 15px;
          align-items: center;
          background: #f7f8fd;
          border: 1px solid #e6eaf3;
          border-radius: 12px;
          padding: 17px;
          margin-top: 15px;
        }
        .tp-avatar {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: #e8ecff;
          color: var(--primary);
          display: grid;
          place-items: center;
          font-size: 20px;
          font-weight: 800;
          flex-shrink: 0;
        }
        .tp-guide-avatar { background: #e2f8ed; color: #209a66; }
        .tp-person-content { min-width: 0; }
        .tp-person-card h5 { font-size: 15px; font-weight: 750; margin: 0; }
        .tp-person-card p { color: var(--muted); font-size: 13px; margin: 5px 0; }
        .tp-person-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          font-size: 12px;
          color: #58677e;
        }
        .tp-image-preview {
          display: grid;
          grid-template-columns: repeat(auto-fill,minmax(135px,1fr));
          gap: 12px;
          margin-top: 15px;
        }
        .tp-image-preview > div {
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 8px;
          min-width: 0;
        }
        .tp-image-preview img {
          width: 100%;
          height: 95px;
          object-fit: cover;
          border-radius: 7px;
        }
        .tp-image-preview span {
          display: block;
          font-size: 11px;
          margin: 7px 0;
          overflow-wrap: anywhere;
        }
        .tp-image-preview button {
          border: none;
          color: #d34c5c;
          background: transparent;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
        }
        .tp-summary { background: #f7f8fd; padding: 20px; border-radius: 12px; }
        .tp-summary-grid {
          display: grid;
          grid-template-columns: repeat(5,minmax(0,1fr));
          gap: 12px;
        }
        .tp-summary-grid div { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
        .tp-summary-grid span { color: var(--muted); font-size: 12px; }
        .tp-summary-grid strong { font-size: 14px; overflow-wrap: anywhere; }
        .tp-actions { display: flex; gap: 12px; margin-top: 25px; }
        .tp-submit, .tp-cancel, .tp-refresh,
        .tp-edit-btn, .tp-delete-btn {
          border: none;
          border-radius: 8px;
          padding: 11px 18px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }
        .tp-submit { background: var(--primary); color: white; }
        .tp-submit:hover { background: var(--primary-dark); }
        .tp-submit:disabled { opacity: .6; cursor: not-allowed; }
        .tp-cancel { background: #edf0f6; color: #47556c; }
        .tp-refresh { background: #eef0ff; color: var(--primary); }
        .tp-alert {
          padding: 14px 18px;
          border-radius: 9px;
          margin-bottom: 18px;
          font-size: 14px;
          overflow-wrap: anywhere;
        }
        .tp-error { color: #a32938; background: #ffe8eb; border: 1px solid #ffc9d0; }
        .tp-success { color: #18764c; background: #e2f8ed; border: 1px solid #bcebd2; }
        .tp-empty {
          color: #a05a24;
          background: #fff7eb;
          border-radius: 8px;
          padding: 12px;
          font-size: 13px;
        }
        .tp-table-card { overflow: hidden; }
        .tp-table-card .table-responsive { width: 100%; overflow-x: auto; }
        .tp-table-card table { width: 100%; min-width: 850px; border-collapse: collapse; }
        .tp-table-card th {
          background: #f7f8fc;
          color: #64718a;
          font-size: 12px;
          white-space: nowrap;
        }
        .tp-table-card td, .tp-table-card th {
          padding: 12px;
          border-bottom: 1px solid #edf0f5;
          text-align: left;
          font-size: 13px;
          vertical-align: middle;
        }
        .tp-edit-btn { background: #fff1d6; color: #a36a0a; margin-right: 7px; }
        .tp-delete-btn { background: #ffe8eb; color: #c13e4d; }
        @media (max-width: 900px) {
          .tp-summary-grid { grid-template-columns: repeat(3,minmax(0,1fr)); }
        }
        @media (max-width: 768px) {
          .tp-page { padding: 15px; }
          .tp-grid, .tp-detail-grid { grid-template-columns: 1fr; }
          .tp-span-2 { grid-column: span 1; }
          .tp-selection-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
          .tp-summary-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
          .tp-card { padding: 17px; }
        }
        @media (max-width: 480px) {
          .tp-selection-grid { grid-template-columns: 1fr; }
          .tp-heading { align-items: flex-start; }
          .tp-heading h2 { font-size: 21px; }
          .tp-section-title { align-items: flex-start; flex-direction: column; }
          .tp-actions { flex-direction: column; }
          .tp-submit, .tp-cancel { width: 100%; }
        }
      `}</style>

      <div className="tp-heading">
        <div>
          <span className="tp-eyebrow">ADMINISTRATION</span>
          <h2>Tour Package Management</h2>
          <p>Manage destinations, hotels, guides and tour packages.</p>
        </div>
        <button
          type="button"
          className="tp-refresh"
          onClick={loadAll}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </div>

      {error && <div className="tp-alert tp-error">{error}</div>}
      {success && <div className="tp-alert tp-success">{success}</div>}

      <form className="tp-card" onSubmit={handleSubmit}>
        <div className="tp-card-heading">
          <div>
            <h3>{editingId !== null ? "Edit Tour Package" : "Add Tour Package"}</h3>
            <p>Complete the details to create your package.</p>
          </div>
        </div>

        <section className="tp-section">
          <h4>01. Package Information</h4>
          <div className="tp-grid">
            <div className="tp-field tp-span-2">
              <label>Package Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter package name"
                required
              />
            </div>
            <div className="tp-field tp-span-2">
              <label>Description *</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter package description"
                rows="4"
                required
              />
            </div>
            <div className="tp-field">
              <label>Price (₹) *</label>
              <input
                type="number"
                name="price"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="Enter price"
                required
              />
            </div>
            <div className="tp-field">
              <label>Duration (Days) *</label>
              <input
                type="number"
                name="durationDays"
                min="1"
                step="1"
                value={form.durationDays}
                onChange={handleChange}
                placeholder="Enter duration"
                required
              />
            </div>
          </div>
        </section>

        <section className="tp-section">
          <div className="tp-section-title">
            <div>
              <h4>02. Destinations</h4>
              <p>Select one or more destinations.</p>
            </div>
            <div className="tp-selection-actions">
              <span className="tp-count">{form.destinationIds.length} selected</span>
              <button
                type="button"
                className="tp-text-button"
                onClick={selectAllDestinations}
              >
                {form.destinationIds.length === destinations.length && destinations.length
                  ? "Clear all"
                  : "Select all"}
              </button>
            </div>
          </div>

          {destinations.length === 0 ? (
            <p className="tp-empty">No destinations found.</p>
          ) : (
            <div className="tp-selection-grid">
              {destinations.map(destination => {
                const checked = form.destinationIds.includes(String(destination.id));
                return (
                  <label
                    key={destination.id}
                    className={`tp-select-card ${checked ? "selected" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDestination(destination.id)}
                    />
                    <span>
                      <strong>{destination.name}</strong>
                      <small>
                        {[destination.state, destination.country].filter(Boolean).join(", ")}
                      </small>
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          {selectedDestinations.length > 0 && (
            <div className="tp-dynamic-details">
              <h5>Selected Destination Details</h5>
              <div className="tp-detail-grid">
                {selectedDestinations.map(destination => (
                  <div className="tp-detail-card" key={destination.id}>
                    <h5>{destination.name}</h5>
                    <p>{destination.description || "No description available."}</p>
                    <div><span>State</span><strong>{destination.state || "—"}</strong></div>
                    <div><span>Country</span><strong>{destination.country || "—"}</strong></div>
                    <div className="tp-place-list">
                      <span>Tourist Places</span>
                      <strong>
                        {destination.touristPlaces
                          .map(place => place.name || place.placeName || place.title)
                          .filter(Boolean)
                          .join(", ") || "No tourist places"}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="tp-section">
          <h4>03. Hotel Selection</h4>
          <p>Select a hotel for your tour package.</p>
          <div className="tp-field">
            <label>Select Hotel</label>
            <select name="hotelId" value={form.hotelId} onChange={handleChange}>
              <option value="">Select Hotel (Optional)</option>
              {hotels.map(hotel => (
                <option key={hotel.id} value={hotel.id}>
                  {hotel.name} - {hotel.city || "City not specified"}
                </option>
              ))}
            </select>
          </div>

          {selectedHotel && (
            <div className="tp-person-card">
              <div className="tp-avatar">H</div>
              <div className="tp-person-content">
                <h5>{selectedHotel.name}</h5>
                <p>{selectedHotel.address || "Address unavailable"}</p>
                <div className="tp-person-meta">
                  <span>City: {selectedHotel.city || "—"}</span>
                  <span>Rating: {selectedHotel.rating ?? "Not rated"} ★</span>
                  <span>Destination: {selectedHotel.destination?.name || "—"}</span>
                </div>
              </div>
            </div>
          )}
          {hotels.length === 0 && <p className="tp-empty">No hotels loaded.</p>}
        </section>

        <section className="tp-section">
          <h4>04. Guide Assignment</h4>
          <p>Select a guide for your tour package.</p>
          <div className="tp-field">
            <label>Select Guide</label>
            <select name="guideId" value={form.guideId} onChange={handleChange}>
              <option value="">Select Guide (Optional)</option>
              {guides.map(guide => (
                <option key={guide.id} value={guide.id}>
                  {guide.name}
                </option>
              ))}
            </select>
          </div>

          {selectedGuide && (
            <div className="tp-person-card">
              <div className="tp-avatar tp-guide-avatar">G</div>
              <div className="tp-person-content">
                <h5>{selectedGuide.name}</h5>
                <p>{selectedGuide.experience || "Tour Guide"}</p>
                <div className="tp-person-meta">
                  <span>Phone: {selectedGuide.phone || "—"}</span>
                  <span>Email: {selectedGuide.email || "—"}</span>
                </div>
              </div>
            </div>
          )}

          {guides.length === 0 && (
            <p className="tp-empty">
              No guides loaded. Check the browser console and /guide/all API.
            </p>
          )}
        </section>

        <section className="tp-section">
          <h4>05. Package Images</h4>
          <div className="tp-field">
            <label>Upload Package Images</label>
            <input
              id="packageImages"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              onChange={handleImages}
            />
            <small>Maximum 10 images, 5 MB each.</small>
          </div>

          {files.length > 0 && (
            <div className="tp-image-preview">
              {files.map((file, index) => (
                <div key={`${file.name}-${index}`}>
                  <img src={URL.createObjectURL(file)} alt={file.name} />
                  <span>{file.name}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setFiles(previous => previous.filter((_, i) => i !== index))
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="tp-summary">
          <h4>Package Summary</h4>
          <div className="tp-summary-grid">
            <div><span>Destinations</span><strong>{selectedDestinations.length}</strong></div>
            <div><span>Hotel</span><strong>{selectedHotel?.name || "Not assigned"}</strong></div>
            <div><span>Guide</span><strong>{selectedGuide?.name || "Not assigned"}</strong></div>
            <div><span>Price</span><strong>{form.price ? `₹${Number(form.price).toLocaleString("en-IN")}` : "—"}</strong></div>
            <div><span>Duration</span><strong>{form.durationDays ? `${form.durationDays} days` : "—"}</strong></div>
          </div>
        </section>

        <div className="tp-actions">
          <button type="submit" className="tp-submit" disabled={saving}>
            {saving ? "Saving..." : editingId !== null ? "Update Tour Package" : "Create Tour Package"}
          </button>
          <button type="button" className="tp-cancel" onClick={resetForm}>
            Clear Form
          </button>
        </div>
      </form>

      <section className="tp-card tp-table-card">
        <div className="tp-card-heading">
          <div>
            <h3>All Tour Packages</h3>
            <p>View and manage saved packages.</p>
          </div>
          <button type="button" className="tp-refresh" onClick={loadPackages}>
            Refresh
          </button>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Package</th>
                <th>Destinations</th>
                <th>Hotel</th>
                <th>Guide</th>
                <th>Price</th>
                <th>Days</th>
                <th>Images</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {packages.map(item => {
                const names = item.destinations
                  .map(destination =>
                    typeof destination === "string" ? destination : destination.name
                  )
                  .filter(Boolean);

                return (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>
                      <strong>{item.name}</strong>
                      <small style={{ display: "block", color: "#8390a5" }}>
                        {item.description}
                      </small>
                    </td>
                    <td>{names.join(", ") || "—"}</td>
                    <td>{item.hotelName || "—"}</td>
                    <td>{item.guideName || "—"}</td>
                    <td>₹{Number(item.price || 0).toLocaleString("en-IN")}</td>
                    <td>{item.durationDays}</td>
                    <td>{item.imageUrls.length}</td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button type="button" className="tp-edit-btn" onClick={() => handleEdit(item)}>
                        Edit
                      </button>
                      <button type="button" className="tp-delete-btn" onClick={() => handleDelete(item.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
              {packages.length === 0 && (
                <tr>
                  <td colSpan="9" style={{ textAlign: "center", padding: 25 }}>
                    {loading ? "Loading packages..." : "No tour packages found."}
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
