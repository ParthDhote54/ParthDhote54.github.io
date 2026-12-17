import data from "../../../content/portfolio.json";

export const portfolio = data;
export type Project = (typeof data.projects)[number];
export type CodingData = typeof data.coding;
export type CodingMetric = (typeof data.coding.metrics)[number];
export type CodeforcesContest =
  (typeof data.coding.codeforces.contests)[number];

const rawBase = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";
export const API_BASE_URL = rawBase.replace(/\/+$/, "");
export const STATIC_RESUME_URL = "/resume/Parth-Dhote-Resume.pdf";

export function apiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

export function getCodingMetric(key: string): CodingMetric | undefined {
  return data.coding.metrics.find((metric) => metric.metricKey === key);
}

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(apiUrl(`/api/v1/${path}`), {
      ...options,
      credentials: "omit",
      signal: options?.signal ?? controller.signal,
    });
    if (!response.ok) {
      throw new Error(
        response.status === 429
          ? "Too many submissions. Please try again in an hour, or use email."
          : "The service is unavailable. Please try again or use email.",
      );
    }
    return (await response.json()) as T;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error(
        options?.method === "POST"
          ? "The backend may be waking up. Receipt is unconfirmed; your message is still here. Please use email or check before submitting again."
          : "The backend is taking longer to respond. Static content remains available.",
      );
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
