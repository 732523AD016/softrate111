import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../config";
import { saveLogin, isValidEmail, isStaff } from "../utils/helpers";
import "../../styles/login.css";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((oldData) => ({ ...oldData, [name]: value }));
        setError("");
        setSuccess("");
    }
    function validateForm() {
        if (!formData.email.trim() || !formData.password) {
            return "Please fill in all fields.";
        }

        if (!isValidEmail(formData.email)) {
            return "Please enter a valid email address.";
        }

        return "";
    }
    function goAfterLogin(user) {
        if (isStaff(user)) {
            navigate("/admin/dashboard");
        } else {
            navigate("/");
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" },
                credentials: "include",
                body: JSON.stringify({
                    email: formData.email.trim(),
                    password: formData.password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed.");
            }

            saveLogin(data.user);
            setSuccess("Login successful! Redirecting...");

            setTimeout(() => goAfterLogin(data.user), 1000);
        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="login-page">
            <div className="login-container">

                <div className="login-welcome">

                    <Link to="/" className="login-logo">
                        <span></span> BlogSpace
                    </Link>

                    <div className="login-welcome-content">
                        <span className="login-welcome-tag">WELCOME BACK</span>

                        <h1>
                            Your Stories.
                            <br />
                            Your <span>Space.</span>
                        </h1>

                        <p>
                            Sign in to continue exploring ideas, sharing knowledge
                            and connecting with our blogging community.
                        </p>

                        <div className="login-decoration">
                            <div className="decoration-circle">
                                
                            </div>

                            <div>
                                <h3>Reading!Writing!Inspiring!</h3>
                                <p>Your ideas deserve to be shared.</p>
                            </div>
                        </div>
                    </div>

                    <span className="login-bottom-text">
                        ©MyOwnBlog!!!
                    </span>

                </div>

                <div className="login-form-section">

                    <div className="login-form-heading">
                        <span>ACCOUNT ACCESS</span>
                        <h2>Welcome Back!</h2>
                        <p>Enter your details to sign in to your account.</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="login-input-group">
                            <label htmlFor="login-email">Email Address</label>

                            <div className="login-input-wrapper">
                                <span>✉</span>

                                <input
                                    type="email"
                                    id="login-email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="login-input-group">
                            <label htmlFor="login-password">Password</label>

                            <div className="login-input-wrapper">
                                
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="login-password"
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="login-message error-message">
                                <span>!</span>
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="login-message success-message">
                                <span>✓</span>
                                {success}
                            </div>
                        )}

                        <button type="submit" className="login-submit-btn" disabled={loading}>
                            {loading ? "Signing In..." : "Sign In"}
                            {!loading && <span>→</span>}
                        </button>

                    </form>

                    <div className="login-divider">
                        <span>NEW TO BLOGSPACE?</span>
                    </div>

                    <p className="login-register-text">
                        Don't have an account?
                        <Link to="/register"> Create Account</Link>
                    </p>

                    <Link to="/" className="login-home-link">
                        ← Back to Home </Link>

                </div> </div>
        </div>
    );}
export default Login;
