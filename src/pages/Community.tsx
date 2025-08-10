
import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import FanWall from '@/components/FanWall';
import ChatRoom from '@/components/ChatRoom';
import PollsSection from '@/components/PollsSection';
import ProfileCustomizer from '@/components/ProfileCustomizer';
import { Heart, MessageCircle, BarChart3, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

const Community = () => {
  // Check if we need to create initial polls
  useEffect(() => {
    const createInitialPolls = async () => {
      // Check if any polls exist
      const { data: existingPolls, error } = await supabase
        .from('polls')
        .select('id')
        .limit(1);
      
      if (error) {
        console.error("Error checking polls:", error);
        return;
      }
      
      // If no polls exist, create initial ones
      if (!existingPolls || existingPolls.length === 0) {
        const polls = [
          {
            title: "Favorite Deadpool Movie",
            description: "Which Deadpool movie is your favorite?",
            is_active: true
          },
          {
            title: "Best Deadpool Moment",
            description: "What's the most memorable Deadpool moment?",
            is_active: true
          },
          {
            title: "Best Team-Up Character",
            description: "Who's the best character to team up with Deadpool?",
            is_active: true
          }
        ];
        
        // Create the polls
        for (const poll of polls) {
          const { data: newPoll, error: pollError } = await supabase
            .from('polls')
            .insert(poll)
            .select()
            .single();
            
          if (pollError) {
            console.error("Error creating poll:", pollError);
            continue;
          }
          
          // Create options based on poll type
          let options = [];
          switch (newPoll.title) {
            case "Favorite Deadpool Movie":
              options = [
                { option_text: "Deadpool (2016)", poll_id: newPoll.id },
                { option_text: "Deadpool 2 (2018)", poll_id: newPoll.id },
                { option_text: "Deadpool & Wolverine (2024)", poll_id: newPoll.id }
              ];
              break;
            case "Best Deadpool Moment":
              options = [
                { option_text: "Fourth wall breaks", poll_id: newPoll.id },
                { option_text: "Action scenes", poll_id: newPoll.id },
                { option_text: "Witty one-liners", poll_id: newPoll.id },
                { option_text: "Emotional moments", poll_id: newPoll.id }
              ];
              break;
            case "Best Team-Up Character":
              options = [
                { option_text: "Wolverine", poll_id: newPoll.id },
                { option_text: "Cable", poll_id: newPoll.id },
                { option_text: "Domino", poll_id: newPoll.id },
                { option_text: "Colossus", poll_id: newPoll.id },
                { option_text: "Negasonic Teenage Warhead", poll_id: newPoll.id }
              ];
              break;
          }
          
          // Add options to the poll
          if (options.length > 0) {
            const { error: optionsError } = await supabase
              .from('poll_options')
              .insert(options);
              
            if (optionsError) {
              console.error("Error creating poll options:", optionsError);
            }
          }
        }
      }
    };
    
    createInitialPolls();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-deadpool-black dark:to-deadpool-gray">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">
            <span className="text-deadpool">Deadpool</span> Community Hub
          </h1>
          <p className="text-xl text-muted-foreground">
            Connect with fellow fans, share your thoughts, and vote on your favorite moments!
          </p>
        </div>

        <Tabs defaultValue="fanwall" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="fanwall" className="flex items-center gap-2">
              <Heart className="w-4 h-4" />
              Fan Wall
            </TabsTrigger>
            <TabsTrigger value="chat" className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              Chat Room
            </TabsTrigger>
            <TabsTrigger value="polls" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Polls
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Profile
            </TabsTrigger>
          </TabsList>

          <TabsContent value="fanwall" className="mt-6">
            <div className="max-w-6xl mx-auto">
              <FanWall />
            </div>
          </TabsContent>

          <TabsContent value="chat" className="mt-6">
            <div className="max-w-6xl mx-auto">
              <ChatRoom />
            </div>
          </TabsContent>

          <TabsContent value="polls" className="mt-6">
            <div className="max-w-6xl mx-auto">
              <PollsSection />
            </div>
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <div className="max-w-2xl mx-auto">
              <ProfileCustomizer />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Community;
