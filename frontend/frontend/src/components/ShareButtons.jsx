import { useState } from "react";
import { SERVER_URL } from "../config";

function ShareButtons({ title, slug }) {
    const [copied, setCopied] = useState(false);

    const articleUrl = window.location.href;
    const shareUrl = slug ? `${SERVER_URL}/share/blog/${slug}` : articleUrl;
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(title || "");

    async function copyLink() {
        try {
            await navigator.clipboard.writeText(articleUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    }

    return (
        <div className="details-share">
            <h3>Share this article</h3>

            <div className="share-buttons">
                <a href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`} target="_blank" rel="noreferrer">
                    WhatsApp
                </a>
                <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} target="_blank" rel="noreferrer">
                    Facebook
                </a>
                <a href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`} target="_blank" rel="noreferrer">
                    X / Twitter
                </a>
                <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`} target="_blank" rel="noreferrer">
                    LinkedIn
                </a>
                <button type="button" onClick={copyLink}>
                    {copied ? "Link copied!" : "Copy link"}
                </button>
            </div>
        </div>
    );
}

export default ShareButtons;
