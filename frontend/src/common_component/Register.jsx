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
  padding: 38px 42px;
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
  margin: 0 0 23px;
}
.auth-label {
  display: block;
  color: #35435b;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 8px;
}
.auth-input-wrap { position: relative; margin-bottom: 15px; }
.auth-input {
  width: 100%;
  min-height: 45px;
  padding: 11px 14px;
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
.auth-error { font-size: 12px; color: #dc3545; margin-top: 5px; }
.auth-submit {
  width: 100%;
  min-height: 47px;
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
  margin: 20px 0 0;
  text-align: center;
  font-size: 13px;
  color: #7b879c;
}
.auth-switch a, .auth-home a {
  color: #2674ee;
  text-decoration: none;
  font-weight: 750;
}
.auth-home { margin-top: 14px; text-align: center; }
.auth-home a { font-size: 12px; color: #65748b; }
@media (max-width: 720px) {
  .auth-page { padding: 24px 14px; }
  .auth-layout { max-width: 470px; grid-template-columns: 1fr; }
  .auth-visual { min-height: 190px; padding: 24px; }
  .auth-visual h2 { font-size: 27px; margin-bottom: 8px; }
  .auth-visual p { font-size: 12px; }
  .auth-visual-bottom { margin-top: 22px; }
  .auth-form-panel { padding: 28px 24px; }
  .auth-form-panel h1 { font-size: 29px; }
}
`;

export default function Register() {
  const { register, handleSubmit, formState, reset } = useForm();
  const navigateTo = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function collectFormData(formData) {
    setLoading(true);

    try {
      const payload = {
        username: formData.username.trim(),
        password: formData.password,
        role: formData.role,
      };

      const response = await fetch("http://localhost:8080/api/v1/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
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
        toast.error(
          responseObject.message ||
            `Registration failed with status ${response.status}`
        );
        return;
      }

      toast.success(responseObject.message || "Registration successful!");
      reset();
      navigateTo("/login");
    } catch (error) {
      console.error("Registration error:", error);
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
              <div className="auth-tag">START YOUR NEXT ADVENTURE</div>
              <h2>Your next journey begins here.</h2>
              <p>
                Create your account to discover beautiful destinations,
                explore travel packages, and plan memorable experiences
                with TourConnect.
              </p>
            </div>
          </section>

          <section className="auth-form-panel">
            <h1>Create account</h1>
            <p className="auth-subtitle">
              Join TourConnect and start exploring.
            </p>

            <form onSubmit={handleSubmit(collectFormData)} noValidate>
              <div className="auth-input-wrap">
                <label htmlFor="register-username" className="auth-label">
                  Username
                </label>
                <input
                  id="register-username"
                  type="text"
                  className="auth-input"
                  placeholder="Choose a username"
                  autoComplete="username"
                  {...register("username", {
                    required: "Username is required",
                    minLength: {
                      value: 3,
                      message: "Username must have at least 3 characters",
                    },
                    maxLength: {
                      value: 10,
                      message: "Maximum 10 characters allowed",
                    },
                  })}
                />
                <div className="auth-error">
                  {formState.errors?.username?.message}
                </div>
              </div>

              <div className="auth-input-wrap">
                <label htmlFor="register-password" className="auth-label">
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    className="auth-input"
                    style={{ paddingRight: 76 }}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 6,
                        message: "Password must have at least 6 characters",
                      },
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

              <div className="auth-input-wrap">
                <label htmlFor="register-role" className="auth-label">
                  Account type
                </label>
                <select
                  id="register-role"
                  className="auth-input"
                  defaultValue=""
                  {...register("role", {
                    required: "Please select a role",
                  })}
                >
                  <option value="">Select your account type</option>
                  <option value="TOURIST">Tourist</option>
                  <option value="HOTEL_OWNER">Hotel Owner</option>
                  <option value="GUIDE">Guide</option>
                  <option value="ADMIN">Admin</option>
                </select>
                <div className="auth-error">
                  {formState.errors?.role?.message}
                </div>
              </div>

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? "Creating account..." : "Create Account →"}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account? <Link to="/login">Sign in</Link>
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