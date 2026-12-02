import { Link } from "react-router-dom";
import Navbar from "./Navbar.jsx";

export default function GuideHome() {
  return (
    <div className="min-vh-100 bg-light">
      <Navbar />

      <main className="container py-5">
        <section className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div
            className="card-body p-4 p-md-5 text-white"
            style={{
              background:
                "linear-gradient(120deg, #0d6efd, #084298)",
            }}
          >
            <span className="badge bg-white text-primary mb-3 px-3 py-2">
              <i className="bi bi-compass me-2" />
              TOURCONNECT
            </span>

            <h1 className="display-5 fw-bold">
              Discover. Explore. Guide.
            </h1>

            <p
              className="lead mt-3 mb-4"
              style={{ maxWidth: "650px" }}
            >
              Welcome to TourConnect. Access your guide workspace,
              manage your tours, and review your bookings from one place.
            </p>

            <Link
              to="/guide"
              className="btn btn-light btn-lg text-primary fw-semibold"
            >
              Open Guide Dashboard
              <i className="bi bi-arrow-right ms-2" />
            </Link>
          </div>
        </section>

        <h2 className="fw-bold mt-5 mb-4">
          Your Guide Workspace
        </h2>

        <div className="row g-4">
          <div className="col-12 col-md-4">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <i className="bi bi-person-circle fs-1 text-primary" />
                <h5 className="fw-bold mt-3">My Profile</h5>
                <p className="text-muted">
                  View your guide information and profile details.
                </p>
                <Link
                  to="/guide/profile"
                  className="btn btn-outline-primary"
                >
                  View Profile
                </Link>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <i className="bi bi-map fs-1 text-success" />
                <h5 className="fw-bold mt-3">My Tours</h5>
                <p className="text-muted">
                  Explore your tours and review tour information.
                </p>
                <Link
                  to="/guide/tours"
                  className="btn btn-outline-success"
                >
                  View Tours
                </Link>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <i className="bi bi-calendar-check fs-1 text-warning" />
                <h5 className="fw-bold mt-3">My Bookings</h5>
                <p className="text-muted">
                  Check reservations associated with your tours.
                </p>
                <Link
                  to="/guide/bookings"
                  className="btn btn-outline-warning"
                >
                  View Bookings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center text-muted py-4">
        © {new Date().getFullYear()} TourConnect. All rights reserved.
      </footer>
    </div>
  );
}