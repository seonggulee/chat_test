import { ClaudeClient } from "../api/client";
import { MessageStore } from "../state/messageStore";
import { AppError, DOM_SELECTORS, INPUT_CONSTRAINTS, ERROR_MESSAGES } from "../types/index";

export class UIHandlers {
  private client: ClaudeClient;
  private store: MessageStore;
  private isProcessing: boolean = false;

  constructor(client: ClaudeClient, store: MessageStore) {
    this.client = client;
    this.store = store;
  }

  /**
   * Handle send button click or Enter key
   */
  async handleSendMessage(): Promise<void> {
    // Prevent double-submit
    if (this.isProcessing) return;

    // Get input element
    const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
    if (!inputEl) return;

    // Get and validate message
    const messageText = inputEl.value.trim();
    if (!messageText) {
      this.displayError(ERROR_MESSAGES.EMPTY_MESSAGE);
      return;
    }

    if (messageText.length > INPUT_CONSTRAINTS.MAX_MESSAGE_LENGTH) {
      this.displayError(ERROR_MESSAGES.MESSAGE_TOO_LONG);
      return;
    }

    // Clear any previous errors
    this.clearError();

    try {
      this.isProcessing = true;
      this.setLoadingState(true);
      this.setSendButtonState(false);

      // Add user message to store and display
      this.store.addMessage("user", messageText);
      this.renderMessages();

      // Clear input field
      inputEl.value = "";
      inputEl.focus();

      // Send to API
      const response = await this.client.sendMessage(this.store.getMessagesForApi());

      // Add assistant response to store and display
      this.store.addMessage("assistant", response);
      this.renderMessages();
    } catch (error) {
      // Error is already categorized by ClaudeClient
      this.displayError((error as AppError).message);
    } finally {
      this.isProcessing = false;
      this.setLoadingState(false);
      this.setSendButtonState(true);
    }
  }

  /**
   * Handle Enter key (send) and Shift+Enter (newline)
   */
  handleInputKeydown(event: KeyboardEvent): void {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      this.handleSendMessage();
    }
    // Shift+Enter: default behavior (newline) is preserved
  }

  /**
   * Handle clear conversation button
   */
  handleClearConversation(): void {
    this.store.clearMessages();
    this.renderMessages();
    this.clearError();
    const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
    if (inputEl) {
      inputEl.value = "";
      inputEl.focus();
    }
  }

  /**
   * Enforce character limit on input (optional, input validation)
   */
  handleInputChange(event: Event): void {
    const inputEl = event.target as HTMLTextAreaElement;
    if (inputEl.value.length > INPUT_CONSTRAINTS.MAX_MESSAGE_LENGTH) {
      inputEl.value = inputEl.value.substring(0, INPUT_CONSTRAINTS.MAX_MESSAGE_LENGTH);
    }
  }

  /**
   * Render all messages to the DOM
   * @private
   */
  private renderMessages(): void {
    const messageListEl = document.querySelector(DOM_SELECTORS.MESSAGE_LIST);
    if (!messageListEl) return;

    // Clear existing messages
    messageListEl.innerHTML = "";

    // Render each message
    const messages = this.store.getMessages();
    for (const message of messages) {
      const messageEl = this.createMessageElement(message);
      messageListEl.appendChild(messageEl);
    }

    // Auto-scroll to bottom
    this.scrollToBottom();
  }

  /**
   * Create DOM element for a single message
   * @private
   */
  private createMessageElement(message: any): HTMLElement {
    const div = document.createElement("div");
    div.className = `message message--${message.role}`;

    const contentDiv = document.createElement("div");
    contentDiv.className = "message-content";
    contentDiv.textContent = message.content;
    contentDiv.style.userSelect = "text"; // Allow text selection/copy

    div.appendChild(contentDiv);
    return div;
  }

  /**
   * Auto-scroll message list to bottom
   * @private
   */
  private scrollToBottom(): void {
    const messageListEl = document.querySelector(DOM_SELECTORS.MESSAGE_LIST);
    if (messageListEl) {
      messageListEl.scrollTop = messageListEl.scrollHeight;
    }
  }

  /**
   * Display error message to user
   * @private
   */
  private displayError(message: string): void {
    const errorEl = document.querySelector(DOM_SELECTORS.ERROR_DISPLAY) as HTMLElement;
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.style.display = "block";
    }
  }

  /**
   * Clear error message display
   * @private
   */
  private clearError(): void {
    const errorEl = document.querySelector(DOM_SELECTORS.ERROR_DISPLAY) as HTMLElement;
    if (errorEl) {
      errorEl.style.display = "none";
      errorEl.textContent = "";
    }
  }

  /**
   * Show/hide loading indicator
   * @private
   */
  private setLoadingState(isLoading: boolean): void {
    const loadingEl = document.querySelector(DOM_SELECTORS.LOADING_INDICATOR) as HTMLElement;
    if (loadingEl) {
      loadingEl.style.display = isLoading ? "block" : "none";
    }
  }

  /**
   * Enable/disable send button
   * @private
   */
  private setSendButtonState(enabled: boolean): void {
    const btnEl = document.querySelector(DOM_SELECTORS.SEND_BUTTON) as HTMLButtonElement;
    if (btnEl) {
      btnEl.disabled = !enabled;
    }
  }
}
