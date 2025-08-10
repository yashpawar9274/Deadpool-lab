
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Heart, MessageCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { 
  generateInitialDummyActivity, 
  generateDummyActivity, 
  getLocalFanWallMessages, 
  addUserFanWallMessage 
} from '@/services/dummyUsersService';

interface FanMessage {
  id: string;
  username: string;
  message: string;
  created_at: string;
}

const FanWall = () => {
  const [message, setMessage] = useState('');
  const [guestUsername, setGuestUsername] = useState('');
  const [messages, setMessages] = useState<FanMessage[]>([]);
  const { session } = useAuth();

  // Initialize dummy data and set up intervals
  useEffect(() => {
    // Generate initial dummy messages
    generateInitialDummyActivity(8, 0);
    setMessages(getLocalFanWallMessages());
    
    // Periodically add new messages (every 30-60 seconds)
    const interval = setInterval(() => {
      const shouldAddMessage = Math.random() > 0.5; // 50% chance
      if (shouldAddMessage) {
        generateDummyActivity(1, 0, 0);
        setMessages(getLocalFanWallMessages());
      }
    }, Math.floor(Math.random() * 30000) + 30000);
    
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const username = session?.user?.email?.split('@')[0] || guestUsername || 'Anonymous';
    
    try {
      // Add message locally
      addUserFanWallMessage(username, message.trim());
      setMessages(getLocalFanWallMessages());
      setMessage('');
      
      toast({
        title: "Message posted!",
        description: "Your message has been added to the fan wall.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to post message. Please try again.",
        variant: "destructive",
      });
      console.error('Error posting message:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h2 className="text-3xl font-bold mb-2 text-center">
          <span className="text-deadpool">Deadpool</span> Fan Wall
        </h2>
        <p className="text-muted-foreground text-center">
          Share your thoughts about the Merc with a Mouth!
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-deadpool" />
            Share Your Love for Deadpool
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!session && (
              <Input
                placeholder="Your name"
                value={guestUsername}
                onChange={(e) => setGuestUsername(e.target.value)}
                className="max-w-xs"
              />
            )}
            <Textarea
              placeholder="What do you love about Deadpool?"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={500}
              rows={3}
            />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {message.length}/500 characters
              </span>
              <Button 
                type="submit" 
                disabled={!message.trim()}
                className="deadpool-btn"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Post Message
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {messages.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-muted-foreground">
                No messages yet. Be the first to share your love for Deadpool!
              </p>
            </CardContent>
          </Card>
        ) : (
          messages.map((msg) => (
            <Card key={msg.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-deadpool text-white">
                      {msg.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{msg.username}</h4>
                      <span className="text-sm text-muted-foreground">
                        {new Date(msg.created_at).toLocaleDateString()} at{' '}
                        {new Date(msg.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {msg.message}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default FanWall;
