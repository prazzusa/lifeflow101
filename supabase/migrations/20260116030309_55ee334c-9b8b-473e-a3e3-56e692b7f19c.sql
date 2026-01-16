-- Create a table for favorite foods
CREATE TABLE public.favorite_foods (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '🍽️',
  base_calories INTEGER NOT NULL,
  base_serving INTEGER NOT NULL DEFAULT 100,
  serving_unit TEXT NOT NULL DEFAULT 'g',
  protein NUMERIC NOT NULL DEFAULT 0,
  carbs NUMERIC NOT NULL DEFAULT 0,
  fat NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.favorite_foods ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own favorite foods" 
ON public.favorite_foods 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own favorite foods" 
ON public.favorite_foods 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own favorite foods" 
ON public.favorite_foods 
FOR DELETE 
USING (auth.uid() = user_id);