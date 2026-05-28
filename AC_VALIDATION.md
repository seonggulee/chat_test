# Acceptance Criteria Validation - Claude Chat Application

**Document Version**: 1.0
**Date**: 2026-05-28
**Status**: Ready for Execution
**Total Criteria**: 34

---

## Overview

This document provides comprehensive test procedures for all 34 acceptance criteria defined in the Product Requirements Document. Each criterion includes:
- **Criterion ID**: Reference number from PRD
- **Description**: What is being tested
- **Test Steps**: Step-by-step procedure to execute
- **Expected Result**: What constitutes a pass
- **Status**: [ ] Checkbox for marking PASS/FAIL

## Prerequisites

Before executing these tests, ensure:

1. **Development Environment Setup**:
   ```bash
   npm install
   ```

2. **API Key Configuration**:
   ```bash
   cp .env.example .env
   # Edit .env and set VITE_CLAUDE_API_KEY=your-actual-api-key
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```

4. **Browser**: Use a modern browser (Chrome, Firefox, Safari, Edge) with DevTools available

---

## Category 1: Application Initialization & Deployment (AC 1.1 - 1.3)

### AC 1.1: Application Serves Valid HTML

**Criterion**: Application must be launchable as a static web page

**Test Steps**:
1. Ensure development server is running (`npm run dev`)
2. Open a terminal
3. Execute: `curl http://localhost:5173 | grep -q "<!DOCTYPE html"`
4. Check exit code: `echo $?`

**Expected Result**:
- Command returns exit code 0 (success)
- HTML document contains `<!DOCTYPE html>` declaration
- Application is accessible via HTTP

**Status**: [ ] PASS / FAIL

---

### AC 1.2: No JavaScript Errors in Console

**Criterion**: Application must load without JavaScript errors in browser console

**Test Steps**:
1. Open browser to http://localhost:5173
2. Open DevTools (F12 or Right-click → Inspect)
3. Navigate to Console tab
4. Refresh the page (F5)
5. Observe console output

**Expected Result**:
- Console shows: "Application initialized successfully"
- No red error messages (console.error) appear
- No uncaught exceptions displayed
- No 404 errors for resources

**Status**: [ ] PASS / FAIL

---

### AC 1.3: API Key Configuration Exists

**Criterion**: Environment variable for API key must be readable on startup

**Test Steps**:
1. Open terminal in project root
2. Execute: `grep -r "VITE_CLAUDE_API_KEY" src/`
3. Verify matches are found

**Expected Result**:
- Command finds at least one match in `src/config.ts`
- File contains code to read `import.meta.env.VITE_CLAUDE_API_KEY`
- Configuration mechanism is documented

**Status**: [ ] PASS / FAIL

---

## Category 2: Message Input & Submission (AC 2.1 - 2.5)

### AC 2.1: Text Input Field Accepts User Input

**Criterion**: Text input field must accept and store user messages

**Test Steps**:
1. Open application at http://localhost:5173
2. Locate the textarea element (should have placeholder text)
3. Click inside the textarea
4. Type: "Hello"
5. Observe the input field value

**Expected Result**:
- Textarea is visible and accessible
- Clicking focuses the input field
- Text "Hello" appears in the field as typed
- Each character is captured correctly

**Status**: [ ] PASS / FAIL

---

### AC 2.2: Send Button Clears Input Field

**Criterion**: Send button must clear input field after submission

**Test Steps**:
1. Open application
2. Type: "Test message" in the input field
3. Click the "Send" button
4. Wait 100ms
5. Observe the input field

**Expected Result**:
- Input field is empty after sending
- Previous message text is removed
- Input field maintains focus (cursor is in field)

**Status**: [ ] PASS / FAIL

---

### AC 2.3: Enter Key Submits, Shift+Enter Adds Newline

**Criterion**: Enter key submits message, Shift+Enter adds newline

**Test Steps - Part A (Enter Key)**:
1. Open application
2. Type: "Hello"
3. Press Enter key (without Shift)
4. Observe behavior

**Expected Result - Part A**:
- Message is sent to API
- Input field is cleared
- User message appears in chat area

**Test Steps - Part B (Shift+Enter)**:
1. Clear any existing messages (click Clear button)
2. Type: "Line1"
3. Press Shift+Enter
4. Type: "Line2"
5. Press Enter (without Shift)
6. Observe the sent message

**Expected Result - Part B**:
- Shift+Enter creates a newline (does NOT send)
- Message contains both lines when sent
- Message displays with newline preserved

**Status**: [ ] PASS / FAIL

---

### AC 2.4: Empty Messages Are Rejected

**Criterion**: Empty messages are rejected without API call

**Test Steps**:
1. Open application
2. Open DevTools → Network tab
3. Filter by: "anthropic" or "api.anthropic.com"
4. Leave input field empty (or enter only spaces)
5. Click Send button
6. Observe error message and network activity

**Expected Result**:
- Error message appears: "Please enter a message before sending."
- NO network request to api.anthropic.com is made
- Input field remains empty
- No message appears in chat history

**Status**: [ ] PASS / FAIL

---

### AC 2.5: Character Limit Enforced (8,192 characters)

**Criterion**: Message input enforces 8,192 character limit

**Test Steps**:
1. Open application
2. Open DevTools Console (F12 → Console)
3. Generate 10,000 characters: `'A'.repeat(10000)`
4. Copy the output (Ctrl+C)
5. Click in the textarea and paste (Ctrl+V)
6. Check input length in console:
   ```javascript
   document.querySelector('#message-input').value.length
   ```

**Expected Result**:
- Input field only contains 8,192 characters (not 10,000)
- Text is automatically truncated
- No error message displayed (silent truncation)
- User can still send the truncated message

**Status**: [ ] PASS / FAIL

---

## Category 3: Chat Message Display (AC 3.1 - 3.4)

### AC 3.1: User Messages Have Distinct Styling

**Criterion**: User messages appear in chat history with distinct styling

**Test Steps**:
1. Open application (API key must be configured)
2. Type: "User test message"
3. Send the message
4. Observe the message in the chat area
5. Inspect element in DevTools (Right-click message → Inspect)

**Expected Result**:
- User message appears in chat area
- Message has class `message--user`
- Message is right-aligned (justify-content: flex-end)
- Message has blue background (#007bff)
- Message has white text color
- Message bubble has rounded corners

**Status**: [ ] PASS / FAIL

---

### AC 3.2: API Responses Appear Below User Messages

**Criterion**: API responses appear below user messages in chronological order

**Test Steps**:
1. Open application (API key configured)
2. Send message: "Hello"
3. Wait for API response
4. Observe message order in chat area

**Expected Result**:
- User message appears first
- API response appears directly below user message
- Messages are in chronological order (top to bottom)
- API response has distinct styling (left-aligned, gray background)

**Status**: [ ] PASS / FAIL

---

### AC 3.3: Messages Display as Read-Only

**Criterion**: Messages display as read-only text (cannot be edited in place)

**Test Steps**:
1. Send a message and receive a response
2. Click on a user message in the chat history
3. Click on an assistant message in the chat history
4. Try to edit the text (type, delete, etc.)
5. Inspect message element in DevTools

**Expected Result**:
- Messages are not editable on click
- No `contentEditable` attribute is present
- Messages use `textContent` (not editable fields)
- Text can be selected for copying, but not modified

**Status**: [ ] PASS / FAIL

---

### AC 3.4: Chat Auto-Scrolls to Latest Message

**Criterion**: Chat scrolls to most recent message automatically

**Test Steps**:
1. Open application
2. Send 5+ messages to fill the chat area (may need long responses)
3. Observe scroll position after each new message
4. Verify most recent message is always visible

**Expected Result**:
- Chat area automatically scrolls to bottom after each message
- Most recent message is always visible without manual scrolling
- Scroll happens for both user messages and API responses
- No need to manually scroll to see new content

**Status**: [ ] PASS / FAIL

---

## Category 4: Claude Code API Integration (AC 4.1 - 4.4)

### AC 4.1: Correct Authentication Header

**Criterion**: Application sends user messages to Claude API using correct authentication

**Test Steps**:
1. Open application (API key configured)
2. Open DevTools → Network tab
3. Type: "Hello"
4. Click Send
5. Find the request to `api.anthropic.com/v1/messages`
6. Click the request → Headers tab
7. Locate "Request Headers" section
8. Find "Authorization" header

**Expected Result**:
- Authorization header is present
- Header value starts with: `Bearer `
- Header value includes your API key: `Bearer sk-ant-...`
- API key matches the one in .env file

**Status**: [ ] PASS / FAIL

---

### AC 4.2: API Request Includes Required Parameters

**Criterion**: API requests include required Claude API parameters

**Test Steps**:
1. Continue from AC 4.1 (same network request selected)
2. Click "Payload" or "Request" tab
3. View the request body JSON
4. Verify required fields are present

**Expected Result**:
- Request body contains:
  - `"model"`: set to a valid model string
  - `"messages"`: array with at least one message object
  - `"max_tokens"`: numeric value (e.g., 1024)
- Request body is valid JSON
- No extraneous fields that aren't required

**Status**: [ ] PASS / FAIL

---

### AC 4.3: API Response Parsed and Displayed

**Criterion**: Application parses Claude API response and displays message content

**Test Steps**:
1. Open application
2. Send message: "Say 'Hello World'"
3. Wait for response
4. Observe the assistant response in chat

**Expected Result**:
- Response appears in chat area
- Response contains text from Claude (e.g., includes "Hello World")
- Response is formatted correctly
- No JSON structure visible (only text content)
- Response has assistant styling (gray background, left-aligned)

**Status**: [ ] PASS / FAIL

---

### AC 4.4: Multiple Messages Sent and Received in Sequence

**Criterion**: Multiple messages can be sent and received in sequence

**Test Steps**:
1. Open application
2. Send message: "What is 2+2?"
3. Wait for response
4. Send message: "What is 3+3?"
5. Wait for response
6. Send message: "Thank you"
7. Wait for response
8. Observe all messages in chat

**Expected Result**:
- All 3 user messages appear in chat (blue, right-aligned)
- All 3 assistant responses appear in chat (gray, left-aligned)
- Messages are in correct order: user1, assistant1, user2, assistant2, user3, assistant3
- No messages are lost or duplicated
- Conversation context is maintained (assistant may reference previous messages)

**Status**: [ ] PASS / FAIL

---

## Category 5: Error Handling & Resilience (AC 5.1 - 5.4)

### AC 5.1: Invalid API Key Detected

**Criterion**: Invalid API key is detected and displays error message

**Test Steps**:
1. Stop the development server (Ctrl+C)
2. Edit .env file: set `VITE_CLAUDE_API_KEY=invalid-key`
3. Restart dev server: `npm run dev`
4. Open application in browser
5. Type: "Hello"
6. Click Send
7. Observe error message

**Expected Result**:
- Error message appears in error display area
- Message indicates authentication failure (e.g., "Invalid API key" or "Authentication failed")
- User understands the issue is with credentials
- No assistant response is added to chat
- Previous messages (if any) remain visible

**Status**: [ ] PASS / FAIL

---

### AC 5.2: Network Error Displays User-Friendly Message

**Criterion**: Network errors display user-friendly message

**Test Steps**:
1. Open application (valid API key)
2. Open DevTools → Network tab
3. Select "Offline" from throttling dropdown (top of Network tab)
4. Type: "Hello"
5. Click Send
6. Observe error handling

**Expected Result**:
- Error message appears
- Message indicates network issue (e.g., "Unable to connect to API" or "Network error")
- Message is user-friendly (not raw error)
- Loading indicator disappears
- Send button is re-enabled
- User can retry after reconnecting

**Status**: [ ] PASS / FAIL

---

### AC 5.3: API Rate Limit Handled Gracefully

**Criterion**: API rate limit errors are handled gracefully

**Test Steps**:
1. This test requires triggering a 429 response from Claude API
2. If unable to trigger naturally, use DevTools to intercept:
   - Open DevTools → Network tab → Enable "Block request URL" for api.anthropic.com with 429 override
   - OR send many rapid requests to hit rate limit
3. Observe error message when 429 is encountered

**Expected Result**:
- Error message appears indicating rate limiting
- Message suggests waiting before retrying (e.g., "Rate limited. Please wait...")
- User understands they need to wait (not that there's a permanent error)
- Application remains functional after rate limit expires

**Note**: If rate limiting cannot be triggered, document that error handling code exists in `src/api/client.ts` for 429 status codes.

**Status**: [ ] PASS / FAIL / UNABLE TO TEST (code verified)

---

### AC 5.4: Conversation History Preserved on Error

**Criterion**: Conversation history is preserved even if API request fails

**Test Steps**:
1. Open application (valid API key initially)
2. Send message: "First message"
3. Wait for response
4. Send message: "Second message"
5. Wait for response
6. Change API key to invalid (without reloading page - use DevTools):
   ```javascript
   // This simulates the error without page reload
   // Just note that errors occur
   ```
7. Send message: "Third message" (will fail)
8. Observe chat history

**Expected Result**:
- First user message and response still visible
- Second user message and response still visible
- Third user message still visible (even though it failed)
- Error message is displayed
- Previous conversation context is NOT lost
- User can fix API key and continue conversation

**Status**: [ ] PASS / FAIL

---

## Category 6: Session State Management (AC 6.1 - 6.3)

### AC 6.1: Clear Button Removes All Messages

**Criterion**: Clear button removes all messages from conversation history

**Test Steps**:
1. Open application
2. Send 2-3 messages and receive responses
3. Verify messages are visible in chat area
4. Click "Clear" button
5. Observe chat area

**Expected Result**:
- All messages (user and assistant) are removed
- Chat area is empty
- No visible messages remain
- Input field is empty and focused
- Application is ready for new conversation

**Test Steps - Continuation**:
6. Send a new message after clearing
7. Observe that it appears as the first message

**Expected Result - Continuation**:
- New message appears as first in empty chat
- Previous conversation does not reappear
- Clear successfully reset the conversation state

**Status**: [ ] PASS / FAIL

---

### AC 6.2: Conversation Persists Across Multiple Sends

**Criterion**: Conversation persists across multiple sends within a session

**Test Steps**:
1. Open application (fresh start)
2. Send message: "Message 1"
3. Wait for response
4. Send message: "Message 2"
5. Wait for response
6. Observe chat area

**Expected Result**:
- "Message 1" is still visible after sending "Message 2"
- Response to "Message 1" is still visible
- All messages persist in chronological order
- Conversation history is maintained in memory
- No messages disappear after new messages are sent

**Status**: [ ] PASS / FAIL

---

### AC 6.3: Page Reload Clears Conversation History

**Criterion**: Page reload clears conversation history

**Test Steps**:
1. Open application
2. Send 2-3 messages and receive responses
3. Verify messages are visible in chat area
4. Press F5 to reload the page (or click browser refresh)
5. Wait for page to fully load
6. Observe chat area

**Expected Result**:
- All previous messages are cleared
- Chat area is empty after reload
- No conversation history is retained
- Application starts fresh (no persistence)
- Input field is empty and focused

**Status**: [ ] PASS / FAIL

---

## Category 7: User Interface & Responsive Design (AC 7.1 - 7.4)

### AC 7.1: Desktop Layout (1920x1080) Functional

**Criterion**: Application layout is functional on desktop (1920x1080)

**Test Steps**:
1. Open application
2. Open DevTools (F12)
3. Toggle Device Toolbar (Ctrl+Shift+M or icon in DevTools)
4. Select "Responsive" mode
5. Set dimensions: 1920 x 1080
6. Observe layout
7. Send a test message

**Expected Result**:
- All UI elements are visible
- No horizontal scrolling required
- Message list, input field, and buttons are properly sized
- Layout uses available space efficiently
- Send button is visible and clickable
- Messages are readable and well-formatted
- No layout overflow or broken elements

**Status**: [ ] PASS / FAIL

---

### AC 7.2: Tablet Layout (768x1024) Functional

**Criterion**: Application layout is functional on tablet (768x1024)

**Test Steps**:
1. In responsive mode (from AC 7.1)
2. Set dimensions: 768 x 1024
3. Observe layout changes
4. Send a test message
5. Verify usability

**Expected Result**:
- All UI elements are accessible
- Layout adjusts for tablet size (media query @768px applies)
- No horizontal scrolling required
- Input and send button are usable without excessive zooming
- Messages have appropriate width (max-width constraint)
- Buttons are adequately sized for touch
- Text is readable at tablet resolution

**Status**: [ ] PASS / FAIL

---

### AC 7.3: Minimum Width (640px) Supported

**Criterion**: Minimum supported width is 640px

**Test Steps**:
1. In responsive mode
2. Set dimensions: 640 x 480
3. Observe layout
4. Send a test message
5. Verify all controls are accessible

**Expected Result**:
- Application is still usable at 640x480
- All UI elements are visible (though may be cramped)
- Send button is accessible
- Clear button is accessible
- Input field is functional
- Messages are readable (though narrower)
- Layout does not break or become unusable
- Minimum width media query (@640px) applies correctly

**Status**: [ ] PASS / FAIL

---

### AC 7.4: Send Button Always Accessible

**Criterion**: Send button is always accessible at any viewport size

**Test Steps**:
1. Test at multiple resolutions:
   - 1920x1080 (desktop)
   - 768x1024 (tablet)
   - 640x480 (minimum)
2. For each resolution:
   - Send multiple messages to fill chat area
   - Scroll the message list if needed
   - Verify send button remains visible

**Expected Result**:
- Send button is visible at all tested resolutions
- Button does not scroll out of view when message list scrolls
- Button is part of fixed input area at bottom
- Button remains clickable at all times
- No need to scroll to access send button
- Input area stays fixed at bottom of viewport

**Status**: [ ] PASS / FAIL

---

## Category 8: Code Quality & Maintainability (AC 8.1 - 8.4)

### AC 8.1: Package.json Has Name Field

**Criterion**: Project has a package.json with defined name

**Test Steps**:
1. Open terminal in project root
2. Execute: `cat package.json | grep -E '"name"'`
3. Verify output contains name field

**Alternative**:
```bash
cat package.json | jq '.name'
```

**Expected Result**:
- package.json exists in project root
- File contains `"name"` field
- Name field has a value (e.g., "claude-chat-app" or similar)
- Name indicates this is a chat application

**Status**: [ ] PASS / FAIL

---

### AC 8.2: Build Process is Reproducible

**Criterion**: Build process is documented and reproducible

**Test Steps**:
1. Open terminal in project root
2. Execute: `npm install`
3. Wait for installation to complete
4. Execute: `npm run build`
5. Wait for build to complete
6. Verify output directory

**Expected Result**:
- `npm install` completes without errors
- Dependencies are installed in node_modules/
- `npm run build` completes without errors
- `dist/` directory is created
- `dist/index.html` exists
- `dist/assets/` contains bundled CSS and JS files
- Build logs show successful compilation

**Status**: [ ] PASS / FAIL

---

### AC 8.3: Development Server Can Be Started

**Criterion**: Development server can be started

**Test Steps**:
1. Open terminal in project root
2. Execute: `npm run dev`
3. Observe console output
4. Note the server URL and port

**Expected Result**:
- Server starts without errors
- Console shows Vite version and startup message
- Server runs on port 5173 (or specified port)
- URL is displayed: http://localhost:5173
- Application is accessible at the URL
- Hot reload is functional (changes trigger updates)

**Status**: [ ] PASS / FAIL

---

### AC 8.4: Source Code in src/ Directory

**Criterion**: All source code is in `src/` directory

**Test Steps**:
1. Open terminal in project root
2. Execute: `find src/ -name "*.ts" -o -name "*.css" | wc -l`
3. Verify count is greater than 0

**Alternative - List files**:
```bash
ls -la src/
```

**Expected Result**:
- `src/` directory exists
- Directory contains TypeScript files (.ts)
- Directory contains CSS files (.css)
- Count of source files is > 0
- Directory structure follows architecture:
  - src/api/
  - src/state/
  - src/ui/
  - src/types/
  - src/styles/
  - src/config.ts
  - src/main.ts

**Status**: [ ] PASS / FAIL

---

## Category 9: API Integration Specifics (AC 9.1 - 9.3)

### AC 9.1: Uses Claude 3.5 Sonnet Model

**Criterion**: Application uses Claude 3.5 Sonnet model

**Test Steps**:
1. Open application
2. Open DevTools → Network tab
3. Send a message
4. Find request to api.anthropic.com/v1/messages
5. View request payload
6. Locate `"model"` field

**Expected Result**:
- Request payload contains `"model"` field
- Model value is: `"claude-3-5-sonnet-20241022"`
- Exact model string matches specification
- No other model is used

**Status**: [ ] PASS / FAIL

---

### AC 9.2: Request Payload Has Only Essential Fields

**Criterion**: Message payload includes only essential fields

**Test Steps**:
1. Continue from AC 9.1 (same request selected)
2. Examine complete request body JSON
3. List all top-level fields present

**Expected Result**:
- Request body contains:
  - `"model"` (required)
  - `"messages"` (required)
  - `"max_tokens"` (optional but present)
- Request body does NOT contain unnecessary fields like:
  - temperature
  - top_p
  - top_k
  - system (unless explicitly needed)
  - metadata
  - stream (or stream: false)
- Payload is minimal and focused

**Status**: [ ] PASS / FAIL

---

### AC 9.3: Messages Format with Role and Content

**Criterion**: Conversation uses standard messages format

**Test Steps**:
1. Continue from AC 9.1 (same request selected)
2. Locate `"messages"` field in request body
3. Examine structure of message objects

**Expected Result**:
- `"messages"` is an array
- Each message object contains:
  - `"role"`: string with value "user" or "assistant"
  - `"content"`: string with message text
- No extra fields in message objects
- First message has role "user"
- Message content is the text that was typed
- Format matches Claude API documentation

**Status**: [ ] PASS / FAIL

---

## Summary

### Test Results

| Category | Criteria | Passed | Failed | Skipped |
|----------|----------|--------|--------|---------|
| 1. Initialization & Deployment | 3 | ___ | ___ | ___ |
| 2. Message Input & Submission | 5 | ___ | ___ | ___ |
| 3. Chat Message Display | 4 | ___ | ___ | ___ |
| 4. API Integration | 4 | ___ | ___ | ___ |
| 5. Error Handling | 4 | ___ | ___ | ___ |
| 6. Session State | 3 | ___ | ___ | ___ |
| 7. UI & Responsive Design | 4 | ___ | ___ | ___ |
| 8. Code Quality | 4 | ___ | ___ | ___ |
| 9. API Specifics | 3 | ___ | ___ | ___ |
| **TOTAL** | **34** | ___ | ___ | ___ |

### Overall Status

- [ ] All 34 acceptance criteria PASSED
- [ ] Some criteria FAILED (list below)
- [ ] Some criteria SKIPPED (list below)

### Failed Criteria (if any)

_List criterion ID and reason for failure_

1. _______________________________________________________________
2. _______________________________________________________________
3. _______________________________________________________________

### Skipped Criteria (if any)

_List criterion ID and reason for skipping_

1. _______________________________________________________________
2. _______________________________________________________________
3. _______________________________________________________________

### Notes and Observations

_Add any additional notes, edge cases discovered, or recommendations_

___________________________________________________________________
___________________________________________________________________
___________________________________________________________________
___________________________________________________________________

---

## Sign-Off

**Tested By**: _____________________________
**Date**: _____________________________
**Status**: [ ] APPROVED FOR RELEASE  [ ] REQUIRES FIXES

---

## Appendix: Quick Reference Commands

### Starting the Application
```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type check
npm run type-check
```

### Testing Commands
```bash
# Check HTML served
curl http://localhost:5173 | grep -q "<!DOCTYPE html" && echo "PASS" || echo "FAIL"

# Check API key reference exists
grep -r "VITE_CLAUDE_API_KEY" src/ && echo "PASS" || echo "FAIL"

# Count source files
find src/ -name "*.ts" -o -name "*.css" | wc -l

# Check package.json name
cat package.json | grep '"name"'
```

### Browser DevTools
- **Console**: F12 → Console tab (check for errors)
- **Network**: F12 → Network tab (intercept API calls)
- **Responsive**: Ctrl+Shift+M (test different screen sizes)
- **Inspect Element**: Right-click → Inspect (check CSS classes)

### Common Edge Cases to Test
- Empty input (whitespace only)
- Very long input (10,000 characters)
- Invalid API key
- Network offline
- Rapid clicking send button
- Multiple messages in sequence
- Clear button after many messages
- Page reload with active conversation
- Responsive design at boundary widths (640px, 768px)

---

**End of Acceptance Criteria Validation Document**
