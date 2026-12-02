/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/immutability */

import React, { useEffect, useState } from "react";

const API_BASE_URL = "http://localhost:8080/api/v1";

export default function Review() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE_URL}/review/all`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error(
          response.status === 403
            ? "Access denied. Please log in again or check your permissions."
            : `Failed to load reviews (${response.status}).`
        );
      }

      const result = await response.json();

      // Support common CustomResponse response structures.
      const data = Array.isArray(result)
        ? result
        : Array.isArray(result.data)
        ? result.data
        : Array.isArray(result.response)
        ? result.response
        : Array.isArray(result.reviews)
        ? result.reviews
        : [];

      setReviews(data);
    } catch (err) {
      setError(err.message || "Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  };

  const getName = (value) => {
    if (!value) return "—";
    if (typeof value === "string") return value;
    return value.name || value.username || "—";
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? String(date)
      : parsedDate.toLocaleString();
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <h3 className="fw-bold mb-1">Reviews Management</h3>
          <p className="text-muted mb-0">
            View tourist feedback and ratings.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-primary"
          onClick={fetchReviews}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <p className="text-muted mb-2">Total Reviews</p>
              <h2 className="fw-bold mb-0">{reviews.length}</h2>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
          <button
            type="button"
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={fetchReviews}
          >
            Try again
          </button>
        </div>
      )}

      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="px-3 py-3">ID</th>
                  <th className="py-3">Tourist</th>
                  <th className="py-3">Tourist Place</th>
                  <th className="py-3">Hotel</th>
                  <th className="py-3">Rating</th>
                  <th className="py-3">Comment</th>
                  <th className="py-3">Review Date</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-5">
                      <div
                        className="spinner-border spinner-border-sm text-primary me-2"
                        role="status"
                      />
                      Loading reviews...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="7" className="text-center text-muted py-4">
                      Reviews could not be loaded.
                    </td>
                  </tr>
                ) : reviews.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center text-muted py-5">
                      No reviews found.
                    </td>
                  </tr>
                ) : (
                  reviews.map((review) => (
                    <tr key={review.id}>
                      <td className="px-3 fw-semibold">{review.id}</td>

                      <td>
                        {getName(review.tourist)}
                      </td>

                      <td>
                        {getName(review.touristPlace)}
                      </td>

                      <td>
                        {getName(review.hotel)}
                      </td>

                      <td>
                        <span className="badge bg-warning text-dark">
                          ★ {review.rating ?? "—"}/5
                        </span>
                      </td>

                      <td style={{ minWidth: "200px", maxWidth: "350px" }}>
                        {review.comment || "No comment"}
                      </td>

                      <td style={{ minWidth: "160px" }}>
                        {formatDate(review.reviewDate)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
