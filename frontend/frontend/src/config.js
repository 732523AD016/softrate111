export const SERVER_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
export const API_URL = `${SERVER_URL}/api`;
export const POSTS_URL = `${API_URL}/blogs`;

export const POSTS_PER_PAGE = 9;
