import { executeCodeOnline, executeJavaScriptLocally } from "./onlineCodeExecutor";

interface ExecutionResult {
  output: string[];
  error: string | null;
  suggestions?: string[];
}

/**
 * Executes code in various languages using online execution for non-JavaScript languages
 */
export const executeCode = async (code: string, language: string): Promise<ExecutionResult> => {
  try {
    // For JavaScript/TypeScript execution - run locally
    if (language === "javascript" || language === "typescript") {
      return executeJavaScriptLocally(code);
    } 
    
    // For other languages, use online execution
    else {
      return await executeCodeOnline(code, language);
    }
  } catch (error) {
    console.error('Code execution error:', error);
    return {
      output: [],
      error: error instanceof Error ? error.message : String(error),
      suggestions: ['Please check your code and try again']
    };
  }
};

/**
 * Simple syntax checker for common programming errors
 */
function checkSyntax(code: string, language: string): string[] {
  const errors: string[] = [];
  
  // Check for common syntax errors based on language
  switch(language) {
    case "java":
      if (!code.includes("public class") && !code.includes("class")) {
        errors.push("Java code should contain a class definition");
      }
      if (!code.includes("public static void main") && !code.includes("private") && !code.includes("protected")) {
        errors.push("Java code should have a main method or be part of a class with methods");
      }
      if ((code.match(/{/g) || []).length !== (code.match(/}/g) || []).length) {
        errors.push("Mismatched braces in Java code");
      }
      break;
      
    case "python":
      if (code.includes("{") && !code.includes("}")) {
        errors.push("Mismatched braces in Python code");
      }
      // Check indentation consistency
      const lines = code.split("\n");
      let previousIndent = 0;
      for (let i = 0; i < lines.length; i++) {
        const currentIndent = lines[i].search(/\S/);
        if (currentIndent > previousIndent + 4 && currentIndent !== -1) {
          errors.push(`Inconsistent indentation at line ${i+1}`);
          break;
        }
        if (currentIndent !== -1) previousIndent = currentIndent;
      }
      break;
      
    case "cpp":
    case "csharp":
      if (!code.includes("main(") && !code.includes("class") && !code.includes("void")) {
        errors.push(`${language === "cpp" ? "C++" : "C#"} code should have a main function or class method`);
      }
      if ((code.match(/{/g) || []).length !== (code.match(/}/g) || []).length) {
        errors.push(`Mismatched braces in ${language === "cpp" ? "C++" : "C#"} code`);
      }
      break;
      
    case "ruby":
      if (code.includes("def") && !code.includes("end")) {
        errors.push("Missing 'end' keyword for method definition");
      }
      break;
      
    case "go":
      if (code.includes("func") && !code.match(/func\s+main\(/)) {
        errors.push("Go program should have a main function");
      }
      break;
      
    case "rust":
      if (!code.includes("fn main")) {
        errors.push("Rust program should have a main function");
      }
      break;
      
    case "swift":
      if (code.includes("func") && !code.includes("}")) {
        errors.push("Missing closing brace for function");
      }
      break;
  }
  
  return errors;
}

/**
 * Generates suggestions for fixing code errors
 */
function generateSuggestions(code: string, error: string, language: string): string[] {
  const suggestions: string[] = [];
  
  // Add language-specific suggestions based on error message
  if (error.includes("Mismatched braces")) {
    suggestions.push("Check that all opening braces { have matching closing braces }");
  }
  
  if (error.includes("main")) {
    switch(language) {
      case "java":
        suggestions.push("Add a main method: public static void main(String[] args) { }");
        break;
      case "cpp":
        suggestions.push("Add a main function: int main() { return 0; }");
        break;
      case "csharp":
        suggestions.push("Add a main method: static void Main(string[] args) { }");
        break;
    }
  }
  
  // Add general suggestions
  suggestions.push("Check for syntax errors like missing semicolons or brackets");
  suggestions.push("Ensure all variables are properly declared before use");
  
  return suggestions;
}

/**
 * Executes JavaScript code safely in a sandbox (kept for backward compatibility)
 */
export const executeJavaScriptCode = (code: string): ExecutionResult => {
  return executeJavaScriptLocally(code);
};