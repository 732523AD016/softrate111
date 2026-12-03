import "../../styles/not-found.css";
import { Link } from "react-router-dom";
import Seo from "../components/Seo";
function NotFound() {
    return (
        <section className="not-found-page">
            <Seo title="Page not found" noIndex />
            <div className="not-found-content">
                <div className="not-found-illustration">
<span className="not-found-star star-one">✦</span>
<span className="not-found-star star-two">✧</span>
<span className="not-found-star star-three">✦</span>
                    <div className="not-found-number">
<span>4</span>
                        <div className="not-found-circle">
                            <div className="not-found-face">
                                <span></span>
            <span></span>
                            </div>
                            <div className="not-found-mouth"></div>
</div>
                        <span>4</span>
                    </div>
<div className="not-found-shadow"></div>
                </div>

                <span className="not-found-label">ERROR 404</span>
                <h1> Page Not Found</h1>

                <p>
                    The page you are looking for might have been removed,
                    renamed, or is temporarily unavailable.
                </p>

                <div className="not-found-actions">
                    <Link to="/" className="not-found-home-btn">
                        <span>←</span>
                        Go to Home
                    </Link>

                    <Link to="/blogs" className="not-found-blog-btn">
                        Explore Blogs
                        <span>→</span>
                    </Link>
                </div>

                <div className="not-found-footer">
                    <span>Lost in the digital world</span>
                    <span>Let's get you back on track.</span>
                </div></div>
        </section>
    );}
export default NotFound;