
import { CodeTemplate } from "@/components/CodeTemplates";

export const codeTemplates: CodeTemplate[] = [
  {
    id: "template-1",
    title: "Console Logger",
    description: "Simple logging utility functions",
    language: "javascript",
    code: `// Simple logging utility functions
const logger = {
  info: (message) => {
    console.log(\`[INFO] \${new Date().toISOString()}: \${message}\`);
  },
  warn: (message) => {
    console.warn(\`[WARN] \${new Date().toISOString()}: \${message}\`);
  },
  error: (message) => {
    console.error(\`[ERROR] \${new Date().toISOString()}: \${message}\`);
  },
  debug: (message) => {
    console.debug(\`[DEBUG] \${new Date().toISOString()}: \${message}\`);
  }
};

// Example usage
logger.info("Application started");
logger.debug("Loading configuration");`
  },
  {
    id: "template-2",
    title: "Array Utilities",
    description: "Common array manipulation functions",
    language: "javascript",
    code: `// Array utility functions
const arrayUtils = {
  // Get unique values from array
  unique: (arr) => [...new Set(arr)],
  
  // Group array by property
  groupBy: (arr, key) => {
    return arr.reduce((result, item) => {
      const groupKey = item[key];
      if (!result[groupKey]) {
        result[groupKey] = [];
      }
      result[groupKey].push(item);
      return result;
    }, {});
  },
  
  // Shuffle array
  shuffle: (arr) => {
    const result = [...arr];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
};

// Example usage
const numbers = [1, 2, 2, 3, 4, 4, 5];
console.log(arrayUtils.unique(numbers)); // [1, 2, 3, 4, 5]`
  },
  {
    id: "template-3",
    title: "DOM Manipulator",
    description: "Helper functions for DOM operations",
    language: "javascript",
    code: `// DOM manipulation helper functions
const dom = {
  // Create element with attributes and children
  createElement: (tag, attributes = {}, children = []) => {
    const element = document.createElement(tag);
    
    // Set attributes
    Object.entries(attributes).forEach(([key, value]) => {
      if (key === 'className') {
        element.className = value;
      } else if (key === 'style' && typeof value === 'object') {
        Object.assign(element.style, value);
      } else {
        element.setAttribute(key, value);
      }
    });
    
    // Add children
    children.forEach(child => {
      if (typeof child === 'string') {
        element.appendChild(document.createTextNode(child));
      } else {
        element.appendChild(child);
      }
    });
    
    return element;
  },
  
  // Query selector with error handling
  $(selector, parent = document) {
    return parent.querySelector(selector);
  },
  
  // Query selector all with array conversion
  $$(selector, parent = document) {
    return [...parent.querySelectorAll(selector)];
  }
};

// Example usage
const button = dom.createElement('button', 
  { className: 'btn btn-primary', id: 'submitBtn' }, 
  ['Submit']
);
document.body.appendChild(button);`
  },
  {
    id: "template-4",
    title: "Async Data Fetcher",
    description: "Fetch data with error handling",
    language: "javascript",
    code: `// Async data fetcher with error handling
async function fetchData(url, options = {}) {
  try {
    // Set default options
    const fetchOptions = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };
    
    // Execute fetch
    const response = await fetch(url, fetchOptions);
    
    // Handle response status
    if (!response.ok) {
      throw new Error(\`API error: \${response.status} \${response.statusText}\`);
    }
    
    // Parse JSON response
    const data = await response.json();
    return { data, error: null };
    
  } catch (error) {
    console.error('Fetch error:', error);
    return { data: null, error: error.message };
  }
}

// Example usage
async function getUsers() {
  const { data, error } = await fetchData('https://jsonplaceholder.typicode.com/users');
  
  if (error) {
    console.error('Failed to fetch users:', error);
    return;
  }
  
  console.log('Users:', data);
}

// Call the function
getUsers();`
  },
  {
    id: "template-5",
    title: "Storage Helper",
    description: "LocalStorage and SessionStorage wrapper",
    language: "javascript",
    code: `// Storage helper utilities
const storage = {
  // LocalStorage methods
  local: {
    get: (key, defaultValue = null) => {
      try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
      } catch (e) {
        console.error(\`Error getting \${key} from localStorage:\`, e);
        return defaultValue;
      }
    },
    
    set: (key, value) => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (e) {
        console.error(\`Error setting \${key} in localStorage:\`, e);
        return false;
      }
    },
    
    remove: (key) => {
      try {
        localStorage.removeItem(key);
        return true;
      } catch (e) {
        console.error(\`Error removing \${key} from localStorage:\`, e);
        return false;
      }
    },
    
    clear: () => {
      try {
        localStorage.clear();
        return true;
      } catch (e) {
        console.error('Error clearing localStorage:', e);
        return false;
      }
    }
  },
  
  // SessionStorage methods (same interface)
  session: {
    // Similar implementation as local but with sessionStorage
    get: (key, defaultValue = null) => {
      try {
        const item = sessionStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
      } catch (e) {
        console.error(\`Error getting \${key} from sessionStorage:\`, e);
        return defaultValue;
      }
    },
    
    set: (key, value) => {
      try {
        sessionStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (e) {
        console.error(\`Error setting \${key} in sessionStorage:\`, e);
        return false;
      }
    },
    
    remove: (key) => {
      try {
        sessionStorage.removeItem(key);
        return true;
      } catch (e) {
        console.error(\`Error removing \${key} from sessionStorage:\`, e);
        return false;
      }
    },
    
    clear: () => {
      try {
        sessionStorage.clear();
        return true;
      } catch (e) {
        console.error('Error clearing sessionStorage:', e);
        return false;
      }
    }
  }
};

// Example usage
storage.local.set('user', { id: 1, name: 'John' });
const user = storage.local.get('user');
console.log(user); // { id: 1, name: 'John' }`
  }
];
