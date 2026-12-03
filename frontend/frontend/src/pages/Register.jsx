import "../../styles/register.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../config";
import { isValidEmail } from "../utils/helpers";
const emptyForm = {
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
};
function getPasswordStrength(password) {
    let score = 0;
if (password.length >= 8) score++;
if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
 if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
 if (score <= 2) return "Weak";
    if (score <= 3) return "Medium";
    return "Strong";}
function validateForm(formData) {
    const errors = {};

    if (!formData.name.trim()) {
        errors.name = "Please enter your name";
    } else if (formData.name.trim().length < 3) {
        errors.name = "Name must contain at least 3 characters";}

    if (!formData.email.trim()) {
        errors.email = "Please enter your email";
    } else if (!isValidEmail(formData.email)) {
        errors.email = "Please enter a valid email address";}

    if (!formData.password) {
        errors.password = "Please enter your password";
    } else if (formData.password.length < 8) {
        errors.password = "Password must contain at least 8 characters";}
    if (!formData.confirmPassword) {
        errors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
        errors.confirmPassword = "Passwords do not match";
    }

    return errors;}
function TextField({ id, name, label, type, placeholder, value, error, onChange }) {
    return (
        <div className="register-field">
            <label htmlFor={id}>{label}</label>

            <input
                type={type}
             id={id}
            name={name}
                placeholder={placeholder}
             value={value}
                onChange={onChange}
                className={error ? "input-error" : ""}
            />  {error && <small>{error}</small>}
        </div>
    );}
function PasswordField({ id, name, label, placeholder, value, error, onChange, children }) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="register-field">
            <label htmlFor={id}>{label}</label>

            <div className="register-password-box">
                <input
                    type={showPassword ? "text" : "password"}
                id={id}
                    name={name}
                      placeholder={placeholder}
                 value={value}
                    onChange={onChange}
                    className={error ? "input-error" : ""}
                /> <button
                    type="button"
              onClick={() => setShowPassword(!showPassword)}
                    className="password-toggle"
                >
          {showPassword ? "Hide" : "Show"}
                </button>
            </div>
   {error && <small>{error}</small>}
            {children}
        </div>
    );
}

function Register() {
    const navigate = useNavigate();
 const [formData, setFormData] = useState(emptyForm);
    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");
 function handleChange(event) {
        const { name, value } = event.target;
 setFormData((oldData) => ({ ...oldData, [name]: value }));
        setFieldErrors((oldErrors) => ({ ...oldErrors, [name]: "" }));
        setError("");
        setSuccess("");}
    function isEmailAlreadyUsed(message) {
        const text = message.toLowerCase();
  return (
            text.includes("already") ||
            text.includes("exist") ||
            text.includes("duplicate")
        );}
    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        const errors = validateForm(formData);
        setFieldErrors(errors);

        if (Object.keys(errors).length > 0) return;

        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    password: formData.password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed. Please try again.");
            }

            setSuccess(data.message || "Your account has been created successfully!");
            setFormData(emptyForm);

            setTimeout(() => navigate("/login"), 2000);
        } catch (err) {
            if (isEmailAlreadyUsed(err.message)) {
                setFieldErrors({ email: "This email is already registered" });
                setError("Please use a different email address.");
            } else {
                setError(err.message);
            }
        } finally {
            setLoading(false);
        }
    }

    const passwordStrength = getPasswordStrength(formData.password);

    return (
        <main className="register-page">

            <section className="register-info">

                <Link to="/" className="register-logo">
                    MyOwn<span>Blog</span>
                </Link>

                <div className="register-info-content">
                    <span className="register-small-heading">YOUR IDEAS MATTER</span>

                  <h1>Start Writing and Share Your Story.</h1>

                   <p>
    Share your thoughts, write about what you know and explore
    interesting ideas with our blogging community.
</p>

                    <div className="register-benefits">
                        <div>
                            <span></span>
                           <p>Write your own blogs and share them with others</p>
                        </div>

                        <div>
                            <span></span>
                            <p>Meet other readers and share your interests</p>
                        </div>

                        <div>
                            <span></span>
                           <p>Learn new things from different topics</p>
                        </div>
                    </div>
                </div>

                <p className="register-info-footer">
                    @MyOwnBlog
                </p>

                <div className="register-circle circle-one"></div>
                <div className="register-circle circle-two"></div>

            </section>

            <section className="register-form-section">
                <div className="register-card">

                    <div className="register-heading">
                        <span>GET STARTED</span>
                        <h2>Create Account</h2>
                        <p>Fill in your details to join MyOwnBlog.</p>
                    </div>

                    {success && (
                        <div className="register-success">
                            <span>✓</span>
                            {success}
                        </div>
                    )}

                    {error && <div className="register-error">{error}</div>}

                    <form onSubmit={handleSubmit}>

                        <TextField
                            id="register-name"
                            name="name"
                            label="Full Name"
                            type="text"
                            placeholder="Enter your full name"
                            value={formData.name}
                            error={fieldErrors.name}
                            onChange={handleChange}
                        />

<TextField
                            id="register-email"
                          name="email"
                            label="Email Address"
                        type="email"
                            placeholder="example@email.com"
                        value={formData.email}
                            error={fieldErrors.email}
                           onChange={handleChange}
                        />

                     <PasswordField
                            id="register-password"
                            name="password"
                         label="Password"
                         placeholder="Create a password"
                            value={formData.password}
                           error={fieldErrors.password}
                            onChange={handleChange}
                        >
                            {formData.password && (
                                <div className="password-strength">  <div
                                        className={`strength-bar strength-${passwordStrength.toLowerCase()}`}
                                    ></div>
<span>Password strength: {passwordStrength}</span>
                                </div>
                            )}
                        </PasswordField>

                        <PasswordField
                        id="register-confirm-password"
                            name="confirmPassword"
                            label="Confirm Password"
                           placeholder="Re-enter your password"
                            value={formData.confirmPassword}
                            error={fieldErrors.confirmPassword}
                            onChange={handleChange}
                        />

                        <button type="submit" className="register-submit" disabled={loading}>
                            {loading ? "Creating Account..." : "Create Account"}
                            {!loading && <span> →</span>}
                        </button>

                    </form>

                    <div className="register-login-link">
                        Already have an account?
                        <Link to="/login"> Sign In</Link>
                    </div>

                    <p className="register-terms">
                        By creating an account, you agree to our
                        <Link to="/terms"> Terms</Link> and
                        <Link to="/privacy"> Privacy Policy</Link>.
                    </p>

                </div>
            </section>

        </main>
    );}
export default Register;
