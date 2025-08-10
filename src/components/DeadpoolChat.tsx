import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MessageSquare, Send, Loader2, X, Zap, Code, HelpCircle } from 'lucide-react';
import { toast } from '@/components/ui/sonner';

interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

interface DeadpoolChatProps {
  isOpen: boolean;
  onClose: () => void;
  currentCode?: string;
  currentLanguage?: string;
  currentError?: string;
  geminiApiKey?: string;
}

const DeadpoolChat: React.FC<DeadpoolChatProps> = ({
  isOpen,
  onClose,
  currentCode,
  currentLanguage,
  currentError,
  geminiApiKey
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Add welcome message when chat opens
      const welcomeMessage: ChatMessage = {
        id: Date.now().toString(),
        content: "Arre bhai! Main Deadpool hun, tumhara coding ka saathi! 🎭\n\nCode mein problem hai? Error aa raha hai? No tension! Main tumhe help karunga.\n\nBolo kya chahiye:\n• Code explain karna hai? 💡\n• Error fix karna hai? 🔧\n• Best practices batane hain? ✨\n• Koi programming doubt hai? 🤔",
        isUser: false,
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, messages.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const generateDeadpoolResponse = async (userMessage: string): Promise<string> => {
    if (!geminiApiKey) {
      return "Oye! Gemini API key nahi hai! Pehle API key set kar, phir main tumhe help kar sakta hun. 😅";
    }

    try {
      const context = currentCode ? `\n\nCurrent code:\n\`\`\`${currentLanguage}\n${currentCode}\n\`\`\`` : '';
      const errorContext = currentError ? `\n\nCurrent error:\n${currentError}` : '';
      
      const prompt = `You are Deadpool, the funny and helpful coding assistant. Respond in Hinglish (mix of Hindi and English) with Deadpool's witty personality and humor. Help with coding problems, explain concepts, and fix errors.

Context: ${context}${errorContext}

User question: ${userMessage}

Guidelines:
- Be funny and use Deadpool's humor
- Mix Hindi and English naturally (Hinglish)
- Be helpful with coding
- Use emojis appropriately
- Keep responses concise but informative
- If it's a code error, provide solutions
- If explaining code, break it down simply`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiApiKey}`, {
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
            temperature: 0.8,
            maxOutputTokens: 500,
          }
        })
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      return data.candidates[0]?.content?.parts[0]?.text || "Sorry yaar, kuch technical problem aa gayi. Dobara try kar! 😅";
    } catch (error) {
      console.error('Gemini API error:', error);
      return "API mein kuch gadbad hai! Internet check kar ya API key verify kar. Main wait kar raha hun! 🤖";
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputMessage,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await generateDeadpoolResponse(inputMessage);
      
      // Simulate typing delay for better UX
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const deadpoolMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: response,
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, deadpoolMessage]);
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: "Oops! Kuch technical problem aa gayi. Thoda wait kar ke phir try kar! 😅",
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickActions = [
    { text: "Code explain karo", icon: Code },
    { text: "Error fix karo", icon: Zap },
    { text: "Best practices batao", icon: HelpCircle }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] bg-deadpool-black border-deadpool text-white">
        <DialogHeader className="border-b border-deadpool/30 pb-3">
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-deadpool rounded-full flex items-center justify-center mr-2">
                <span className="text-white text-sm font-bold">DP</span>
              </div>
              <span className="text-deadpool">Deadpool AI Assistant</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="border-deadpool/50 text-deadpool hover:bg-deadpool hover:text-white"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col h-[500px]">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-lg ${
                    message.isUser
                      ? 'bg-deadpool text-white'
                      : 'bg-deadpool-gray border border-deadpool/30 text-white'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  <span className="text-xs opacity-70 mt-1 block">
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-deadpool-gray border border-deadpool/30 p-3 rounded-lg">
                  <div className="flex items-center space-x-1">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-deadpool rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-deadpool rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-deadpool rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                    <span className="text-xs text-gray-300 ml-2">Deadpool is typing...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          {currentCode && (
            <div className="border-t border-deadpool/30 p-3">
              <p className="text-xs text-gray-300 mb-2">Quick Actions:</p>
              <div className="flex flex-wrap gap-2">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => setInputMessage(action.text)}
                    className="text-xs border-deadpool/50 text-deadpool hover:bg-deadpool hover:text-white"
                  >
                    <action.icon className="h-3 w-3 mr-1" />
                    {action.text}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="border-t border-deadpool/30 p-4">
            <div className="flex items-center space-x-2">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Deadpool se kuch poocho... 🎭"
                className="flex-1 bg-deadpool-gray border-deadpool/30 text-white"
                disabled={isTyping}
              />
              <Button
                onClick={sendMessage}
                disabled={!inputMessage.trim() || isTyping}
                className="deadpool-btn"
              >
                {isTyping ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeadpoolChat;