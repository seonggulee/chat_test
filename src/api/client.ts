import { ClaudeApiRequest, ClaudeApiResponse, AppError, ClientConfig } from "../types/index";
import { CLAUDE_API_CONFIG } from "../types/index";

export class ClaudeClient {
  private apiKey: string;
  private model: string;
  private maxTokens: number;
  private endpoint: string = CLAUDE_API_CONFIG.API_ENDPOINT;

  /**
   * Initialize Claude API client
   * @param config Client configuration with API key
   * @throws Error if API key is missing
   */
  constructor(config: ClientConfig) {
    if (!config.apiKey) {
      throw new Error("API key is required");
    }
    this.apiKey = config.apiKey;
    this.model = config.model;
    this.maxTokens = config.maxTokens || CLAUDE_API_CONFIG.MAX_TOKENS;
  }

  /**
   * Send a message to Claude API
   * @param messages Array of conversation messages to send
   * @returns Promise resolving to assistant's response text
   * @throws AppError on failure
   */
  async sendMessage(
    messages: Array<{ role: "user" | "assistant"; content: string }>
  ): Promise<string> {
    try {
      // Build request
      const request: ClaudeApiRequest = {
        model: this.model,
        messages: messages,
        max_tokens: this.maxTokens,
      };

      // Send request
      const response = await this.makeRequest(request);

      // Parse response
      return this.parseResponse(response);
    } catch (error) {
      throw this.categorizeError(error);
    }
  }

  /**
   * Make HTTP request to Claude API
   * @private
   */
  private async makeRequest(payload: ClaudeApiRequest): Promise<ClaudeApiResponse> {
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      CLAUDE_API_CONFIG.API_TIMEOUT_MS
    );

    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      // Check for HTTP error status codes
      if (!response.ok) {
        const errorBody = await response.text();
        throw new ClaudeApiError(response.status, errorBody);
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timeout);
      throw error;
    }
  }

  /**
   * Extract text content from Claude API response
   * @private
   */
  private parseResponse(response: ClaudeApiResponse): string {
    // Validate response structure
    if (
      !response.content ||
      !Array.isArray(response.content) ||
      response.content.length === 0
    ) {
      throw new Error("Invalid API response structure: no content");
    }

    // Find first text block
    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || !textBlock.text) {
      throw new Error("Invalid API response structure: no text block");
    }

    return textBlock.text;
  }

  /**
   * Categorize errors for user-friendly display
   * @private
   */
  private categorizeError(error: any): AppError {
    // Network/timeout error
    if (error instanceof TypeError && error.message.includes("fetch")) {
      return {
        type: "network",
        message: "Network error. Check your connection.",
      };
    }

    // API error (from makeRequest)
    if (error instanceof ClaudeApiError) {
      if (error.statusCode === 401 || error.statusCode === 403) {
        return {
          type: "authentication",
          message: "Invalid API key. Please check your credentials.",
        };
      }
      if (error.statusCode === 429) {
        return {
          type: "rate_limit",
          message: "Rate limited. Please wait before sending another message.",
        };
      }
      if (error.statusCode >= 500) {
        return {
          type: "server",
          message: "API server error. Please try again later.",
        };
      }
      return {
        type: "server",
        message: `API error: ${error.message}`,
      };
    }

    // Parsing error
    if (error instanceof Error) {
      return {
        type: "parsing",
        message: "Failed to parse API response.",
        details: error.message,
      };
    }

    // Unknown error
    return {
      type: "server",
      message: "An unexpected error occurred.",
    };
  }
}

/**
 * Custom error class for API HTTP errors
 */
class ClaudeApiError extends Error {
  constructor(public statusCode: number, public body: string) {
    super(`API error ${statusCode}`);
    this.name = "ClaudeApiError";
  }
}
