
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface Practical {
  id: string;
  title: string;
  description: string;
  code: string;
  created_at: string;
  user_id?: string | null;
}

// Fetch all practicals
export const fetchAllPracticals = async () => {
  try {
    const { data, error } = await supabase
      .from("practicals")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching practicals:", error);
      toast.error("Failed to load practicals");
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error in fetchAllPracticals:", error);
    toast.error("An unexpected error occurred");
    return [];
  }
};

// Create a new practical
export const createNewPractical = async (practical: {
  title: string;
  description: string;
  code: string;
  userId?: string;
}) => {
  try {
    // Log for debugging
    console.log("Creating new practical:", practical);
    
    const { data, error } = await supabase
      .from("practicals")
      .insert({
        title: practical.title,
        description: practical.description,
        code: practical.code,
        user_id: practical.userId || null // Allow null user_id for anonymous users
      })
      .select();

    if (error) {
      console.error("Error creating practical:", error);
      toast.error("Failed to save practical: " + error.message);
      return null;
    }

    toast.success("Practical created successfully!");
    return data[0];
  } catch (error) {
    console.error("Error in createNewPractical:", error);
    toast.error("An unexpected error occurred");
    return null;
  }
};

// Delete a practical
export const deletePractical = async (practicalId: string) => {
  try {
    const { error } = await supabase
      .from("practicals")
      .delete()
      .eq("id", practicalId);

    if (error) {
      console.error("Error deleting practical:", error);
      toast.error("Failed to delete practical");
      return false;
    }

    toast.success("Practical deleted successfully!");
    return true;
  } catch (error) {
    console.error("Error in deletePractical:", error);
    toast.error("An unexpected error occurred");
    return false;
  }
};

// Add a function to update favicon with the Deadpool image
export const updateFavicon = () => {
  const link = document.querySelector("link[rel*='icon']") as HTMLLinkElement || document.createElement('link');
  link.type = 'image/png';
  link.rel = 'shortcut icon';
  link.href = '/lovable-uploads/e120bbc4-a97c-4986-a8a1-729a52ec5bc3.png';
  document.getElementsByTagName('head')[0].appendChild(link);
};
