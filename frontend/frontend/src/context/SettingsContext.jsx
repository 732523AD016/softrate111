import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../utils/helpers";

const defaultSettings = {
    siteName: "BlogSpace",
    tagline: "Stories, ideas and knowledge",
    defaultMetaDescription: "Read articles on technology, education, lifestyle, travel, food and health.",
    companyName: "BlogSpace",
    aboutText: "Share your thoughts and ideas with the world.",
    aboutContent: "",
    address: "",
    email: "",
    phone: "",
    facebookUrl: "",
    twitterUrl: "",
    instagramUrl: "",
    linkedinUrl: "",
    youtubeUrl: "",
    googleAnalyticsId: "",
    searchConsoleCode: ""
};

const SettingsContext = createContext({ settings: defaultSettings, setSettings: () => {} });

export function SettingsProvider({ children }) {
    const [settings, setSettings] = useState(defaultSettings);

    useEffect(() => {
        apiRequest("/settings")
            .then((data) => setSettings({ ...defaultSettings, ...data }))
            .catch(() => {
            });
    }, []);

    return (
        <SettingsContext.Provider value={{ settings, setSettings }}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    return useContext(SettingsContext);
}
