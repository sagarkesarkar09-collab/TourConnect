/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */

// src/Admin_Component/User.jsx

import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

const API_URL = "http://localhost:8080/api/v1/user";

const User = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ================= FETCH USERS =================
  const fetchUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Token not found. Please log in again.");
      }

      const response = await fetch(`${API_URL}/all`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        console.error("HTTP Status:", response.status);
        console.error("Backend response:", result);

        if (response.status === 401) {
          throw new Error("Session expired. Please log in again.");
        }

        if (response.status === 403) {
          throw new Error(
            "Access denied. Please log in with an ADMIN account and check your JWT authority configuration."
          );
        }

        throw new Error(
          result?.message ||
            result?.error ||
            `Failed to fetch users (${response.status})`
        );
      }

      // Supports common CustomResponse data properties.
      const data =
        result?.data ??
        result?.response ??
        result?.result ??
        result;

      if (!Array.isArray(data)) {
        console.error("Unexpected backend data:", result);
        throw new Error(
          "Unexpected response format. Check the CustomResponse data property."
        );
      }

      setUsers(data);
    } catch (err) {
      console.error("Fetch users error:", err);
      setError(err.message || "Unable to load users.");
      toast.error(err.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ================= ROLE FILTER =================
  const roles = useMemo(() => {
    const availableRoles = users
      .map((user) => String(user.role ?? "UNKNOWN").toUpperCase())
      .filter((role) => role !== "UNKNOWN");

    return ["ALL", ...new Set(availableRoles)];
  }, [users]);

  // ================= SEARCH AND FILTER =================
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const username = String(user.username ?? "").toLowerCase();
      const role = String(user.role ?? "UNKNOWN").toUpperCase();

      const matchesSearch = username.includes(query);
      const matchesRole =
        selectedRole === "ALL" || role === selectedRole;

      return matchesSearch && matchesRole;
    });
  }, [users, search, selectedRole]);

  const adminCount = users.filter(
    (user) => String(user.role ?? "").toUpperCase() === "ADMIN"
  ).length;

  return (
    <div className="container-fluid py-4">
      <style>{`
        .users-page {
          color: #243047;
        }

        .users-heading {
          font-size: 28px;
          font-weight: 750;
          letter-spacing: -0.5px;
        }

        .users-subtitle {
          color: #718096;
          font-size: 14px;
        }

        .users-stat-card {
          background: #fff;
          border: 1px solid #e8edf4;
          border-radius: 16px;
          padding: 20px;
          height: 100%;
          box-shadow: 0 4px 16px rgba(24, 39, 75, 0.04);
        }

        .users-stat-label {
          color: #718096;
          font-size: 13px;
          font-weight: 600;
        }

        .users-stat-value {
          font-size: 29px;
          font-weight: 750;
          margin-top: 8px;
        }

        .users-panel {
          background: #fff;
          border: 1px solid #e8edf4;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 16px rgba(24, 39, 75, 0.04);
        }

        .users-toolbar {
          padding: 18px;
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #edf1f6;
        }

        .users-search {
          flex: 1;
          min-width: 200px;
          max-width: 400px;
        }

        .users-search input,
        .users-filter {
          min-height: 42px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          padding: 9px 12px;
          outline: none;
          background: #fff;
        }

        .users-search input {
          width: 100%;
        }

        .users-search input:focus,
        .users-filter:focus {
          border-color: #5575e8;
          box-shadow: 0 0 0 3px rgba(85, 117, 232, 0.1);
        }

        .users-table {
          width: 100%;
          border-collapse: collapse;
        }

        .users-table th {
          background: #f8faff;
          color: #718096;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.7px;
          padding: 15px 20px;
          text-align: left;
          white-space: nowrap;
        }

        .users-table td {
          padding: 16px 20px;
          border-top: 1px solid #edf1f6;
          font-size: 14px;
        }

        .users-table tbody tr:hover {
          background: #fafbff;
        }

        .users-avatar {
          display: inline-flex;
          width: 38px;
          height: 38px;
          align-items: center;
          justify-content: center;
          border-radius: 11px;
          margin-right: 11px;
          background: #edf1ff;
          color: #425bd4;
          font-weight: 750;
          vertical-align: middle;
        }

        .users-role {
          display: inline-block;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 750;
          background: #edf1ff;
          color: #425bd4;
        }

        .users-refresh {
          border: 0;
          border-radius: 9px;
          padding: 10px 15px;
          background: #425bd4;
          color: white;
          font-weight: 650;
        }

        .users-refresh:hover {
          background: #3048bd;
        }

        .users-refresh:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .users-empty {
          text-align: center;
          padding: 45px 20px;
          color: #718096;
        }

        @media (max-width: 700px) {
          .users-heading {
            font-size: 23px;
          }

          .users-table th,
          .users-table td {
            padding: 13px 12px;
          }

          .users-table-wrap {
            overflow-x: auto;
          }
        }
      `}</style>

      <div className="users-page">
        {/* PAGE HEADER */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h2 className="users-heading mb-1">User Management</h2>
            <p className="users-subtitle mb-0">
              View and manage registered TourConnect users.
            </p>
          </div>

          <button
            className="users-refresh"
            onClick={fetchUsers}
            disabled={loading}
          >
            {loading ? "Loading..." : "↻ Refresh"}
          </button>
        </div>

        {/* STATISTICS */}
        <div className="row g-3 mb-4">
          <div className="col-12 col-sm-6 col-xl-4">
            <div className="users-stat-card">
              <div className="users-stat-label">Total Users</div>
              <div className="users-stat-value">{users.length}</div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-xl-4">
            <div className="users-stat-card">
              <div className="users-stat-label">Administrators</div>
              <div className="users-stat-value">{adminCount}</div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-xl-4">
            <div className="users-stat-card">
              <div className="users-stat-label">Filtered Results</div>
              <div className="users-stat-value">
                {filteredUsers.length}
              </div>
            </div>
          </div>
        </div>

        {/* USERS TABLE */}
        <div className="users-panel">
          <div className="users-toolbar">
            <div className="users-search">
              <input
                type="search"
                placeholder="Search by username..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              className="users-filter"
              value={selectedRole}
              onChange={(event) => setSelectedRole(event.target.value)}
              aria-label="Filter by role"
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role === "ALL" ? "All Roles" : role}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="users-empty">
              <div
                className="spinner-border text-primary mb-3"
                role="status"
              />
              <div>Loading users...</div>
            </div>
          ) : error ? (
            <div className="users-empty">
              <p className="text-danger">{error}</p>
              <button className="users-refresh" onClick={fetchUsers}>
                Try Again
              </button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="users-empty">
              <h5>No users found</h5>
              <p className="mb-0">
                Try changing your search or role filter.
              </p>
            </div>
          ) : (
            <div className="users-table-wrap">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Username</th>
                    <th>Role</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td>#{user.id}</td>
                      <td>
                        <span className="users-avatar">
                          {String(user.username ?? "?")
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                        <strong>{user.username ?? "Unknown"}</strong>
                      </td>
                      <td>
                        <span className="users-role">
                          {String(user.role ?? "UNKNOWN").toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !error && (
            <div className="px-3 py-3 border-top text-secondary small">
              Showing {filteredUsers.length} of {users.length} users
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default User;