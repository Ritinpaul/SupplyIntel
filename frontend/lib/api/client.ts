import axios from "axios";
import { setupMocks } from "./mocks/handlers";

// Base URL points directly to FastAPI — /api/v1 is the canonical prefix for all business routes
const baseURL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000") + "/api/v1";

// Create Axios Instance
export const apiClient = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const isDev = process.env.NODE_ENV === "development";

// Intercept requests if mock is enabled
// Set NEXT_PUBLIC_USE_MOCKS=true in .env.local to use the mock api
const useMocks = process.env.NEXT_PUBLIC_USE_MOCKS === "true";

if (useMocks && typeof window !== "undefined") {
  console.info("🎭 API Mocking ENABLED — using mock data (no backend needed).");
  setupMocks(apiClient);
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Suppress the browser error overlay for expected network errors (backend offline)
    // Use console.warn instead of console.error so it doesn't trigger Next.js error overlay
    if (!error.response) {
      // Network error (backend offline, CORS, timeout)
      console.warn(
        `[SupplyIntel] Backend unreachable at ${baseURL}. ` +
          "Start the FastAPI server or enable mocks via NEXT_PUBLIC_USE_MOCKS=true in .env.local"
      );
    } else {
      // HTTP error (4xx, 5xx)
      console.warn("API Error:", error.response?.status, error.response?.data?.detail || error.message);
    }
    return Promise.reject(error);
  }
);
