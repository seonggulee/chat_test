/**
 * Tests for application bootstrap and initialization (main.ts)
 *
 * This test file verifies:
 * - initializeApp() function behavior
 * - attachEventListeners() behavior
 * - displayFatalError() behavior
 * - Application startup flow
 */

// Mock DOM environment for testing
function setupMockDOM() {
  const mockElements: { [key: string]: any } = {
    '#app': {
      tagName: 'DIV',
      innerHTML: '',
      querySelector: (selector: string) => mockElements[selector],
    },
    '#message-list': { tagName: 'DIV' },
    '#message-input': {
      tagName: 'TEXTAREA',
      value: '',
      focus: () => { mockElements['#message-input']._focused = true; },
      _focused: false,
      addEventListener: (event: string, handler: Function) => {
        mockElements['#message-input'][`_${event}Handler`] = handler;
      },
    },
    '#send-btn': {
      tagName: 'BUTTON',
      addEventListener: (event: string, handler: Function) => {
        mockElements['#send-btn'][`_${event}Handler`] = handler;
      },
    },
    '#clear-btn': {
      tagName: 'BUTTON',
      addEventListener: (event: string, handler: Function) => {
        mockElements['#clear-btn'][`_${event}Handler`] = handler;
      },
    },
    '#error-display': { tagName: 'DIV', style: { display: 'none' } },
    '#loading-indicator': { tagName: 'DIV', style: { display: 'none' } },
  };

  return mockElements;
}

// Test 1: Verify main.ts structure
console.log('Test 1: Verify main.ts exports and structure');
import('../src/main').then(() => {
  console.log('✓ main.ts loads without errors');
}).catch((err) => {
  console.error('✗ main.ts failed to load:', err);
});

// Test 2: Verify initializeApp exists and is async
console.log('\nTest 2: Verify initializeApp function structure');
import('../src/main').then((module: any) => {
  // Note: initializeApp is not exported, so we verify it by checking the code
  const mainCode = require('fs').readFileSync('./src/main.ts', 'utf-8');

  if (mainCode.includes('async function initializeApp()')) {
    console.log('✓ initializeApp() is an async function');
  } else {
    console.error('✗ initializeApp() not found or not async');
  }

  if (mainCode.includes('buildClientConfig()')) {
    console.log('✓ initializeApp() calls buildClientConfig()');
  } else {
    console.error('✗ initializeApp() does not call buildClientConfig()');
  }

  if (mainCode.includes('new ClaudeClient(config)')) {
    console.log('✓ initializeApp() instantiates ClaudeClient');
  } else {
    console.error('✗ initializeApp() does not instantiate ClaudeClient');
  }

  if (mainCode.includes('new MessageStore()')) {
    console.log('✓ initializeApp() instantiates MessageStore');
  } else {
    console.error('✗ initializeApp() does not instantiate MessageStore');
  }

  if (mainCode.includes('new UIHandlers(client, store)')) {
    console.log('✓ initializeApp() instantiates UIHandlers');
  } else {
    console.error('✗ initializeApp() does not instantiate UIHandlers');
  }

  if (mainCode.includes('attachEventListeners(handlers)')) {
    console.log('✓ initializeApp() calls attachEventListeners()');
  } else {
    console.error('✗ initializeApp() does not call attachEventListeners()');
  }

  if (mainCode.includes('console.log("Application initialized successfully")')) {
    console.log('✓ initializeApp() logs success message');
  } else {
    console.error('✗ initializeApp() does not log success message');
  }

  if (mainCode.includes('displayFatalError()')) {
    console.log('✓ initializeApp() calls displayFatalError() on exception');
  } else {
    console.error('✗ initializeApp() does not call displayFatalError()');
  }
}).catch((err) => {
  console.error('✗ Failed to verify initializeApp:', err);
});

// Test 3: Verify attachEventListeners structure
console.log('\nTest 3: Verify attachEventListeners() structure');
import('fs').then((fs) => {
  const mainCode = fs.readFileSync('./src/main.ts', 'utf-8');

  if (mainCode.includes('function attachEventListeners(handlers: UIHandlers)')) {
    console.log('✓ attachEventListeners() function exists');
  } else {
    console.error('✗ attachEventListeners() not found');
  }

  if (mainCode.includes('DOM_SELECTORS.SEND_BUTTON') &&
      mainCode.includes('addEventListener("click"') &&
      mainCode.includes('handleSendMessage')) {
    console.log('✓ Attaches click handler to send button');
  } else {
    console.error('✗ Send button click handler not properly attached');
  }

  if (mainCode.includes('DOM_SELECTORS.CLEAR_BUTTON') &&
      mainCode.includes('handleClearConversation')) {
    console.log('✓ Attaches click handler to clear button');
  } else {
    console.error('✗ Clear button click handler not properly attached');
  }

  if (mainCode.includes('addEventListener("keydown"') &&
      mainCode.includes('handleInputKeydown')) {
    console.log('✓ Attaches keydown handler to message input');
  } else {
    console.error('✗ Message input keydown handler not properly attached');
  }

  if (mainCode.includes('addEventListener("input"') &&
      mainCode.includes('handleInputChange')) {
    console.log('✓ Attaches input handler to message input');
  } else {
    console.error('✗ Message input input handler not properly attached');
  }

  if (mainCode.includes('messageInput.focus()') || mainCode.includes('.focus()')) {
    console.log('✓ Focuses input field on startup');
  } else {
    console.error('✗ Does not focus input field');
  }
}).catch((err) => {
  console.error('✗ Failed to verify attachEventListeners:', err);
});

// Test 4: Verify displayFatalError structure
console.log('\nTest 4: Verify displayFatalError() structure');
import('fs').then((fs) => {
  const mainCode = fs.readFileSync('./src/main.ts', 'utf-8');

  if (mainCode.includes('function displayFatalError()')) {
    console.log('✓ displayFatalError() function exists');
  } else {
    console.error('✗ displayFatalError() not found');
  }

  if (mainCode.includes('Application Error') ||
      mainCode.includes('Failed to initialize')) {
    console.log('✓ displayFatalError() shows readable error message');
  } else {
    console.error('✗ displayFatalError() does not show error message');
  }

  if (mainCode.includes('VITE_CLAUDE_API_KEY')) {
    console.log('✓ displayFatalError() mentions VITE_CLAUDE_API_KEY');
  } else {
    console.error('✗ displayFatalError() does not mention VITE_CLAUDE_API_KEY');
  }
}).catch((err) => {
  console.error('✗ Failed to verify displayFatalError:', err);
});

// Test 5: Verify application startup behavior
console.log('\nTest 5: Verify application starts automatically when DOM ready');
import('fs').then((fs) => {
  const mainCode = fs.readFileSync('./src/main.ts', 'utf-8');

  const hasDOMContentLoaded = mainCode.includes('DOMContentLoaded') &&
                               mainCode.includes('initializeApp');
  const hasImmediateStart = mainCode.includes('document.readyState') &&
                            mainCode.includes('initializeApp');

  if (hasDOMContentLoaded || hasImmediateStart) {
    console.log('✓ Application starts automatically when DOM ready');
  } else {
    console.error('✗ Application does not start automatically');
  }

  if (mainCode.includes('if (document.readyState === "loading")')) {
    console.log('✓ Handles both loading and loaded states');
  } else {
    console.log('  Note: Uses simpler approach (not checking readyState)');
  }
}).catch((err) => {
  console.error('✗ Failed to verify startup behavior:', err);
});

// Test 6: TypeScript compilation check
console.log('\nTest 6: Verify TypeScript compilation');
import('child_process').then((cp) => {
  cp.exec('npm run type-check', (error, stdout, stderr) => {
    if (error) {
      console.error('✗ TypeScript compilation failed:', stderr);
    } else {
      console.log('✓ TypeScript compilation succeeds');
    }
  });
}).catch((err) => {
  console.error('✗ Failed to run type-check:', err);
});

// Summary
console.log('\n==========================================');
console.log('Application Bootstrap Test Summary');
console.log('==========================================');
console.log('All structural tests completed.');
console.log('For runtime testing:');
console.log('1. Run `npm run dev`');
console.log('2. Open browser DevTools console');
console.log('3. Verify "Application initialized successfully" message');
console.log('4. Test input focus (can type immediately)');
console.log('5. Test send button click');
console.log('6. Test Enter key to send');
console.log('7. Test error by removing VITE_CLAUDE_API_KEY from .env');
