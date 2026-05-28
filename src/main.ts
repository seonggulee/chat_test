import { buildClientConfig } from "./config";
import { ClaudeClient } from "./api/client";
import { MessageStore } from "./state/messageStore";
import { UIHandlers } from "./ui/handlers";
import { DOM_SELECTORS } from "./types/index";

/**
 * Initialize and start the application
 */
async function initializeApp(): Promise<void> {
  try {
    // 1. Build configuration from environment
    const config = buildClientConfig();

    // 2. Initialize API client
    const client = new ClaudeClient(config);

    // 3. Initialize message store
    const store = new MessageStore();

    // 4. Initialize UI handlers
    const handlers = new UIHandlers(client, store);

    // 5. Attach event listeners
    attachEventListeners(handlers);

    console.log("Application initialized successfully");
  } catch (error) {
    console.error("Failed to initialize application:", error);
    displayFatalError();
  }
}

/**
 * Attach DOM event listeners
 */
function attachEventListeners(handlers: UIHandlers): void {
  // Send button click
  const sendBtn = document.querySelector(DOM_SELECTORS.SEND_BUTTON) as HTMLButtonElement;
  if (sendBtn) {
    sendBtn.addEventListener("click", () => handlers.handleSendMessage());
  }

  // Message input keydown (for Enter key)
  const messageInput = document.querySelector(
    DOM_SELECTORS.MESSAGE_INPUT
  ) as HTMLTextAreaElement;
  if (messageInput) {
    messageInput.addEventListener("keydown", (e) => handlers.handleInputKeydown(e));
    messageInput.addEventListener("input", (e) => handlers.handleInputChange(e));
    messageInput.focus();
  }

  // Clear button click
  const clearBtn = document.querySelector(DOM_SELECTORS.CLEAR_BUTTON) as HTMLButtonElement;
  if (clearBtn) {
    clearBtn.addEventListener("click", () => handlers.handleClearConversation());
  }
}

/**
 * Display fatal error when app cannot start
 */
function displayFatalError(): void {
  const app = document.querySelector(DOM_SELECTORS.APP_CONTAINER);
  if (app) {
    app.innerHTML = `
      <div style="
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100vh;
        font-size: 18px;
        color: red;
        text-align: center;
        padding: 2rem;
      ">
        <div>
          <h1>Application Error</h1>
          <p>Failed to initialize application. Check console for details.</p>
          <p>Ensure VITE_CLAUDE_API_KEY environment variable is set.</p>
        </div>
      </div>
    `;
  }
}

// Start application when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp);
} else {
  initializeApp();
}
