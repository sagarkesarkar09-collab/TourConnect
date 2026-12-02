/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
// src/Tourist_component/TouristProfile.jsx

import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "./Navbar.jsx";

const API_URL = "http://localhost:8080/api/v1/tourist";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  country: "",
};

export default function TouristProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({});
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [showMenu, setShowMenu] = useState(false);

  const token = localStorage.getItem("token");

  const getProfileData = (result) => {
    let data = result?.data ?? result?.response ?? result;
    if (data?.profile) data = data.profile;
    if (data?.tourist) data = data.tourist;
    return data || {};
  };

  const loadProfile = useCallback(async () => {
    const currentToken = localStorage.getItem("token");

    if (!currentToken) {
      navigate("/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/profile`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${currentToken}`,
          Accept: "application/json",
        },
      });

      const result = await response.json().catch(() => ({}));

      if (response.status === 401) {
        throw new Error("Your session has expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error(
          result?.message || `Unable to load profile (${response.status}).`
        );
      }

      const data = getProfileData(result);

      setProfile(data);
      setForm({
        name: data.name || data.fullName || data.username || "",
        email: data.email || "",
        phone: data.phone || data.phoneNumber || "",
        address: data.address || "",
        city: data.city || "",
        country: data.country || "",
      });
    } catch (err) {
      setError(err.message || "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const currentToken = localStorage.getItem("token");

    if (!currentToken) {
      navigate("/login");
      return;
    }

    setSaving(true);
    setError("");

    try {
      // This route must be implemented by your Spring Boot backend.
      const response = await fetch(`${API_URL}/profile/update`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${currentToken}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result?.message || `Unable to save profile (${response.status}).`
        );
      }

      toast.success("Profile updated successfully!");
      setEditing(false);
      await loadProfile();
    } catch (err) {
      setError(err.message || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setError("");
    loadProfile();
  };

  const logout = () => {
    [
      "token",
      "user",
      "userData",
      "role",
      "id",
    ].forEach((key) => localStorage.removeItem(key));

    navigate("/login", { replace: true });
  };

  const fields = [
    { name: "name", label: "Full Name", icon: "bi-person", required: true },
    {
      name: "email",
      label: "Email Address",
      icon: "bi-envelope",
      type: "email",
      required: true,
    },
    {
      name: "phone",
      label: "Phone Number",
      icon: "bi-telephone",
      type: "tel",
    },
    { name: "address", label: "Street Address", icon: "bi-geo-alt" },
    { name: "city", label: "City", icon: "bi-buildings" },
    { name: "country", label: "Country", icon: "bi-globe" },
  ];

  const completion = Math.round(
    (Object.values(form).filter((value) => String(value).trim()).length /
      Object.keys(emptyForm).length) *
      100
  );

  const displayName = form.name || "Traveler";

  return (
    <>
      <style>{`
        .tourist-profile {
          min-height: 100vh;
          background: #f4f7fd;
          color: #18243b;
          font-family: Arial, sans-serif;
        }
        .tp-navbar {
          position: sticky;
          top: 0;
          z-index: 1000;
          background: #fff;
          border-bottom: 1px solid #e5ebf5;
        }
        .tp-brand {
          border: 0;
          background: transparent;
          font-size: 20px;
          font-weight: 800;
          color: #172b4d;
        }
        .tp-brand-icon {
          display: inline-grid;
          place-items: center;
          width: 38px;
          height: 38px;
          color: white;
          background: #1769ff;
          border-radius: 12px;
        }
        .tp-main {
          max-width: 1100px;
          margin: auto;
          padding: 32px 20px 55px;
        }
        .tp-muted { color: #718096; }
        .tp-panel {
          background: #fff;
          border: 1px solid #e6ecf5;
          border-radius: 18px;
          box-shadow: 0 7px 24px rgba(24, 50, 90, .045);
          margin-bottom: 22px;
          padding: 26px;
        }
        .tp-hero {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          gap: 22px;
          padding: 30px;
          color: #fff;
          border-radius: 20px;
          background: linear-gradient(120deg, #1559df, #398bff);
          margin-bottom: 22px;
        }
        .tp-avatar {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 92px;
          height: 92px;
          font-size: 42px;
          border-radius: 25px;
          background: rgba(255,255,255,.18);
          border: 1px solid rgba(255,255,255,.3);
        }
        .tp-hero h1 {
          font-size: clamp(24px, 4vw, 34px);
          font-weight: 800;
          margin: 0 0 8px;
        }
        .tp-hero p { margin: 0; color: #e8f0ff; }
        .tp-hero .tp-pill {
          display: inline-block;
          padding: 6px 10px;
          border-radius: 20px;
          background: rgba(255,255,255,.16);
          font-size: 12px;
          margin-bottom: 10px;
        }
        .tp-section-heading {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 20px;
          font-weight: 800;
          margin: 0 0 7px;
        }
        .tp-icon {
          display: inline-grid;
          place-items: center;
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: #eaf1ff;
          color: #1769ff;
          font-size: 19px;
          flex-shrink: 0;
        }
        .tp-progress {
          height: 9px;
          overflow: hidden;
          border-radius: 20px;
          background: #e9eef8;
          margin: 13px 0 9px;
        }
        .tp-progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #1769ff, #36b7ff);
          border-radius: 20px;
          transition: width .3s;
        }
        .tp-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          margin-top: 22px;
        }
        .tp-field label {
          display: block;
          font-size: 13px;
          font-weight: 700;
          color: #43516a;
          margin-bottom: 8px;
        }
        .tp-input-wrap {
          position: relative;
        }
        .tp-input-wrap > i {
          position: absolute;
          left: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: #7b8ba5;
        }
        .tp-field input {
          width: 100%;
          min-height: 47px;
          padding: 12px 14px 12px 40px;
          border: 1px solid #d5dfed;
          border-radius: 9px;
          outline: none;
          font-size: 14px;
          color: #18243b;
          background: #fff;
          box-sizing: border-box;
        }
        .tp-field input:focus {
          border-color: #1769ff;
          box-shadow: 0 0 0 3px rgba(23,105,255,.1);
        }
        .tp-field input:disabled {
          color: #46546b;
          background: #f8faff;
        }
        .tp-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 1px solid #1769ff;
          border-radius: 9px;
          padding: 11px 16px;
          background: #1769ff;
          color: #fff;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
        }
        .tp-btn-outline {
          color: #1769ff;
          background: #fff;
        }
        .tp-btn:disabled { opacity: .6; cursor: wait; }
        .tp-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 25px;
        }
        .tp-detail-row {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 15px 0;
          border-bottom: 1px solid #edf1f7;
          overflow-wrap: anywhere;
        }
        .tp-detail-row:last-child { border-bottom: 0; }
        .tp-detail-label {
          display: block;
          font-size: 12px;
          color: #718096;
          margin-bottom: 4px;
        }
        .tp-detail-value { font-size: 14px; font-weight: 700; }
        .tp-alert {
          padding: 13px 16px;
          border-radius: 10px;
          margin-bottom: 18px;
          font-size: 14px;
        }
        .tp-alert-error { background: #fee2e2; color: #991b1b; }
        .tp-tip {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          padding: 18px;
          border-radius: 13px;
          background: #eef5ff;
        }
        @media(max-width: 600px) {
          .tp-main { padding: 20px 12px 35px; }
          .tp-panel { padding: 19px; }
          .tp-hero { padding: 22px; align-items: flex-start; }
          .tp-avatar { width: 65px; height: 65px; font-size: 30px; border-radius: 18px; }
          .tp-grid { grid-template-columns: 1fr; gap: 16px; }
          .tp-hero h1 { font-size: 24px; }
        }
      `}</style>

      <div className="tourist-profile">
        <header className="tp-navbar">
          <div className="container-fluid px-3 px-lg-4">
            <div
              className="d-flex justify-content-between align-items-center"
              style={{ minHeight: 65 }}
            >
              <button className="tp-brand d-flex align-items-center gap-2" onClick={() => navigate("/")}>
                <span className="tp-brand-icon">
                  <i className="bi bi-airplane-engines" />
                </span>
                <span>
                  Tour<span className="text-primary">Connect</span>
                </span>
              </button>

              <div className="dropdown">
                <button
                  className="btn btn-light d-flex align-items-center gap-2"
                  data-bs-toggle="dropdown"
                >
                  <i className="bi bi-person-circle text-primary" />
                  <span className="d-none d-sm-inline">My Account</span>
                  <i className="bi bi-chevron-down small" />
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow border-0">
                  <li>
                    <button className="dropdown-item" onClick={() => navigate("/tourist-dashboard")}>
                      <i className="bi bi-grid me-2" />
                      Dashboard
                    </button>
                  </li>
                  <li>
                    <button className="dropdown-item text-danger" onClick={logout}>
                      <i className="bi bi-box-arrow-right me-2" />
                      Logout
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </header>

        <main className="tp-main">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
            <div>
              <div className="text-primary fw-bold small mb-2" style={{ letterSpacing: 1.2 }}>
                TOURIST WORKSPACE
              </div>
              <h2 className="fw-bold mb-1">My Profile</h2>
              <p className="tp-muted mb-0">
                Manage your account details and personal information.
              </p>
            </div>
            <button className="tp-btn tp-btn-outline" onClick={() => navigate("/tourist-dashboard")}>
              <i className="bi bi-arrow-left" /> Back to Dashboard
            </button>
          </div>

          {error && (
            <div className="tp-alert tp-alert-error">
              <i className="bi bi-exclamation-circle me-2" />
              {error}
              {error.includes("expired") && (
                <button className="btn btn-sm btn-link" onClick={() => navigate("/login")}>
                  Login again
                </button>
              )}
            </div>
          )}

          {loading ? (
            <section className="tp-panel text-center py-5">
              <div className="spinner-border text-primary" role="status" />
              <p className="tp-muted mt-3 mb-0">Loading your profile...</p>
            </section>
          ) : (
            <>
              <section className="tp-hero">
                <div className="tp-avatar">
                  <i className="bi bi-person-fill" />
                </div>
                <div className="flex-grow-1">
                  <span className="tp-pill">
                    <i className="bi bi-patch-check me-1" />
                    TOURCONNECT TRAVELER
                  </span>
                  <h1>{displayName}</h1>
                  <p>{form.email || "Add your email address to your profile."}</p>
                  <p className="mt-2 small">
                    <i className="bi bi-shield-check me-2" />
                    Your travel account
                  </p>
                </div>
              </section>

              <section className="tp-panel">
                <h3 className="tp-section-heading">
                  <span className="tp-icon">
                    <i className="bi bi-graph-up-arrow" />
                  </span>
                  Profile Completion
                </h3>
                <p className="tp-muted small mb-0">
                  Complete your details to keep your account information up to date.
                </p>
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <span className="small fw-semibold">Your profile</span>
                  <strong className="text-primary">{completion}%</strong>
                </div>
                <div className="tp-progress">
                  <div className="tp-progress-bar" style={{ width: `${completion}%` }} />
                </div>
                <p className="tp-muted small mb-0">
                  {completion === 100
                    ? "Great! All profile fields are completed."
                    : "Fill in the remaining fields to complete your profile."}
                </p>
              </section>

              <section className="tp-panel">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                  <div>
                    <h3 className="tp-section-heading">
                      <span className="tp-icon">
                        <i className="bi bi-person-vcard" />
                      </span>
                      Personal Information
                    </h3>
                    <p className="tp-muted small mb-0">
                      Your personal and contact details.
                    </p>
                  </div>

                  {!editing && (
                    <button
                      className="tp-btn tp-btn-outline"
                      onClick={() => {
                        setError("");
                        setEditing(true);
                      }}
                    >
                      <i className="bi bi-pencil-square" />
                      Edit Profile
                    </button>
                  )}
                </div>

                <form onSubmit={handleSave}>
                  <div className="tp-grid">
                    {fields.map((field) => (
                      <div className="tp-field" key={field.name}>
                        <label htmlFor={`tourist-${field.name}`}>
                          {field.label}
                          {field.required ? " *" : ""}
                        </label>
                        <div className="tp-input-wrap">
                          <i className={`bi ${field.icon}`} />
                          <input
                            id={`tourist-${field.name}`}
                            name={field.name}
                            type={field.type || "text"}
                            value={form[field.name]}
                            onChange={handleChange}
                            disabled={!editing || field.name === "email"}
                            required={Boolean(field.required)}
                            placeholder={`Enter ${field.label.toLowerCase()}`}
                            autoComplete={
                              field.name === "name"
                                ? "name"
                                : field.name === "email"
                                  ? "email"
                                  : field.name === "phone"
                                    ? "tel"
                                    : "off"
                            }
                          />
                        </div>
                        {field.name === "email" && editing && (
                          <small className="tp-muted">
                            Email changes may need to be made through account settings.
                          </small>
                        )}
                      </div>
                    ))}
                  </div>

                  {editing && (
                    <div className="tp-actions">
                      <button type="submit" className="tp-btn" disabled={saving}>
                        <i className="bi bi-check-circle" />
                        {saving ? "Saving..." : "Save Changes"}
                      </button>
                      <button
                        type="button"
                        className="tp-btn tp-btn-outline"
                        disabled={saving}
                        onClick={handleCancel}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </form>
              </section>

              <section className="tp-panel">
                <h3 className="tp-section-heading mb-3">
                  <span className="tp-icon">
                    <i className="bi bi-person-badge" />
                  </span>
                  Account Overview
                </h3>

                <div className="tp-detail-row">
                  <span className="tp-icon">
                    <i className="bi bi-fingerprint" />
                  </span>
                  <div>
                    <span className="tp-detail-label">Tourist ID</span>
                    <span className="tp-detail-value">
                      {profile.id ?? profile.touristId ?? "Not available"}
                    </span>
                  </div>
                </div>

                <div className="tp-detail-row">
                  <span className="tp-icon">
                    <i className="bi bi-envelope" />
                  </span>
                  <div>
                    <span className="tp-detail-label">Email Address</span>
                    <span className="tp-detail-value">
                      {form.email || "Not added"}
                    </span>
                  </div>
                </div>

                <div className="tp-detail-row">
                  <span className="tp-icon">
                    <i className="bi bi-telephone" />
                  </span>
                  <div>
                    <span className="tp-detail-label">Phone Number</span>
                    <span className="tp-detail-value">
                      {form.phone || "Not added"}
                    </span>
                  </div>
                </div>
              </section>

              <section className="tp-tip">
                <span className="tp-icon">
                  <i className="bi bi-lightbulb" />
                </span>
                <div>
                  <h6 className="fw-bold mb-1">Keep your profile up to date</h6>
                  <p className="tp-muted small mb-0">
                    Correct contact details help keep your travel account information accurate.
                  </p>
                </div>
              </section>
            </>
          )}

          <footer className="text-center mt-4 pt-3">
            <p className="tp-muted small mb-0">
              © {new Date().getFullYear()} TourConnect. All rights reserved.
            </p>
          </footer>
        </main>
      </div>
    </>
  );
}