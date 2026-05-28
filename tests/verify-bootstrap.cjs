/**
 * Verification script for application bootstrap
 * Tests structural completeness of main.ts
 */

const fs = require('fs');
const path = require('path');

console.log('==========================================');
console.log('Application Bootstrap Verification');
console.log('==========================================\n');

// Read main.ts
const mainPath = path.join(__dirname, '../src/main.ts');
const mainCode = fs.readFileSync(mainPath, 'utf-8');

let passed = 0;
let failed = 0;

function test(name, condition, errorMsg) {
  if (condition) {
    console.log(`✓ ${name}`);
    passed++;
  } else {
    console.error(`✗ ${name}`);
    if (errorMsg) console.error(`  ${errorMsg}`);
    failed++;
  }
}

// Test 1: initializeApp exists and is async
test(
  'initializeApp() is an async function',
  mainCode.includes('async function initializeApp()'),
  'Function not found or not async'
);

// Test 2: initializeApp calls buildClientConfig
test(
  'initializeApp() calls buildClientConfig()',
  mainCode.includes('buildClientConfig()'),
  'buildClientConfig() call not found'
);

// Test 3: initializeApp instantiates ClaudeClient
test(
  'initializeApp() instantiates ClaudeClient',
  mainCode.includes('new ClaudeClient(config)'),
  'ClaudeClient instantiation not found'
);

// Test 4: initializeApp instantiates MessageStore
test(
  'initializeApp() instantiates MessageStore',
  mainCode.includes('new MessageStore()'),
  'MessageStore instantiation not found'
);

// Test 5: initializeApp instantiates UIHandlers
test(
  'initializeApp() instantiates UIHandlers',
  mainCode.includes('new UIHandlers(client, store)'),
  'UIHandlers instantiation not found'
);

// Test 6: initializeApp calls attachEventListeners
test(
  'initializeApp() calls attachEventListeners()',
  mainCode.includes('attachEventListeners(handlers)'),
  'attachEventListeners() call not found'
);

// Test 7: initializeApp logs success message
test(
  'initializeApp() logs "Application initialized successfully"',
  mainCode.includes('Application initialized successfully'),
  'Success log message not found'
);

// Test 8: initializeApp calls displayFatalError on exception
test(
  'initializeApp() calls displayFatalError() on exception',
  mainCode.includes('displayFatalError()') && mainCode.includes('catch'),
  'displayFatalError() not called in catch block'
);

// Test 9: attachEventListeners exists
test(
  'attachEventListeners() function exists',
  mainCode.includes('function attachEventListeners(handlers: UIHandlers)'),
  'attachEventListeners function not found'
);

// Test 10: Send button click handler
test(
  'Attaches click handler to send button',
  mainCode.includes('SEND_BUTTON') &&
  mainCode.includes('addEventListener("click"') &&
  mainCode.includes('handleSendMessage'),
  'Send button handler not properly attached'
);

// Test 11: Clear button click handler
test(
  'Attaches click handler to clear button',
  mainCode.includes('CLEAR_BUTTON') &&
  mainCode.includes('handleClearConversation'),
  'Clear button handler not properly attached'
);

// Test 12: Message input keydown handler
test(
  'Attaches keydown handler to message input',
  mainCode.includes('addEventListener("keydown"') &&
  mainCode.includes('handleInputKeydown'),
  'Keydown handler not properly attached'
);

// Test 13: Message input input handler
test(
  'Attaches input handler to message input',
  mainCode.includes('addEventListener("input"') &&
  mainCode.includes('handleInputChange'),
  'Input handler not properly attached'
);

// Test 14: Focuses input field
test(
  'Focuses input field on startup',
  mainCode.includes('.focus()'),
  'Input field focus call not found'
);

// Test 15: displayFatalError exists
test(
  'displayFatalError() function exists',
  mainCode.includes('function displayFatalError()'),
  'displayFatalError function not found'
);

// Test 16: displayFatalError shows readable error
test(
  'displayFatalError() shows readable error message',
  mainCode.includes('Application Error') || mainCode.includes('Failed to initialize'),
  'Error message not found'
);

// Test 17: displayFatalError mentions VITE_CLAUDE_API_KEY
test(
  'displayFatalError() mentions VITE_CLAUDE_API_KEY',
  mainCode.includes('VITE_CLAUDE_API_KEY'),
  'VITE_CLAUDE_API_KEY not mentioned in error'
);

// Test 18: Application starts automatically
test(
  'Application starts when DOM ready',
  (mainCode.includes('DOMContentLoaded') || mainCode.includes('document.readyState')) &&
  mainCode.includes('initializeApp'),
  'Automatic startup not properly configured'
);

// Test 19: Imports are correct
test(
  'All required imports present',
  mainCode.includes('import { buildClientConfig }') &&
  mainCode.includes('import { ClaudeClient }') &&
  mainCode.includes('import { MessageStore }') &&
  mainCode.includes('import { UIHandlers }') &&
  mainCode.includes('import { DOM_SELECTORS }'),
  'Some imports are missing'
);

console.log('\n==========================================');
console.log('Test Results:');
console.log(`  Passed: ${passed}`);
console.log(`  Failed: ${failed}`);
console.log(`  Total:  ${passed + failed}`);
console.log('==========================================');

if (failed === 0) {
  console.log('\n✓ All structural tests passed!');
  console.log('\nManual browser testing instructions:');
  console.log('1. Run: npm run dev');
  console.log('2. Open browser DevTools console');
  console.log('3. Verify "Application initialized successfully" message appears');
  console.log('4. Check that input field is focused (can type immediately)');
  console.log('5. Click send button (should be functional)');
  console.log('6. Type in input and press Enter (should send)');
  console.log('7. Test error: remove VITE_CLAUDE_API_KEY from .env');
  console.log('   - Restart dev server');
  console.log('   - Verify fatal error message displays with API key hint');
  process.exit(0);
} else {
  console.error('\n✗ Some tests failed!');
  process.exit(1);
}
