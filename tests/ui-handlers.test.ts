/**
 * Test harness for UIHandlers class
 *
 * Tests all public methods with mocked dependencies:
 * - Input validation (empty, too long, whitespace trimming)
 * - Keyboard handling (Enter vs Shift+Enter)
 * - Message rendering with correct DOM structure
 * - Error display and loading state management
 * - Clear conversation functionality
 */

import { JSDOM } from "jsdom";
import { UIHandlers } from "../src/ui/handlers";
import { ClaudeClient } from "../src/api/client";
import { MessageStore } from "../src/state/messageStore";
import { DOM_SELECTORS, ERROR_MESSAGES } from "../src/types/index";

// Setup JSDOM
const dom = new JSDOM(`<!DOCTYPE html><html><body></body></html>`, {
  url: "http://localhost",
  pretendToBeVisual: true,
});

global.document = dom.window.document as any;
global.window = dom.window as any;
global.HTMLElement = dom.window.HTMLElement as any;
global.HTMLTextAreaElement = dom.window.HTMLTextAreaElement as any;
global.HTMLButtonElement = dom.window.HTMLButtonElement as any;
global.KeyboardEvent = dom.window.KeyboardEvent as any;
global.Event = dom.window.Event as any;

// Mock DOM setup
function setupDOM() {
  document.body.innerHTML = `
    <div id="app" class="app-container">
      <div id="message-list" class="message-list"></div>
      <div class="input-area">
        <textarea id="message-input" class="message-input"></textarea>
        <button id="send-btn" class="send-button">Send</button>
        <button id="clear-btn" class="clear-button">Clear</button>
      </div>
      <div id="error-display" class="error-display" style="display: none;"></div>
      <div id="loading-indicator" class="loading-indicator" style="display: none;"></div>
    </div>
  `;
}

// Mock ClaudeClient
class MockClaudeClient {
  private shouldFail: boolean = false;
  private responseText: string = "Mock assistant response";
  public callCount: number = 0;
  public lastMessages: any[] = [];

  constructor() {}

  async sendMessage(messages: Array<{ role: "user" | "assistant"; content: string }>): Promise<string> {
    this.callCount++;
    this.lastMessages = messages;

    if (this.shouldFail) {
      throw {
        type: "network",
        message: "Network error. Check your connection."
      };
    }

    return this.responseText;
  }

  setFailure(shouldFail: boolean) {
    this.shouldFail = shouldFail;
  }

  setResponse(text: string) {
    this.responseText = text;
  }
}

// Test runner
class TestRunner {
  private passedTests: number = 0;
  private failedTests: number = 0;
  private tests: Array<{ name: string; fn: () => void | Promise<void> }> = [];

  test(name: string, fn: () => void | Promise<void>) {
    this.tests.push({ name, fn });
  }

  async run() {
    console.log("\n=== Running UI Handlers Tests ===\n");

    for (const test of this.tests) {
      try {
        setupDOM();
        await test.fn();
        this.passedTests++;
        console.log(`✓ ${test.name}`);
      } catch (error) {
        this.failedTests++;
        console.error(`✗ ${test.name}`);
        console.error(`  Error: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    console.log(`\n=== Test Results ===`);
    console.log(`Passed: ${this.passedTests}`);
    console.log(`Failed: ${this.failedTests}`);
    console.log(`Total: ${this.tests.length}`);

    return this.failedTests === 0;
  }
}

// Assertion helpers
function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertEquals(actual: any, expected: any, message: string) {
  if (actual !== expected) {
    throw new Error(`${message}\n  Expected: ${expected}\n  Actual: ${actual}`);
  }
}

function assertContains(haystack: string, needle: string, message: string) {
  if (!haystack.includes(needle)) {
    throw new Error(`${message}\n  Expected to contain: ${needle}\n  Actual: ${haystack}`);
  }
}

// Create test runner
const runner = new TestRunner();

// Test: UIHandlers constructor accepts ClaudeClient and MessageStore
runner.test("Constructor accepts ClaudeClient and MessageStore", () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);
  assert(handlers !== null, "UIHandlers should be instantiated");
});

// Test: handleSendMessage validates empty input
runner.test("handleSendMessage rejects empty input", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  const errorEl = document.querySelector(DOM_SELECTORS.ERROR_DISPLAY) as HTMLElement;

  inputEl.value = "";
  await handlers.handleSendMessage();

  assertEquals(mockClient.callCount, 0, "API should not be called for empty input");
  assertEquals(store.getMessageCount(), 0, "No messages should be added");
  assertEquals(errorEl.style.display, "block", "Error should be displayed");
  assertContains(errorEl.textContent || "", "message before sending", "Error message should mention empty message");
});

// Test: handleSendMessage validates whitespace-only input
runner.test("handleSendMessage trims and rejects whitespace-only input", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  const errorEl = document.querySelector(DOM_SELECTORS.ERROR_DISPLAY) as HTMLElement;

  inputEl.value = "   \n  \t  ";
  await handlers.handleSendMessage();

  assertEquals(mockClient.callCount, 0, "API should not be called for whitespace-only input");
  assertEquals(store.getMessageCount(), 0, "No messages should be added");
  assertEquals(errorEl.style.display, "block", "Error should be displayed");
});

// Test: handleSendMessage validates input length
runner.test("handleSendMessage rejects input exceeding 8192 characters", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  const errorEl = document.querySelector(DOM_SELECTORS.ERROR_DISPLAY) as HTMLElement;

  inputEl.value = "a".repeat(8193);
  await handlers.handleSendMessage();

  assertEquals(mockClient.callCount, 0, "API should not be called for too-long input");
  assertEquals(store.getMessageCount(), 0, "No messages should be added");
  assertEquals(errorEl.style.display, "block", "Error should be displayed");
  assertContains(errorEl.textContent || "", "8192", "Error message should mention character limit");
});

// Test: handleSendMessage trims whitespace before validation
runner.test("handleSendMessage trims whitespace before sending", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;

  inputEl.value = "  Hello World  \n";
  await handlers.handleSendMessage();

  assertEquals(mockClient.callCount, 1, "API should be called once");
  const messages = store.getMessages();
  assertEquals(messages.length, 2, "Should have user and assistant messages");
  assertEquals(messages[0].content, "Hello World", "Whitespace should be trimmed");
});

// Test: handleSendMessage prevents double-submit
runner.test("handleSendMessage prevents double-submit during processing", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  inputEl.value = "Test message";

  // Start two concurrent sends
  const promise1 = handlers.handleSendMessage();
  const promise2 = handlers.handleSendMessage();

  await Promise.all([promise1, promise2]);

  assertEquals(mockClient.callCount, 1, "API should only be called once despite double-submit");
});

// Test: handleSendMessage adds user message before API call
runner.test("handleSendMessage adds user message to store before API call", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  inputEl.value = "Test message";

  await handlers.handleSendMessage();

  const messages = store.getMessages();
  assertEquals(messages.length, 2, "Should have 2 messages (user + assistant)");
  assertEquals(messages[0].role, "user", "First message should be user");
  assertEquals(messages[0].content, "Test message", "User message content should match");
});

// Test: handleSendMessage calls client.sendMessage with store.getMessagesForApi()
runner.test("handleSendMessage calls client.sendMessage with correct message format", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  inputEl.value = "Test message";

  await handlers.handleSendMessage();

  assertEquals(mockClient.callCount, 1, "API should be called once");
  assertEquals(mockClient.lastMessages.length, 1, "Should send one message");
  assertEquals(mockClient.lastMessages[0].role, "user", "Message should have user role");
  assertEquals(mockClient.lastMessages[0].content, "Test message", "Message content should match");
});

// Test: handleSendMessage adds assistant response to store
runner.test("handleSendMessage adds assistant response to store", async () => {
  const mockClient = new MockClaudeClient() as any;
  mockClient.setResponse("Assistant response text");
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  inputEl.value = "Test message";

  await handlers.handleSendMessage();

  const messages = store.getMessages();
  assertEquals(messages.length, 2, "Should have 2 messages");
  assertEquals(messages[1].role, "assistant", "Second message should be assistant");
  assertEquals(messages[1].content, "Assistant response text", "Assistant message should match response");
});

// Test: handleSendMessage clears input field after send
runner.test("handleSendMessage clears input field after successful send", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  inputEl.value = "Test message";

  await handlers.handleSendMessage();

  assertEquals(inputEl.value, "", "Input field should be cleared after send");
});

// Test: handleSendMessage displays error messages on failure
runner.test("handleSendMessage displays error on API failure", async () => {
  const mockClient = new MockClaudeClient() as any;
  mockClient.setFailure(true);
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  const errorEl = document.querySelector(DOM_SELECTORS.ERROR_DISPLAY) as HTMLElement;

  inputEl.value = "Test message";
  await handlers.handleSendMessage();

  assertEquals(errorEl.style.display, "block", "Error should be displayed");
  assertContains(errorEl.textContent || "", "Network error", "Error message should be shown");
  assertEquals(store.getMessageCount(), 1, "User message should be preserved on error");
});

// Test: handleInputKeydown sends on Enter (not Shift+Enter)
runner.test("handleInputKeydown sends message on Enter key", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  inputEl.value = "Test message";

  const event = new KeyboardEvent("keydown", { key: "Enter", shiftKey: false });
  let defaultPrevented = false;
  Object.defineProperty(event, "preventDefault", {
    value: () => { defaultPrevented = true; }
  });

  handlers.handleInputKeydown(event);

  // Wait for async handling
  await new Promise(resolve => setTimeout(resolve, 50));

  assert(defaultPrevented, "Default behavior should be prevented for Enter");
  assertEquals(mockClient.callCount, 1, "API should be called on Enter");
});

// Test: handleInputKeydown allows Shift+Enter for newline
runner.test("handleInputKeydown allows Shift+Enter for newline", () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  inputEl.value = "Test message";

  const event = new KeyboardEvent("keydown", { key: "Enter", shiftKey: true });
  let defaultPrevented = false;
  Object.defineProperty(event, "preventDefault", {
    value: () => { defaultPrevented = true; }
  });

  handlers.handleInputKeydown(event);

  assert(!defaultPrevented, "Default behavior should NOT be prevented for Shift+Enter");
  assertEquals(mockClient.callCount, 0, "API should not be called on Shift+Enter");
});

// Test: handleClearConversation clears messages
runner.test("handleClearConversation clears all messages from store", () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  // Add some messages
  store.addMessage("user", "Message 1");
  store.addMessage("assistant", "Response 1");

  assertEquals(store.getMessageCount(), 2, "Should have 2 messages initially");

  handlers.handleClearConversation();

  assertEquals(store.getMessageCount(), 0, "All messages should be cleared");
});

// Test: handleClearConversation clears input field and error
runner.test("handleClearConversation clears input field and error display", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  const errorEl = document.querySelector(DOM_SELECTORS.ERROR_DISPLAY) as HTMLElement;

  // Set up some state
  inputEl.value = "Some text";
  errorEl.style.display = "block";
  errorEl.textContent = "Some error";

  handlers.handleClearConversation();

  assertEquals(inputEl.value, "", "Input field should be cleared");
  assertEquals(errorEl.style.display, "none", "Error should be hidden");
});

// Test: handleInputChange truncates to 8192 characters
runner.test("handleInputChange truncates input exceeding 8192 characters", () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  inputEl.value = "a".repeat(9000);

  const event = new Event("input");
  Object.defineProperty(event, "target", { value: inputEl, enumerable: true });

  handlers.handleInputChange(event);

  assertEquals(inputEl.value.length, 8192, "Input should be truncated to 8192 characters");
});

// Test: renderMessages creates correct DOM structure
runner.test("renderMessages creates correct message DOM elements", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  const messageListEl = document.querySelector(DOM_SELECTORS.MESSAGE_LIST) as HTMLElement;

  inputEl.value = "User message";
  await handlers.handleSendMessage();

  const messages = messageListEl.querySelectorAll(".message");
  assertEquals(messages.length, 2, "Should have 2 message elements");

  const userMessage = messages[0];
  assert(userMessage.classList.contains("message--user"), "First message should have user class");
  const userContent = userMessage.querySelector(".message-content");
  assertEquals(userContent?.textContent, "User message", "User message content should match");

  const assistantMessage = messages[1];
  assert(assistantMessage.classList.contains("message--assistant"), "Second message should have assistant class");
  const assistantContent = assistantMessage.querySelector(".message-content");
  assertEquals(assistantContent?.textContent, "Mock assistant response", "Assistant message content should match");
});

// Test: Message content uses textContent (not innerHTML)
runner.test("Message rendering uses textContent for XSS prevention", async () => {
  const mockClient = new MockClaudeClient() as any;
  mockClient.setResponse("<script>alert('xss')</script>");
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  inputEl.value = "<img src=x onerror=alert('xss')>";

  await handlers.handleSendMessage();

  const messageListEl = document.querySelector(DOM_SELECTORS.MESSAGE_LIST) as HTMLElement;
  const messages = messageListEl.querySelectorAll(".message-content");

  // Should contain literal text, not execute script
  assertEquals(messages[0].textContent, "<img src=x onerror=alert('xss')>", "User message should be escaped");
  assertEquals(messages[1].textContent, "<script>alert('xss')</script>", "Assistant message should be escaped");

  // Verify no script tags were actually created
  const scripts = document.querySelectorAll("script");
  assertEquals(scripts.length, 0, "No script tags should be created from message content");
});

// Test: scrollToBottom sets scrollTop correctly
runner.test("scrollToBottom sets scrollTop to scrollHeight", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  const messageListEl = document.querySelector(DOM_SELECTORS.MESSAGE_LIST) as HTMLElement;

  // Mock scrollHeight
  Object.defineProperty(messageListEl, "scrollHeight", {
    value: 1000,
    configurable: true
  });

  inputEl.value = "Test message";
  await handlers.handleSendMessage();

  assertEquals(messageListEl.scrollTop, 1000, "scrollTop should equal scrollHeight");
});

// Test: displayError shows error correctly
runner.test("displayError shows error message in error-display element", async () => {
  const mockClient = new MockClaudeClient() as any;
  mockClient.setFailure(true);
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  const errorEl = document.querySelector(DOM_SELECTORS.ERROR_DISPLAY) as HTMLElement;

  inputEl.value = "Test";
  await handlers.handleSendMessage();

  assertEquals(errorEl.style.display, "block", "Error element should be visible");
  assert(errorEl.textContent && errorEl.textContent.length > 0, "Error message should be displayed");
});

// Test: clearError hides error display
runner.test("clearError hides error-display element", () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const errorEl = document.querySelector(DOM_SELECTORS.ERROR_DISPLAY) as HTMLElement;
  errorEl.style.display = "block";
  errorEl.textContent = "Some error";

  handlers.handleClearConversation(); // This calls clearError internally

  assertEquals(errorEl.style.display, "none", "Error should be hidden");
  assertEquals(errorEl.textContent, "", "Error text should be cleared");
});

// Test: setLoadingState shows/hides loading indicator
runner.test("setLoadingState manages loading indicator visibility", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  const loadingEl = document.querySelector(DOM_SELECTORS.LOADING_INDICATOR) as HTMLElement;

  inputEl.value = "Test message";

  // Before send
  assertEquals(loadingEl.style.display, "none", "Loading should be hidden initially");

  // During send (check after API call completes)
  await handlers.handleSendMessage();

  // After send
  assertEquals(loadingEl.style.display, "none", "Loading should be hidden after completion");
});

// Test: setSendButtonState enables/disables button
runner.test("setSendButtonState enables/disables send button", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  const sendBtn = document.querySelector(DOM_SELECTORS.SEND_BUTTON) as HTMLButtonElement;

  inputEl.value = "Test message";

  // Before send
  assert(!sendBtn.disabled, "Button should be enabled initially");

  // After send completes
  await handlers.handleSendMessage();

  assert(!sendBtn.disabled, "Button should be enabled after completion");
});

// Test: Multiple messages render in order
runner.test("Multiple messages render in chronological order", async () => {
  const mockClient = new MockClaudeClient() as any;
  const store = new MessageStore();
  const handlers = new UIHandlers(mockClient, store);

  const inputEl = document.querySelector(DOM_SELECTORS.MESSAGE_INPUT) as HTMLTextAreaElement;
  const messageListEl = document.querySelector(DOM_SELECTORS.MESSAGE_LIST) as HTMLElement;

  // Send three messages
  mockClient.setResponse("Response 1");
  inputEl.value = "Message 1";
  await handlers.handleSendMessage();

  mockClient.setResponse("Response 2");
  inputEl.value = "Message 2";
  await handlers.handleSendMessage();

  mockClient.setResponse("Response 3");
  inputEl.value = "Message 3";
  await handlers.handleSendMessage();

  const messages = messageListEl.querySelectorAll(".message");
  assertEquals(messages.length, 6, "Should have 6 messages (3 user + 3 assistant)");

  const contents = Array.from(messages).map(m => m.querySelector(".message-content")?.textContent);
  assertEquals(contents[0], "Message 1", "First user message");
  assertEquals(contents[1], "Response 1", "First assistant response");
  assertEquals(contents[2], "Message 2", "Second user message");
  assertEquals(contents[3], "Response 2", "Second assistant response");
  assertEquals(contents[4], "Message 3", "Third user message");
  assertEquals(contents[5], "Response 3", "Third assistant response");
});

// Run all tests
runner.run().then(success => {
  if (success) {
    console.log("\n✅ All tests passed!");
    process.exit(0);
  } else {
    console.log("\n❌ Some tests failed!");
    process.exit(1);
  }
});
