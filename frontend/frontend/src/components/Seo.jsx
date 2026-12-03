import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import { getImageUrl } from "../utils/helpers";

function Seo({ title, description, image, type = "website", schema, noIndex = false }) {
    const { settings } = useSettings();
    const location = useLocation();

    const pageTitle = title
        ? `${title} | ${settings.siteName}`
        : `${settings.siteName} | ${settings.tagline}`;
    const pageDescription = description || settings.defaultMetaDescription;
    const pageUrl = `${window.location.origin}${location.pathname}`;
    const imageUrl = image ? getImageUrl(image) : "";

    return (
        <Helmet>
            <title>{pageTitle}</title>
            <meta name="description" content={pageDescription} />
            <link rel="canonical" href={pageUrl} />
            {noIndex && <meta name="robots" content="noindex, nofollow" />}

            <meta property="og:site_name" content={settings.siteName} />
            <meta property="og:type" content={type} />
            <meta property="og:title" content={pageTitle} />
            <meta property="og:description" content={pageDescription} />
            <meta property="og:url" content={pageUrl} />
            {imageUrl && <meta property="og:image" content={imageUrl} />}

            <meta name="twitter:card" content={imageUrl ? "summary_large_image" : "summary"} />
            <meta name="twitter:title" content={pageTitle} />
            <meta name="twitter:description" content={pageDescription} />
            {imageUrl && <meta name="twitter:image" content={imageUrl} />}

            {schema && <script type="application/ld+json">{JSON.stringify(schema)}</script>}
        </Helmet>
    );
}

export default Seo;
