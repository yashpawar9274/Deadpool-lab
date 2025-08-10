
import React, { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { fetchPolls, fetchPollOptions, voteOnPoll, type Poll, type PollOption } from '@/services/communityService';
import { generateDummyActivity } from '@/services/dummyUsersService';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { BarChart3, Vote } from 'lucide-react';

const PollsSection = () => {
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const { data: polls = [], isLoading } = useQuery({
    queryKey: ['polls'],
    queryFn: fetchPolls,
  });

  // Add dummy votes periodically
  useEffect(() => {
    // First check if we have polls with low vote counts
    const checkAndGenerateInitial = async () => {
      if (polls.length > 0) {
        // Get options for all polls to check vote counts
        const pollIds = polls.map(poll => poll.id);
        let lowVotes = false;
        
        for (const pollId of pollIds) {
          const options = await fetchPollOptions(pollId);
          const totalVotes = options.reduce((sum, option) => sum + (option.votes_count || 0), 0);
          if (totalVotes < 8) {
            lowVotes = true;
            break;
          }
        }
        
        if (lowVotes) {
          // Add some initial votes
          await generateDummyActivity(0, 0, 15);
          queryClient.invalidateQueries({ queryKey: ['pollOptions'] });
        }
      }
    };
    
    checkAndGenerateInitial();
    
    // Periodically add new votes (every 20-45 seconds)
    const interval = setInterval(() => {
      const shouldAddVote = Math.random() > 0.3; // 70% chance
      if (shouldAddVote && polls.length > 0) {
        generateDummyActivity(0, 0, 1).then(() => {
          queryClient.invalidateQueries({ queryKey: ['pollOptions'] });
        });
      }
    }, Math.floor(Math.random() * 25000) + 20000);
    
    return () => clearInterval(interval);
  }, [queryClient, polls]);

  const voteMutation = useMutation({
    mutationFn: ({ pollId, optionId }: { pollId: string; optionId: string }) =>
      voteOnPoll(pollId, optionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pollOptions'] });
      toast({
        title: "Vote cast!",
        description: "Your vote has been recorded.",
      });
    },
    onError: (error: any) => {
      if (error.message.includes('duplicate key')) {
        toast({
          title: "Already voted",
          description: "You have already voted on this poll.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to cast vote. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  const PollCard = ({ poll }: { poll: Poll }) => {
    const { data: options = [] } = useQuery({
      queryKey: ['pollOptions', poll.id],
      queryFn: () => fetchPollOptions(poll.id),
    });

    const totalVotes = options.reduce((sum, option) => sum + (option.votes_count || 0), 0);

    const handleVote = (optionId: string) => {
      if (!session) {
        toast({
          title: "Login required",
          description: "Please log in to vote on polls.",
          variant: "destructive",
        });
        return;
      }
      voteMutation.mutate({ pollId: poll.id, optionId });
    };

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-deadpool" />
            {poll.title}
          </CardTitle>
          {poll.description && (
            <p className="text-sm text-muted-foreground">{poll.description}</p>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {options.map((option: PollOption) => {
            const percentage = totalVotes > 0 ? ((option.votes_count || 0) / totalVotes) * 100 : 0;
            
            return (
              <div key={option.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{option.option_text}</span>
                  <span className="text-sm text-muted-foreground">
                    {option.votes_count || 0} votes
                  </span>
                </div>
                <div className="space-y-2">
                  <Progress value={percentage} className="h-2" />
                  <Button
                    onClick={() => handleVote(option.id)}
                    disabled={voteMutation.isPending}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <Vote className="w-4 h-4 mr-2" />
                    Vote for this option
                  </Button>
                </div>
              </div>
            );
          })}
          
          <div className="pt-2 text-center text-sm text-muted-foreground">
            Total votes: {totalVotes}
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-8">Loading polls...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h2 className="text-3xl font-bold mb-2">Community Polls</h2>
        <p className="text-muted-foreground">
          Vote on your favorite Deadpool moments and see what the community thinks!
        </p>
      </div>

      <div className="space-y-6">
        {polls.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No polls available at the moment.</p>
            </CardContent>
          </Card>
        ) : (
          polls.map((poll) => <PollCard key={poll.id} poll={poll} />)
        )}
      </div>
    </div>
  );
};

export default PollsSection;
