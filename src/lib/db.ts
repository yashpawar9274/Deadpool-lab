
import { Practical, fetchAllPracticals, createNewPractical, deletePractical } from "@/services/practicalService";
import { supabase } from "@/integrations/supabase/client";

// These functions are now just wrappers around our Supabase service
// This helps maintain backward compatibility with existing code

export const getPracticalsByUserId = (userId: string): Practical[] => {
  // This is a simplified version that returns an empty array
  // The actual data will be fetched using React Query in the component
  return [];
};

export const createPractical = async (practical: {
  title: string;
  description: string;
  code: string;
  userId?: string;
}): Promise<Practical | null> => {
  // We don't require userId anymore since we allow anonymous submissions
  return await createNewPractical(practical);
};

export const deletePracticalById = async (id: string): Promise<boolean> => {
  return await deletePractical(id);
};
