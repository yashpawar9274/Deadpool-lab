
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchAllPracticals, createNewPractical, deletePractical, Practical } from "@/services/practicalService";
import { executeCodeEnhanced } from "@/lib/enhancedCodeExecutor";
import { analyzeCodeWithGemini } from "@/lib/geminiCodeAssistant";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Code, Calendar, Trash2, Play, Loader2, FileCode, CodeXml, Brain, BookOpen, Zap, SplitSquareHorizontal, Terminal as TerminalIcon, MessageSquare } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/sonner";
import CodeEditor from "@/components/CodeEditor";
import CodeTemplates from "@/components/CodeTemplates";
import Terminal from "@/components/Terminal";
import DeadpoolChat from "@/components/DeadpoolChat";
import FloatingDeadpoolButton from "@/components/FloatingDeadpoolButton";
import { codeTemplates } from "@/data/codeTemplates";

const Practicals = () => {
  const queryClient = useQueryClient();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isTemplatesDialogOpen, setIsTemplatesDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [selectedPractical, setSelectedPractical] = useState<null | Practical>(null);
  const [executionResult, setExecutionResult] = useState<{
    output: string[];
    error: string | null;
    suggestions?: string[];
  } | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [liveCode, setLiveCode] = useState("");
  const [liveLanguage, setLiveLanguage] = useState("javascript");
  const [liveOutput, setLiveOutput] = useState<{
    output: string[];
    error: string | null;
    suggestions?: string[];
    executionTime?: number;
  } | null>(null);
  const [codeExplanation, setCodeExplanation] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState("editor");
  const [geminiApiKey, setGeminiApiKey] = useState(localStorage.getItem("gemini_api_key") || "");
  const [isDeadpoolChatOpen, setIsDeadpoolChatOpen] = useState(false);
  const [installedLibraries, setInstalledLibraries] = useState<string[]>([]);

  // Fetch practicals data using React Query
  const { data: practicals = [], isLoading } = useQuery({
    queryKey: ['practicals'],
    queryFn: fetchAllPracticals,
  });

  // Create practical mutation
  const createPracticalMutation = useMutation({
    mutationFn: createNewPractical,
    onSuccess: () => {
      // Invalidate the practicals query to refetch data
      queryClient.invalidateQueries({ queryKey: ['practicals'] });
      // Reset form fields
      setTitle("");
      setDescription("");
      setCode("");
      // Close dialog
      setIsAddDialogOpen(false);
      
      toast.success("Practical created successfully!");
    }
  });

  // Delete practical mutation
  const deletePracticalMutation = useMutation({
    mutationFn: deletePractical,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['practicals'] });
      toast.success("Practical deleted successfully!");
    }
  });

  const handleAddPractical = () => {
    if (!title || !description || !code) {
      toast.error("All fields are required!");
      return;
    }

    createPracticalMutation.mutate({
      title,
      description,
      code,
    });
  };

  const handleDeletePractical = (id: string) => {
    if (window.confirm("Are you sure you want to delete this practical?")) {
      deletePracticalMutation.mutate(id);
    }
  };

  const handleExecuteCode = async (codeToExecute: string, lang: string = "javascript") => {
    setIsExecuting(true);
    try {
      const result = await executeCodeEnhanced(codeToExecute, lang);
      setExecutionResult(result);
      
      // Auto-explain code after successful execution
      if (!result.error && codeToExecute.trim().length > 0) {
        handleExplainCode(codeToExecute, lang);
      }
    } catch (error) {
      setExecutionResult({
        output: [],
        error: 'Failed to execute code. Please try again.',
        suggestions: ['Check your internet connection', 'Verify your code syntax']
      });
    } finally {
      setIsExecuting(false);
    }
  };
  
  const handleTemplateSelect = (template: any) => {
    setCode(template.code);
    setLanguage(template.language || "javascript");
    setIsTemplatesDialogOpen(false);
    toast.success(`Template "${template.title}" applied!`);
  };

  const handleFixErrors = async () => {
    if (!liveCode.trim()) return;
    
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeCodeWithGemini(liveCode, liveLanguage, 'fix', geminiApiKey);
      
      if (analysis.fixedCode) {
        setLiveCode(analysis.fixedCode);
        toast.success("AI fixed your code!", {
          description: analysis.suggestions[0] || "Code has been improved"
        });
        
        // Re-execute the fixed code
        setTimeout(async () => {
          const result = await executeCodeEnhanced(analysis.fixedCode!, liveLanguage);
          setLiveOutput(result);
        }, 500);
      }
    } catch (error) {
      toast.error("Failed to fix code", {
        description: "AI service temporarily unavailable"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExplainCode = async (code: string = liveCode, lang: string = liveLanguage) => {
    if (!code.trim()) return;
    
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeCodeWithGemini(code, lang, 'explain', geminiApiKey);
      setCodeExplanation(analysis.explanation);
      
      // Show explanation in toast as well
      toast.success("Code analyzed!", {
        description: "Check the explanation panel for details"
      });
    } catch (error) {
      setCodeExplanation("Failed to analyze code. AI service temporarily unavailable.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Live code execution with enhanced features
  React.useEffect(() => {
    if (liveCode.trim().length > 0) {
      const timeoutId = setTimeout(async () => {
        try {
          const result = await executeCodeEnhanced(liveCode, liveLanguage);
          setLiveOutput(result);
          
          // Auto-explain simple code snippets
          if (!result.error && liveCode.length < 200 && activeTab === "split") {
            handleExplainCode();
          }
        } catch (error) {
          setLiveOutput({
            output: [],
            error: 'Failed to execute code. Please check your code and internet connection.',
            suggestions: ['Verify your code syntax', 'Check your internet connection']
          });
        }
      }, 1500); // Slightly longer delay for better UX
      
      return () => clearTimeout(timeoutId);
    }
  }, [liveCode, liveLanguage, activeTab]);

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(date));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-deadpool-black to-deadpool-gray dark:from-black dark:to-deadpool-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Your Practicals</h1>
            <p className="text-gray-300 mt-2">
              View all practicals and add new ones
            </p>
          </div>
          <div className="flex gap-2 mt-4 md:mt-0">
            <Dialog open={isTemplatesDialogOpen} onOpenChange={setIsTemplatesDialogOpen}>
              <DialogTrigger asChild>
                <Button className="deadpool-btn">
                  <FileCode className="mr-2 h-4 w-4" /> Code Templates
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[80vw] md:max-w-[800px] bg-deadpool-gray border-deadpool text-white dark:bg-black max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-xl text-deadpool">Code Templates</DialogTitle>
                  <DialogDescription className="text-gray-300">
                    Select a template to get started quickly
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <CodeTemplates 
                    templates={codeTemplates} 
                    onSelectTemplate={handleTemplateSelect} 
                  />
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsTemplatesDialogOpen(false)}
                    className="border-deadpool text-deadpool hover:bg-deadpool hover:text-white"
                  >
                    Close
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="deadpool-btn">
                  <Plus className="mr-2 h-4 w-4" /> Add New Practical
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[700px] bg-deadpool-gray border-deadpool text-white dark:bg-black max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-xl text-deadpool">Add New Practical</DialogTitle>
                  <DialogDescription className="text-gray-300">
                    Fill in the details for your new practical. All fields are required.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-200">
                      Title
                    </label>
                    <Input
                      placeholder="Practical title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="bg-deadpool-black text-white border-deadpool-gray dark:border-deadpool/30"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-200">
                      Description
                    </label>
                    <Textarea
                      placeholder="Practical description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="bg-deadpool-black text-white border-deadpool-gray dark:border-deadpool/30 min-h-[100px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-medium text-gray-200">
                        Code
                      </label>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-deadpool text-deadpool hover:bg-deadpool hover:text-white"
                        onClick={() => setIsTemplatesDialogOpen(true)}
                      >
                        <FileCode className="mr-1 h-4 w-4" /> Use Template
                      </Button>
                    </div>
                    <CodeEditor 
                      code={code} 
                      language={language}
                      onChange={setCode}
                      height="250px" 
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsAddDialogOpen(false)}
                    className="border-deadpool text-deadpool hover:bg-deadpool hover:text-white"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleAddPractical} 
                    className="deadpool-btn"
                    disabled={createPracticalMutation.isPending}
                  >
                    {createPracticalMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...
                      </>
                    ) : (
                      "Add"
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Enhanced Code Playground 3.0 */}
        <Card className="deadpool-card mb-8 dark:bg-deadpool-black/70">
          <CardHeader className="bg-gradient-to-r from-deadpool to-deadpool-accent pb-3 dark:from-deadpool/90 dark:to-deadpool-accent/90">
            <CardTitle className="text-white flex items-center justify-between">
              <div className="flex items-center">
                <Brain className="mr-2 h-6 w-6" />
                AI-Powered Code Playground 3.0
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-white/30 text-white hover:bg-white/20"
                  onClick={() => handleExplainCode()}
                  disabled={isAnalyzing || !liveCode.trim()}
                >
                  <BookOpen className="mr-1 h-4 w-4" />
                  {isAnalyzing ? "Analyzing..." : "Explain"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-green-400/50 text-green-300 hover:bg-green-500/20"
                  onClick={handleFixErrors}
                  disabled={isAnalyzing || !liveCode.trim()}
                >
                  <Zap className="mr-1 h-4 w-4" />
                  {isAnalyzing ? "Fixing..." : "AI Fix"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-deadpool/50 text-deadpool hover:bg-deadpool hover:text-white"
                  onClick={() => setIsDeadpoolChatOpen(true)}
                >
                  <MessageSquare className="mr-1 h-4 w-4" />
                  Deadpool Help
                </Button>
              </div>
            </CardTitle>
            <CardDescription className="text-white/90">
              Write code in 15+ languages with AI-powered explanations, auto-fixing, and real-time execution. Powered by Gemini AI for intelligent code analysis.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full bg-deadpool-black/50 grid grid-cols-5">
                <TabsTrigger value="editor" className="flex items-center gap-1">
                  <Code className="h-4 w-4" />
                  Editor
                </TabsTrigger>
                <TabsTrigger value="split" className="flex items-center gap-1">
                  <SplitSquareHorizontal className="h-4 w-4" />
                  Split View
                </TabsTrigger>
                <TabsTrigger value="output" className="flex items-center gap-1">
                  <Play className="h-4 w-4" />
                  Output
                </TabsTrigger>
                <TabsTrigger value="terminal" className="flex items-center gap-1">
                  <TerminalIcon className="h-4 w-4" />
                  Terminal
                </TabsTrigger>
                <TabsTrigger value="explain" className="flex items-center gap-1">
                  <Brain className="h-4 w-4" />
                  AI Explain
                </TabsTrigger>
              </TabsList>
              <TabsContent value="editor" className="mt-4">
                <CodeEditor 
                  code={liveCode} 
                  onChange={setLiveCode}
                  language={liveLanguage}
                  onExecute={(code) => handleExecuteCode(code, liveLanguage)}
                  height="300px" 
                />
              </TabsContent>
              <TabsContent value="split" className="mt-4">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white flex items-center">
                      <Code className="mr-1 h-4 w-4" />
                      Code Editor
                    </label>
                    <CodeEditor 
                      code={liveCode} 
                      onChange={setLiveCode}
                      language={liveLanguage}
                      height="400px" 
                      showToolbar={false}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white flex items-center justify-between">
                      <div className="flex items-center">
                        <Play className="mr-1 h-4 w-4" />
                        Output
                      </div>
                      {liveOutput?.executionTime && (
                        <span className="text-xs text-green-400">
                          {liveOutput.executionTime}ms
                        </span>
                      )}
                    </label>
                    <div className="bg-black p-4 rounded-md h-[400px] border border-deadpool/30 font-mono text-sm overflow-auto">
                      {!liveOutput ? (
                        <div className="text-gray-500 space-y-2">
                          <p>🚀 Ready to execute your code!</p>
                          <p className="text-xs">Supported: JS, Python, Java, C++, Go, Rust, Ruby, PHP, Swift, C#</p>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <p className="text-green-500 flex items-center">
                            <Zap className="mr-1 h-3 w-3" />
                            Execution result:
                          </p>
                          {liveOutput?.error ? (
                            <div>
                              <p className="text-red-400">
                                ❌ {liveOutput.error}
                              </p>
                              {liveOutput.suggestions && liveOutput.suggestions.length > 0 && (
                                <div className="mt-3 border-t border-gray-700 pt-2">
                                  <p className="text-yellow-400 text-xs">💡 Suggestions:</p>
                                  {liveOutput.suggestions.map((suggestion, idx) => (
                                    <p key={idx} className="text-yellow-400 opacity-80 pl-2 text-xs">
                                      • {suggestion}
                                    </p>
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div>
                              {liveOutput?.output.map((line, i) => (
                                <p key={i} className="text-green-400">
                                  ✓ {line}
                                </p>
                              ))}
                              {liveOutput.output.length === 0 && (
                                <p className="text-blue-400">✓ Code executed successfully (no output)</p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white flex items-center">
                      <Brain className="mr-1 h-4 w-4" />
                      AI Code Explanation
                    </label>
                    <div className="bg-gradient-to-b from-blue-900/20 to-purple-900/20 p-4 rounded-md h-[400px] border border-blue-500/30 text-sm overflow-auto">
                      {isAnalyzing ? (
                        <div className="flex items-center justify-center h-full">
                          <div className="text-center">
                            <Brain className="h-8 w-8 animate-pulse text-blue-400 mx-auto mb-2" />
                            <p className="text-blue-300">AI is analyzing your code...</p>
                          </div>
                        </div>
                      ) : codeExplanation ? (
                        <div className="space-y-3">
                          <div className="flex items-center text-blue-300">
                            <BookOpen className="mr-1 h-4 w-4" />
                            <span className="font-medium">Code Explanation:</span>
                          </div>
                          <div className="text-gray-300 leading-relaxed">
                            {codeExplanation}
                          </div>
                        </div>
                      ) : (
                        <div className="text-gray-500 text-center space-y-2 flex flex-col items-center justify-center h-full">
                          <Brain className="h-12 w-12 text-gray-600" />
                          <p>Write code and click "Explain" to get AI-powered insights!</p>
                          <p className="text-xs">Learn how your code works step by step</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="output" className="mt-4">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-white flex items-center">
                      <Play className="mr-1 h-4 w-4" />
                      Full Output Terminal
                    </label>
                    {liveOutput?.executionTime && (
                      <div className="text-xs text-green-400 bg-green-900/20 px-2 py-1 rounded">
                        ⚡ {liveOutput.executionTime}ms
                      </div>
                    )}
                  </div>
                  <div className="bg-black p-6 rounded-md min-h-[400px] border border-deadpool/30 font-mono text-sm overflow-auto">
                    {!liveOutput ? (
                      <div className="text-gray-500 space-y-4">
                        <div className="flex items-center">
                          <span className="text-green-500 mr-2">$</span>
                          <span>Waiting for code execution...</span>
                        </div>
                        <div className="text-xs text-gray-600 space-y-1">
                          <p>📝 Supported languages: JavaScript, Python, Java, C++, C#, Go, Ruby, Rust, PHP, Swift</p>
                          <p>🚀 Real-time execution with performance metrics</p>
                          <p>🤖 AI-powered error detection and fixing</p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center text-blue-400 border-b border-gray-700 pb-2">
                          <Zap className="mr-2 h-4 w-4" />
                          <span>Code Execution Results</span>
                        </div>
                        {liveOutput?.error ? (
                          <div className="space-y-3">
                            <div className="text-red-400 bg-red-900/20 p-3 rounded border-l-4 border-red-500">
                              <div className="flex items-center mb-1">
                                <span className="text-red-300 mr-2">❌ Error:</span>
                              </div>
                              <p className="pl-4">{liveOutput.error}</p>
                            </div>
                            {liveOutput.suggestions && liveOutput.suggestions.length > 0 && (
                              <div className="text-yellow-400 bg-yellow-900/20 p-3 rounded border-l-4 border-yellow-500">
                                <p className="font-medium mb-2">💡 Suggestions:</p>
                                <ul className="space-y-1 pl-4">
                                  {liveOutput.suggestions.map((suggestion, idx) => (
                                    <li key={idx} className="text-yellow-300">
                                      • {suggestion}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {liveOutput?.output.length > 0 ? (
                              liveOutput.output.map((line, i) => (
                                <div key={i} className="flex items-start">
                                  <span className="text-green-500 mr-2 mt-0.5">✓</span>
                                  <span className="text-green-400">{line}</span>
                                </div>
                              ))
                            ) : (
                              <div className="text-blue-400 bg-blue-900/20 p-3 rounded border-l-4 border-blue-500">
                                <div className="flex items-center">
                                  <span className="mr-2">✅</span>
                                  <span>Code executed successfully (no output generated)</span>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="terminal" className="mt-4">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-white flex items-center">
                      <TerminalIcon className="mr-1 h-4 w-4" />
                      Package Manager & Terminal
                    </label>
                    <div className="text-xs text-green-400">
                      {installedLibraries.length} libraries installed
                    </div>
                  </div>
                  <Terminal 
                    language={liveLanguage}
                    onLibraryInstalled={(library) => {
                      setInstalledLibraries(prev => [...prev, library]);
                      toast.success(`Library ${library} installed successfully!`);
                    }}
                  />
                  <div className="text-xs text-gray-400 space-y-1">
                    <p>💡 Use 'install package-name' to add libraries for error-free code execution</p>
                    <p>🚀 Popular libraries are pre-selected for each language</p>
                    <p>📦 Installed libraries help prevent import/module errors in your code</p>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="explain" className="mt-4">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-white flex items-center">
                      <Brain className="mr-1 h-4 w-4" />
                      AI Code Explanation & Learning Assistant
                    </label>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-blue-500 text-blue-400 hover:bg-blue-500/20"
                      onClick={() => handleExplainCode()}
                      disabled={isAnalyzing || !liveCode.trim()}
                    >
                      {isAnalyzing ? "Analyzing..." : "Refresh Explanation"}
                    </Button>
                  </div>
                  <div className="bg-gradient-to-br from-blue-900/30 to-purple-900/30 p-6 rounded-md min-h-[400px] border border-blue-500/30 overflow-auto">
                    {isAnalyzing ? (
                      <div className="flex items-center justify-center h-full min-h-[300px]">
                        <div className="text-center space-y-4">
                          <Brain className="h-16 w-16 animate-pulse text-blue-400 mx-auto" />
                          <div className="space-y-2">
                            <p className="text-blue-300 text-lg font-medium">AI is analyzing your code...</p>
                            <p className="text-gray-400 text-sm">Understanding logic, structure, and concepts</p>
                          </div>
                        </div>
                      </div>
                    ) : codeExplanation ? (
                      <div className="space-y-6">
                        <div className="flex items-center text-blue-300 text-lg font-medium border-b border-blue-500/30 pb-3">
                          <BookOpen className="mr-2 h-5 w-5" />
                          <span>Code Explanation & Learning Notes</span>
                        </div>
                        <div className="prose prose-invert max-w-none">
                          <div className="text-gray-200 leading-relaxed whitespace-pre-wrap">
                            {codeExplanation}
                          </div>
                        </div>
                        <div className="bg-green-900/20 p-4 rounded border-l-4 border-green-500">
                          <div className="flex items-center text-green-300 mb-2">
                            <Zap className="mr-1 h-4 w-4" />
                            <span className="font-medium">Learning Tip:</span>
                          </div>
                          <p className="text-green-200 text-sm">
                            Try modifying the code and see how it changes the output. This helps reinforce your understanding!
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center space-y-6 flex flex-col items-center justify-center h-full min-h-[300px]">
                        <Brain className="h-20 w-20 text-gray-500" />
                        <div className="space-y-2">
                          <h3 className="text-xl font-medium text-white">AI Code Explanation</h3>
                          <p className="text-gray-400 max-w-md">
                            Write some code and get detailed explanations about how it works, what concepts it demonstrates, and tips for improvement.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-500 mt-6">
                          <div className="space-y-2">
                            <p className="font-medium text-gray-300">✨ Features:</p>
                            <ul className="space-y-1">
                              <li>• Step-by-step code breakdown</li>
                              <li>• Concept explanations</li>
                              <li>• Best practice suggestions</li>
                            </ul>
                          </div>
                          <div className="space-y-2">
                            <p className="font-medium text-gray-300">🎯 Perfect for:</p>
                            <ul className="space-y-1">
                              <li>• Learning new concepts</li>
                              <li>• Understanding complex logic</li>
                              <li>• Code review and improvement</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="lab-container text-center py-16">
            <Loader2 className="h-10 w-10 animate-spin mx-auto text-deadpool mb-4" />
            <p className="text-white text-lg">Loading practicals...</p>
          </div>
        ) : practicals.length === 0 ? (
          <div className="lab-container text-center py-16">
            <h2 className="text-2xl font-bold text-white mb-4">No practicals found!</h2>
            <p className="text-gray-300 mb-8">
              No practicals have been added yet. Click the "Add New Practical" button above to add your first practical.
            </p>
            <Button 
              onClick={() => setIsAddDialogOpen(true)} 
              className="deadpool-btn"
            >
              <Plus className="mr-2 h-4 w-4" /> Add First Practical
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {practicals.map((practical) => (
              <Card key={practical.id} className="deadpool-card overflow-hidden dark:bg-deadpool-black/70">
                <CardHeader className="bg-deadpool pb-2 dark:bg-deadpool/90">
                  <CardTitle className="text-white">{practical.title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-4 text-white">
                  <p className="text-gray-300 mb-4 line-clamp-3">{practical.description}</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center text-gray-400">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span>{formatDate(practical.created_at)}</span>
                    </div>
                    <div className="flex items-center text-gray-400">
                      <Code className="h-4 w-4 mr-2" />
                      <span>{practical.code.length} characters</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="border-t border-deadpool/30 bg-deadpool-black/50 dark:bg-black/50 px-4 py-3 flex justify-between">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="border-deadpool text-deadpool hover:bg-deadpool hover:text-white"
                    onClick={() => {
                      setSelectedPractical(practical);
                      setExecutionResult(null);
                    }}
                  >
                    <Play className="h-4 w-4 mr-1" /> Run
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-destructive text-destructive hover:bg-destructive hover:text-white"
                    onClick={() => handleDeletePractical(practical.id)}
                    disabled={deletePracticalMutation.isPending}
                  >
                    {deletePracticalMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Floating Deadpool Button */}
      <FloatingDeadpoolButton
        onOpenChat={() => setIsDeadpoolChatOpen(true)}
        geminiApiKey={geminiApiKey}
        onApiKeyChange={(key) => {
          setGeminiApiKey(key);
          localStorage.setItem("gemini_api_key", key);
        }}
      />

      {/* Deadpool Chat */}
      <DeadpoolChat 
        isOpen={isDeadpoolChatOpen}
        onClose={() => setIsDeadpoolChatOpen(false)}
        currentCode={liveCode}
        currentLanguage={liveLanguage}
        currentError={liveOutput?.error || undefined}
        geminiApiKey={geminiApiKey}
      />

      {selectedPractical && (
        <Dialog open={!!selectedPractical} onOpenChange={() => setSelectedPractical(null)}>
          <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto bg-deadpool-gray border-deadpool text-white dark:bg-black">
            <DialogHeader>
              <DialogTitle className="text-xl text-deadpool">{selectedPractical.title}</DialogTitle>
              <DialogDescription className="text-gray-300">
                {selectedPractical.description}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-200">
                  Code
                </label>
                <CodeEditor 
                  code={selectedPractical.code} 
                  readOnly={true} 
                  height="250px" 
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-gray-200">
                    Output
                  </label>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleExecuteCode(selectedPractical.code)} 
                    disabled={isExecuting}
                    className="border-deadpool text-deadpool hover:bg-deadpool hover:text-white"
                  >
                    {isExecuting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-1 animate-spin" /> 
                        Processing...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-1" /> 
                        Run Code
                      </>
                    )}
                  </Button>
                </div>
                <div className="bg-black p-4 rounded-md min-h-[150px] border border-deadpool/30 font-mono text-sm">
                  {!executionResult && !isExecuting ? (
                    <p className="text-gray-500">
                      Click the "Run Code" button to see the output.
                    </p>
                  ) : isExecuting ? (
                    <p className="text-green-500">
                      &gt; Executing code...
                    </p>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-green-500">
                        &gt; Code execution result:
                      </p>
                      {executionResult?.error ? (
                        <p className="text-red-500">
                          &gt; Error: {executionResult.error}
                        </p>
                      ) : (
                        executionResult?.output.map((line, i) => (
                          <p key={i} className="text-green-500">
                            &gt; {line}
                          </p>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setSelectedPractical(null)}
                className="border-deadpool text-deadpool hover:bg-deadpool hover:text-white"
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default Practicals;
