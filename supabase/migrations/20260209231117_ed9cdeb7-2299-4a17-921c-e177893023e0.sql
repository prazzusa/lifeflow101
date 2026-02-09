
-- Add InBody metrics to weight_logs
ALTER TABLE public.weight_logs 
  ADD COLUMN smm numeric NULL,
  ADD COLUMN pbf numeric NULL,
  ADD COLUMN ecw numeric NULL;

-- Add InBody metrics to profiles for current values
ALTER TABLE public.profiles
  ADD COLUMN current_smm numeric NULL,
  ADD COLUMN current_pbf numeric NULL,
  ADD COLUMN current_ecw numeric NULL;
