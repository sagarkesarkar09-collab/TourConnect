/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
import React, { useCallback, useEffect, useState } from "react";

const API = "http://localhost:8080/api/v1";

function getToken() {
  try {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");

    return (
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      user.jwtToken ||
      user.token ||
      ""
    );
  } catch {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      ""
    );
  }
}

function formatAmount(value) {
  const amount = Number(value);

  return Number.isFinite(amount)
    ? `₹${amount.toLocaleString("en-IN")}`
    : "—";
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleString();
}

function getPayments(result) {
  let data = result;

  // Support JSON encoded as a string and common response wrappers.
  for (let i = 0; i < 5; i++) {
    if (typeof data === "string") {
      try {
        data = JSON.parse(data);
      } catch {
        return null;
      }
    }

    if (Array.isArray(data)) return data;
    if (!data || typeof data !== "object") return null;

    if (Array.isArray(data.content)) return data.content;
    if (Array.isArray(data.payments)) return data.payments;
    if (Array.isArray(data.data)) return data.data;

    if (data.data !== undefined) {
      data = data.data;
      continue;
    }

    // Supports a single payment object.
    if (
      data.id !== undefined &&
      ("paymentStatus" in data ||
        "paymentMethod" in data ||
        "transactionId" in data)
    ) {
      return [data];
    }

    return null;
  }

  return null;
}

function getBookingId(payment) {
  return payment.bookingId ?? payment.booking?.id ?? null;
}

function getStatusStyle(status) {
  const normalized = String(status || "").toUpperCase();

  if (
    ["SUCCESS", "DEMO_SUCCESS", "COMPLETED", "PAID"].includes(normalized)
  ) {
    return {
      background: "#e5f8ed",
      color: "#147747",
    };
  }

  if (
    ["FAILED", "FAILURE", "CANCELLED", "REFUNDED"].includes(normalized)
  ) {
    return {
      background: "#ffe8e8",
      color: "#b42318",
    };
  }

  return {
    background: "#fff4d7",
    color: "#8a6100",
  };
}

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication token not found. Log out and log in again as ADMIN."
        );
      }

      const response = await fetch(`${API}/payment/all`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const text = await response.text();
      let result = null;

      if (text.trim()) {
        try {
          result = JSON.parse(text);
        } catch {
          console.error("Non-JSON payment API response:", {
            status: response.status,
            contentType: response.headers.get("content-type"),
            body: text.slice(0, 1000),
          });

          throw new Error(
            `Payment API returned non-JSON data (HTTP ${response.status}). ` +
              "Check the Spring Boot terminal."
          );
        }
      }

      if (!response.ok) {
        throw new Error(
          result?.message ||
            result?.error ||
            result?.detail ||
            `HTTP ${response.status} ${response.statusText}`
        );
      }

      if (result === null) {
        setPayments([]);
        return;
      }

      const records = getPayments(result);

      if (records === null) {
        console.error("Unexpected payment API response structure:", result);

        throw new Error(
          "The API returned JSON, but no payment list was found. " +
            "Check the response in the browser console."
        );
      }

      setPayments(records);
    } catch (err) {
      console.error("Unable to load payments:", err);
      setPayments([]);
      setError(err.message || "Unable to load payment records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments, refreshKey]);

  const filteredPayments = payments.filter((payment) => {
    const searchable = [
      payment.id,
      getBookingId(payment),
      payment.amount,
      payment.paymentMethod,
      payment.paymentStatus,
      payment.transactionId,
      payment.paymentDate,
    ]
      .filter((value) => value !== null && value !== undefined)
      .join(" ")
      .toLowerCase();

    return searchable.includes(search.trim().toLowerCase());
  });

  const totalAmount = payments.reduce(
    (sum, payment) => sum + (Number(payment.amount) || 0),
    0
  );

  const successfulPayments = payments.filter((payment) =>
    ["SUCCESS", "DEMO_SUCCESS", "COMPLETED", "PAID"].includes(
      String(payment.paymentStatus || "").toUpperCase()
    )
  ).length;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <div style={styles.eyebrow}>ADMINISTRATION</div>
          <h1 style={styles.heading}>Payments</h1>
          <p style={styles.subtitle}>
            View payment records created by TourConnect bookings.
          </p>
        </div>

        <button
          type="button"
          style={{
            ...styles.refreshButton,
            opacity: loading ? 0.6 : 1,
          }}
          onClick={() => setRefreshKey((key) => key + 1)}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </div>

      {error && (
        <div role="alert" style={styles.error}>
          <strong>Could not load payments</strong>
          <p style={{ margin: "8px 0 0" }}>{error}</p>
          <p style={{ margin: "8px 0 0", fontSize: 12 }}>
            Endpoint: GET http://localhost:8080/api/v1/payment/all
          </p>
        </div>
      )}

      <div style={styles.stats}>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Total payment records</span>
          <strong style={styles.statValue}>
            {loading ? "—" : payments.length}
          </strong>
        </div>

        <div style={styles.statCard}>
          <span style={styles.statLabel}>Recorded amount</span>
          <strong style={styles.statValue}>
            {loading ? "—" : formatAmount(totalAmount)}
          </strong>
        </div>

        <div style={styles.statCard}>
          <span style={styles.statLabel}>Successful / demo payments</span>
          <strong style={styles.statValue}>
            {loading ? "—" : successfulPayments}
          </strong>
        </div>
      </div>

      <div style={styles.tableCard}>
        <div style={styles.toolbar}>
          <h2 style={styles.tableHeading}>Payment history</h2>

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search transaction, status, booking..."
            aria-label="Search payments"
            style={styles.search}
          />
        </div>

        {loading ? (
          <div style={styles.message}>Loading payment records...</div>
        ) : error ? (
          <div style={styles.message}>
            Fix the API error above, then click Refresh.
          </div>
        ) : filteredPayments.length === 0 ? (
          <div style={styles.message}>
            {payments.length === 0
              ? "No payment records found. Payment records will appear after a booking saves its payment."
              : "No payments match your search."}
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Payment ID</th>
                  <th style={styles.th}>Booking ID</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Method</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Transaction ID</th>
                  <th style={styles.th}>Payment date</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayments.map((payment, index) => {
                  const bookingId = getBookingId(payment);

                  return (
                    <tr key={payment.id ?? index}>
                      <td style={styles.td}>
                        #{payment.id ?? "—"}
                      </td>

                      <td style={styles.td}>
                        {bookingId != null ? `#${bookingId}` : "—"}
                      </td>

                      <td style={styles.td}>
                        <strong>{formatAmount(payment.amount)}</strong>
                      </td>

                      <td style={styles.td}>
                        {payment.paymentMethod || "—"}
                      </td>

                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.badge,
                            ...getStatusStyle(payment.paymentStatus),
                          }}
                        >
                          {payment.paymentStatus || "UNKNOWN"}
                        </span>
                      </td>

                      <td style={styles.td}>
                        {payment.transactionId || "—"}
                      </td>

                      <td style={styles.td}>
                        {formatDate(payment.paymentDate)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    padding: "28px",
    color: "#17233e",
    minHeight: "70vh",
    fontFamily: 'Inter, "Segoe UI", Arial, sans-serif',
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
    marginBottom: 24,
  },

  eyebrow: {
    color: "#315efb",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 2,
  },

  heading: {
    fontSize: 28,
    margin: "8px 0",
    fontWeight: 800,
  },

  subtitle: {
    color: "#7b879c",
    margin: 0,
    fontSize: 14,
  },

  refreshButton: {
    border: "1px solid #dbe5f7",
    background: "white",
    borderRadius: 9,
    padding: "11px 16px",
    color: "#315efb",
    cursor: "pointer",
    fontWeight: 700,
  },

  error: {
    background: "#fff0f0",
    border: "1px solid #ffd0d0",
    color: "#a32121",
    borderRadius: 9,
    padding: 14,
    marginBottom: 18,
    overflowWrap: "anywhere",
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: 16,
    marginBottom: 24,
  },

  statCard: {
    padding: 22,
    border: "1px solid #e5ebf5",
    background: "white",
    borderRadius: 13,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },

  statLabel: {
    color: "#7b879c",
    fontSize: 13,
  },

  statValue: {
    fontSize: 26,
    fontWeight: 800,
  },

  tableCard: {
    background: "white",
    border: "1px solid #e5ebf5",
    borderRadius: 13,
    overflow: "hidden",
  },

  toolbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    flexWrap: "wrap",
    padding: 20,
    borderBottom: "1px solid #edf0f7",
  },

  tableHeading: {
    fontSize: 18,
    margin: 0,
  },

  search: {
    width: "min(100%, 340px)",
    padding: "11px 13px",
    border: "1px solid #dbe3ef",
    borderRadius: 9,
    outlineColor: "#315efb",
  },

  message: {
    textAlign: "center",
    padding: "45px 20px",
    color: "#7b879c",
    fontSize: 14,
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 13,
    textAlign: "left",
  },

  th: {
    padding: "15px 17px",
    background: "#f8faff",
    color: "#6d7890",
    whiteSpace: "nowrap",
    fontWeight: 700,
  },

  td: {
    padding: "16px 17px",
    borderTop: "1px solid #edf0f7",
    whiteSpace: "nowrap",
  },

  badge: {
    display: "inline-block",
    padding: "5px 9px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 800,
  },
};