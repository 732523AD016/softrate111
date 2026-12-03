import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import { useSettings } from "../context/SettingsContext";
import useCategories from "../utils/useCategories";

function About() {
    const { settings } = useSettings();
    const categories = useCategories();

    const paragraphs = (settings.aboutContent || "").split("\n").filter((line) => line.trim());

    return (
        <div className="page-container about-page">
            <Seo
                title="About us"
                description={settings.aboutText || `Learn more about ${settings.companyName}.`}
            />

            <header className="page-hero">
                <h1>About {settings.companyName}</h1>
                <p>{settings.tagline}</p>
            </header>

            <section className="about-text">
                <p className="about-lead">{settings.aboutText}</p>

                {paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                ))}
            </section>

            {categories.length > 0 && (
                <section className="home-section">
                    <div className="section-header">
                        <h2>What we write about</h2>
                    </div>

                    <ul className="about-topics">
                        {categories.map((category) => (
                            <li key={category._id}>
                                <Link to={`/category/${category.slug}`}>{category.name}</Link>
                                {category.description && <p>{category.description}</p>}
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <section className="about-cta">
                <h2>Have a question or an idea?</h2>
                <p>We would love to hear from you.</p>
                <Link to="/contact" className="btn-dark">Contact us</Link>
            </section>
        </div>
    );
}

export default About;
