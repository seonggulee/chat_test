/**
 * Message object representing a single message in the conversation.
 * Role indicates sender: "user" or "assistant"
 */
export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

/**
 * Claude API request payload
 */
export interface ClaudeApiRequest {
  model: string;
  messages: Array<{
    role: "user" | "assistant";
    content: string;
  }>;
  max_tokens?: number;
}

/**
 * Claude API response payload
 */
export interface ClaudeApiResponse {
  id: string;
  type: string;
  role: "assistant";
  content: Array<{
    type: string;
    text: string;
  }>;
  model: string;
  stop_reason: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
}

/**
 * Application error with categorization
 */
export interface AppError {
  type: "network" | "authentication" | "rate_limit" | "server" | "parsing";
  message: string;
  details?: string;
}

/**
 * Configuration for the Claude API client
 */
export interface ClientConfig {
  apiKey: string;
  model: string;
  maxTokens?: number;
}

/**
 * Application state snapshot
 */
export interface AppState {
  messages: Message[];
  isLoading: boolean;
  error: AppError | null;
}

// Claude API Configuration
export const CLAUDE_API_CONFIG = {
  MODEL: "claude-3-5-sonnet-20241022",
  API_ENDPOINT: "https://api.anthropic.com/v1/messages",
  MAX_TOKENS: 1024,
  API_TIMEOUT_MS: 30000,
} as const;

// Input Constraints
export const INPUT_CONSTRAINTS = {
  MAX_MESSAGE_LENGTH: 8192,
  MIN_MESSAGE_LENGTH: 1,
} as const;

// Error Messages (User-facing)
export const ERROR_MESSAGES = {
  AUTHENTICATION_FAILED: "Authentication failed. Please check your API key.",
  NETWORK_ERROR: "Unable to connect to API. Please check your internet connection.",
  RATE_LIMITED: "API rate limit reached. Please wait before sending another message.",
  SERVER_ERROR: "API server error. Please try again later.",
  PARSING_ERROR: "Failed to parse API response. Please try again.",
  EMPTY_MESSAGE: "Please enter a message before sending.",
  MESSAGE_TOO_LONG: `Message exceeds maximum length of ${INPUT_CONSTRAINTS.MAX_MESSAGE_LENGTH} characters.`,
} as const;

// DOM Selectors
export const DOM_SELECTORS = {
  APP_CONTAINER: "#app",
  MESSAGE_LIST: "#message-list",
  MESSAGE_INPUT: "#message-input",
  SEND_BUTTON: "#send-btn",
  CLEAR_BUTTON: "#clear-btn",
  ERROR_DISPLAY: "#error-display",
  LOADING_INDICATOR: "#loading-indicator",
} as const;
