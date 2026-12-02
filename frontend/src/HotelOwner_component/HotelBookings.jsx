/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";

const API_URL = "http://localhost:8080/api/v1/hotel-booking/owner";

export default function HotelBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBookings() {
      try {
        setLoading(true);
        setError("");

        const token =
          localStorage.getItem("token") ||
          localStorage.getItem("jwtToken") ||
          localStorage.getItem("accessToken");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        // Read text first so an empty response does not cause a JSON parse error.
        const responseText = await response.text();

        let result = {};

        if (responseText.trim()) {
          try {
            result = JSON.parse(responseText);
          } catch {
            throw new Error(
              `The server returned an invalid response (HTTP ${response.status}).`
            );
          }
        }

        if (!response.ok) {
          if (response.status === 401) {
            throw new Error(
              "Your session is invalid or expired. Please log in again."
            );
          }

          if (response.status === 403) {
            throw new Error(
              "Access denied. Please verify your hotel-owner permissions and backend security configuration."
            );
          }

          throw new Error(
            result.message ||
              `Unable to load bookings. HTTP ${response.status}.`
          );
        }

        const data = result?.data ?? result;

        if (active) {
          setBookings(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Hotel bookings error:", err);

        if (active) {
          setError(
            err.message || "Unable to load hotel bookings."
          );
          setBookings([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadBookings();

    return () => {
      active = false;
    };
  }, [navigate]);

  return (
    <>
      <Navbar />

      <main
        style={{
          background: "#f5f7fb",
          minHeight: "100vh",
          padding: "30px 4%",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "24px",
          }}
        >
          <div>
            <h1 style={{ fontWeight: "750" }}>
              Hotel Bookings
            </h1>

            <p style={{ color: "#6b7280" }}>
              Review reservations for your properties.
            </p>
          </div>

          <button
            className="btn btn-outline-primary"
            onClick={() => navigate("/hotel-owner")}
          >
            ← Dashboard
          </button>
        </div>

        {error && (
          <div
            className="alert alert-warning"
            role="alert"
          >
            {error}

            <button
              type="button"
              className="btn btn-sm btn-outline-dark ms-3"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            Loading bookings...
          </div>
        ) : (
          <div
            style={{
              background: "white",
              borderRadius: "14px",
              padding: "20px",
              overflowX: "auto",
              boxShadow: "0 4px 16px rgba(20,40,80,.05)",
            }}
          >
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Guest</th>
                  <th>Hotel</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>#{booking.id}</td>

                    <td>
                      {booking.guestName ||
                        booking.touristName ||
                        booking.guest?.name ||
                        "—"}
                    </td>

                    <td>
                      {booking.hotelName ||
                        booking.hotel?.name ||
                        "—"}
                    </td>

                    <td>
                      {booking.checkIn ||
                        booking.checkInDate ||
                        booking.startDate ||
                        "—"}
                    </td>

                    <td>
                      {booking.checkOut ||
                        booking.checkOutDate ||
                        booking.endDate ||
                        "—"}
                    </td>

                    <td>
                      <span className="badge bg-secondary">
                        {booking.status || "Pending"}
                      </span>
                    </td>
                  </tr>
                ))}

                {!error && bookings.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      style={{
                        textAlign: "center",
                        padding: "35px",
                      }}
                    >
                      No bookings found for your properties.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}