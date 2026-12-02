/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../Tourist_component/Navbar";

const styles = `
.auth-page {
  min-height: calc(100vh - 65px);
  padding: 38px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f3f7ff, #ffffff 55%, #edf4ff);
  font-family: Inter, "Segoe UI", Arial, sans-serif;
}
.auth-layout {
  width: 100%;
  max-width: 960px;
  min-height: 530px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  overflow: hidden;
  border-radius: 22px;
  background: white;
  box-shadow: 0 18px 60px rgba(31, 65, 120, .13);
  border: 1px solid #e8edf7;
}
.auth-visual {
  padding: 44px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: white;
  background:
    linear-gradient(160deg, rgba(8, 30, 65, .35), rgba(8, 30, 65, .88)),
    url("https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1100&q=85")
    center / cover;
}
.auth-brand {
  font-size: 22px;
  font-weight: 800;
}
.auth-brand span { color: #8ec5ff; }
.auth-visual h2 {
  font-size: clamp(30px, 3.4vw, 43px);
  line-height: 1.17;
  margin: 0 0 16px;
  font-weight: 850;
}
.auth-visual p {
  color: #e3edff;
  line-height: 1.8;
  font-size: 14px;
}
.auth-tag {
  display: inline-flex;
  border: 1px solid rgba(255,255,255,.4);
  border-radius: 30px;
  padding: 8px 13px;
  font-size: 11px;
  letter-spacing: 1.4px;
  margin-bottom: 20px;
}
.auth-form-panel {
  padding: 48px 42px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.auth-form-panel h1 {
  color: #162744;
  font-size: 34px;
  font-weight: 850;
  margin: 0 0 9px;
}
.auth-subtitle {
  color: #7b879c;
  font-size: 13px;
  line-height: 1.7;
  margin: 0 0 28px;
}
.auth-label {
  display: block;
  color: #35435b;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 8px;
}
.auth-input-wrap { position: relative; margin-bottom: 19px; }
.auth-input {
  width: 100%;
  min-height: 47px;
  padding: 12px 14px;
  border: 1px solid #dce4f0;
  border-radius: 10px;
  background: #fbfcff;
  color: #17233e;
  font-size: 14px;
  outline: none;
  transition: border .2s, box-shadow .2s;
}
.auth-input:focus {
  border-color: #2674ee;
  background: white;
  box-shadow: 0 0 0 4px rgba(38,116,238,.10);
}
.auth-error { font-size: 12px; color: #dc3545; margin-top: 6px; }
.auth-submit {
  width: 100%;
  min-height: 48px;
  border: 0;
  border-radius: 10px;
  color: white;
  background: linear-gradient(110deg, #2674ee, #165bd0);
  font-weight: 750;
  cursor: pointer;
  box-shadow: 0 7px 18px rgba(38,116,238,.20);
}
.auth-submit:hover:not(:disabled) { filter: brightness(.95); }
.auth-submit:disabled { opacity: .7; cursor: wait; }
.auth-switch {
  margin: 22px 0 0;
  text-align: center;
  font-size: 13px;
  color: #7b879c;
}
.auth-switch a, .auth-home a {
  color: #2674ee;
  text-decoration: none;
  font-weight: 750;
}
.auth-home { margin-top: 16px; text-align: center; }
.auth-home a { font-size: 12px; color: #65748b; }
@media (max-width: 720px) {
  .auth-page { padding: 24px 14px; }
  .auth-layout { max-width: 470px; grid-template-columns: 1fr; }
  .auth-visual { min-height: 205px; padding: 25px; }
  .auth-visual h2 { font-size: 28px; margin-bottom: 8px; }
  .auth-visual p { font-size: 12px; }
  .auth-visual-bottom { margin-top: 25px; }
  .auth-form-panel { padding: 30px 25px; }
  .auth-form-panel h1 { font-size: 29px; }
}
`;

export default function Login() {
  const { register, handleSubmit, formState } = useForm();
  const navigateTo = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function collectFormData(formData) {
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8080/api/v1/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.username.trim(),
          password: formData.password,
        }),
      });

      const responseText = await response.text();
      let responseObject = {};

      if (responseText) {
        try {
          responseObject = JSON.parse(responseText);
        } catch {
          responseObject = { message: responseText };
        }
      }

      if (!response.ok) {
        toast.error(responseObject.message || "Invalid username or password");
        return;
      }

      const data = responseObject.data;

      if (!data) {
        toast.error("Login data was not received from the server");
        return;
      }

      const token =
        data.jwtToken ?? data.JWTtoken ?? data.jwttoken ?? data.token;

      if (!token) {
        toast.error("JWT token was not received from the server");
        return;
      }

      if (!data.role) {
        toast.error("User role was not received from the server");
        return;
      }

      const role = String(data.role).trim().toUpperCase();
      const validRoles = ["TOURIST", "ADMIN", "HOTEL_OWNER", "GUIDE"];

      if (!validRoles.includes(role)) {
        toast.error(`Unknown user role: ${role}`);
        return;
      }

      const loggedInUser = { ...data, role, jwtToken: token };

      localStorage.setItem("userData", JSON.stringify(loggedInUser));
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);

      if (data.id !== undefined && data.id !== null) {
        localStorage.setItem("id", String(data.id));
      } else {
        localStorage.removeItem("id");
      }

      toast.success(responseObject.message || "Login successful!");

      switch (role) {
        case "TOURIST":
          navigateTo("/tourist-dashboard", { replace: true });
          break;
        case "ADMIN":
          navigateTo("/admin", { replace: true });
          break;
        case "HOTEL_OWNER":
          navigateTo("/hotel-owner", { replace: true });
          break;
        case "GUIDE":
          navigateTo("/guide", { replace: true });
          break;
        default:
          break;
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style>{styles}</style>
      <Navbar />

      <main className="auth-page">
        <div className="auth-layout">
          <section className="auth-visual">
            <div className="auth-brand">
              ✈ Tour<span>Connect</span>
            </div>

            <div className="auth-visual-bottom">
              <div className="auth-tag">YOUR JOURNEY STARTS HERE</div>
              <h2>Discover places. Create memories.</h2>
              <p>
                Sign in to explore amazing destinations, plan your next
                adventure, and manage your travel bookings in one place.
              </p>
            </div>
          </section>

          <section className="auth-form-panel">
            <h1>Welcome back!</h1>
            <p className="auth-subtitle">
              Sign in to continue your journey with TourConnect.
            </p>

            <form onSubmit={handleSubmit(collectFormData)} noValidate>
              <div className="auth-input-wrap">
                <label htmlFor="login-username" className="auth-label">
                  Username
                </label>
                <input
                  id="login-username"
                  type="text"
                  className="auth-input"
                  placeholder="Enter your username"
                  autoComplete="username"
                  {...register("username", {
                    required: "Username is required",
                    minLength: {
                      value: 3,
                      message: "Username must have at least 3 characters",
                    },
                    maxLength: {
                      value: 50,
                      message: "Maximum 50 characters allowed",
                    },
                  })}
                />
                <div className="auth-error">
                  {formState.errors?.username?.message}
                </div>
              </div>

              <div className="auth-input-wrap">
                <label htmlFor="login-password" className="auth-label">
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    className="auth-input"
                    style={{ paddingRight: 76 }}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    {...register("password", {
                      required: "Password is required",
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    style={{
                      position: "absolute",
                      right: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      border: 0,
                      background: "transparent",
                      color: "#2674ee",
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <div className="auth-error">
                  {formState.errors?.password?.message}
                </div>
              </div>

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign In →"}
              </button>
            </form>

            <p className="auth-switch">
              Don't have an account? <Link to="/register">Create an account</Link>
            </p>

            <div className="auth-home">
              <Link to="/">← Back to Home</Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}