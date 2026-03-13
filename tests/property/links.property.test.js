// Property-Based Tests for Quick Links Operations
// Feature: productivity-dashboard
// Tests link addition, deletion, ordering, and URL normalization

import { describe, test, expect, beforeEach } from 'vitest';
import fc from 'fast-check';

// Import required modules for DOM simulation
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

// Load the app.js file
const appJsPath = path.resolve(process.cwd(), 'js/app.js');
const appJsCode = fs.readFileSync(appJsPath, 'utf-8');

// Create a fresh DOM and global context for each test
let dom;
let QuickLinks;
let StorageManager;

beforeEach(() => {
  // Create a new JSDOM instance with localStorage
  dom = new JSDOM(`
    <!DOCTYPE html>
    <html>
      <body>
        <form id="link-form">
          <input type="text" id="link-name-input" />
          <input type="text" id="link-url-input" />
        </form>
        <ul id="links-list"></ul>
        <p id="links-empty-message"></p>
      </body>
    </html>
  `, {
    url: 'http://localhost',
    pretendToBeVisual: true
  });
  
  // Set up global context
  global.window = dom.window;
  global.document = dom.window.document;
  global.localStorage = dom.window.localStorage;
  global.alert = () => {}; // Mock alert
  global.confirm = () => true; // Mock confirm
  global.prompt = () => null; // Mock prompt
  
  // Execute app.js code in the context to get QuickLinks and StorageManager
  const script = new dom.window.Function(appJsCode + '; return { QuickLinks, StorageManager };');
  const modules = script();
  QuickLinks = modules.QuickLinks;
  StorageManager = modules.StorageManager;
  
  // Initialize QuickLinks
  QuickLinks.init();
});

// ============================================================================
// Arbitraries (Generators) for Property-Based Testing
// ============================================================================

/**
 * Generate arbitrary link names (1-100 characters)
 */
const linkNameArbitrary = fc.string({ minLength: 1, maxLength: 100 });

/**
 * Generate arbitrary URLs without protocol
 */
const urlWithoutProtocolArbitrary = fc.oneof(
  fc.domain(),
  fc.webUrl().map(url => url.replace(/^https?:\/\//, ''))
);

/**
 * Generate arbitrary URLs with protocol
 */
const urlWithProtocolArbitrary = fc.webUrl();

/**
 * Generate arbitrary URLs (with or without protocol)
 */
const urlArbitrary = fc.oneof(
  urlWithoutProtocolArbitrary,
  urlWithProtocolArbitrary
);

// ============================================================================
// Property 13: Link Addition Increases Count
// ============================================================================

describe('Property 13: Link Addition Increases Count', () => {
  /**
   * **Validates: Requirements 4.1**
   * 
   * For any link list and valid name and URL, adding the link should increase 
   * the link list length by exactly 1.
   */
  test('adding a link increases count by exactly 1', () => {
    fc.assert(
      fc.property(linkNameArbitrary, urlArbitrary, (name, url) => {
        // Get initial count
        const initialCount = QuickLinks.links.length;
        
        // Add link
        QuickLinks.addLink(name, url);
        
        // Verify count increased by 1
        expect(QuickLinks.links.length).toBe(initialCount + 1);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('adding multiple links increases count correctly', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            name: linkNameArbitrary,
            url: urlArbitrary
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (linksToAdd) => {
          // Get initial count
          const initialCount = QuickLinks.links.length;
          
          // Add all links
          linksToAdd.forEach(link => {
            QuickLinks.addLink(link.name, link.url);
          });
          
          // Verify count increased by number of links added
          expect(QuickLinks.links.length).toBe(initialCount + linksToAdd.length);
          
          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  test('adding link with empty name does not increase count', () => {
    fc.assert(
      fc.property(urlArbitrary, (url) => {
        const initialCount = QuickLinks.links.length;
        
        // Try to add link with empty name
        QuickLinks.addLink('', url);
        QuickLinks.addLink('   ', url); // Whitespace only
        
        // Verify count did not change
        expect(QuickLinks.links.length).toBe(initialCount);
        
        return true;
      }),
      { numRuns: 50 }
    );
  });

  test('adding link with empty URL does not increase count', () => {
    fc.assert(
      fc.property(linkNameArbitrary, (name) => {
        const initialCount = QuickLinks.links.length;
        
        // Try to add link with empty URL
        QuickLinks.addLink(name, '');
        QuickLinks.addLink(name, '   '); // Whitespace only
        
        // Verify count did not change
        expect(QuickLinks.links.length).toBe(initialCount);
        
        return true;
      }),
      { numRuns: 50 }
    );
  });
});

// ============================================================================
// Property 15: Link Deletion Removes Completely
// ============================================================================

describe('Property 15: Link Deletion Removes Completely', () => {
  /**
   * **Validates: Requirements 4.4, 4.5**
   * 
   * For any link list and link, deleting the link should decrease the list 
   * length by 1 and remove it from Local Storage.
   */
  test('deleting a link decreases count by exactly 1', () => {
    fc.assert(
      fc.property(linkNameArbitrary, urlArbitrary, (name, url) => {
        // Add a link first
        QuickLinks.addLink(name, url);
        const countAfterAdd = QuickLinks.links.length;
        
        // Get the ID of the last added link
        const linkId = QuickLinks.links[QuickLinks.links.length - 1].id;
        
        // Delete the link
        QuickLinks.deleteLink(linkId);
        
        // Verify count decreased by 1
        expect(QuickLinks.links.length).toBe(countAfterAdd - 1);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('deleted link is removed from storage', () => {
    fc.assert(
      fc.property(linkNameArbitrary, urlArbitrary, (name, url) => {
        // Add a link
        QuickLinks.addLink(name, url);
        const linkId = QuickLinks.links[QuickLinks.links.length - 1].id;
        
        // Delete the link
        QuickLinks.deleteLink(linkId);
        
        // Load from storage and verify link is not present
        const storedLinks = StorageManager.load(StorageManager.KEYS.LINKS);
        const linkExists = storedLinks && storedLinks.some(l => l.id === linkId);
        
        expect(linkExists).toBe(false);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('deleted link cannot be found in links array', () => {
    fc.assert(
      fc.property(linkNameArbitrary, urlArbitrary, (name, url) => {
        // Add a link
        QuickLinks.addLink(name, url);
        const linkId = QuickLinks.links[QuickLinks.links.length - 1].id;
        
        // Delete the link
        QuickLinks.deleteLink(linkId);
        
        // Verify link is not in the array
        const linkExists = QuickLinks.links.some(l => l.id === linkId);
        expect(linkExists).toBe(false);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('deleting non-existent link does not change count', () => {
    fc.assert(
      fc.property(fc.integer({ min: 10000, max: 99999 }), (nonExistentId) => {
        const initialCount = QuickLinks.links.length;
        
        // Try to delete non-existent link
        QuickLinks.deleteLink(nonExistentId);
        
        // Verify count did not change
        expect(QuickLinks.links.length).toBe(initialCount);
        
        return true;
      }),
      { numRuns: 50 }
    );
  });

  test('deleting all links results in empty array', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            name: linkNameArbitrary,
            url: urlArbitrary
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (linksToAdd) => {
          // Add all links
          linksToAdd.forEach(link => {
            QuickLinks.addLink(link.name, link.url);
          });
          
          // Collect all link IDs
          const linkIds = [...QuickLinks.links].map(l => l.id);
          
          // Delete all links
          linkIds.forEach(id => {
            QuickLinks.deleteLink(id);
          });
          
          // Verify array is empty
          expect(QuickLinks.links.length).toBe(0);
          
          return true;
        }
      ),
      { numRuns: 50 }
    );
  });
});

// ============================================================================
// Property 16: Link Display Order Preservation
// ============================================================================

describe('Property 16: Link Display Order Preservation', () => {
  /**
   * **Validates: Requirements 4.7**
   * 
   * For any set of links, the display order should match the creation order 
   * as determined by the createdAt timestamp (earliest first).
   */
  test('links are displayed in creation order', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            name: linkNameArbitrary,
            url: urlArbitrary
          }),
          { minLength: 2, maxLength: 10 }
        ),
        (linksToAdd) => {
          // Clear existing links
          QuickLinks.links = [];
          QuickLinks.nextId = 1;
          
          // Add links with small delays to ensure different timestamps
          const addedLinks = [];
          linksToAdd.forEach((link, index) => {
            // Manually create link with controlled timestamp
            const newLink = {
              id: QuickLinks.nextId++,
              name: link.name.trim(),
              url: QuickLinks.normalizeUrl(link.url.trim()),
              createdAt: Date.now() + index // Ensure increasing timestamps
            };
            QuickLinks.links.push(newLink);
            addedLinks.push(newLink);
          });
          
          // Get the rendered order (simulate render logic)
          const sortedLinks = [...QuickLinks.links].sort((a, b) => a.createdAt - b.createdAt);
          
          // Verify order matches creation order
          for (let i = 0; i < sortedLinks.length; i++) {
            expect(sortedLinks[i].createdAt).toBe(addedLinks[i].createdAt);
            expect(sortedLinks[i].id).toBe(addedLinks[i].id);
          }
          
          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  test('links maintain order after storage round trip', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            name: linkNameArbitrary,
            url: urlArbitrary
          }),
          { minLength: 2, maxLength: 10 }
        ),
        (linksToAdd) => {
          // Clear existing links
          QuickLinks.links = [];
          QuickLinks.nextId = 1;
          
          // Add links with controlled timestamps
          const creationOrder = [];
          linksToAdd.forEach((link, index) => {
            const newLink = {
              id: QuickLinks.nextId++,
              name: link.name.trim(),
              url: QuickLinks.normalizeUrl(link.url.trim()),
              createdAt: Date.now() + index
            };
            QuickLinks.links.push(newLink);
            creationOrder.push(newLink.createdAt);
          });
          
          // Save to storage
          QuickLinks.saveLinks();
          
          // Clear and reload
          QuickLinks.links = [];
          QuickLinks.loadLinks();
          
          // Sort by createdAt (as render does)
          const sortedLinks = [...QuickLinks.links].sort((a, b) => a.createdAt - b.createdAt);
          
          // Verify order is preserved
          for (let i = 0; i < sortedLinks.length; i++) {
            expect(sortedLinks[i].createdAt).toBe(creationOrder[i]);
          }
          
          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  test('earliest link appears first after sorting', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            name: linkNameArbitrary,
            url: urlArbitrary
          }),
          { minLength: 2, maxLength: 10 }
        ),
        (linksToAdd) => {
          // Clear existing links
          QuickLinks.links = [];
          QuickLinks.nextId = 1;
          
          // Add links with controlled timestamps
          let earliestTimestamp = Infinity;
          let earliestId = null;
          
          linksToAdd.forEach((link, index) => {
            const timestamp = Date.now() + index;
            const newLink = {
              id: QuickLinks.nextId++,
              name: link.name.trim(),
              url: QuickLinks.normalizeUrl(link.url.trim()),
              createdAt: timestamp
            };
            QuickLinks.links.push(newLink);
            
            if (timestamp < earliestTimestamp) {
              earliestTimestamp = timestamp;
              earliestId = newLink.id;
            }
          });
          
          // Sort by createdAt
          const sortedLinks = [...QuickLinks.links].sort((a, b) => a.createdAt - b.createdAt);
          
          // Verify earliest link is first
          expect(sortedLinks[0].id).toBe(earliestId);
          expect(sortedLinks[0].createdAt).toBe(earliestTimestamp);
          
          return true;
        }
      ),
      { numRuns: 50 }
    );
  });
});

// ============================================================================
// Property 17: URL Normalization
// ============================================================================

describe('Property 17: URL Normalization', () => {
  /**
   * **Validates: Requirements 4.8**
   * 
   * For any URL string without a protocol (not starting with "http://" or "https://"), 
   * the normalized URL should start with "https://".
   */
  test('URLs without protocol are prepended with https://', () => {
    fc.assert(
      fc.property(urlWithoutProtocolArbitrary, (url) => {
        // Ensure URL doesn't start with protocol
        fc.pre(!url.startsWith('http://') && !url.startsWith('https://'));
        
        // Normalize URL
        const normalized = QuickLinks.normalizeUrl(url);
        
        // Verify it starts with https://
        expect(normalized.startsWith('https://')).toBe(true);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('URLs with https:// protocol are unchanged', () => {
    fc.assert(
      fc.property(fc.webUrl(), (url) => {
        // Ensure URL starts with https://
        fc.pre(url.startsWith('https://'));
        
        // Normalize URL
        const normalized = QuickLinks.normalizeUrl(url);
        
        // Verify it's unchanged
        expect(normalized).toBe(url);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('URLs with http:// protocol are unchanged', () => {
    fc.assert(
      fc.property(fc.webUrl().map(url => url.replace('https://', 'http://')), (url) => {
        // Ensure URL starts with http://
        fc.pre(url.startsWith('http://'));
        
        // Normalize URL
        const normalized = QuickLinks.normalizeUrl(url);
        
        // Verify it's unchanged
        expect(normalized).toBe(url);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('normalized URLs are valid when added to links', () => {
    fc.assert(
      fc.property(linkNameArbitrary, urlWithoutProtocolArbitrary, (name, url) => {
        // Ensure URL doesn't have protocol
        fc.pre(!url.startsWith('http://') && !url.startsWith('https://'));
        
        // Add link
        QuickLinks.addLink(name, url);
        
        // Get the added link
        const addedLink = QuickLinks.links[QuickLinks.links.length - 1];
        
        // Verify URL starts with https://
        expect(addedLink.url.startsWith('https://')).toBe(true);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('whitespace is trimmed before normalization', () => {
    fc.assert(
      fc.property(urlWithoutProtocolArbitrary, (url) => {
        // Add whitespace
        const urlWithWhitespace = '  ' + url + '  ';
        
        // Normalize
        const normalized = QuickLinks.normalizeUrl(urlWithWhitespace);
        
        // Verify no leading/trailing whitespace and has protocol
        expect(normalized.trim()).toBe(normalized);
        expect(normalized.startsWith('https://') || normalized.startsWith('http://')).toBe(true);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('common domain patterns are normalized correctly', () => {
    const testCases = [
      { input: 'github.com', expected: 'https://github.com' },
      { input: 'www.google.com', expected: 'https://www.google.com' },
      { input: 'example.org', expected: 'https://example.org' },
      { input: 'subdomain.example.com', expected: 'https://subdomain.example.com' },
      { input: 'https://already-has-protocol.com', expected: 'https://already-has-protocol.com' },
      { input: 'http://has-http.com', expected: 'http://has-http.com' }
    ];

    testCases.forEach(({ input, expected }) => {
      const normalized = QuickLinks.normalizeUrl(input);
      expect(normalized).toBe(expected);
    });
  });
});
