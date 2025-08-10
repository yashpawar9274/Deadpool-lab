
-- Modify the practicals table to make user_id nullable
ALTER TABLE public.practicals 
ALTER COLUMN user_id DROP NOT NULL;

-- Remove existing RLS policies that depend on auth.uid()
DROP POLICY IF EXISTS "Users can view their own practicals" ON public.practicals;
DROP POLICY IF EXISTS "Users can create their own practicals" ON public.practicals;
DROP POLICY IF EXISTS "Users can update their own practicals" ON public.practicals;
DROP POLICY IF EXISTS "Users can delete their own practicals" ON public.practicals;

-- Create new policies that allow anonymous access
CREATE POLICY "Anyone can view practicals" 
  ON public.practicals 
  FOR SELECT 
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can create practicals" 
  ON public.practicals 
  FOR INSERT 
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can update practicals" 
  ON public.practicals 
  FOR UPDATE 
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can delete practicals" 
  ON public.practicals 
  FOR DELETE 
  TO anon, authenticated
  USING (true);
