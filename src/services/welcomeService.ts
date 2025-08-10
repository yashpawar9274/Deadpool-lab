
import { supabase } from "@/integrations/supabase/client";

export interface WelcomeMessage {
  id: string;
  message: string;
}

export const getRandomWelcomeMessage = async (): Promise<string> => {
  try {
    const { data, error } = await supabase
      .from("welcome_messages")
      .select("*");

    if (error || !data || data.length === 0) {
      console.error("Error fetching welcome messages:", error);
      return "Welcome to Deadpool 2.0 LAB!";
    }

    // Pick a random message
    const randomIndex = Math.floor(Math.random() * data.length);
    return data[randomIndex].message;
  } catch (error) {
    console.error("Error in getRandomWelcomeMessage:", error);
    return "Welcome to Deadpool 2.0 LAB!";
  }
};
