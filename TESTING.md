# Manual Testing Guide - Claude Chat Application

This document provides step-by-step manual testing procedures for the Claude Chat application. All tests should be performed to verify the acceptance criteria are met.

## Prerequisites

1. **API Key Setup**: Before testing features that require API interaction, set up your Claude API key:
   ```bash
   # Copy the example file
   cp .env.example .env

   # Edit .env and replace your_api_key_here with your actual API key
   # Get your key from: https://console.anthropic.com/
   VITE_CLAUDE_API_KEY=sk-ant-...your-key-here...
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Browser Requirements**: Use a modern browser (Chrome, Firefox, Edge, Safari) with DevTools available.

## Test Suite 1: Application Startup

### Test 1.1: Development Server Starts
**Objective**: Verify `npm run dev` starts the server successfully

**Steps**:
1. Open terminal in project root
2. Run: `npm run dev`
3. Observe console output

**Expected Results**:
- Server starts without errors
- Console shows: `VITE v5.x.x ready in XXX ms`
- Console shows: `Local: http://localhost:5173/`
- Application is accessible at http://localhost:5173

**Pass/Fail**: ___________

### Test 1.2: Page Loads Without Errors
**Objective**: Verify the application loads without JavaScript errors

**Steps**:
1. With dev server running, open http://localhost:5173 in browser
2. Open DevTools Console (F12 → Console tab)
3. Refresh the page (F5)
4. Check for errors in console

**Expected Results**:
- Page loads successfully
- Console shows: "Application initialized successfully"
- No red error messages in console
- All UI elements are visible

**Pass/Fail**: ___________

### Test 1.3: Build Process
**Objective**: Verify production build succeeds

**Steps**:
1. Run: `npm run build`
2. Observe console output
3. Check dist/ directory is created

**Expected Results**:
- Build completes without errors
- `dist/index.html` is created
- `dist/assets/` contains bundled CSS and JS files
- Console shows build size statistics

**Pass/Fail**: ___________

## Test Suite 2: UI Elements Visibility

### Test 2.1: Input Field Visibility
**Objective**: Verify input field is visible and functional

**Steps**:
1. Load application at http://localhost:5173
2. Locate the textarea with placeholder text
3. Click inside the textarea
4. Type: "Test message"

**Expected Results**:
- Textarea is visible on page
- Placeholder text: "Type your message... (Enter to send, Shift+Enter for newline)"
- Input field accepts focus
- Typed text appears in the field
- Text "Test message" is visible in input

**Pass/Fail**: ___________

### Test 2.2: Send Button Visibility
**Objective**: Verify Send button is visible and clickable

**Steps**:
1. Load application
2. Locate the "Send" button
3. Hover over button
4. Click the button (with empty input)

**Expected Results**:
- "Send" button is visible
- Button has blue background color
- Hover shows visual feedback
- Button is clickable
- Error message appears for empty input

**Pass/Fail**: ___________

### Test 2.3: Clear Button Visibility
**Objective**: Verify Clear button is visible and clickable

**Steps**:
1. Load application
2. Locate the "Clear" button
3. Hover over button
4. Click the button

**Expected Results**:
- "Clear" button is visible
- Button has gray background color
- Hover shows visual feedback
- Button is clickable
- No errors occur when clicked (even with no messages)

**Pass/Fail**: ___________

## Test Suite 3: Input Functionality

### Test 3.1: Basic Text Input
**Objective**: Verify typing in input field works correctly

**Steps**:
1. Load application
2. Click in the textarea
3. Type: "Hello"
4. Observe the input field value

**Expected Results**:
- Text "Hello" appears in the input field
- Each character appears as typed
- Cursor position updates correctly

**Pass/Fail**: ___________

### Test 3.2: Character Limit (Pasting Large Text)
**Objective**: Verify pasting 10,000 characters truncates to 8,192

**Steps**:
1. Load application
2. Generate a 10,000 character string (e.g., using browser console):
   ```javascript
   'A'.repeat(10000)
   ```
3. Copy the generated text
4. Click in textarea and paste (Ctrl+V / Cmd+V)
5. Check the input length:
   ```javascript
   document.querySelector('#message-input').value.length
   ```

**Expected Results**:
- Text is pasted into input field
- Input length is exactly 8,192 characters (not 10,000)
- Input is automatically truncated
- No error message displayed

**Pass/Fail**: ___________

### Test 3.3: Enter Key Sends Message
**Objective**: Verify pressing Enter with message sends it (requires API key)

**Prerequisites**: Valid VITE_CLAUDE_API_KEY must be set in .env file

**Steps**:
1. Ensure API key is configured in .env
2. Restart dev server if .env was just created
3. Load application
4. Type: "Hello, Claude!"
5. Press Enter key (not Shift+Enter)

**Expected Results**:
- Message is sent to API
- Input field is cleared
- User message appears in chat with blue background
- Loading indicator appears briefly
- Assistant response appears after a few seconds
- No JavaScript errors in console

**Pass/Fail**: ___________

### Test 3.4: Shift+Enter Creates Newline
**Objective**: Verify Shift+Enter adds newline without sending

**Steps**:
1. Load application
2. Type: "Line 1"
3. Press Shift+Enter
4. Type: "Line 2"
5. Observe input field

**Expected Results**:
- Input field shows two lines of text
- Message is NOT sent
- Input field contains newline character
- Textarea height may adjust

**Pass/Fail**: ___________

## Test Suite 4: Message Sending and Display

### Test 4.1: User Message Display
**Objective**: Verify user messages appear correctly

**Prerequisites**: Valid API key configured

**Steps**:
1. Load application
2. Type: "Test user message"
3. Click Send button or press Enter

**Expected Results**:
- User message appears in message list
- Message has blue background (#007bff)
- Message is right-aligned
- Message content shows "Test user message"
- Input field is cleared after sending

**Pass/Fail**: ___________

### Test 4.2: Input Field Clears After Sending
**Objective**: Verify input clears after successful send

**Prerequisites**: Valid API key configured

**Steps**:
1. Load application
2. Type: "Testing clear"
3. Press Enter
4. Observe input field immediately after pressing Enter

**Expected Results**:
- Input field is empty after message is sent
- Cursor returns to empty input field
- Input field maintains focus

**Pass/Fail**: ___________

### Test 4.3: Auto-Scroll to Latest Message
**Objective**: Verify chat scrolls to show most recent message

**Prerequisites**: Valid API key configured

**Steps**:
1. Load application
2. Send multiple messages (e.g., 5 messages: "Message 1", "Message 2", etc.)
3. Wait for each response
4. Observe scroll position

**Expected Results**:
- Message list scrolls automatically after each new message
- Most recent message is visible at bottom
- No need to manually scroll to see latest message

**Pass/Fail**: ___________

### Test 4.4: Loading Indicator
**Objective**: Verify loading indicator appears while waiting

**Prerequisites**: Valid API key configured

**Steps**:
1. Load application
2. Type: "Tell me a short story"
3. Click Send
4. Immediately observe the UI

**Expected Results**:
- Loading indicator appears immediately after sending
- Loading indicator shows: "Waiting for response..."
- Loading indicator is visible while waiting for API response
- Loading indicator disappears when response arrives
- Send button is disabled while loading

**Pass/Fail**: ___________

### Test 4.5: Assistant Message Display
**Objective**: Verify API responses appear correctly

**Prerequisites**: Valid API key configured

**Steps**:
1. Load application
2. Type: "Hello"
3. Send message and wait for response

**Expected Results**:
- Assistant response appears below user message
- Response has gray background (#e9ecef)
- Response is left-aligned
- Response contains actual text from Claude API
- Response appears in chronological order

**Pass/Fail**: ___________

### Test 4.6: Multiple Messages in Sequence
**Objective**: Verify multiple messages work correctly

**Prerequisites**: Valid API key configured

**Steps**:
1. Load application
2. Send message: "What is 2+2?"
3. Wait for response
4. Send message: "What is 3+3?"
5. Wait for response
6. Send message: "Thank you"
7. Wait for response

**Expected Results**:
- All 3 user messages appear with blue background, right-aligned
- All 3 assistant responses appear with gray background, left-aligned
- Messages appear in chronological order: user1, assistant1, user2, assistant2, user3, assistant3
- No messages are lost or duplicated
- Conversation history is maintained

**Pass/Fail**: ___________

## Test Suite 5: Clear Functionality

### Test 5.1: Clear Button Removes Messages
**Objective**: Verify Clear button removes all messages

**Prerequisites**: Valid API key configured

**Steps**:
1. Load application
2. Send 2-3 messages and receive responses
3. Click "Clear" button
4. Observe message list

**Expected Results**:
- All messages (user and assistant) are removed from display
- Message list is empty
- No error messages appear
- Input field is empty and focused
- Application is ready for new conversation

**Pass/Fail**: ___________

### Test 5.2: Page Reload Clears History
**Objective**: Verify F5 reload clears conversation

**Prerequisites**: Valid API key configured

**Steps**:
1. Load application
2. Send 2-3 messages and receive responses
3. Press F5 to reload the page
4. Wait for page to load
5. Observe message list

**Expected Results**:
- All previous messages are cleared
- Message list is empty after reload
- Application starts fresh
- No conversation history is retained
- Input field is empty and focused

**Pass/Fail**: ___________

## Test Suite 6: Error Handling

### Test 6.1: Empty Input Error
**Objective**: Verify empty input shows error without API call

**Steps**:
1. Load application
2. Open DevTools → Network tab
3. Filter by: api.anthropic.com
4. Leave input field empty
5. Click Send button

**Expected Results**:
- Error message appears: "Please enter a message before sending."
- Error has red/alert styling
- NO network request appears in Network tab
- No API call is made
- Input field remains empty and focused

**Pass/Fail**: ___________

### Test 6.2: Whitespace-Only Input Error
**Objective**: Verify whitespace-only input is treated as empty

**Steps**:
1. Load application
2. Type several spaces in input field
3. Click Send button

**Expected Results**:
- Error message appears: "Please enter a message before sending."
- No API call is made
- Input field is not cleared

**Pass/Fail**: ___________

### Test 6.3: Missing API Key Error
**Objective**: Verify app shows error when API key is missing

**Steps**:
1. Stop dev server
2. Remove or comment out VITE_CLAUDE_API_KEY in .env file
3. Start dev server: `npm run dev`
4. Load application in browser
5. Open DevTools Console

**Expected Results**:
- Application shows fatal error screen
- Error message includes: "Failed to initialize application"
- Error message mentions: "VITE_CLAUDE_API_KEY"
- Console shows error about missing API key
- Input/send controls are not functional

**Pass/Fail**: ___________

## Test Suite 7: API Integration Verification

### Test 7.1: Network Request Inspection
**Objective**: Verify POST request to api.anthropic.com

**Prerequisites**: Valid API key configured

**Steps**:
1. Load application
2. Open DevTools → Network tab
3. Clear network log
4. Type: "Hello"
5. Click Send
6. Find request to api.anthropic.com/v1/messages in Network tab
7. Click on the request to inspect details

**Expected Results**:
- Network tab shows POST request
- Request URL: https://api.anthropic.com/v1/messages
- Request method: POST
- Request completes with status 200 (if API key is valid)

**Pass/Fail**: ___________

### Test 7.2: Authorization Header
**Objective**: Verify Authorization header contains Bearer token

**Prerequisites**: Valid API key configured

**Steps**:
1. Complete Test 7.1 steps
2. In Network tab, select the api.anthropic.com request
3. Click "Headers" sub-tab
4. Scroll to "Request Headers" section
5. Find "Authorization" header

**Expected Results**:
- Authorization header is present
- Header value starts with: "Bearer "
- Header value ends with your API key (e.g., "Bearer sk-ant-...")
- API key is not exposed in other locations

**Pass/Fail**: ___________

### Test 7.3: Request Body Model Field
**Objective**: Verify request body contains correct model

**Prerequisites**: Valid API key configured

**Steps**:
1. Complete Test 7.1 steps
2. In Network tab, select the api.anthropic.com request
3. Click "Payload" or "Request" sub-tab
4. View request body JSON

**Expected Results**:
- Request body is valid JSON
- Body contains: `"model": "claude-3-5-sonnet-20241022"`
- Body contains: `"messages"` array
- Body contains: `"max_tokens": 1024`

**Pass/Fail**: ___________

### Test 7.4: Other Required Headers
**Objective**: Verify all required headers are present

**Prerequisites**: Valid API key configured

**Steps**:
1. Complete Test 7.1 steps
2. In Network tab, select the api.anthropic.com request
3. Click "Headers" sub-tab
4. Review all request headers

**Expected Results**:
- Content-Type: application/json
- anthropic-version: 2023-06-01
- Authorization: Bearer <API_KEY>

**Pass/Fail**: ___________

## Test Suite 8: Responsive Design

### Test 8.1: Desktop Resolution (1920x1080)
**Objective**: Verify application works at 1920x1080

**Steps**:
1. Load application
2. Open DevTools (F12)
3. Click Toggle Device Toolbar (Ctrl+Shift+M / Cmd+Shift+M)
4. Select "Responsive" mode
5. Set dimensions: 1920 x 1080
6. Test sending a message

**Expected Results**:
- All UI elements are visible
- No horizontal scrolling required
- Message list, input, and buttons are properly sized
- Messages are readable and well-formatted
- Send button is visible and clickable
- Application is usable without layout issues

**Pass/Fail**: ___________

### Test 8.2: Tablet Resolution (768x1024)
**Objective**: Verify application works at 768x1024

**Steps**:
1. Load application in responsive mode
2. Set dimensions: 768 x 1024
3. Test sending a message
4. Observe layout and usability

**Expected Results**:
- All UI elements are visible and accessible
- Layout adjusts appropriately for tablet size
- No horizontal scrolling required
- Messages are readable (max-width constraint applies)
- Send button is visible and clickable
- Application is fully usable

**Pass/Fail**: ___________

### Test 8.3: Minimum Resolution (640x480)
**Objective**: Verify application works at 640x480

**Steps**:
1. Load application in responsive mode
2. Set dimensions: 640 x 480
3. Test sending a message
4. Check all controls are accessible

**Expected Results**:
- Application renders at minimum resolution
- All UI elements are visible (may require scrolling)
- Send button is always visible and clickable
- Clear button is visible and clickable
- Input field is usable
- Messages are readable
- Application functions correctly

**Pass/Fail**: ___________

### Test 8.4: Send Button Always Visible
**Objective**: Verify Send button remains visible at all resolutions

**Steps**:
1. Test at multiple resolutions: 640x480, 768x1024, 1920x1080
2. Scroll message list when it has many messages
3. Observe Send button position

**Expected Results**:
- Send button is always visible at all tested resolutions
- Button does not scroll out of view
- Button remains clickable at all times
- Button is part of fixed input area at bottom

**Pass/Fail**: ___________

## Test Suite 9: Edge Cases

### Test 9.1: Invalid API Key
**Objective**: Verify error handling for invalid API key

**Prerequisites**: Set VITE_CLAUDE_API_KEY to invalid value (e.g., "invalid_key")

**Steps**:
1. Update .env with invalid key
2. Restart dev server
3. Load application
4. Type: "Hello"
5. Click Send
6. Observe error message

**Expected Results**:
- Error message appears
- Message indicates authentication failure
- Error mentions API key issue
- No assistant response is added
- Application remains usable for retry

**Pass/Fail**: ___________

### Test 9.2: Network Disconnection
**Objective**: Verify error handling when offline

**Steps**:
1. Load application with valid API key
2. Open DevTools → Network tab
3. Select "Offline" from throttling dropdown
4. Type: "Hello"
5. Click Send
6. Observe error handling

**Expected Results**:
- Error message appears indicating network issue
- Loading indicator disappears
- Send button is re-enabled
- User can retry after reconnecting

**Pass/Fail**: ___________

### Test 9.3: Rapid Message Sending
**Objective**: Verify double-submit prevention

**Prerequisites**: Valid API key configured

**Steps**:
1. Load application
2. Type: "Quick message"
3. Click Send button multiple times rapidly
4. Observe behavior

**Expected Results**:
- Only one message is sent
- Send button is disabled during processing
- No duplicate messages appear
- Second click is ignored

**Pass/Fail**: ___________

## Test Suite 10: Build Verification

### Test 10.1: Production Build Preview
**Objective**: Verify production build works correctly

**Steps**:
1. Run: `npm run build`
2. Run: `npm run preview`
3. Open browser to preview URL (usually http://localhost:4173)
4. Test basic functionality (send message)

**Expected Results**:
- Preview server starts successfully
- Application loads without errors
- All functionality works in production build
- Performance is acceptable

**Pass/Fail**: ___________

### Test 10.2: TypeScript Type Checking
**Objective**: Verify no TypeScript errors

**Steps**:
1. Run: `npm run type-check`
2. Observe console output

**Expected Results**:
- Command completes without errors
- No TypeScript compilation errors reported
- All types are correctly defined and used

**Pass/Fail**: ___________

## Summary

After completing all tests, count the results:

- **Total Tests**: 37
- **Passed**: _____
- **Failed**: _____
- **Skipped**: _____

### Notes and Observations

[Add any additional notes, bugs found, or observations here]

---

## Quick Reference: Common Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run type checking
npm run type-check

# Install dependencies
npm install
```

## Quick Reference: Important Files

- **Configuration**: `.env` (API key)
- **Entry point**: `index.html`
- **Main TypeScript**: `src/main.ts`
- **UI Handlers**: `src/ui/handlers.ts`
- **API Client**: `src/api/client.ts`
- **Types**: `src/types/index.ts`
- **Styles**: `src/styles/main.css`

## Troubleshooting

### Issue: "API key not found" error
**Solution**: Create `.env` file with `VITE_CLAUDE_API_KEY=your-key-here` and restart dev server

### Issue: Port 5173 already in use
**Solution**: Kill process using port 5173 or use: `npm run dev -- --port 5174`

### Issue: Build fails
**Solution**: Remove `node_modules` and `dist` folders, run `npm install`, then `npm run build`

### Issue: TypeScript errors
**Solution**: Run `npm run type-check` to see detailed errors

### Issue: Network request fails (CORS)
**Solution**: Claude API should work from localhost. Check API key and network connection.

---

**Document Version**: 1.0
**Last Updated**: May 2024
**Application Version**: 1.0.0
