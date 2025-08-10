
interface AICorrectionResponse {
  correctedCode: string;
  suggestions: string[];
}

const DEFAULT_API_KEY = "sk_e4345b8036255ec90e54f3ad96dd3c55d7cf03ab9ab59395";

/**
 * Uses an AI service to correct and improve code
 */
export const getAICorrectedCode = async (
  code: string,
  language: string,
  apiKey?: string
): Promise<AICorrectionResponse> => {
  try {
    // Use the provided API key or fall back to default
    const activeApiKey = apiKey || DEFAULT_API_KEY;
    
    if (!activeApiKey) {
      return {
        correctedCode: code,
        suggestions: ["AI API key is required for code correction"]
      };
    }
    
    console.log(`Using AI assistant to correct ${language} code`);
    
    // Make actual API call to OpenAI-compatible service
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${activeApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are a helpful coding assistant. Fix syntax errors and improve the following ${language} code. Return only the corrected code without explanations.`
          },
          {
            role: 'user',
            content: `Please fix any syntax errors and improve this ${language} code:\n\n${code}`
          }
        ],
        max_tokens: 1000,
        temperature: 0.1
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    const correctedCode = data.choices[0].message.content;
    
    // Generate suggestions based on changes
    const suggestions: string[] = [];
    
    if (correctedCode !== code) {
      suggestions.push("AI has improved your code structure and fixed syntax issues");
      
      // Check for specific improvements
      if (language === "javascript" || language === "typescript") {
        if (code.includes("consle.log") && correctedCode.includes("console.log")) {
          suggestions.push("Fixed typo: 'consle.log' → 'console.log'");
        }
        if (!code.includes(";") && correctedCode.includes(";")) {
          suggestions.push("Added missing semicolons");
        }
      }
      
      if (language === "python") {
        if (correctedCode.split('\n').length > code.split('\n').length) {
          suggestions.push("Improved code indentation and structure");
        }
      }
      
      if (language === "java") {
        if (!code.includes("public class") && correctedCode.includes("public class")) {
          suggestions.push("Added proper class structure");
        }
      }
    } else {
      suggestions.push("Your code looks good! No major issues detected.");
    }
    
    return { correctedCode, suggestions };
    
  } catch (error) {
    console.error("Error in AI code correction:", error);
    
    // Fallback to local improvements if API fails
    let correctedCode = code;
    const suggestions: string[] = [];
    
    // Basic local corrections
    if (language === "javascript" || language === "typescript") {
      // Fix missing semicolons
      correctedCode = code.replace(/([^;])\n/g, "$1;\n");
      
      // Fix common syntax errors
      if (code.includes("consle.log")) {
        correctedCode = correctedCode.replace(/consle\.log/g, "console.log");
        suggestions.push("Fixed typo: 'consle.log' → 'console.log'");
      }
      
      // Check for unclosed brackets
      const openBraces = (code.match(/{/g) || []).length;
      const closeBraces = (code.match(/}/g) || []).length;
      if (openBraces > closeBraces) {
        correctedCode += "\n".repeat(openBraces - closeBraces) + "}".repeat(openBraces - closeBraces);
        suggestions.push(`Added ${openBraces - closeBraces} missing closing braces`);
      }
    } else if (language === "python") {
      // Fix indentation issues
      const lines = code.split("\n");
      let previousIndent = 0;
      for (let i = 0; i < lines.length; i++) {
        const currentIndent = lines[i].search(/\S/);
        if (currentIndent > previousIndent + 4 && currentIndent !== -1) {
          lines[i] = " ".repeat(previousIndent + 4) + lines[i].trim();
          suggestions.push(`Fixed inconsistent indentation at line ${i+1}`);
        }
        if (currentIndent !== -1) previousIndent = currentIndent;
      }
      correctedCode = lines.join("\n");
    } else if (language === "java") {
      // Add missing semicolons
      correctedCode = code.replace(/([^;])\n\s*}/g, "$1;\n}");
      
      // Check for missing main method
      if (!code.includes("public static void main") && !code.includes("class")) {
        correctedCode = `public class Main {\n  public static void main(String[] args) {\n    ${correctedCode}\n  }\n}`;
        suggestions.push("Added missing class and main method structure");
      }
    }
    
    // If no corrections were made, add a fallback suggestion
    if (suggestions.length === 0) {
      suggestions.push("AI service unavailable. Basic code check completed - no obvious issues found.");
    }
    
    return { correctedCode, suggestions };
  }
};
