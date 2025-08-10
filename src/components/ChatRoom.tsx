
import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { MessageCircle, Send } from 'lucide-react';
import { 
  generateInitialDummyActivity, 
  generateDummyActivity, 
  getLocalChatMessages, 
  addUserChatMessage 
} from '@/services/dummyUsersService';

interface ChatMessage {
  id: string;
  username: string;
  message: string;
  created_at: string;
}

const ChatRoom = () => {
  const [message, setMessage] = useState('');
  const [guestUsername, setGuestUsername] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { session } = useAuth();

  // Initialize dummy data and set up intervals
  useEffect(() => {
    // Generate initial dummy messages
    generateInitialDummyActivity(0, 8);
    setMessages(getLocalChatMessages());
    
    // Periodically add new messages (every 20-40 seconds)
    const interval = setInterval(() => {
      const shouldAddMessage = Math.random() > 0.4; // 60% chance
      if (shouldAddMessage) {
        generateDummyActivity(0, 1, 0);
        setMessages(getLocalChatMessages());
      }
    }, Math.floor(Math.random() * 20000) + 20000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const username = session?.user?.email?.split('@')[0] || guestUsername || 'Anonymous';
    
    try {
      // Add message locally
      addUserChatMessage(username, message.trim());
      setMessages(getLocalChatMessages());
      setMessage('');
      
      toast({
        title: "Message sent!",
        description: "Your message has been added to the chat.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
      console.error('Error sending message:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card className="h-[600px] flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-deadpool" />
            Deadpool Fan Chat
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col">
          <div className="flex-1 overflow-y-auto mb-4 space-y-3 max-h-[400px]">
            {messages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No messages yet. Start the conversation!
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="flex items-start gap-3">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-deadpool text-white text-xs">
                      {msg.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm">{msg.username}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(msg.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2">
                      {msg.message}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {!session && (
              <Input
                placeholder="Your name"
                value={guestUsername}
                onChange={(e) => setGuestUsername(e.target.value)}
                className="max-w-xs"
              />
            )}
            <div className="flex gap-2">
              <Input
                placeholder="Type your message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={500}
                className="flex-1"
              />
              <Button 
                type="submit" 
                disabled={!message.trim()}
                size="icon"
                className="deadpool-btn"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ChatRoom;
