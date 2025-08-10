interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string;
      }>;
    };
  }>;
}

interface CodeAnalysis {
  explanation: string;
  suggestions: string[];
  fixedCode?: string;
}

const DEFAULT_API_KEY = "AIzaSyBvMVq0o5kCDXb-p_oYfT5P4rRyQ7zGS8w"; // Demo key

/**
 * Uses Gemini AI to analyze, explain, and fix code
 */
export const analyzeCodeWithGemini = async (
  code: string,
  language: string,
  action: 'explain' | 'fix' = 'explain',
  apiKey?: string
): Promise<CodeAnalysis> => {
  try {
    const activeApiKey = apiKey || DEFAULT_API_KEY;
    
    const prompt = action === 'fix' 
      ? `Please analyze this ${language} code and fix any errors or improve it. Return a JSON response with:
         {
           "explanation": "Brief explanation of what the code does",
           "suggestions": ["list", "of", "improvements", "made"],
           "fixedCode": "the corrected code here"
         }
         
         Code to analyze:
         \`\`\`${language}
         ${code}
         \`\`\``
      : `Please explain this ${language} code in simple terms for a student learning programming. Return a JSON response with:
         {
           "explanation": "Clear explanation of what this code does, how it works, and key concepts",
           "suggestions": ["learning", "tips", "and", "best", "practices"]
         }
         
         Code to explain:
         \`\`\`${language}
         ${code}
         \`\`\``;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${activeApiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 1000,
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API request failed: ${response.status}`);
    }

    const data: GeminiResponse = await response.json();
    const responseText = data.candidates[0]?.content?.parts[0]?.text || "";
    
    // Try to parse JSON response
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          explanation: parsed.explanation || "Code analysis completed",
          suggestions: parsed.suggestions || ["No specific suggestions"],
          fixedCode: parsed.fixedCode
        };
      }
    } catch (parseError) {
      console.log("Failed to parse JSON, using fallback");
    }
    
    // Fallback if JSON parsing fails
    return {
      explanation: responseText || "Code analysis completed using Gemini AI",
      suggestions: ["AI analysis completed", "Consider reviewing the code structure"],
      fixedCode: action === 'fix' ? code : undefined
    };
    
  } catch (error) {
    console.error("Error in Gemini code analysis:", error);
    
    // Fallback analysis
    return getFallbackAnalysis(code, language, action);
  }
};

/**
 * Fallback analysis when API fails
 */
function getFallbackAnalysis(code: string, language: string, action: 'explain' | 'fix'): CodeAnalysis {
  const codeLines = code.split('\n').length;
  const hasLoops = /for|while|forEach/.test(code);
  const hasFunctions = /function|def|void|func/.test(code);
  const hasClasses = /class|interface|struct/.test(code);
  
  let explanation = `This ${language} code contains ${codeLines} lines`;
  const suggestions: string[] = [];
  
  if (hasFunctions) {
    explanation += " and includes function definitions";
    suggestions.push("Good use of functions for code organization");
  }
  
  if (hasClasses) {
    explanation += " with object-oriented programming concepts";
    suggestions.push("Object-oriented approach detected");
  }
  
  if (hasLoops) {
    explanation += " and uses loops for repetitive operations";
    suggestions.push("Loops are used for iteration");
  }
  
  // Add language-specific insights
  switch (language.toLowerCase()) {
    case 'python':
      if (code.includes('print(')) {
        explanation += ". The code outputs data using print statements";
        suggestions.push("Using print() for output is good for debugging");
      }
      break;
    case 'javascript':
      if (code.includes('console.log')) {
        explanation += ". The code uses console.log for debugging output";
        suggestions.push("Console logging helps with debugging");
      }
      break;
    case 'java':
      if (code.includes('System.out.println')) {
        explanation += ". The code uses System.out.println for output";
        suggestions.push("System.out.println is Java's standard output method");
      }
      break;
  }
  
  suggestions.push("AI service temporarily unavailable - basic analysis provided");
  
  return {
    explanation: explanation + ".",
    suggestions,
    fixedCode: action === 'fix' ? code : undefined
  };
}