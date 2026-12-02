/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const BASE_URL = "http://localhost:8080/api/v1";

export default function GuideProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    experience: "",
  });

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(`${BASE_URL}/guide/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        if (response.status === 401) {
          navigate("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(
            response.status === 403
              ? "Access denied. Please log in with your Guide account."
              : `Failed to load profile (${response.status}).`
          );
        }

        const result = await response.json();
        const data = result?.data ?? result?.body?.data ?? result;
        const user = data?.profile ?? data?.guide ?? data;

        if (!active) return;

        setProfile(user);
        setFormData({
          name: user.name ?? user.fullName ?? "",
          email: user.email ?? "",
          phone: user.phone ?? user.phoneNumber ?? "",
          experience:
            user.experience ?? user.yearsOfExperience ?? "",
        });
      } catch (err) {
        if (active) setError(err.message || "Unable to load profile.");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
    setSuccess("");
  };

  const handleCancel = () => {
    setFormData({
      name: profile?.name ?? profile?.fullName ?? "",
      email: profile?.email ?? "",
      phone: profile?.phone ?? profile?.phoneNumber ?? "",
      experience:
        profile?.experience ?? profile?.yearsOfExperience ?? "",
    });
    setEditing(false);
    setError("");
    setSuccess("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.name.trim() || !formData.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    if (
      formData.experience !== "" &&
      (!Number.isFinite(Number(formData.experience)) ||
        Number(formData.experience) < 0)
    ) {
      setError("Enter a valid experience value.");
      return;
    }

    // Add your actual backend update API here.
    // The update endpoint was not included in the supplied code.
    setError(
      "The profile update API is not configured. Your changes have not been saved."
    );
  };

  if (loading) {
    return (
      <div className="gp-loading">
        <div className="spinner-border text-primary" />
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="gp-page">
        <div className="gp-message">
          <h2>Profile unavailable</h2>
          <p>{error || "No profile details found."}</p>
          <button onClick={() => navigate("/guide")}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const guideId = profile.id ?? profile.guideId ?? "N/A";
  const status =
    profile.status ?? profile.accountStatus ?? "Not specified";

  return (
    <div className="gp-page">
      <style>{`
        .gp-page {
          min-height: 100vh;
          padding: 40px 20px;
          background: #f3f6fb;
          color: #1e293b;
          font-family: Arial, sans-serif;
        }
        .gp-container { max-width: 1050px; margin: auto; }
        .gp-header {
          display: flex; justify-content: space-between;
          align-items: center; gap: 15px; margin-bottom: 25px;
          flex-wrap: wrap;
        }
        .gp-eyebrow {
          color: #2563eb; font-size: 12px; font-weight: 800;
          letter-spacing: 1.5px; text-transform: uppercase;
        }
        .gp-header h1 { margin: 8px 0; font-size: 34px; font-weight: 800; }
        .gp-muted { color: #64748b; }
        .gp-card {
          overflow: hidden; background: white;
          border: 1px solid #e5eaf2; border-radius: 20px;
          box-shadow: 0 10px 35px #0f172a0b;
        }
        .gp-banner {
          height: 145px;
          background: linear-gradient(120deg, #1d4ed8, #60a5fa);
        }
        .gp-profile-head {
          padding: 0 32px 25px; display: flex;
          align-items: flex-end; justify-content: space-between;
          gap: 20px; flex-wrap: wrap; border-bottom: 1px solid #edf1f7;
        }
        .gp-identity {
          display: flex; align-items: flex-end; gap: 18px;
          margin-top: -48px; min-width: 0;
        }
        .gp-avatar {
          width: 100px; height: 100px; flex-shrink: 0;
          display: grid; place-items: center; border-radius: 24px;
          border: 5px solid white; background: #eff6ff;
          color: #2563eb; font-size: 40px; font-weight: 800;
        }
        .gp-name { font-size: 24px; font-weight: 800; margin: 0 0 8px; }
        .gp-email { color: #64748b; overflow-wrap: anywhere; }
        .gp-status {
          background: #f1f5f9; color: #475569;
          padding: 9px 13px; border-radius: 30px;
          font-size: 12px; font-weight: 700;
        }
        .gp-content { padding: 30px 32px; }
        .gp-section-title { font-size: 19px; font-weight: 800; margin: 0 0 7px; }
        .gp-section-desc { color: #64748b; margin: 0 0 22px; font-size: 14px; }
        .gp-stats {
          display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px; margin-bottom: 32px;
        }
        .gp-stat {
          padding: 20px; background: #f8fafc;
          border: 1px solid #e8eef6; border-radius: 14px; min-width: 0;
        }
        .gp-stat-label {
          display: block; font-size: 12px; font-weight: 700;
          color: #64748b; margin-bottom: 9px;
        }
        .gp-stat-value {
          display: block; font-size: 21px; font-weight: 800;
          overflow-wrap: anywhere;
        }
        .gp-grid {
          display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }
        .gp-field { min-width: 0; }
        .gp-field label {
          display: block; margin-bottom: 8px;
          font-size: 13px; font-weight: 700; color: #475569;
        }
        .gp-value, .gp-field input {
          width: 100%; min-height: 48px; padding: 13px;
          box-sizing: border-box; border-radius: 10px;
          border: 1px solid #e2e8f0; overflow-wrap: anywhere;
        }
        .gp-value { display: flex; align-items: center; background: #f8fafc; }
        .gp-field input { background: white; outline: none; }
        .gp-field input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px #2563eb1a;
        }
        .gp-actions {
          display: flex; justify-content: space-between;
          align-items: center; flex-wrap: wrap; gap: 12px;
          margin-top: 30px; padding-top: 24px;
          border-top: 1px solid #edf1f7;
        }
        .gp-action-group { display: flex; gap: 10px; flex-wrap: wrap; }
        .gp-btn {
          border: 1px solid transparent; border-radius: 10px;
          padding: 12px 17px; min-height: 44px; cursor: pointer;
          font-size: 14px; font-weight: 700;
        }
        .gp-primary { background: #2563eb; color: white; }
        .gp-primary:hover { background: #1d4ed8; }
        .gp-secondary { background: white; border-color: #dbe3ee; color: #334155; }
        .gp-error, .gp-success {
          padding: 13px 15px; border-radius: 10px;
          margin-bottom: 20px; overflow-wrap: anywhere;
        }
        .gp-error { background: #fef2f2; color: #b91c1c; }
        .gp-success { background: #f0fdf4; color: #166534; }
        .gp-loading {
          min-height: 60vh; display: flex; flex-direction: column;
          justify-content: center; align-items: center; gap: 12px;
        }
        .gp-message {
          max-width: 650px; margin: 60px auto; background: white;
          padding: 30px; border-radius: 16px;
        }
        @media(max-width: 650px) {
          .gp-page { padding: 22px 12px; }
          .gp-profile-head, .gp-content { padding-left: 20px; padding-right: 20px; }
          .gp-identity { flex-direction: column; align-items: flex-start; }
          .gp-stats, .gp-grid { grid-template-columns: 1fr; }
          .gp-actions { flex-direction: column-reverse; align-items: stretch; }
          .gp-btn { width: 100%; }
          .gp-action-group { width: 100%; flex-direction: column; }
        }
      `}</style>

      <div className="gp-container">
        <header className="gp-header">
          <div>
            <div className="gp-eyebrow">TourConnect · Guide Portal</div>
            <h1>My Profile</h1>
            <p className="gp-muted">Manage your guide account information.</p>
          </div>

          <button
            className="gp-btn gp-secondary"
            onClick={() => navigate("/guide")}
          >
            ← Back to Dashboard
          </button>
        </header>

        {error && <div className="gp-error" role="alert">{error}</div>}
        {success && <div className="gp-success" role="status">{success}</div>}

        <section className="gp-card">
          <div className="gp-banner" />

          <div className="gp-profile-head">
            <div className="gp-identity">
              <div className="gp-avatar">
                {(formData.name || "G").trim().charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="gp-name">{formData.name || "Guide"}</h2>
                <div className="gp-email">{formData.email || "Email not available"}</div>
              </div>
            </div>
            <div className="gp-status">● {status}</div>
          </div>

          <div className="gp-content">
            <h3 className="gp-section-title">Account Overview</h3>
            <p className="gp-section-desc">
              Your guide identification and experience.
            </p>

            <div className="gp-stats">
              <div className="gp-stat">
                <span className="gp-stat-label">GUIDE ID</span>
                <span className="gp-stat-value">{guideId}</span>
              </div>
              <div className="gp-stat">
                <span className="gp-stat-label">EXPERIENCE</span>
                <span className="gp-stat-value">
                  {formData.experience !== ""
                    ? `${formData.experience} years`
                    : "—"}
                </span>
              </div>
              <div className="gp-stat">
                <span className="gp-stat-label">PHONE</span>
                <span className="gp-stat-value">{formData.phone || "—"}</span>
              </div>
            </div>

            <h3 className="gp-section-title">Personal Information</h3>
            <p className="gp-section-desc">
              {editing ? "Update your details below." : "Your registered account details."}
            </p>

            <form onSubmit={handleSave}>
              <div className="gp-grid">
                <div className="gp-field">
                  <label htmlFor="gp-name">Full Name</label>
                  {editing ? (
                    <input id="gp-name" name="name" value={formData.name}
                      onChange={handleChange} required />
                  ) : (
                    <div className="gp-value">{formData.name || "Not available"}</div>
                  )}
                </div>

                <div className="gp-field">
                  <label htmlFor="gp-email">Email Address</label>
                  {editing ? (
                    <input id="gp-email" name="email" type="email"
                      value={formData.email} onChange={handleChange} required />
                  ) : (
                    <div className="gp-value">{formData.email || "Not available"}</div>
                  )}
                </div>

                <div className="gp-field">
                  <label htmlFor="gp-phone">Phone Number</label>
                  {editing ? (
                    <input id="gp-phone" name="phone" type="tel"
                      value={formData.phone} onChange={handleChange} />
                  ) : (
                    <div className="gp-value">{formData.phone || "Not available"}</div>
                  )}
                </div>

                <div className="gp-field">
                  <label htmlFor="gp-experience">Experience (years)</label>
                  {editing ? (
                    <input id="gp-experience" name="experience" type="number"
                      min="0" step="1" value={formData.experience}
                      onChange={handleChange} />
                  ) : (
                    <div className="gp-value">
                      {formData.experience !== ""
                        ? `${formData.experience} years`
                        : "Not available"}
                    </div>
                  )}
                </div>

                <div className="gp-field">
                  <label>Guide ID</label>
                  <div className="gp-value">{guideId}</div>
                </div>

                <div className="gp-field">
                  <label>Account Status</label>
                  <div className="gp-value">{status}</div>
                </div>
              </div>

              <div className="gp-actions">
                <button type="button" className="gp-btn gp-secondary"
                  onClick={() => navigate("/guide")}>
                  ← Back to Dashboard
                </button>

                {editing ? (
                  <div className="gp-action-group">
                    <button type="button" className="gp-btn gp-secondary"
                      onClick={handleCancel}>
                      Cancel
                    </button>
                    <button type="submit" className="gp-btn gp-primary">
                      Save Changes
                    </button>
                  </div>
                ) : (
                  <button type="button" className="gp-btn gp-primary"
                    onClick={() => {
                      setEditing(true);
                      setError("");
                      setSuccess("");
                    }}>
                    ✎ Edit Profile
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}