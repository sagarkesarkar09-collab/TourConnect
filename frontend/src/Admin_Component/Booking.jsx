/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useCallback, useEffect, useState } from "react";

const API = "http://localhost:8080/api/v1";
const EMPTY = "N/A";

const STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "CONFIRMED_DEMO", label: "Confirmed (Demo)" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "REJECTED", label: "Rejected" },
  { value: "COMPLETED", label: "Completed" },
];

// AUTH TOKEN
function getToken() {
  try {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");

    return (
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      localStorage.getItem("accessToken") ||
      user.token ||
      user.jwtToken ||
      ""
    );
  } catch {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      localStorage.getItem("accessToken") ||
      ""
    );
  }
}

// API REQUEST
async function apiRequest(path, options = {}) {
  const token = getToken();

  const result = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const text = await result.text();
  let data = null;

  if (text.trim()) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Invalid server response (HTTP ${result.status}).`);
    }
  }

  if (!result.ok) {
    throw new Error(
      data?.message ||
        data?.error ||
        `Request failed with HTTP ${result.status}`
    );
  }

  return data;
}

// EXTRACT ARRAY FROM API RESPONSE
function extractArray(result) {
  if (Array.isArray(result)) return result;
  if (!result || typeof result !== "object") return [];

  // Your CustomResponse format uses { data: [...] }
  if (Array.isArray(result.data)) return result.data;

  // Support alternative response formats
  for (const key of ["bookings", "guides", "hotels", "content", "items"]) {
    if (Array.isArray(result[key])) return result[key];
  }

  if (result.data && typeof result.data === "object") {
    return extractArray(result.data);
  }

  return [];
}

// VALIDATE GUIDE RECORDS
function extractGuides(result) {
  return extractArray(result).filter((guide) => {
    if (!guide || guide.id == null) return false;

    // A guide must have a guide name.
    if (typeof guide.name !== "string" || !guide.name.trim()) {
      return false;
    }

    // If a role is present, it must be GUIDE.
    const role = guide.user?.role;

    if (role && String(role).toUpperCase() !== "GUIDE") {
      return false;
    }

    return true;
  });
}

// VALIDATE HOTEL RECORDS
function extractHotels(result) {
  return extractArray(result).filter((hotel) => {
    if (!hotel || hotel.id == null) return false;

    const name = hotel.name || hotel.hotelName;

    if (typeof name !== "string" || !name.trim()) {
      return false;
    }

    return true;
  });
}

function idOf(value) {
  if (value == null) return "";
  if (typeof value !== "object") return value;

  return value.id ?? value._id ?? "";
}

function getTouristName(booking) {
  const tourist = booking.tourist;

  if (typeof tourist === "string") return tourist;

  return (
    tourist?.name ||
    tourist?.fullName ||
    tourist?.user?.username ||
    booking.touristName ||
    booking.customerName ||
    EMPTY
  );
}

function getTourPackage(booking) {
  return booking.tourPackage || booking.package || booking.tour || null;
}

function getPackageName(booking) {
  const tourPackage = getTourPackage(booking);

  if (typeof tourPackage === "string") return tourPackage;

  return (
    tourPackage?.name ||
    tourPackage?.packageName ||
    booking.tourPackageName ||
    booking.packageName ||
    EMPTY
  );
}

function getPackageId(booking) {
  const tourPackage = getTourPackage(booking);

  if (tourPackage && typeof tourPackage === "object") {
    return idOf(tourPackage);
  }

  return (
    booking.tourPackageId ??
    booking.packageId ??
    booking.tourId ??
    ""
  );
}

function getPeople(booking) {
  const people =
    booking.travellers ??
    booking.travelers ??
    booking.numberOfPeople ??
    booking.people ??
    booking.passengerCount ??
    booking.noOfPeople;

  return people == null || people === "" ? EMPTY : people;
}

function getStatus(booking) {
  const status = booking.status ?? booking.bookingStatus;

  return status == null || status === ""
    ? "PENDING"
    : String(status).toUpperCase();
}

function statusLabel(status) {
  const option = STATUS_OPTIONS.find((item) => item.value === status);

  return option?.label || status.replaceAll("_", " ");
}

function statusClass(status) {
  if (status.startsWith("CONFIRMED")) return "bg-success";
  if (status === "COMPLETED") return "bg-primary";

  if (status === "CANCELLED" || status === "REJECTED") {
    return "bg-danger";
  }

  return "bg-warning text-dark";
}

function formatDate(value) {
  if (!value) return EMPTY;
  return String(value).slice(0, 10);
}

function formatMoney(value) {
  if (value == null || value === "") return EMPTY;

  const amount = Number(value);

  return Number.isFinite(amount)
    ? `₹${amount.toLocaleString("en-IN")}`
    : String(value);
}

// CURRENT GUIDE ON THE PACKAGE
function getGuide(booking) {
  const tourPackage = getTourPackage(booking);

  return (
    tourPackage?.guide ||
    booking.guide ||
    booking.assignedGuide ||
    null
  );
}

// CURRENT HOTEL ON THE PACKAGE
function getHotel(booking) {
  const tourPackage = getTourPackage(booking);

  return (
    tourPackage?.hotel ||
    booking.hotel ||
    booking.assignedHotel ||
    null
  );
}

function getPersonId(person) {
  if (person == null) return "";
  if (typeof person !== "object") return person;

  return person.id ?? person._id ?? "";
}

function getGuideName(guide) {
  if (!guide) return "Not assigned";
  if (typeof guide === "string") return guide;

  return (
    guide.name ||
    guide.fullName ||
    guide.guideName ||
    guide.user?.username ||
    guide.username ||
    `Guide #${getPersonId(guide)}`
  );
}

function getHotelName(hotel) {
  if (!hotel) return "Not assigned";
  if (typeof hotel === "string") return hotel;

  return (
    hotel.name ||
    hotel.hotelName ||
    hotel.user?.username ||
    `Hotel #${getPersonId(hotel)}`
  );
}

export default function Booking() {
  const [bookings, setBookings] = useState([]);
  const [guides, setGuides] = useState([]);
  const [hotels, setHotels] = useState([]);

  const [loading, setLoading] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(false);

  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [assigningKey, setAssigningKey] = useState("");

  const [selectedGuides, setSelectedGuides] = useState({});
  const [selectedHotels, setSelectedHotels] = useState({});

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // LOAD BOOKINGS
  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest("/booking/all");
      setBookings(extractArray(result));
    } catch (err) {
      console.error("Failed to load bookings:", err);
      setError(err.message || "Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  // LOAD GUIDES AND HOTELS SEPARATELY
  const loadAssignmentOptions = useCallback(async () => {
    setLoadingOptions(true);
    setError("");

    try {
      const [guideResult, hotelResult] = await Promise.all([
        apiRequest("/guide/all"),
        apiRequest("/hotel/all"),
      ]);

      const guideList = extractGuides(guideResult);
      const hotelList = extractHotels(hotelResult);

      console.log("Guide API response:", guideResult);
      console.log("Filtered guides:", guideList);
      console.log("Hotel API response:", hotelResult);
      console.log("Filtered hotels:", hotelList);

      setGuides(guideList);
      setHotels(hotelList);
    } catch (err) {
      console.error("Failed to load assignment options:", err);
      setError(
        err.message ||
          "Could not load guides and hotels. Check authentication and API endpoints."
      );
    } finally {
      setLoadingOptions(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
    loadAssignmentOptions();
  }, [loadBookings, loadAssignmentOptions]);

  // UPDATE BOOKING STATUS
  async function handleStatusChange(booking, newStatus) {
    const bookingId = idOf(booking);

    if (bookingId === "" || newStatus === getStatus(booking)) return;

    setUpdatingId(bookingId);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest(
        `/booking/update-status/${encodeURIComponent(bookingId)}`,
        {
          method: "PUT",
          body: JSON.stringify({ status: newStatus }),
        }
      );

      await loadBookings();
      setNotice(result?.message || "Booking status updated successfully.");
    } catch (err) {
      setError(err.message || "Failed to update booking status.");
    } finally {
      setUpdatingId(null);
    }
  }

  // ASSIGN GUIDE TO THE TOUR PACKAGE
  async function handleAssignGuide(booking) {
    const bookingId = idOf(booking);
    const packageId = getPackageId(booking);
    const guideId = selectedGuides[bookingId];

    if (packageId === "" || packageId == null) {
      setError(
        `Cannot assign a guide: booking #${bookingId} has no tour package ID.`
      );
      return;
    }

    if (guideId == null || guideId === "") {
      setError("Please select a guide first.");
      return;
    }

    setAssigningKey(`${bookingId}-guide`);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest(
        `/tour-package/${encodeURIComponent(packageId)}/assign-guide`,
        {
          method: "PATCH",
          body: JSON.stringify({ guideId: Number(guideId) }),
        }
      );

      await loadBookings();

      setNotice(
        result?.message ||
          `Guide assigned to tour package #${packageId} successfully.`
      );
    } catch (err) {
      setError(err.message || "Failed to assign guide.");
    } finally {
      setAssigningKey("");
    }
  }

  // ASSIGN HOTEL TO THE TOUR PACKAGE
  async function handleAssignHotel(booking) {
    const bookingId = idOf(booking);
    const packageId = getPackageId(booking);
    const hotelId = selectedHotels[bookingId];

    if (packageId === "" || packageId == null) {
      setError(
        `Cannot assign a hotel: booking #${bookingId} has no tour package ID.`
      );
      return;
    }

    if (hotelId == null || hotelId === "") {
      setError("Please select a hotel first.");
      return;
    }

    setAssigningKey(`${bookingId}-hotel`);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest(
        `/tour-package/${encodeURIComponent(packageId)}/assign-hotel`,
        {
          method: "PATCH",
          body: JSON.stringify({ hotelId: Number(hotelId) }),
        }
      );

      await loadBookings();

      setNotice(
        result?.message ||
          `Hotel assigned to tour package #${packageId} successfully.`
      );
    } catch (err) {
      setError(err.message || "Failed to assign hotel.");
    } finally {
      setAssigningKey("");
    }
  }

  // REMOVE GUIDE
  async function handleUnassignGuide(booking) {
    const bookingId = idOf(booking);
    const packageId = getPackageId(booking);

    if (packageId === "" || packageId == null) {
      setError("This booking does not have a valid tour package ID.");
      return;
    }

    if (
      !window.confirm(
        `Remove the guide from tour package #${packageId}? This affects all bookings using this package.`
      )
    ) {
      return;
    }

    setAssigningKey(`${bookingId}-guide`);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest(
        `/tour-package/${encodeURIComponent(packageId)}/unassign-guide`,
        { method: "PATCH" }
      );

      await loadBookings();

      setSelectedGuides((previous) => ({
        ...previous,
        [bookingId]: "",
      }));

      setNotice(result?.message || "Guide unassigned successfully.");
    } catch (err) {
      setError(err.message || "Failed to remove guide.");
    } finally {
      setAssigningKey("");
    }
  }

  // REMOVE HOTEL
  async function handleUnassignHotel(booking) {
    const bookingId = idOf(booking);
    const packageId = getPackageId(booking);

    if (packageId === "" || packageId == null) {
      setError("This booking does not have a valid tour package ID.");
      return;
    }

    if (
      !window.confirm(
        `Remove the hotel from tour package #${packageId}? This affects all bookings using this package.`
      )
    ) {
      return;
    }

    setAssigningKey(`${bookingId}-hotel`);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest(
        `/tour-package/${encodeURIComponent(packageId)}/unassign-hotel`,
        { method: "PATCH" }
      );

      await loadBookings();

      setSelectedHotels((previous) => ({
        ...previous,
        [bookingId]: "",
      }));

      setNotice(result?.message || "Hotel unassigned successfully.");
    } catch (err) {
      setError(err.message || "Failed to remove hotel.");
    } finally {
      setAssigningKey("");
    }
  }

  // DELETE BOOKING
  async function handleDelete(bookingId) {
    if (bookingId == null || bookingId === "") {
      setError("Booking ID is missing.");
      return;
    }

    if (!window.confirm(`Delete booking #${bookingId}?`)) return;

    setDeletingId(bookingId);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest(
        `/booking/delete/${encodeURIComponent(bookingId)}`,
        { method: "DELETE" }
      );

      await loadBookings();
      setNotice(result?.message || "Booking deleted successfully.");
    } catch (err) {
      setError(err.message || "Failed to delete booking.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="container-fluid py-4">
      <h2 className="text-center mb-4">Booking Management</h2>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {notice && (
        <div className="alert alert-success" role="status">
          {notice}
        </div>
      )}

      <div className="alert alert-info">
        <strong>Note:</strong> Guide and hotel assignments are saved to the
        tour package. Changing an assignment affects all bookings using that
        package.
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h4 className="mb-0">All Bookings</h4>

            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={loadAssignmentOptions}
                disabled={loadingOptions}
              >
                {loadingOptions ? "Loading options..." : "Refresh Guides/Hotels"}
              </button>

              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={loadBookings}
                disabled={loading}
              >
                {loading ? "Loading..." : "Refresh Bookings"}
              </button>
            </div>
          </div>

          {loadingOptions && (
            <p className="text-muted small">
              Loading guides and hotels...
            </p>
          )}

          {!loadingOptions && guides.length === 0 && (
            <div className="alert alert-warning py-2">
              No valid guides were returned by <code>/guide/all</code>.
              Check the browser console for the API response.
            </div>
          )}

          {!loadingOptions && hotels.length === 0 && (
            <div className="alert alert-warning py-2">
              No valid hotels were returned by <code>/hotel/all</code>.
              Check the browser console for the API response.
            </div>
          )}

          <div className="table-responsive">
            <table className="table table-bordered table-striped align-middle">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Tourist</th>
                  <th>Tour Package</th>
                  <th>Booking Date</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>People</th>
                  <th>Total Amount</th>
                  <th>Booking Status</th>
                  <th>Guide Assignment</th>
                  <th>Hotel Assignment</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading && bookings.length === 0 ? (
                  <tr>
                    <td colSpan="12" className="text-center py-4">
                      Loading bookings...
                    </td>
                  </tr>
                ) : bookings.length === 0 ? (
                  <tr>
                    <td colSpan="12" className="text-center py-4">
                      No bookings found.
                    </td>
                  </tr>
                ) : (
                  bookings.map((booking, index) => {
                    const bookingId = idOf(booking);
                    const packageId = getPackageId(booking);
                    const status = getStatus(booking);

                    const currentGuide = getGuide(booking);
                    const currentHotel = getHotel(booking);

                    const currentGuideId = getPersonId(currentGuide);
                    const currentHotelId = getPersonId(currentHotel);

                    const guideSelectValue =
                      selectedGuides[bookingId] !== undefined
                        ? String(selectedGuides[bookingId])
                        : String(currentGuideId || "");

                    const hotelSelectValue =
                      selectedHotels[bookingId] !== undefined
                        ? String(selectedHotels[bookingId])
                        : String(currentHotelId || "");

                    const guideKey = `${bookingId}-guide`;
                    const hotelKey = `${bookingId}-hotel`;

                    const hasPackage =
                      packageId !== "" && packageId != null;

                    return (
                      <tr key={bookingId || index}>
                        <td>{bookingId || EMPTY}</td>
                        <td>{getTouristName(booking)}</td>

                        <td>
                          <div>{getPackageName(booking)}</div>
                          {hasPackage && (
                            <small className="text-muted">
                              Package ID: {packageId}
                            </small>
                          )}
                        </td>

                        <td>{formatDate(booking.bookingDate)}</td>
                        <td>{formatDate(booking.startDate)}</td>
                        <td>{formatDate(booking.endDate)}</td>
                        <td>{getPeople(booking)}</td>
                        <td>{formatMoney(booking.totalAmount)}</td>

                        {/* BOOKING STATUS */}
                        <td style={{ minWidth: "170px" }}>
                          <div className="d-flex flex-column gap-2">
                            <span className={`badge ${statusClass(status)}`}>
                              {statusLabel(status)}
                            </span>

                            <select
                              className="form-select form-select-sm"
                              aria-label={`Change status for booking ${bookingId}`}
                              value={status}
                              disabled={updatingId === bookingId}
                              onChange={(event) =>
                                handleStatusChange(
                                  booking,
                                  event.target.value
                                )
                              }
                            >
                              {STATUS_OPTIONS.map((option) => (
                                <option
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>

                        {/* GUIDE ASSIGNMENT */}
                        <td style={{ minWidth: "220px" }}>
                          <div className="d-flex flex-column gap-2">
                            <small>
                              <strong>Current:</strong>{" "}
                              {getGuideName(currentGuide)}
                            </small>

                            <select
                              className="form-select form-select-sm"
                              aria-label={`Select guide for booking ${bookingId}`}
                              value={guideSelectValue}
                              disabled={
                                loadingOptions ||
                                !hasPackage ||
                                assigningKey === guideKey
                              }
                              onChange={(event) =>
                                setSelectedGuides((previous) => ({
                                  ...previous,
                                  [bookingId]: event.target.value,
                                }))
                              }
                            >
                              <option value="">Select guide</option>

                              {guides.map((guide) => (
                                <option key={guide.id} value={String(guide.id)}>
                                  {guide.name}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={
                                !hasPackage ||
                                !guideSelectValue ||
                                assigningKey === guideKey ||
                                loadingOptions
                              }
                              onClick={() => handleAssignGuide(booking)}
                            >
                              {assigningKey === guideKey
                                ? "Assigning..."
                                : "Assign Guide"}
                            </button>

                            {currentGuide && (
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                disabled={
                                  !hasPackage ||
                                  assigningKey === guideKey
                                }
                                onClick={() => handleUnassignGuide(booking)}
                              >
                                Remove Guide
                              </button>
                            )}

                            {!hasPackage && (
                              <small className="text-danger">
                                Package ID unavailable
                              </small>
                            )}
                          </div>
                        </td>

                        {/* HOTEL ASSIGNMENT */}
                        <td style={{ minWidth: "220px" }}>
                          <div className="d-flex flex-column gap-2">
                            <small>
                              <strong>Current:</strong>{" "}
                              {getHotelName(currentHotel)}
                            </small>

                            <select
                              className="form-select form-select-sm"
                              aria-label={`Select hotel for booking ${bookingId}`}
                              value={hotelSelectValue}
                              disabled={
                                loadingOptions ||
                                !hasPackage ||
                                assigningKey === hotelKey
                              }
                              onChange={(event) =>
                                setSelectedHotels((previous) => ({
                                  ...previous,
                                  [bookingId]: event.target.value,
                                }))
                              }
                            >
                              <option value="">Select hotel</option>

                              {hotels.map((hotel) => (
                                <option key={hotel.id} value={String(hotel.id)}>
                                  {hotel.name || hotel.hotelName}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              disabled={
                                !hasPackage ||
                                !hotelSelectValue ||
                                assigningKey === hotelKey ||
                                loadingOptions
                              }
                              onClick={() => handleAssignHotel(booking)}
                            >
                              {assigningKey === hotelKey
                                ? "Assigning..."
                                : "Assign Hotel"}
                            </button>

                            {currentHotel && (
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                disabled={
                                  !hasPackage ||
                                  assigningKey === hotelKey
                                }
                                onClick={() => handleUnassignHotel(booking)}
                              >
                                Remove Hotel
                              </button>
                            )}

                            {!hasPackage && (
                              <small className="text-danger">
                                Package ID unavailable
                              </small>
                            )}
                          </div>
                        </td>

                        {/* DELETE BOOKING */}
                        <td>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            disabled={deletingId === bookingId}
                            onClick={() => handleDelete(bookingId)}
                          >
                            {deletingId === bookingId
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}