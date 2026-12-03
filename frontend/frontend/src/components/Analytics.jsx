import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";

function Analytics() {
    const { settings } = useSettings();
    const location = useLocation();
    const measurementId = settings.googleAnalyticsId;

    useEffect(() => {
        if (!measurementId || document.getElementById("google-analytics")) return;

        const script = document.createElement("script");
        script.id = "google-analytics";
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
        document.head.appendChild(script);

        window.dataLayer = window.dataLayer || [];
        window.gtag = function () {
            window.dataLayer.push(arguments);
        };
        window.gtag("js", new Date());
        window.gtag("config", measurementId, { send_page_view: false });
    }, [measurementId]);

    useEffect(() => {
        if (!measurementId || !window.gtag) return;

        window.gtag("event", "page_view", {
            page_path: location.pathname + location.search
        });
    }, [location, measurementId]);

    return (
        <Helmet>
            {settings.searchConsoleCode && (
                <meta name="google-site-verification" content={settings.searchConsoleCode} />
            )}
        </Helmet>
    );
}

export default Analytics;
