import { supabase } from "@/integrations/supabase/client";

// Marvel character names
const marvelCharacters = [
  "Iron Man", "Captain America", "Thor", "Hulk", "Black Widow",
  "Hawkeye", "Spider-Man", "Doctor Strange", "Black Panther",
  "Captain Marvel", "Scarlet Witch", "Vision", "Ant-Man", "Wasp",
  "Star-Lord", "Gamora", "Drax", "Rocket", "Groot", "Loki",
  "Wolverine", "Deadpool", "Professor X", "Magneto", "Storm"
];

// DC character names
const dcCharacters = [
  "Superman", "Batman", "Wonder Woman", "Flash", "Aquaman",
  "Cyborg", "Green Lantern", "Shazam", "Martian Manhunter",
  "Green Arrow", "Black Canary", "Supergirl", "Batwoman",
  "Nightwing", "Robin", "Joker", "Harley Quinn", "Catwoman",
  "Lex Luthor", "Darkseid", "Sinestro", "Deathstroke", "Bane"
];

// Combined list of characters
const allCharacters = [...marvelCharacters, ...dcCharacters];

// Get a random character name
export const getRandomCharacter = (): string => {
  const index = Math.floor(Math.random() * allCharacters.length);
  return allCharacters[index];
};

// Random message templates
const fanMessages = [
  "Love the new Deadpool movie! 🔥",
  "Can't wait for Deadpool 4! 💫",
  "Wolverine and Deadpool together is epic! ⚡",
  "That scene where Deadpool breaks the fourth wall was hilarious! 😂",
  "Deadpool's costume looks amazing in this one! 🦸‍♂️",
  "The soundtrack in Deadpool 3 is fire! 🎵",
  "Hugh Jackman is the perfect Wolverine! 🐺",
  "Ryan Reynolds was born to play Deadpool! 🎭",
  "The action sequences are mind-blowing! 💥",
  "I've watched it 3 times already! 🍿",
  "This is definitely the best Deadpool movie so far! 🏆",
  "The cameos in this movie were unexpected! 🎬",
  "The post-credit scene has me hyped! 🚀",
  "Deadpool's healing factor is so cool! ⚡",
  "The humor in this movie is spot on! 😄"
];

const chatMessages = [
  "Hey everyone! Just saw the new movie! 🎬",
  "What did you think about that surprise cameo? 😱",
  "Anyone catch that Easter egg in the background? 🥚",
  "The fight scene at the end was epic! ⚔️",
  "I'm dressing up as Deadpool for Halloween this year 🎃",
  "Who else thinks the sequel will be even better? 🤔",
  "That reference to X-Men was perfect 👌",
  "I almost spilled my popcorn during that jump scare 🍿",
  "My favorite quote was definitely *[redacted for spoilers]* 🤐",
  "Did anyone stay for the post-credits? 🎥",
  "The special effects were next level 🌟",
  "I'm going to see it again this weekend! 🎫",
  "Who was your favorite supporting character? 🤷‍♂️",
  "That fourth wall break had me rolling! 🤣",
  "Does anyone know if they're planning a crossover? 🦸‍♂️"
];

// Store dummy messages locally to display them
let localFanMessages: Array<{id: string, username: string, message: string, created_at: string}> = [];
let localChatMessages: Array<{id: string, username: string, message: string, created_at: string}> = [];

// Create a dummy fan wall message and store locally
export const createDummyFanWallMessage = (): void => {
  const character = getRandomCharacter();
  const message = fanMessages[Math.floor(Math.random() * fanMessages.length)];
  
  const dummyMessage = {
    id: crypto.randomUUID(),
    username: character,
    message: message,
    created_at: new Date().toISOString()
  };
  
  localFanMessages.unshift(dummyMessage);
  
  // Keep only the latest 20 messages
  if (localFanMessages.length > 20) {
    localFanMessages = localFanMessages.slice(0, 20);
  }
};

// Create a dummy chat message and store locally
export const createDummyChatMessage = (): void => {
  const character = getRandomCharacter();
  const message = chatMessages[Math.floor(Math.random() * chatMessages.length)];
  
  const dummyMessage = {
    id: crypto.randomUUID(),
    username: character,
    message: message,
    created_at: new Date().toISOString()
  };
  
  localChatMessages.push(dummyMessage);
  
  // Keep only the latest 50 messages
  if (localChatMessages.length > 50) {
    localChatMessages = localChatMessages.slice(-50);
  }
};

// Get local fan wall messages
export const getLocalFanWallMessages = () => {
  return [...localFanMessages];
};

// Get local chat messages
export const getLocalChatMessages = () => {
  return [...localChatMessages];
};

// Add a user message to local storage
export const addUserFanWallMessage = (username: string, message: string) => {
  const userMessage = {
    id: crypto.randomUUID(),
    username: username,
    message: message,
    created_at: new Date().toISOString()
  };
  
  localFanMessages.unshift(userMessage);
  
  if (localFanMessages.length > 20) {
    localFanMessages = localFanMessages.slice(0, 20);
  }
};

// Add a user chat message to local storage
export const addUserChatMessage = (username: string, message: string) => {
  const userMessage = {
    id: crypto.randomUUID(),
    username: username,
    message: message,
    created_at: new Date().toISOString()
  };
  
  localChatMessages.push(userMessage);
  
  if (localChatMessages.length > 50) {
    localChatMessages = localChatMessages.slice(-50);
  }
};

// Add a dummy vote to a random poll option (this still works with the database)
export const addDummyPollVote = async (): Promise<void> => {
  try {
    // First get available polls
    const { data: polls } = await supabase
      .from('polls')
      .select('id')
      .eq('is_active', true);
    
    if (!polls || polls.length === 0) return;
    
    // Pick a random poll
    const randomPoll = polls[Math.floor(Math.random() * polls.length)];
    
    // Get options for that poll
    const { data: options } = await supabase
      .from('poll_options')
      .select('id, votes_count')
      .eq('poll_id', randomPoll.id);
    
    if (!options || options.length === 0) return;
    
    // Pick a random option
    const randomOption = options[Math.floor(Math.random() * options.length)];
    
    const newVoteCount = (randomOption.votes_count || 0) + 1;
    
    await supabase
      .from('poll_options')
      .update({ votes_count: newVoteCount })
      .eq('id', randomOption.id);
  } catch (error) {
    console.error('Error adding dummy vote:', error);
  }
};

// Generate initial dummy activity
export const generateInitialDummyActivity = (
  fanWallCount = 8, 
  chatCount = 8
): void => {
  // Create initial fan wall messages
  for (let i = 0; i < fanWallCount; i++) {
    createDummyFanWallMessage();
  }
  
  // Create initial chat messages
  for (let i = 0; i < chatCount; i++) {
    createDummyChatMessage();
  }
};

// Generate a batch of dummy activities
export const generateDummyActivity = async (
  fanWallCount = 0, 
  chatCount = 0, 
  pollVotesCount = 0
): Promise<void> => {
  // Create fan wall messages locally
  for (let i = 0; i < fanWallCount; i++) {
    createDummyFanWallMessage();
  }
  
  // Create chat messages locally
  for (let i = 0; i < chatCount; i++) {
    createDummyChatMessage();
  }
  
  // Add poll votes (these still go to database)
  const pollPromises = Array(pollVotesCount).fill(0).map(() => addDummyPollVote());
  await Promise.all(pollPromises);
};
