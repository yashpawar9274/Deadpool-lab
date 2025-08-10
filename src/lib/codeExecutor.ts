
/**
 * A utility for safely executing user-submitted JavaScript code
 */

interface ExecutionResult {
  output: string[];
  error: string | null;
}

export const executeJavaScriptCode = (code: string): ExecutionResult => {
  const result: ExecutionResult = {
    output: [],
    error: null,
  };

  // Create a sandbox environment with enhanced console methods
  const sandbox = {
    console: {
      log: (...args: any[]) => {
        result.output.push(
          args.map((arg) => 
            typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
          ).join(' ')
        );
      },
      error: (...args: any[]) => {
        result.output.push(
          `Error: ${args.map((arg) => 
            typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
          ).join(' ')}`
        );
      },
      warn: (...args: any[]) => {
        result.output.push(
          `Warning: ${args.map((arg) => 
            typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
          ).join(' ')}`
        );
      },
      info: (...args: any[]) => {
        result.output.push(
          `Info: ${args.map((arg) => 
            typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
          ).join(' ')}`
        );
      },
      table: (data: any) => {
        try {
          result.output.push("Table: " + JSON.stringify(data, null, 2));
        } catch (e) {
          result.output.push("Could not display table data");
        }
      }
    },
    // Add some safe built-ins
    setTimeout: () => {},
    clearTimeout: () => {},
    setInterval: () => {},
    clearInterval: () => {},
    Math: Math,
    Date: Date,
    JSON: JSON,
    String: String,
    Number: Number,
    Boolean: Boolean,
    Array: Array,
    Object: Object,
    RegExp: RegExp,
  };

  // Execute the code within try/catch
  try {
    // Prepare the function to execute with sandboxed console
    const wrappedCode = `
      return (function() {
        try {
          ${code}
        } catch (e) {
          console.error(e.message || "An error occurred during execution");
        }
      })();
    `;
    
    // Create a new Function with the sandboxed console
    const executeFunction = new Function(
      ...Object.keys(sandbox),
      wrappedCode
    );
    
    // Execute the function with the sandboxed console
    executeFunction(...Object.values(sandbox));
  } catch (error) {
    // Handle any errors that occur during execution
    if (error instanceof Error) {
      result.error = error.message;
    } else {
      result.error = String(error);
    }
  }

  // If no output was generated but no error occurred, add a default message
  if (result.output.length === 0 && !result.error) {
    result.output.push("Code executed successfully (no output)");
  }

  return result;
};
