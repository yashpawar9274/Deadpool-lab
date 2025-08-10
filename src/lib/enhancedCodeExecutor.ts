import { executeCodeOnline, executeJavaScriptLocally } from "./onlineCodeExecutor";

interface ExecutionResult {
  output: string[];
  error: string | null;
  suggestions?: string[];
  executionTime?: number;
  memoryUsage?: number;
}

// Enhanced language support with more accurate execution
const LANGUAGE_MAPPING: { [key: string]: string } = {
  'js': 'javascript',
  'ts': 'typescript', 
  'py': 'python',
  'java': 'java',
  'cpp': 'cpp',
  'c++': 'cpp',
  'cs': 'csharp',
  'c#': 'csharp',
  'go': 'go',
  'rb': 'ruby',
  'rs': 'rust',
  'php': 'php',
  'swift': 'swift',
  'kt': 'kotlin',
  'scala': 'scala',
  'dart': 'dart'
};

/**
 * Enhanced code execution with better language support and performance tracking
 */
export const executeCodeEnhanced = async (
  code: string, 
  language: string,
  timeout: number = 10000
): Promise<ExecutionResult> => {
  const startTime = Date.now();
  const normalizedLanguage = LANGUAGE_MAPPING[language.toLowerCase()] || language.toLowerCase();
  
  try {
    // For JavaScript/TypeScript - use local execution
    if (normalizedLanguage === "javascript" || normalizedLanguage === "typescript") {
      const result = executeJavaScriptLocally(code);
      return {
        ...result,
        executionTime: Date.now() - startTime,
        memoryUsage: 0 // Local execution doesn't track memory
      };
    }
    
    // For other languages - use enhanced online execution
    const result = await Promise.race([
      executeCodeOnlineEnhanced(code, normalizedLanguage),
      new Promise<ExecutionResult>((_, reject) => 
        setTimeout(() => reject(new Error('Execution timeout')), timeout)
      )
    ]);
    
    return {
      ...result,
      executionTime: Date.now() - startTime
    };
    
  } catch (error) {
    return {
      output: [],
      error: error instanceof Error ? error.message : 'Execution failed',
      suggestions: ['Check your code syntax', 'Ensure your code is valid for the selected language'],
      executionTime: Date.now() - startTime
    };
  }
};

/**
 * Enhanced online code execution with better error handling
 */
async function executeCodeOnlineEnhanced(code: string, language: string): Promise<ExecutionResult> {
  // Try multiple APIs for better reliability
  const apis = [
    () => tryPistonAPI(code, language),
    () => tryCodeXAPI(code, language), 
    () => executeCodeOnline(code, language) // Fallback to existing implementation
  ];
  
  for (const api of apis) {
    try {
      const result = await api();
      if (result.output.length > 0 || !result.error) {
        return result;
      }
    } catch (error) {
      console.log(`API failed, trying next...`);
      continue;
    }
  }
  
  // If all APIs fail, return simulation
  return executeCodeOnline(code, language);
}

/**
 * Try Piston API for code execution
 */
async function tryPistonAPI(code: string, language: string): Promise<ExecutionResult> {
  const languageMap: { [key: string]: string } = {
    'javascript': 'node',
    'python': 'python',
    'java': 'java',
    'cpp': 'cpp',
    'c': 'c',
    'csharp': 'csharp',
    'go': 'go',
    'ruby': 'ruby',
    'rust': 'rust',
    'php': 'php',
    'swift': 'swift'
  };
  
  const pistonLanguage = languageMap[language];
  if (!pistonLanguage) {
    throw new Error(`Language ${language} not supported by Piston API`);
  }
  
  const response = await fetch('https://emkc.org/api/v2/piston/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: pistonLanguage,
      version: '*',
      files: [{
        content: code
      }]
    })
  });
  
  if (!response.ok) {
    throw new Error(`Piston API error: ${response.status}`);
  }
  
  const data = await response.json();
  
  return {
    output: data.run.stdout ? data.run.stdout.split('\n').filter((line: string) => line.trim()) : [],
    error: data.run.stderr || null,
    suggestions: data.run.stderr ? ['Check the error message above', 'Verify your code syntax'] : undefined
  };
}

/**
 * Try CodeX API for code execution
 */
async function tryCodeXAPI(code: string, language: string): Promise<ExecutionResult> {
  // This is a placeholder for another API service
  // In a real implementation, you would integrate with services like:
  // - Judge0
  // - HackerEarth API
  // - Sphere Engine
  throw new Error('CodeX API not implemented yet');
}

/**
 * Get supported languages
 */
export const getSupportedLanguages = (): string[] => {
  return [
    'javascript', 'typescript', 'python', 'java', 'cpp', 'c', 
    'csharp', 'go', 'ruby', 'rust', 'php', 'swift', 'kotlin', 
    'scala', 'dart', 'r', 'matlab', 'perl', 'lua'
  ];
};

/**
 * Get language metadata
 */
export const getLanguageInfo = (language: string) => {
  const info: { [key: string]: { name: string; extension: string; example: string } } = {
    javascript: {
      name: 'JavaScript',
      extension: 'js',
      example: 'console.log("Hello, World!");'
    },
    python: {
      name: 'Python', 
      extension: 'py',
      example: 'print("Hello, World!")'
    },
    java: {
      name: 'Java',
      extension: 'java', 
      example: 'System.out.println("Hello, World!");'
    },
    cpp: {
      name: 'C++',
      extension: 'cpp',
      example: '#include <iostream>\nint main() {\n    std::cout << "Hello, World!" << std::endl;\n    return 0;\n}'
    },
    // Add more as needed
  };
  
  return info[language] || { name: language, extension: 'txt', example: '// Write your code here' };
};