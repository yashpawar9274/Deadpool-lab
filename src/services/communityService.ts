
import { supabase } from "@/integrations/supabase/client";

export interface FanWallMessage {
  id: string;
  user_id: string | null;
  username: string;
  message: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string | null;
  username: string;
  message: string;
  created_at: string;
}

export interface Poll {
  id: string;
  title: string;
  description: string | null;
  created_at: string;
  ends_at: string | null;
  is_active: boolean | null;
}

export interface PollOption {
  id: string;
  poll_id: string | null;
  option_text: string;
  votes_count: number | null;
}

export interface UserProfile {
  id: string;
  user_id: string | null;
  username: string;
  avatar_url: string | null;
  deadpool_nickname: string | null;
  created_at: string;
  updated_at: string;
}

// Poll Service
export const fetchPolls = async (): Promise<Poll[]> => {
  const { data, error } = await supabase
    .from('polls')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching polls:', error);
    throw error;
  }
  return data || [];
};

export const fetchPollOptions = async (pollId: string): Promise<PollOption[]> => {
  const { data, error } = await supabase
    .from('poll_options')
    .select('*')
    .eq('poll_id', pollId)
    .order('option_text');

  if (error) {
    console.error('Error fetching poll options:', error);
    throw error;
  }
  return data || [];
};

export const voteOnPoll = async (pollId: string, optionId: string): Promise<void> => {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    // For anonymous users, just update the vote count directly
    const { data: currentOption, error: fetchError } = await supabase
      .from('poll_options')
      .select('votes_count')
      .eq('id', optionId)
      .single();

    if (fetchError) {
      console.error('Error fetching current vote count:', fetchError);
      return;
    }

    const newVoteCount = (currentOption.votes_count || 0) + 1;

    const { error: updateError } = await supabase
      .from('poll_options')
      .update({ votes_count: newVoteCount })
      .eq('id', optionId);

    if (updateError) {
      console.error('Error updating vote count:', updateError);
    }
    return;
  }

  // For authenticated users, add to poll_votes table first
  const { error: voteError } = await supabase
    .from('poll_votes')
    .insert({
      poll_id: pollId,
      option_id: optionId,
      user_id: user.id
    });

  if (voteError) {
    console.error('Error inserting vote:', voteError);
    throw voteError;
  }

  // Update the vote count
  const { data: currentOption, error: fetchError } = await supabase
    .from('poll_options')
    .select('votes_count')
    .eq('id', optionId)
    .single();

  if (fetchError) {
    console.error('Error fetching current vote count:', fetchError);
    return;
  }

  const newVoteCount = (currentOption.votes_count || 0) + 1;

  const { error: updateError } = await supabase
    .from('poll_options')
    .update({ votes_count: newVoteCount })
    .eq('id', optionId);

  if (updateError) {
    console.error('Error updating vote count:', updateError);
  }
};

// User Profile Service
export const fetchUserProfile = async (userId: string): Promise<UserProfile | null> => {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching user profile:', error);
    throw error;
  }
  return data;
};

export const createUserProfile = async (profile: Partial<UserProfile>): Promise<UserProfile> => {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) throw new Error('Must be logged in to create profile');

  const { data, error } = await supabase
    .from('user_profiles')
    .insert({
      user_id: user.id,
      username: profile.username || user.email?.split('@')[0] || 'Anonymous',
      deadpool_nickname: profile.deadpool_nickname || null,
      avatar_url: profile.avatar_url || null
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating user profile:', error);
    throw error;
  }
  return data;
};

export const updateUserProfile = async (profile: Partial<UserProfile>): Promise<UserProfile> => {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) throw new Error('Must be logged in to update profile');

  const { data, error } = await supabase
    .from('user_profiles')
    .update({
      ...profile,
      updated_at: new Date().toISOString()
    })
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
  return data;
};
