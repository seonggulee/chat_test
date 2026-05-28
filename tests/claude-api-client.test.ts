/**
 * Test harness for ClaudeClient implementation
 * Tests all acceptance criteria including request formatting, response parsing, and error categorization
 *
 * Run with: npm run test:client
 * Or manually: node --loader ts-node/esm tests/claude-api-client.test.ts
 */

import { ClaudeClient } from '../src/api/client.js';
import type { ClientConfig, AppError } from '../src/types/index.js';

// Test configuration
const MOCK_API_KEY = 'sk-ant-test-key-12345';
const MOCK_MODEL = 'claude-3-5-sonnet-20241022';

// Track test results
let passed = 0;
let failed = 0;
const failures: string[] = [];

function assert(condition: boolean, message: string) {
  if (condition) {
    passed++;
    console.log(`✓ ${message}`);
  } else {
    failed++;
    failures.push(message);
    console.error(`✗ ${message}`);
  }
}

function assertThrows(fn: () => any, message: string) {
  try {
    fn();
    failed++;
    failures.push(message);
    console.error(`✗ ${message} (expected error but none was thrown)`);
  } catch (error) {
    passed++;
    console.log(`✓ ${message}`);
  }
}

async function assertThrowsAsync(fn: () => Promise<any>, expectedType: string, message: string) {
  try {
    await fn();
    failed++;
    failures.push(message);
    console.error(`✗ ${message} (expected error but none was thrown)`);
  } catch (error: any) {
    if (error.type === expectedType) {
      passed++;
      console.log(`✓ ${message}`);
    } else {
      failed++;
      failures.push(message);
      console.error(`✗ ${message} (got error type: ${error.type}, expected: ${expectedType})`);
    }
  }
}

// Mock fetch for testing
class FetchMock {
  public lastRequest: { url: string; options: any } | null = null;
  private mockResponse: any = null;
  private mockError: any = null;

  reset() {
    this.lastRequest = null;
    this.mockResponse = null;
    this.mockError = null;
  }

  setMockResponse(response: any) {
    this.mockResponse = response;
    this.mockError = null;
  }

  setMockError(error: any) {
    this.mockError = error;
    this.mockResponse = null;
  }

  async fetch(url: string, options: any): Promise<Response> {
    this.lastRequest = { url, options };

    if (this.mockError) {
      throw this.mockError;
    }

    if (this.mockResponse) {
      return this.mockResponse as Response;
    }

    // Default mock response
    return {
      ok: true,
      status: 200,
      json: async () => ({
        id: 'msg_test',
        type: 'message',
        role: 'assistant',
        content: [{ type: 'text', text: 'Hello!' }],
        model: MOCK_MODEL,
        stop_reason: 'end_turn',
        usage: { input_tokens: 10, output_tokens: 5 }
      })
    } as Response;
  }
}

const fetchMock = new FetchMock();
global.fetch = fetchMock.fetch.bind(fetchMock) as any;

console.log('\n=== Testing ClaudeClient Implementation ===\n');

// Test 1: Constructor validation
console.log('--- Test Group 1: Constructor ---');
try {
  const config: ClientConfig = {
    apiKey: MOCK_API_KEY,
    model: MOCK_MODEL,
    maxTokens: 1024
  };
  const client = new ClaudeClient(config);
  assert(true, 'Constructor accepts ClientConfig with apiKey, model, maxTokens');
} catch (error) {
  assert(false, 'Constructor accepts ClientConfig with apiKey, model, maxTokens');
}

assertThrows(
  () => new ClaudeClient({ apiKey: '', model: MOCK_MODEL }),
  'Constructor throws error when apiKey is empty'
);

// Test 2: Request formatting
console.log('\n--- Test Group 2: Request Formatting ---');
(async () => {
  try {
    fetchMock.reset();
    const client = new ClaudeClient({
      apiKey: MOCK_API_KEY,
      model: MOCK_MODEL,
      maxTokens: 1024
    });

    const testMessages = [
      { role: 'user' as const, content: 'Hello' }
    ];

    await client.sendMessage(testMessages);

    // Verify request was made
    assert(fetchMock.lastRequest !== null, 'sendMessage() makes HTTP request');

    if (fetchMock.lastRequest) {
      // Verify URL
      assert(
        fetchMock.lastRequest.url === 'https://api.anthropic.com/v1/messages',
        'Request sent to correct API endpoint (https://api.anthropic.com/v1/messages)'
      );

      // Verify method
      const options = fetchMock.lastRequest.options;
      assert(
        options.method === 'POST',
        'Request uses POST method'
      );

      // Verify Authorization header
      const authHeader = options.headers.Authorization;
      assert(
        authHeader === `Bearer ${MOCK_API_KEY}`,
        `Request includes Authorization header with 'Bearer <API_KEY>' format`
      );

      // Verify anthropic-version header
      const versionHeader = options.headers['anthropic-version'];
      assert(
        versionHeader === '2023-06-01',
        "Request includes anthropic-version header '2023-06-01'"
      );

      // Verify request body structure
      const body = JSON.parse(options.body);
      assert(
        body.model === MOCK_MODEL,
        'Request body includes model field'
      );
      assert(
        Array.isArray(body.messages),
        'Request body includes messages array'
      );
      assert(
        body.max_tokens === 1024,
        'Request body includes max_tokens field'
      );

      // Verify AbortController signal present
      assert(
        options.signal !== undefined,
        'Request includes AbortController signal for timeout'
      );
    }

  } catch (error) {
    console.error('Error in request formatting test:', error);
  }
})();

// Test 3: Response parsing - valid response
console.log('\n--- Test Group 3: Response Parsing ---');
setTimeout(async () => {
  try {
    fetchMock.reset();
    fetchMock.setMockResponse({
      ok: true,
      status: 200,
      json: async () => ({
        id: 'msg_test',
        type: 'message',
        role: 'assistant',
        content: [{ type: 'text', text: 'Test response text' }],
        model: MOCK_MODEL,
        stop_reason: 'end_turn',
        usage: { input_tokens: 10, output_tokens: 5 }
      })
    });

    const client = new ClaudeClient({
      apiKey: MOCK_API_KEY,
      model: MOCK_MODEL
    });

    const result = await client.sendMessage([{ role: 'user', content: 'Hi' }]);
    assert(
      result === 'Test response text',
      'parseResponse() extracts text from response.content[0].text'
    );
    assert(
      typeof result === 'string',
      'sendMessage() returns Promise<string>'
    );

  } catch (error) {
    console.error('Error in response parsing test:', error);
  }

  // Test invalid response structures
  setTimeout(async () => {
    // Test: missing content
    try {
      fetchMock.reset();
      fetchMock.setMockResponse({
        ok: true,
        status: 200,
        json: async () => ({
          id: 'msg_test',
          type: 'message',
          role: 'assistant',
          model: MOCK_MODEL
        })
      });

      const client = new ClaudeClient({ apiKey: MOCK_API_KEY, model: MOCK_MODEL });
      await assertThrowsAsync(
        () => client.sendMessage([{ role: 'user', content: 'Hi' }]),
        'parsing',
        'parseResponse() throws parsing error if response structure invalid (missing content)'
      );
    } catch (error) {
      console.error('Error testing invalid response:', error);
    }

    // Test: empty content array
    setTimeout(async () => {
      try {
        fetchMock.reset();
        fetchMock.setMockResponse({
          ok: true,
          status: 200,
          json: async () => ({
            id: 'msg_test',
            type: 'message',
            role: 'assistant',
            content: [],
            model: MOCK_MODEL
          })
        });

        const client = new ClaudeClient({ apiKey: MOCK_API_KEY, model: MOCK_MODEL });
        await assertThrowsAsync(
          () => client.sendMessage([{ role: 'user', content: 'Hi' }]),
          'parsing',
          'parseResponse() throws parsing error if content array is empty'
        );
      } catch (error) {
        console.error('Error testing empty content:', error);
      }

      // Test: missing text field
      setTimeout(async () => {
        try {
          fetchMock.reset();
          fetchMock.setMockResponse({
            ok: true,
            status: 200,
            json: async () => ({
              id: 'msg_test',
              type: 'message',
              role: 'assistant',
              content: [{ type: 'text' }],
              model: MOCK_MODEL
            })
          });

          const client = new ClaudeClient({ apiKey: MOCK_API_KEY, model: MOCK_MODEL });
          await assertThrowsAsync(
            () => client.sendMessage([{ role: 'user', content: 'Hi' }]),
            'parsing',
            'parseResponse() throws parsing error if text field is missing'
          );
        } catch (error) {
          console.error('Error testing missing text:', error);
        }

        // Continue with error categorization tests
        runErrorCategorizationTests();
      }, 100);
    }, 100);
  }, 100);
}, 100);

// Test 4: Error categorization
function runErrorCategorizationTests() {
  console.log('\n--- Test Group 4: Error Categorization ---');

  setTimeout(async () => {
    // Test 401 -> authentication
    try {
      fetchMock.reset();
      fetchMock.setMockResponse({
        ok: false,
        status: 401,
        text: async () => 'Unauthorized'
      });

      const client = new ClaudeClient({ apiKey: MOCK_API_KEY, model: MOCK_MODEL });
      await assertThrowsAsync(
        () => client.sendMessage([{ role: 'user', content: 'Hi' }]),
        'authentication',
        'categorizeError() maps 401 to authentication type'
      );
    } catch (error) {
      console.error('Error testing 401:', error);
    }

    // Test 403 -> authentication
    setTimeout(async () => {
      try {
        fetchMock.reset();
        fetchMock.setMockResponse({
          ok: false,
          status: 403,
          text: async () => 'Forbidden'
        });

        const client = new ClaudeClient({ apiKey: MOCK_API_KEY, model: MOCK_MODEL });
        await assertThrowsAsync(
          () => client.sendMessage([{ role: 'user', content: 'Hi' }]),
          'authentication',
          'categorizeError() maps 403 to authentication type'
        );
      } catch (error) {
        console.error('Error testing 403:', error);
      }

      // Test 429 -> rate_limit
      setTimeout(async () => {
        try {
          fetchMock.reset();
          fetchMock.setMockResponse({
            ok: false,
            status: 429,
            text: async () => 'Rate limited'
          });

          const client = new ClaudeClient({ apiKey: MOCK_API_KEY, model: MOCK_MODEL });
          await assertThrowsAsync(
            () => client.sendMessage([{ role: 'user', content: 'Hi' }]),
            'rate_limit',
            'categorizeError() maps 429 to rate_limit type'
          );
        } catch (error) {
          console.error('Error testing 429:', error);
        }

        // Test 500 -> server
        setTimeout(async () => {
          try {
            fetchMock.reset();
            fetchMock.setMockResponse({
              ok: false,
              status: 500,
              text: async () => 'Internal server error'
            });

            const client = new ClaudeClient({ apiKey: MOCK_API_KEY, model: MOCK_MODEL });
            await assertThrowsAsync(
              () => client.sendMessage([{ role: 'user', content: 'Hi' }]),
              'server',
              'categorizeError() maps 500 to server type'
            );
          } catch (error) {
            console.error('Error testing 500:', error);
          }

          // Test 503 -> server
          setTimeout(async () => {
            try {
              fetchMock.reset();
              fetchMock.setMockResponse({
                ok: false,
                status: 503,
                text: async () => 'Service unavailable'
              });

              const client = new ClaudeClient({ apiKey: MOCK_API_KEY, model: MOCK_MODEL });
              await assertThrowsAsync(
                () => client.sendMessage([{ role: 'user', content: 'Hi' }]),
                'server',
                'categorizeError() maps 5xx to server type'
              );
            } catch (error) {
              console.error('Error testing 503:', error);
            }

            // Test network error -> network
            setTimeout(async () => {
              try {
                fetchMock.reset();
                fetchMock.setMockError(new TypeError('fetch failed'));

                const client = new ClaudeClient({ apiKey: MOCK_API_KEY, model: MOCK_MODEL });
                await assertThrowsAsync(
                  () => client.sendMessage([{ role: 'user', content: 'Hi' }]),
                  'network',
                  'categorizeError() maps fetch errors to network type'
                );
              } catch (error) {
                console.error('Error testing network error:', error);
              }

              // Test that sendMessage throws AppError
              setTimeout(async () => {
                try {
                  fetchMock.reset();
                  fetchMock.setMockResponse({
                    ok: false,
                    status: 500,
                    text: async () => 'Error'
                  });

                  const client = new ClaudeClient({ apiKey: MOCK_API_KEY, model: MOCK_MODEL });
                  try {
                    await client.sendMessage([{ role: 'user', content: 'Hi' }]);
                    assert(false, 'sendMessage() throws AppError on failure');
                  } catch (error: any) {
                    assert(
                      error.type && error.message,
                      'sendMessage() throws AppError with type and message on failure'
                    );
                  }
                } catch (error) {
                  console.error('Error testing AppError:', error);
                }

                // Print summary after all tests
                setTimeout(() => {
                  console.log('\n=== Test Summary ===');
                  console.log(`Passed: ${passed}`);
                  console.log(`Failed: ${failed}`);

                  if (failed > 0) {
                    console.log('\nFailed tests:');
                    failures.forEach(f => console.log(`  - ${f}`));
                    process.exit(1);
                  } else {
                    console.log('\n✓ All tests passed!');
                    process.exit(0);
                  }
                }, 200);
              }, 100);
            }, 100);
          }, 100);
        }, 100);
      }, 100);
    }, 100);
  }, 100);
}
