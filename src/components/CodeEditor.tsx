
import React, { useState } from "react";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark, tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Copy, Check, RotateCcw, Download, Wand2, Sparkles } from "lucide-react";
import { getAICorrectedCode } from "@/lib/aiCodeAssistant";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/sonner";

interface CodeEditorProps {
  code: string;
  onChange?: (code: string) => void;
  readOnly?: boolean;
  language?: string;
  height?: string;
  showToolbar?: boolean;
  onExecute?: (code: string, language?: string) => void;
}

const SUPPORTED_LANGUAGES = [
  "javascript", "java", "python", "cpp", "csharp", "go", "ruby", "rust", "typescript", "php", "swift"
];

const CodeEditor = ({
  code,
  onChange,
  readOnly = false,
  language = "javascript",
  height = "200px",
  showToolbar = true,
  onExecute
}: CodeEditorProps) => {
  const { theme } = useTheme();
  const [isEditing, setIsEditing] = useState(!readOnly);
  const [copied, setCopied] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [aiApiKey, setAiApiKey] = useState(localStorage.getItem("ai_assistant_api_key") || "");
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  
  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = () => {
    const element = document.createElement("a");
    const file = new Blob([code], {type: "text/plain"});
    element.href = URL.createObjectURL(file);
    
    // Get appropriate file extension for selected language
    let fileExtension = "txt";
    switch(selectedLanguage) {
      case "javascript": fileExtension = "js"; break;
      case "java": fileExtension = "java"; break;
      case "python": fileExtension = "py"; break;
      case "cpp": fileExtension = "cpp"; break;
      case "csharp": fileExtension = "cs"; break;
      case "typescript": fileExtension = "ts"; break;
      case "go": fileExtension = "go"; break;
      case "ruby": fileExtension = "rb"; break;
      case "rust": fileExtension = "rs"; break;
      case "php": fileExtension = "php"; break;
      case "swift": fileExtension = "swift"; break;
      default: fileExtension = "txt";
    }
    
    element.download = `code-snippet.${fileExtension}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const toggleEditMode = () => {
    if (readOnly) return;
    setIsEditing(!isEditing);
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedLanguage(e.target.value);
  };

  const handleExecuteCode = () => {
    if (onExecute) {
      onExecute(code, selectedLanguage);
    }
  };

  const handleReformat = () => {
    try {
      if (selectedLanguage === "javascript" || selectedLanguage === "typescript") {
        // Simple JavaScript beautification
        const beautified = code
          .replace(/{\s*/g, "{\n  ")
          .replace(/;\s*/g, ";\n  ")
          .replace(/}\s*/g, "\n}\n");
        onChange?.(beautified);
      }
      // Additional formatting logic for other languages could be added here
    } catch (error) {
      console.error("Error formatting code:", error);
    }
  };

  const handleAiAssist = async () => {
    setIsAiProcessing(true);
    try {
      const result = await getAICorrectedCode(code, selectedLanguage, aiApiKey);
      onChange?.(result.correctedCode);
      
      // Show suggestions in toast notification
      if (result.suggestions.length > 0) {
        toast.success("AI improvements applied!", {
          description: (
            <div className="mt-2 text-sm">
              <p className="font-medium mb-1">Improvements made:</p>
              <ul className="list-disc pl-4 space-y-1">
                {result.suggestions.map((suggestion, index) => (
                  <li key={index}>{suggestion}</li>
                ))}
              </ul>
            </div>
          ),
          duration: 6000
        });
      }
    } catch (error) {
      toast.error("Failed to apply AI improvements", {
        description: "Please check your internet connection and try again."
      });
      console.error("Error in AI assistance:", error);
    } finally {
      setIsAiProcessing(false);
    }
  };
  
  const handleApiKeySave = () => {
    localStorage.setItem("ai_assistant_api_key", aiApiKey);
    setShowApiKeyInput(false);
    toast.success("Custom API key saved");
  };

  return (
    <div className="rounded-md overflow-hidden border dark:border-deadpool/30 border-gray-300">
      {showToolbar && (
        <div className={`flex justify-between items-center px-3 py-2 ${theme === "dark" ? "bg-deadpool-black" : "bg-gray-100"} border-b dark:border-deadpool/30 border-gray-300`}>
          <div className="flex items-center space-x-2 text-sm">
            <select 
              className={`font-mono bg-transparent border rounded px-2 py-1 text-xs ${theme === "dark" ? "text-gray-300 border-gray-600" : "text-gray-600 border-gray-300"}`}
              value={selectedLanguage}
              onChange={handleLanguageChange}
            >
              {SUPPORTED_LANGUAGES.map(lang => (
                <option key={lang} value={lang}>
                  {lang.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          <div className="flex space-x-2">
            {!readOnly && (
              <Button
                variant="outline"
                size="sm"
                className="border-deadpool text-deadpool hover:bg-deadpool hover:text-white"
                onClick={toggleEditMode}
              >
                {isEditing ? "Preview" : "Edit"}
              </Button>
            )}
            {!readOnly && (
              <Button
                variant="outline"
                size="sm"
                className="border-deadpool text-deadpool hover:bg-deadpool hover:text-white"
                onClick={handleReformat}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              className="border-deadpool text-deadpool hover:bg-deadpool hover:text-white"
              onClick={handleCopyCode}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
            {!readOnly && (
              <Button
                variant="outline"
                size="sm"
                className="border-deadpool text-deadpool hover:bg-deadpool hover:text-white"
                onClick={handleDownloadCode}
              >
                <Download className="h-4 w-4" />
              </Button>
            )}
            {!readOnly && (
              <Button
                variant="outline"
                size="sm"
                className="border-green-500 text-green-500 hover:bg-green-500 hover:text-white"
                onClick={handleAiAssist}
                disabled={isAiProcessing}
              >
                {isAiProcessing ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    AI Working...
                  </span>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-1" />
                    AI Fix
                  </>
                )}
              </Button>
            )}
            {!readOnly && (
              <Button
                variant="outline"
                size="sm"
                className="border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
                onClick={() => setShowApiKeyInput(!showApiKeyInput)}
              >
                <Wand2 className="h-4 w-4" />
              </Button>
            )}
            {onExecute && (
              <Button
                variant="outline"
                size="sm"
                className="border-deadpool text-deadpool hover:bg-deadpool hover:text-white"
                onClick={handleExecuteCode}
              >
                Run
              </Button>
            )}
          </div>
        </div>
      )}

      {showApiKeyInput && (
        <div className={`px-3 py-2 border-b ${theme === "dark" ? "bg-deadpool-black text-white" : "bg-gray-50 text-black"} border-deadpool/30 flex flex-col gap-2`}>
          <div className="text-sm">Custom AI API Key (Optional - Default key included):</div>
          <div className="flex gap-2">
            <Input 
              type="password"
              placeholder="Enter your OpenAI API key (optional)" 
              value={aiApiKey}
              onChange={(e) => setAiApiKey(e.target.value)}
              className={`flex-1 text-sm ${theme === "dark" ? "bg-deadpool-black/50 text-white" : "bg-white text-black"}`}
            />
            <Button 
              size="sm" 
              onClick={handleApiKeySave}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              Save
            </Button>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => setShowApiKeyInput(false)}
              className="border-gray-400 text-gray-400"
            >
              Cancel
            </Button>
          </div>
          <p className="text-xs text-gray-500">Default AI service is already configured and ready to use!</p>
        </div>
      )}

      <div style={{ height }}>
        {isEditing && !readOnly ? (
          <Textarea
            value={code}
            onChange={(e) => onChange?.(e.target.value)}
            className={`h-full w-full font-mono text-sm p-4 resize-none rounded-none border-0 ${theme === "dark" ? "bg-deadpool-black text-white" : "bg-white text-black"}`}
          />
        ) : (
          <div className="h-full overflow-auto" onClick={!readOnly ? toggleEditMode : undefined}>
            <SyntaxHighlighter
              language={selectedLanguage}
              style={theme === "dark" ? atomDark : tomorrow}
              customStyle={{
                margin: 0,
                padding: "16px",
                height: "100%",
                fontSize: "0.875rem",
                borderRadius: 0,
              }}
              showLineNumbers
            >
              {code}
            </SyntaxHighlighter>
          </div>
        )}
      </div>
    </div>
  );
};

export default CodeEditor;
