import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Mail,
  KeyRound,
  ArrowLeft,
} from "lucide-react";

import "./Login.css";

const API_URL = "https://shardai-drycleaners.onrender.com/api/auth";

function Login() {
  const navigate = useNavigate();

  // Login states
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Forgot password states
  const [step, setStep] = useState("login");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Common states
  const [message, setMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // LOGIN
  async function handleSubmit(event) {
    event.preventDefault();

    if (!username.trim() || !password.trim()) {
      setMessage("Please enter your username and password.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await axios.post(`${API_URL}/login`, {
        username: username.trim(),
        password: password,
      });

      const {
        token,
        username: loggedInUser,
        role,
        shopId,
      } = response.data;

      if (!token || !role) {
        setMessage("Invalid login response from server.");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("username", loggedInUser);
      localStorage.setItem("role", role);

      if (shopId !== null && shopId !== undefined) {
        localStorage.setItem("shopId", shopId);
      } else {
        localStorage.removeItem("shopId");
      }

      if (role === "ADMIN") {
        navigate("/admin-dashboard");
      } else if (role === "SHOP") {
        navigate("/shop-dashboard");
      } else {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        localStorage.removeItem("role");
        localStorage.removeItem("shopId");
        setMessage("Invalid user role.");
      }
    } catch (error) {
      console.error("Login error:", error);

      setMessage(
        error.response?.data?.message ||
        "Invalid username or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // STEP 1: SEND OTP
  async function handleSendOtp(event) {
    event.preventDefault();

    if (!email.trim()) {
      setMessage("Please enter your registered email address.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setSuccessMessage("");

      const response = await axios.post(
        `${API_URL}/forgot-password`,
        {
          email: email.trim(),
        }
      );

      setStep("otp");

      setSuccessMessage(
        response.data.message ||
        "If this email is registered, an OTP will be sent."
      );
    } catch (error) {
      console.error("Send OTP error:", error);

      setMessage(
        error.response?.data?.message ||
        "Unable to send OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // STEP 2: VERIFY OTP
  async function handleVerifyOtp(event) {
    event.preventDefault();

    if (!otp.trim()) {
      setMessage("Please enter the OTP received in your email.");
      return;
    }

    if (!/^\d{6}$/.test(otp.trim())) {
      setMessage("OTP must contain exactly 6 digits.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setSuccessMessage("");

      const response = await axios.post(
        `${API_URL}/verify-reset-otp`,
        {
          email: email.trim(),
          otp: otp.trim(),
        }
      );

      setStep("reset");

      setSuccessMessage(
        response.data.message || "OTP verified successfully."
      );
    } catch (error) {
      console.error("OTP verification error:", error);

      setMessage(
        error.response?.data?.message ||
        "Invalid or expired OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // STEP 3: RESET PASSWORD
  async function handleResetPassword(event) {
    event.preventDefault();

    if (!newPassword || !confirmPassword) {
      setMessage("Please enter and confirm your new password.");
      return;
    }

    if (newPassword.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setSuccessMessage("");

      const response = await axios.post(
        `${API_URL}/reset-password`,
        {
          email: email.trim(),
          otp: otp.trim(),
          newPassword: newPassword,
        }
      );

      setSuccessMessage(
        response.data.message || "Password reset successfully."
      );

      setPassword("");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");

      // Return to login after a successful password reset.
      setStep("login");
    } catch (error) {
      console.error("Password reset error:", error);

      setMessage(
        error.response?.data?.message ||
        "Unable to reset password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function openForgotPassword(event) {
    event.preventDefault();

    setStep("email");
    setEmail("");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setMessage("");
    setSuccessMessage("");
  }

  function backToLogin() {
    setStep("login");
    setEmail("");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setMessage("");
    setSuccessMessage("");
  }

  function togglePassword() {
    setShowPassword((previousValue) => !previousValue);
  }

  return (
    <main className="login-page">
      <section
        className="login-visual"
        aria-label="Shardai Sadi Steam Press"
      >
        <div className="visual-top">
          <a
            className="login-brand login-brand-light"
            href="/"
            aria-label="Shardai Sadi Steam Press home"
          >
            <span className="login-brand-mark">
              <Sparkles size={23} />
            </span>

            <span className="login-brand-name">
              <strong>SHARDAI</strong>
              <small>SADI STEAM PRESS</small>
            </span>
          </a>

          <span className="visual-tag">
            GARMENT CARE, REDEFINED
          </span>
        </div>

        <div className="visual-copy">
          <span className="visual-eyebrow">
            WELCOME TO SHARDAI
          </span>

          <h1>
            Care in every
            <br />
            <em>detail.</em>
          </h1>

          <p>
            A smarter way to manage your laundry business.
            Keep every order, customer and payment organised
            in one place.
          </p>
        </div>

        <div className="visual-bottom">
          <div className="visual-bottom-icon">
            <ShieldCheck size={19} />
          </div>

          <div>
            <strong>One platform. Four branches.</strong>
            <span>
              Connected, organised and in control.
            </span>
          </div>
        </div>

        <div className="visual-orb visual-orb-one" />
        <div className="visual-orb visual-orb-two" />
      </section>

      <section className="login-panel">
        <div className="login-panel-inner">

          <a className="login-brand login-brand-mobile" href="/">
            <span className="login-brand-mark">
              <Sparkles size={22} />
            </span>

            <span className="login-brand-name">
              <strong>SHARDAI</strong>
              <small>SADI STEAM PRESS</small>
            </span>
          </a>

          {/* LOGIN SCREEN */}
          {step === "login" && (
            <>
              <div className="login-heading">
                <span className="login-kicker">
                  YOUR WORKSPACE
                </span>

                <h2>Welcome to Shardai Sadi Steam Press</h2>

                <p>
                  Sign in to access your Shardai Sadi Steam Press
                  workspace.
                </p>
              </div>

              <form
                className="login-form"
                onSubmit={handleSubmit}
              >
                <label htmlFor="username">Username</label>

                <div className="login-input-wrap">
                  <UserRound size={18} />

                  <input
                    id="username"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(event) =>
                      setUsername(event.target.value)
                    }
                    autoComplete="username"
                    required
                  />
                </div>

                <div className="password-label-row">
                  <label htmlFor="password">Password</label>

                  <a
                    href="#forgot-password"
                    onClick={openForgotPassword}
                  >
                    Forgot password?
                  </a>
                </div>

                <div className="login-input-wrap">
                  <LockKeyhole size={18} />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    autoComplete="current-password"
                    required
                  />

                  <button
                    className="password-toggle"
                    type="button"
                    onClick={togglePassword}
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>

                {message && (
                  <p className="login-message" role="alert">
                    {message}
                  </p>
                )}

                {successMessage && (
                  <p className="login-success" role="status">
                    {successMessage}
                  </p>
                )}

                <button
                  className="login-submit"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Signing in..." : "Sign in"}
                  {!loading && <ArrowRight size={18} />}
                </button>
              </form>
            </>
          )}

          {/* STEP 1: EMAIL */}
          {step === "email" && (
            <>
              <div className="login-heading">
                <span className="login-kicker">
                  ACCOUNT RECOVERY
                </span>

                <h2>Forgot your password?</h2>

                <p>
                  Enter your registered email address.
                  We'll send you a six-digit OTP to reset
                  your password.
                </p>
              </div>

              <form
                className="login-form"
                onSubmit={handleSendOtp}
              >
                <label htmlFor="reset-email">
                  Email address
                </label>

                <div className="login-input-wrap">
                  <Mail size={18} />

                  <input
                    id="reset-email"
                    type="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    autoComplete="email"
                    required
                  />
                </div>

                {message && (
                  <p className="login-message" role="alert">
                    {message}
                  </p>
                )}

                <button
                  className="login-submit"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Sending OTP..." : "Send OTP"}
                  {!loading && <ArrowRight size={18} />}
                </button>

                <button
                  className="forgot-back-button"
                  type="button"
                  onClick={backToLogin}
                >
                  <ArrowLeft size={17} />
                  Back to sign in
                </button>
              </form>
            </>
          )}

          {/* STEP 2: VERIFY OTP */}
          {step === "otp" && (
            <>
              <div className="login-heading">
                <span className="login-kicker">
                  EMAIL VERIFICATION
                </span>

                <h2>Verify your OTP</h2>

                <p>
                  We've sent a six-digit OTP to
                  <strong> {email}</strong>.
                  Enter it below to continue.
                </p>
              </div>

              <form
                className="login-form"
                onSubmit={handleVerifyOtp}
              >
                <label htmlFor="otp">Enter OTP</label>

                <div className="login-input-wrap">
                  <KeyRound size={18} />

                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(event) =>
                      setOtp(
                        event.target.value
                          .replace(/\D/g, "")
                          .slice(0, 6)
                      )
                    }
                    maxLength={6}
                    autoComplete="one-time-code"
                    required
                  />
                </div>

                {successMessage && (
                  <p className="login-success" role="status">
                    {successMessage}
                  </p>
                )}

                {message && (
                  <p className="login-message" role="alert">
                    {message}
                  </p>
                )}

                <button
                  className="login-submit"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                  {!loading && <ArrowRight size={18} />}
                </button>

                <button
                  className="forgot-back-button"
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setOtp("");
                    setMessage("");
                    setSuccessMessage("");
                  }}
                >
                  <ArrowLeft size={17} />
                  Change email address
                </button>
              </form>
            </>
          )}

          {/* STEP 3: RESET PASSWORD */}
          {step === "reset" && (
            <>
              <div className="login-heading">
                <span className="login-kicker">
                  CREATE NEW PASSWORD
                </span>

                <h2>Reset your password</h2>

                <p>
                  OTP verified successfully.
                  Create a new password for your account.
                </p>
              </div>

              <form
                className="login-form"
                onSubmit={handleResetPassword}
              >
                <label htmlFor="new-password">
                  New password
                </label>

                <div className="login-input-wrap">
                  <LockKeyhole size={18} />

                  <input
                    id="new-password"
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(event) =>
                      setNewPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    required
                  />
                </div>

                <label htmlFor="confirm-password">
                  Confirm new password
                </label>

                <div className="login-input-wrap">
                  <LockKeyhole size={18} />

                  <input
                    id="confirm-password"
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    required
                  />
                </div>

                <p className="password-hint">
                  Password must contain at least 8 characters.
                </p>

                {message && (
                  <p className="login-message" role="alert">
                    {message}
                  </p>
                )}

                <button
                  className="login-submit"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Resetting password..." : "Reset Password"}
                  {!loading && <ArrowRight size={18} />}
                </button>
              </form>
            </>
          )}

          <div className="login-security">
            <ShieldCheck size={17} />
            <span>
              Secure access for authorised staff only
            </span>
          </div>

          <p className="login-footer">
            © {new Date().getFullYear()} Shardai Sadi Steam Press.
            All rights reserved.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;