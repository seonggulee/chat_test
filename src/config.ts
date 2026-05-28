import { ClientConfig } from "./types/index";
import { CLAUDE_API_CONFIG } from "./types/index";

/**
 * Load API key from environment variable (injected by build tool or runtime).
 * In Vite, use import.meta.env.VITE_CLAUDE_API_KEY
 * In other environments, the build process injects this.
 */
export function getApiKey(): string {
  // Try Vite environment variable first
  const viteKey = (import.meta.env.VITE_CLAUDE_API_KEY as string) || "";
  if (viteKey) return viteKey;

  // Fallback: check window object (may be injected by deployment script)
  if (typeof window !== "undefined" && (window as any).__CLAUDE_API_KEY__) {
    return (window as any).__CLAUDE_API_KEY__;
  }

  throw new Error(
    "API key not found. Ensure VITE_CLAUDE_API_KEY environment variable is set."
  );
}

/**
 * Build client configuration from environment and defaults
 */
export function buildClientConfig(): ClientConfig {
  return {
    apiKey: getApiKey(),
    model: CLAUDE_API_CONFIG.MODEL,
    maxTokens: CLAUDE_API_CONFIG.MAX_TOKENS,
  };
}
