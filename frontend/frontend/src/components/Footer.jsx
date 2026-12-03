import { Link } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import useCategories from "../utils/useCategories";
import "../../styles/footer.css";

const socialLinks = [
    ["facebookUrl", "Facebook"],
    ["twitterUrl", "X / Twitter"],
    ["instagramUrl", "Instagram"],
    ["linkedinUrl", "LinkedIn"],
    ["youtubeUrl", "YouTube"]
];

function Footer() {
    const { settings } = useSettings();
    const categories = useCategories().slice(0, 6);

    const activeSocialLinks = socialLinks.filter(([key]) => settings[key]);

    return (
        <footer className="site-footer">
            <div className="footer-inner">
                <div className="footer-about">
                    <h3>{settings.companyName}</h3>
                    <p>{settings.aboutText}</p>

                    {activeSocialLinks.length > 0 && (
                        <div className="footer-social">
                            {activeSocialLinks.map(([key, label]) => (
                                <a key={key} href={settings[key]} target="_blank" rel="noreferrer noopener">
                                    {label}
                                </a>
                            ))}
                        </div>
                    )}
                </div>

                <div className="footer-column">
                    <h4>Quick links</h4>
                    <Link to="/">Home</Link>
                    <Link to="/blogs">All articles</Link>
                    <Link to="/about">About</Link>
                    <Link to="/contact">Contact</Link>
                    <Link to="/login">Login</Link>
                    <Link to="/register">Register</Link>
                </div>

                <div className="footer-column">
                    <h4>Categories</h4>
                    {categories.map((category) => (
                        <Link key={category._id} to={`/category/${category.slug}`}>
                            {category.name}
                        </Link>
                    ))}
                </div>

                <div className="footer-column">
                    <h4>Contact</h4>
                    {settings.address && <p>{settings.address}</p>}
                    {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
                    {settings.phone && <a href={`tel:${settings.phone}`}>{settings.phone}</a>}
                    {!settings.address && !settings.email && !settings.phone && (
                        <p>Contact details can be added in Admin &gt; Site Settings.</p>
                    )}
                </div>
            </div>

            <p className="footer-copy">
                © {new Date().getFullYear()} {settings.companyName}. All rights reserved.
            </p>
        </footer>
    );
}

export default Footer;
