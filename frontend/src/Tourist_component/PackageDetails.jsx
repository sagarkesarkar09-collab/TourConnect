/* eslint-disable no-unused-vars */
/* eslint-disable no-useless-assignment */

import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const API = "http://localhost:8080/api/v1";
const BACKEND = "http://localhost:8080";

function getToken() {
  try {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      user.token ||
      user.jwtToken ||
      ""
    );
  } catch {
    return localStorage.getItem("token") || localStorage.getItem("jwtToken") || "";
  }
}

async function apiRequest(path) {
  const token = getToken();
  const response = await fetch(`${API}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  const text = await response.text();
  let result = {};

  try {
    result = text ? JSON.parse(text) : {};
  } catch {
    result = { message: text };
  }

  if (!response.ok) {
    throw new Error(result.message || `Request failed (${response.status})`);
  }

  return result;
}

function unwrapData(value) {
  let result = value;

  for (let i = 0; i < 6; i++) {
    if (!result || typeof result !== "object" || Array.isArray(result)) {
      break;
    }

    if (result.data !== undefined) result = result.data;
    else if (result.response !== undefined) result = result.response;
    else if (result.result !== undefined) result = result.result;
    else if (result.payload !== undefined) result = result.payload;
    else break;
  }

  return result;
}

function money(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "Price unavailable";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function imageUrl(path) {
  if (!path) return "";

  if (/^https?:\/\//i.test(path)) return path;

  return `${BACKEND}${path.startsWith("/") ? "" : "/"}${path}`;
}

export default function PackageDetails() {
  const { id } = useParams();

  const [tourPackage, setTourPackage] = useState(null);
  const [hotel, setHotel] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPackage() {
      setLoading(true);
      setError("");

      try {
        const response = await apiRequest(
          `/tour-package/${encodeURIComponent(id)}`
        );

        const item = unwrapData(response);

        if (!item || typeof item !== "object" || !item.id) {
          throw new Error("The package was not found.");
        }

        if (!active) return;

        setTourPackage(item);

        const images = Array.isArray(item.imageUrls)
          ? item.imageUrls
          : Array.isArray(item.images)
            ? item.images.map((image) => image.imageUrl).filter(Boolean)
            : [];

        setSelectedImage(images.length ? imageUrl(images[0]) : "");

        if (item.hotelId) {
          try {
            const hotelResponse = await apiRequest(
              `/hotel/${encodeURIComponent(item.hotelId)}`
            );

            if (!active) return;

            setHotel(unwrapData(hotelResponse));
          } catch (hotelError) {
            // Some projects use a different hotel detail endpoint.
            // The package's hotel name will still be displayed.
            console.warn("Could not load hotel details:", hotelError);
          }
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || "Unable to load this package.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPackage();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="pd-page">
        <p className="pd-message">Loading package details...</p>
      </main>
    );
  }

  if (error || !tourPackage) {
    return (
      <main className="pd-page">
        <Link className="pd-back" to="/">← Back to packages</Link>
        <p className="pd-error">{error || "Package not found."}</p>
      </main>
    );
  }

  const images = Array.isArray(tourPackage.imageUrls)
    ? tourPackage.imageUrls.map(imageUrl).filter(Boolean)
    : Array.isArray(tourPackage.images)
      ? tourPackage.images.map((image) => imageUrl(image.imageUrl)).filter(Boolean)
      : [];

  const mainImage = selectedImage || images[0] || "";

  const destination =
    tourPackage.destinationName ||
    tourPackage.destination?.name ||
    tourPackage.destination ||
    "Destination";

  const hotelName =
    hotel?.name ||
    tourPackage.hotelName ||
    tourPackage.hotel?.name ||
    "";

  const description =
    tourPackage.description || "No package description has been added yet.";

  const itineraryDays = description
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <main className="pd-page">
      <style>{`
        .pd-page {
          min-height: 100vh;
          padding: 32px 6%;
          background: #f7f8fc;
          color: #20283a;
          font-family: Arial, sans-serif;
        }
        .pd-back {
          display: inline-block;
          margin-bottom: 22px;
          color: #3156a3;
          text-decoration: none;
          font-weight: 700;
        }
        .pd-title {
          margin: 0 0 10px;
          font-size: clamp(28px, 4vw, 42px);
          font-weight: 800;
        }
        .pd-subtitle {
          color: #647086;
          margin-bottom: 24px;
        }
        .pd-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.6fr) minmax(260px, 0.8fr);
          gap: 24px;
          align-items: start;
        }
        .pd-card {
          background: white;
          border-radius: 18px;
          padding: 22px;
          margin-bottom: 22px;
          box-shadow: 0 5px 22px rgba(30, 45, 75, 0.07);
        }
        .pd-hero {
          width: 100%;
          height: 390px;
          object-fit: cover;
          border-radius: 14px;
          background: #e8ecf4;
        }
        .pd-no-image {
          height: 250px;
          display: grid;
          place-items: center;
          background: #e8ecf4;
          border-radius: 14px;
          color: #647086;
        }
        .pd-thumbnails {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          padding-top: 12px;
        }
        .pd-thumb {
          width: 90px;
          height: 70px;
          flex: 0 0 auto;
          object-fit: cover;
          border-radius: 9px;
          cursor: pointer;
          border: 3px solid transparent;
        }
        .pd-thumb.active {
          border-color: #3156a3;
        }
        .pd-section-title {
          font-size: 21px;
          font-weight: 800;
          margin: 0 0 16px;
        }
        .pd-description {
          white-space: pre-line;
          line-height: 1.8;
          color: #4e5a70;
        }
        .pd-facts {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 18px 0;
        }
        .pd-fact {
          background: #eef2ff;
          padding: 9px 13px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 700;
        }
        .pd-price {
          font-size: 32px;
          font-weight: 800;
          color: #1e8056;
          margin: 6px 0;
        }
        .pd-muted {
          color: #758096;
          font-size: 14px;
        }
        .pd-hotel-line {
          margin: 10px 0;
          color: #4e5a70;
          line-height: 1.6;
        }
        .pd-button {
          display: block;
          width: 100%;
          border: 0;
          border-radius: 10px;
          background: #3156a3;
          color: white;
          padding: 14px 18px;
          text-align: center;
          text-decoration: none;
          font-weight: 700;
          cursor: pointer;
        }
        .pd-message, .pd-error {
          padding: 24px;
          background: white;
          border-radius: 12px;
        }
        .pd-error { color: #b42318; }
        @media (max-width: 800px) {
          .pd-page { padding: 22px 16px; }
          .pd-layout { grid-template-columns: 1fr; }
          .pd-hero { height: 270px; }
        }
      `}</style>

      <Link className="pd-back" to="/">← Back to packages</Link>

      <h1 className="pd-title">{tourPackage.name}</h1>

      <p className="pd-subtitle">
        📍 {destination}
        {tourPackage.durationDays
          ? ` · ${tourPackage.durationDays} days`
          : ""}
      </p>

      <div className="pd-layout">
        <div>
          <section className="pd-card">
            {mainImage ? (
              <img
                className="pd-hero"
                src={mainImage}
                alt={tourPackage.name}
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="pd-no-image">No package images uploaded yet</div>
            )}

            {images.length > 1 && (
              <div className="pd-thumbnails">
                {images.map((src, index) => (
                  <img
                    key={`${src}-${index}`}
                    className={`pd-thumb ${src === mainImage ? "active" : ""}`}
                    src={src}
                    alt={`${tourPackage.name} ${index + 1}`}
                    onClick={() => setSelectedImage(src)}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="pd-card">
            <h2 className="pd-section-title">About this package</h2>

            <div className="pd-facts">
              <span className="pd-fact">📍 {destination}</span>
              {tourPackage.durationDays && (
                <span className="pd-fact">
                  🗓️ {tourPackage.durationDays} days
                </span>
              )}
              {hotelName && <span className="pd-fact">🏨 Hotel included</span>}
            </div>

            <p className="pd-description">{description}</p>
          </section>

          <section className="pd-card">
            <h2 className="pd-section-title">Itinerary</h2>
            <p className="pd-muted">
              The information below comes from your saved package description.
              Add a day-by-day itinerary in the admin system for a detailed
              schedule.
            </p>

            {itineraryDays.length ? (
              itineraryDays.map((day, index) => (
                <div key={index} className="pd-hotel-line">
                  <strong>
                    {tourPackage.durationDays && itineraryDays.length > 1
                      ? `Day ${index + 1}: `
                      : ""}
                  </strong>
                  {day}
                </div>
              ))
            ) : (
              <p>No itinerary information has been added yet.</p>
            )}
          </section>
        </div>

        <aside>
          <section className="pd-card">
            <p className="pd-muted">Package price</p>
            <div className="pd-price">{money(tourPackage.price)}</div>
            <p className="pd-muted">
              Displayed price from your saved tour package.
            </p>

            <div className="pd-hotel-line">
              <strong>Destination:</strong> {destination}
            </div>

            <div className="pd-hotel-line">
              <strong>Duration:</strong>{" "}
              {tourPackage.durationDays
                ? `${tourPackage.durationDays} days`
                : "Not specified"}
            </div>

            <div className="pd-hotel-line">
              <strong>Guide:</strong>{" "}
              {tourPackage.guideName || tourPackage.guide?.name || "Not specified"}
            </div>

            <p className="pd-muted">
              This page displays one package price. Confirm your booking's
              final total at checkout.
            </p>

            <Link className="pd-button" to="/">
              Return to packages to book
            </Link>
          </section>

          <section className="pd-card">
            <h2 className="pd-section-title">Included hotel</h2>

            {hotelName ? (
              <>
                <h3>{hotelName}</h3>
                <p className="pd-hotel-line">
                  <strong>Address:</strong>{" "}
                  {hotel?.address || "Address not provided by the package API"}
                </p>
                <p className="pd-hotel-line">
                  <strong>City:</strong> {hotel?.city || "Not provided"}
                </p>
                <p className="pd-hotel-line">
                  <strong>Rating:</strong>{" "}
                  {hotel?.rating != null ? `${hotel.rating} / 5` : "Not provided"}
                </p>
                <p className="pd-muted">
                  Room availability and reservation details must be confirmed
                  during booking.
                </p>
              </>
            ) : (
              <p className="pd-hotel-line">
                No hotel has been assigned to this package yet.
              </p>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
