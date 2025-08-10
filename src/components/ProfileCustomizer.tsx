
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { fetchUserProfile, updateUserProfile, createUserProfile, type UserProfile } from '@/services/communityService';
import { useAuth } from '@/contexts/AuthContext';
import { useTempAuth } from '@/contexts/TempAuthContext';
import { toast } from '@/hooks/use-toast';
import { User, Camera, Save, Shuffle } from 'lucide-react';

const ProfileCustomizer = () => {
  const { session } = useAuth();
  const { user: tempUser } = useTempAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    deadpool_nickname: '',
    avatar_url: ''
  });

  // Use either Supabase auth or temp auth
  const currentUser = session?.user || tempUser;
  const currentUserId = session?.user?.id || tempUser?.id;

  const { data: profile, isLoading } = useQuery({
    queryKey: ['userProfile', currentUserId],
    queryFn: () => currentUserId ? fetchUserProfile(currentUserId) : null,
    enabled: !!currentUserId && !!session, // Only fetch if using Supabase auth
  });

  const createProfileMutation = useMutation({
    mutationFn: createUserProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile', currentUserId] });
      toast({
        title: "Profile created!",
        description: "Your profile has been successfully created.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create profile. Please try again.",
        variant: "destructive",
      });
      console.error('Error creating profile:', error);
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: updateUserProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile', currentUserId] });
      setIsEditing(false);
      toast({
        title: "Profile updated!",
        description: "Your profile has been successfully updated.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
      console.error('Error updating profile:', error);
    },
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        username: profile.username || '',
        deadpool_nickname: profile.deadpool_nickname || '',
        avatar_url: profile.avatar_url || ''
      });
    } else if (currentUser) {
      // Set default username from email or temp auth username
      const defaultUsername = session?.user?.email?.split('@')[0] || tempUser?.username || 'Anonymous';
      setFormData({
        username: defaultUsername,
        deadpool_nickname: '',
        avatar_url: ''
      });
    }
  }, [profile, currentUser, session, tempUser]);

  const handleSave = () => {
    if (!session) {
      // For temp auth users, just save locally and show success
      toast({
        title: "Profile saved locally!",
        description: "Your profile has been saved for this session.",
      });
      setIsEditing(false);
      return;
    }

    if (profile) {
      updateProfileMutation.mutate(formData);
    } else {
      createProfileMutation.mutate(formData);
    }
  };

  const generateRandomNickname = () => {
    const deadpoolNicknames = [
      'Maximum Effort Merc',
      'Taco Tuesday Hero',
      'Fourth Wall Breaker',
      'Katana Collector',
      'Healing Factor Legend',
      'Sass Master Supreme',
      'Bullet Time Dodger',
      'Chimichanga Champion',
      'Red Suit Warrior',
      'Wise-Cracking Anti-Hero',
      'Merc with a Mouth',
      'Regenerating Rebel',
      'Sarcasm Specialist',
      'Chaos Coordinator',
      'Anti-Hero Extraordinaire',
      'Weapon X Survivor',
      'Canadian Cutup',
      'Fourth Wall Destroyer',
      'Maximum Carnage Creator',
      'Unhinged Vigilante'
    ];
    const randomNickname = deadpoolNicknames[Math.floor(Math.random() * deadpoolNicknames.length)];
    setFormData(prev => ({ ...prev, deadpool_nickname: randomNickname }));
  };

  const generateRandomAvatar = () => {
    const avatarUrls = [
      'https://i.pravatar.cc/150?img=1',
      'https://i.pravatar.cc/150?img=2',
      'https://i.pravatar.cc/150?img=3',
      'https://i.pravatar.cc/150?img=4',
      'https://i.pravatar.cc/150?img=5',
      'https://i.pravatar.cc/150?img=6',
      'https://i.pravatar.cc/150?img=7',
      'https://i.pravatar.cc/150?img=8'
    ];
    const randomAvatar = avatarUrls[Math.floor(Math.random() * avatarUrls.length)];
    setFormData(prev => ({ ...prev, avatar_url: randomAvatar }));
  };

  if (!currentUser) {
    return (
      <Card className="max-w-md mx-auto">
        <CardContent className="text-center py-8">
          <User className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">Please log in to customize your profile.</p>
        </CardContent>
      </Card>
    );
  }

  if (session && isLoading) {
    return (
      <Card className="max-w-md mx-auto">
        <CardContent className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-deadpool mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading profile...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="w-5 h-5 text-deadpool" />
          Profile Customization
          {!session && (
            <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
              Demo Mode
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center">
          <Avatar className="w-24 h-24 mx-auto mb-4">
            <AvatarImage src={formData.avatar_url} />
            <AvatarFallback className="bg-deadpool text-white text-xl">
              {formData.username.charAt(0).toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          
          {isEditing && (
            <div className="space-y-2">
              <Input
                placeholder="Avatar URL (https://...)"
                value={formData.avatar_url}
                onChange={(e) => setFormData(prev => ({ ...prev, avatar_url: e.target.value }))}
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={generateRandomAvatar}
                  className="flex-1"
                >
                  <Shuffle className="w-4 h-4 mr-2" />
                  Random Avatar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFormData(prev => ({ ...prev, avatar_url: '' }))}
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Remove
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Username</label>
            {isEditing ? (
              <Input
                value={formData.username}
                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                placeholder="Your username"
                maxLength={30}
              />
            ) : (
              <p className="text-sm bg-gray-100 dark:bg-gray-800 rounded px-3 py-2">
                {profile?.username || formData.username || 'Not set'}
              </p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Deadpool Nickname</label>
            {isEditing ? (
              <div className="space-y-2">
                <Input
                  value={formData.deadpool_nickname}
                  onChange={(e) => setFormData(prev => ({ ...prev, deadpool_nickname: e.target.value }))}
                  placeholder="Your Deadpool nickname"
                  maxLength={50}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={generateRandomNickname}
                  className="w-full"
                >
                  <Shuffle className="w-4 h-4 mr-2" />
                  Generate Random Nickname
                </Button>
              </div>
            ) : (
              <p className="text-sm bg-gray-100 dark:bg-gray-800 rounded px-3 py-2">
                {profile?.deadpool_nickname || formData.deadpool_nickname || 'Not set'}
              </p>
            )}
          </div>

          {currentUser && (
            <div>
              <label className="text-sm font-medium mb-2 block">Account Type</label>
              <p className="text-sm bg-gray-100 dark:bg-gray-800 rounded px-3 py-2">
                {session ? 'Supabase Account' : 'Demo Account'}
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button
                onClick={handleSave}
                disabled={updateProfileMutation.isPending || createProfileMutation.isPending}
                className="flex-1 deadpool-btn"
              >
                <Save className="w-4 h-4 mr-2" />
                {profile && session ? 'Save Changes' : 'Save Profile'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditing(false);
                  if (profile) {
                    setFormData({
                      username: profile.username || '',
                      deadpool_nickname: profile.deadpool_nickname || '',
                      avatar_url: profile.avatar_url || ''
                    });
                  }
                }}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              onClick={() => setIsEditing(true)}
              className="w-full deadpool-btn"
            >
              {profile || session ? 'Edit Profile' : 'Customize Profile'}
            </Button>
          )}
        </div>

        {!session && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              <strong>Demo Mode:</strong> Changes are saved locally for this session only. 
              Sign up for a full account to save permanently!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProfileCustomizer;
