/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar.jsx";

const API_URL = "http://localhost:8080/api/v1/guide/bookings";

export default function GuideBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getToken = () => {
    try {
      const userData = JSON.parse(
        localStorage.getItem("userData") || "{}"
      );

      return (
        localStorage.getItem("token") ||
        localStorage.getItem("jwtToken") ||
        userData.token ||
        userData.jwtToken ||
        ""
      );
    } catch {
      return (
        localStorage.getItem("token") ||
        localStorage.getItem("jwtToken") ||
        ""
      );
    }
  };

  const fetchBookings = async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        setError("Please log in to view your bookings.");
        return;
      }

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error(
          "Your session may have expired, or you do not have permission to view these bookings. Please log in again."
        );
      }

      if (!response.ok) {
        throw new Error(
          `Unable to load bookings. Server returned ${response.status}.`
        );
      }

      const result = await response.json();

      // Spring Boot CustomResponse: { message, data }
      const data = Array.isArray(result)
        ? result
        : result.data ?? result.bookings ?? [];

      if (!Array.isArray(data)) {
        throw new Error("The server returned an invalid bookings response.");
      }

      setBookings(data);
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the TourConnect backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return String(date);
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (amount) => {
    if (amount === null || amount === undefined || amount === "") {
      return "Not specified";
    }

    const value = Number(amount);

    if (Number.isNaN(value)) {
      return String(amount);
    }

    return `₹${value.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  };

  const getStatusClass = (status) => {
    const normalized = String(status || "").toUpperCase();

    if (normalized.includes("CONFIRM")) {
      return "bg-success";
    }

    if (normalized.includes("PENDING")) {
      return "bg-warning text-dark";
    }

    if (
      normalized.includes("CANCEL") ||
      normalized.includes("REJECT")
    ) {
      return "bg-danger";
    }

    if (normalized.includes("COMPLETE")) {
      return "bg-primary";
    }

    return "bg-secondary";
  };

  return (
    <div className="min-vh-100 bg-light">
      <Navbar />

      <main className="container py-5">
        {/* Page Header */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h2 className="fw-bold mb-2">
              <i className="bi bi-calendar-check text-warning me-2" />
              My Bookings
            </h2>

            <p className="text-muted mb-0">
              Review reservations associated with your assigned tours.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={fetchBookings}
            disabled={loading}
          >
            <i className="bi bi-arrow-clockwise me-2" />
            Refresh
          </button>
        </div>

        {/* Summary */}
        {!loading && !error && (
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4">
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="rounded-3 bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center"
                      style={{ width: 52, height: 52 }}
                    >
                      <i className="bi bi-calendar2-week fs-3" />
                    </div>

                    <div>
                      <p className="text-muted mb-1">
                        Total Bookings
                      </p>
                      <h3 className="fw-bold mb-0">
                        {bookings.length}
                      </h3>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4">
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="rounded-3 bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center"
                      style={{ width: 52, height: 52 }}
                    >
                      <i className="bi bi-check-circle fs-3" />
                    </div>

                    <div>
                      <p className="text-muted mb-1">
                        Confirmed
                      </p>
                      <h3 className="fw-bold mb-0">
                        {
                          bookings.filter((booking) =>
                            String(booking.status || "")
                              .toUpperCase()
                              .includes("CONFIRM")
                          ).length
                        }
                      </h3>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4">
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="rounded-3 bg-warning bg-opacity-10 text-warning d-flex align-items-center justify-content-center"
                      style={{ width: 52, height: 52 }}
                    >
                      <i className="bi bi-hourglass-split fs-3" />
                    </div>

                    <div>
                      <p className="text-muted mb-1">
                        Pending
                      </p>
                      <h3 className="fw-bold mb-0">
                        {
                          bookings.filter((booking) =>
                            String(booking.status || "")
                              .toUpperCase()
                              .includes("PENDING")
                          ).length
                        }
                      </h3>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-4 p-md-5">
            {loading && (
              <div className="text-center py-5">
                <div
                  className="spinner-border text-primary"
                  role="status"
                >
                  <span className="visually-hidden">
                    Loading bookings...
                  </span>
                </div>

                <p className="text-muted mt-3 mb-0">
                  Loading your bookings...
                </p>
              </div>
            )}

            {!loading && error && (
              <div className="alert alert-danger rounded-3">
                <i className="bi bi-exclamation-triangle me-2" />
                {error}

                <div className="mt-3">
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={fetchBookings}
                  >
                    <i className="bi bi-arrow-repeat me-1" />
                    Try Again
                  </button>
                </div>
              </div>
            )}

            {!loading && !error && bookings.length === 0 && (
              <div className="text-center py-5">
                <i className="bi bi-calendar-x display-1 text-secondary" />

                <h4 className="fw-bold mt-3">
                  No Bookings Yet
                </h4>

                <p className="text-muted">
                  No bookings are currently assigned to your guide account.
                  New bookings will appear here when assigned.
                </p>

                <Link to="/guide" className="btn btn-primary mt-2">
                  <i className="bi bi-arrow-left me-2" />
                  Back to Dashboard
                </Link>
              </div>
            )}

            {!loading && !error && bookings.length > 0 && (
              <div className="row g-4">
                {bookings.map((booking, index) => (
                  <div
                    className="col-12"
                    key={booking.id ?? index}
                  >
                    <div className="card border rounded-4 h-100">
                      <div className="card-body p-4">
                        {/* Booking title and status */}
                        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                          <div>
                            <span className="text-muted small">
                              BOOKING ID: {booking.id ?? "N/A"}
                            </span>

                            <h5 className="fw-bold mt-2 mb-1">
                              {booking.tourPackage ||
                                "Tour Package"}
                            </h5>

                            <p className="text-muted mb-0">
                              <i className="bi bi-person-circle me-2" />
                              Tourist:{" "}
                              {booking.touristName ||
                                "Not available"}
                            </p>
                          </div>

                          <span
                            className={`badge ${getStatusClass(
                              booking.status
                            )} rounded-pill px-3 py-2`}
                          >
                            {booking.status || "Not specified"}
                          </span>
                        </div>

                        {/* Booking information */}
                        <div className="row g-4">
                          <div className="col-6 col-lg-3">
                            <div className="text-muted small mb-2">
                              <i className="bi bi-calendar-event me-2" />
                              Booking Date
                            </div>

                            <div className="fw-semibold">
                              {formatDate(booking.bookingDate)}
                            </div>
                          </div>

                          <div className="col-6 col-lg-3">
                            <div className="text-muted small mb-2">
                              <i className="bi bi-calendar-check me-2" />
                              Start Date
                            </div>

                            <div className="fw-semibold">
                              {formatDate(booking.startDate)}
                            </div>
                          </div>

                          <div className="col-6 col-lg-3">
                            <div className="text-muted small mb-2">
                              <i className="bi bi-calendar-x me-2" />
                              End Date
                            </div>

                            <div className="fw-semibold">
                              {formatDate(booking.endDate)}
                            </div>
                          </div>

                          <div className="col-6 col-lg-3">
                            <div className="text-muted small mb-2">
                              <i className="bi bi-clock me-2" />
                              Duration
                            </div>

                            <div className="fw-semibold">
                              {booking.numberOfDays != null
                                ? `${booking.numberOfDays} days`
                                : "Not specified"}
                            </div>
                          </div>
                        </div>

                        <hr className="my-4" />

                        {/* Amount */}
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                          <span className="text-muted">
                            <i className="bi bi-wallet2 me-2" />
                            Booking Amount
                          </span>

                          <span className="fs-4 fw-bold text-success">
                            {formatAmount(booking.amount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-4">
          <Link to="/guide" className="btn btn-primary">
            <i className="bi bi-arrow-left me-2" />
            Back to Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}