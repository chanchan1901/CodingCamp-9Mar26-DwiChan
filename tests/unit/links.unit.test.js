// Unit Tests for Quick Links Widget
// Feature: productivity-dashboard
// Tests specific examples and edge cases for Quick Links functionality

import { describe, test, expect, beforeEach } from 'vitest';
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
// Test: Adding links with various URLs
// **Validates: Requirements 4.1**
// ============================================================================

describe('Adding links with various URLs', () => {
  test('should add link with standard domain', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    
    expect(QuickLinks.links.length).toBe(1);
    expect(QuickLinks.links[0].name).toBe('GitHub');
    expect(QuickLinks.links[0].url).toBe('https://github.com');
  });

  test('should add link with subdomain', () => {
    QuickLinks.addLink('API Docs', 'api.example.com');
    
    expect(QuickLinks.links.length).toBe(1);
    expect(QuickLinks.links[0].name).toBe('API Docs');
    expect(QuickLinks.links[0].url).toBe('https://api.example.com');
  });

  test('should add link with path', () => {
    QuickLinks.addLink('Docs', 'docs.example.com/guide');
    
    expect(QuickLinks.links.length).toBe(1);
    expect(QuickLinks.links[0].url).toBe('https://docs.example.com/guide');
  });

  test('should add link with query parameters', () => {
    QuickLinks.addLink('Search', 'google.com/search?q=test');
    
    expect(QuickLinks.links.length).toBe(1);
    expect(QuickLinks.links[0].url).toBe('https://google.com/search?q=test');
  });

  test('should add link with port number', () => {
    QuickLinks.addLink('Local Dev', 'localhost:3000');
    
    expect(QuickLinks.links.length).toBe(1);
    expect(QuickLinks.links[0].url).toBe('https://localhost:3000');
  });

  test('should add multiple links', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    QuickLinks.addLink('Google', 'google.com');
    QuickLinks.addLink('Stack Overflow', 'stackoverflow.com');
    
    expect(QuickLinks.links.length).toBe(3);
    expect(QuickLinks.links[0].name).toBe('GitHub');
    expect(QuickLinks.links[1].name).toBe('Google');
    expect(QuickLinks.links[2].name).toBe('Stack Overflow');
  });
});

// ============================================================================
// Test: URL normalization (with and without protocol)
// **Validates: Requirements 4.8**
// ============================================================================

describe('URL normalization', () => {
  test('should prepend https:// to URL without protocol', () => {
    const normalized = QuickLinks.normalizeUrl('github.com');
    expect(normalized).toBe('https://github.com');
  });

  test('should not modify URL with https:// protocol', () => {
    const normalized = QuickLinks.normalizeUrl('https://github.com');
    expect(normalized).toBe('https://github.com');
  });

  test('should not modify URL with http:// protocol', () => {
    const normalized = QuickLinks.normalizeUrl('http://example.com');
    expect(normalized).toBe('http://example.com');
  });

  test('should handle URL with www prefix', () => {
    const normalized = QuickLinks.normalizeUrl('www.example.com');
    expect(normalized).toBe('https://www.example.com');
  });

  test('should trim whitespace before normalization', () => {
    const normalized = QuickLinks.normalizeUrl('  github.com  ');
    expect(normalized).toBe('https://github.com');
  });

  test('should handle URL with path after normalization', () => {
    const normalized = QuickLinks.normalizeUrl('github.com/user/repo');
    expect(normalized).toBe('https://github.com/user/repo');
  });

  test('should handle complex URL with query and fragment', () => {
    const normalized = QuickLinks.normalizeUrl('example.com/page?id=123#section');
    expect(normalized).toBe('https://example.com/page?id=123#section');
  });
});

// ============================================================================
// Test: Empty input rejection
// **Validates: Requirements 4.1**
// ============================================================================

describe('Empty input rejection', () => {
  test('should reject link with empty name', () => {
    const initialCount = QuickLinks.links.length;
    QuickLinks.addLink('', 'github.com');
    
    expect(QuickLinks.links.length).toBe(initialCount);
  });

  test('should reject link with whitespace-only name', () => {
    const initialCount = QuickLinks.links.length;
    QuickLinks.addLink('   ', 'github.com');
    
    expect(QuickLinks.links.length).toBe(initialCount);
  });

  test('should reject link with empty URL', () => {
    const initialCount = QuickLinks.links.length;
    QuickLinks.addLink('GitHub', '');
    
    expect(QuickLinks.links.length).toBe(initialCount);
  });

  test('should reject link with whitespace-only URL', () => {
    const initialCount = QuickLinks.links.length;
    QuickLinks.addLink('GitHub', '   ');
    
    expect(QuickLinks.links.length).toBe(initialCount);
  });

  test('should reject link with both empty name and URL', () => {
    const initialCount = QuickLinks.links.length;
    QuickLinks.addLink('', '');
    
    expect(QuickLinks.links.length).toBe(initialCount);
  });

  test('should trim whitespace from valid inputs', () => {
    QuickLinks.addLink('  GitHub  ', '  github.com  ');
    
    expect(QuickLinks.links.length).toBe(1);
    expect(QuickLinks.links[0].name).toBe('GitHub');
    expect(QuickLinks.links[0].url).toBe('https://github.com');
  });
});

// ============================================================================
// Test: Deleting links
// **Validates: Requirements 4.4, 4.5**
// ============================================================================

describe('Deleting links', () => {
  test('should delete a link by ID', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    const linkId = QuickLinks.links[0].id;
    
    QuickLinks.deleteLink(linkId);
    
    expect(QuickLinks.links.length).toBe(0);
  });

  test('should delete correct link when multiple exist', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    QuickLinks.addLink('Google', 'google.com');
    QuickLinks.addLink('Stack Overflow', 'stackoverflow.com');
    
    const middleLinkId = QuickLinks.links[1].id;
    QuickLinks.deleteLink(middleLinkId);
    
    expect(QuickLinks.links.length).toBe(2);
    expect(QuickLinks.links.find(l => l.name === 'Google')).toBeUndefined();
    expect(QuickLinks.links.find(l => l.name === 'GitHub')).toBeDefined();
    expect(QuickLinks.links.find(l => l.name === 'Stack Overflow')).toBeDefined();
  });

  test('should not affect other links when deleting', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    QuickLinks.addLink('Google', 'google.com');
    
    const firstLinkId = QuickLinks.links[0].id;
    const secondLink = { ...QuickLinks.links[1] };
    
    QuickLinks.deleteLink(firstLinkId);
    
    expect(QuickLinks.links.length).toBe(1);
    expect(QuickLinks.links[0].id).toBe(secondLink.id);
    expect(QuickLinks.links[0].name).toBe(secondLink.name);
    expect(QuickLinks.links[0].url).toBe(secondLink.url);
  });

  test('should handle deleting non-existent link gracefully', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    const initialCount = QuickLinks.links.length;
    
    QuickLinks.deleteLink(99999);
    
    expect(QuickLinks.links.length).toBe(initialCount);
  });

  test('should remove link from storage after deletion', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    const linkId = QuickLinks.links[0].id;
    
    QuickLinks.deleteLink(linkId);
    
    const storedLinks = StorageManager.load(StorageManager.KEYS.LINKS);
    expect(storedLinks).toEqual([]);
  });

  test('should delete all links individually', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    QuickLinks.addLink('Google', 'google.com');
    QuickLinks.addLink('Stack Overflow', 'stackoverflow.com');
    
    const linkIds = QuickLinks.links.map(l => l.id);
    
    linkIds.forEach(id => QuickLinks.deleteLink(id));
    
    expect(QuickLinks.links.length).toBe(0);
  });
});

// ============================================================================
// Test: Link ordering by creation time
// **Validates: Requirements 4.7**
// ============================================================================

describe('Link ordering by creation time', () => {
  test('should maintain creation order for multiple links', () => {
    QuickLinks.addLink('First', 'first.com');
    QuickLinks.addLink('Second', 'second.com');
    QuickLinks.addLink('Third', 'third.com');
    
    const sortedLinks = [...QuickLinks.links].sort((a, b) => a.createdAt - b.createdAt);
    
    expect(sortedLinks[0].name).toBe('First');
    expect(sortedLinks[1].name).toBe('Second');
    expect(sortedLinks[2].name).toBe('Third');
  });

  test('should have increasing createdAt timestamps', () => {
    QuickLinks.addLink('First', 'first.com');
    const firstTimestamp = QuickLinks.links[0].createdAt;
    
    QuickLinks.addLink('Second', 'second.com');
    const secondTimestamp = QuickLinks.links[1].createdAt;
    
    expect(secondTimestamp).toBeGreaterThanOrEqual(firstTimestamp);
  });

  test('should preserve order after storage round trip', () => {
    QuickLinks.addLink('First', 'first.com');
    QuickLinks.addLink('Second', 'second.com');
    QuickLinks.addLink('Third', 'third.com');
    
    const originalOrder = QuickLinks.links.map(l => l.name);
    
    // Save and reload
    QuickLinks.saveLinks();
    QuickLinks.links = [];
    QuickLinks.loadLinks();
    
    const sortedLinks = [...QuickLinks.links].sort((a, b) => a.createdAt - b.createdAt);
    const reloadedOrder = sortedLinks.map(l => l.name);
    
    expect(reloadedOrder).toEqual(originalOrder);
  });

  test('should place earliest link first when sorted', () => {
    QuickLinks.addLink('First', 'first.com');
    QuickLinks.addLink('Second', 'second.com');
    QuickLinks.addLink('Third', 'third.com');
    
    const sortedLinks = [...QuickLinks.links].sort((a, b) => a.createdAt - b.createdAt);
    const earliestLink = sortedLinks[0];
    
    expect(earliestLink.name).toBe('First');
    expect(earliestLink.createdAt).toBeLessThanOrEqual(sortedLinks[1].createdAt);
    expect(earliestLink.createdAt).toBeLessThanOrEqual(sortedLinks[2].createdAt);
  });

  test('should maintain order after deletion', () => {
    QuickLinks.addLink('First', 'first.com');
    QuickLinks.addLink('Second', 'second.com');
    QuickLinks.addLink('Third', 'third.com');
    
    // Delete middle link
    const middleLinkId = QuickLinks.links[1].id;
    QuickLinks.deleteLink(middleLinkId);
    
    const sortedLinks = [...QuickLinks.links].sort((a, b) => a.createdAt - b.createdAt);
    
    expect(sortedLinks[0].name).toBe('First');
    expect(sortedLinks[1].name).toBe('Third');
    expect(sortedLinks[0].createdAt).toBeLessThan(sortedLinks[1].createdAt);
  });
});

// ============================================================================
// Test: Link attributes (target, rel)
// **Validates: Requirements 4.3**
// ============================================================================

describe('Link attributes', () => {
  test('should render link with target="_blank" attribute', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    QuickLinks.render();
    
    const linkElement = document.querySelector('.link-anchor');
    expect(linkElement).not.toBeNull();
    expect(linkElement.getAttribute('target')).toBe('_blank');
  });

  test('should render link with rel="noopener noreferrer" attribute', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    QuickLinks.render();
    
    const linkElement = document.querySelector('.link-anchor');
    expect(linkElement).not.toBeNull();
    expect(linkElement.getAttribute('rel')).toBe('noopener noreferrer');
  });

  test('should render link with correct href', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    QuickLinks.render();
    
    const linkElement = document.querySelector('.link-anchor');
    expect(linkElement).not.toBeNull();
    expect(linkElement.getAttribute('href')).toBe('https://github.com');
  });

  test('should render all links with security attributes', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    QuickLinks.addLink('Google', 'google.com');
    QuickLinks.addLink('Stack Overflow', 'stackoverflow.com');
    QuickLinks.render();
    
    const linkElements = document.querySelectorAll('.link-anchor');
    expect(linkElements.length).toBe(3);
    
    linkElements.forEach(link => {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    });
  });

  test('should render link name and URL correctly', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    QuickLinks.render();
    
    const linkName = document.querySelector('.link-name');
    const linkUrl = document.querySelector('.link-url');
    
    expect(linkName).not.toBeNull();
    expect(linkName.textContent).toBe('GitHub');
    expect(linkUrl).not.toBeNull();
    expect(linkUrl.textContent).toBe('github.com');
  });

  test('should display URL without protocol in UI', () => {
    QuickLinks.addLink('GitHub', 'https://github.com');
    QuickLinks.render();
    
    const linkUrl = document.querySelector('.link-url');
    expect(linkUrl.textContent).toBe('github.com');
  });

  test('should render link with data-link-id attribute', () => {
    QuickLinks.addLink('GitHub', 'github.com');
    const linkId = QuickLinks.links[0].id;
    QuickLinks.render();
    
    const linkItem = document.querySelector('.link-item');
    expect(linkItem).not.toBeNull();
    expect(linkItem.getAttribute('data-link-id')).toBe(String(linkId));
  });
});
