-- Enforce ownership and prevent user_id spoofing
CREATE OR REPLACE FUNCTION public.set_owner_id()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.user_id := auth.uid();
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
      RAISE EXCEPTION 'user_id cannot be changed';
    END IF;
  END IF;

  IF NEW.user_id IS NULL THEN
    RAISE EXCEPTION 'user_id cannot be null';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Ensure user_id is NOT NULL (idempotent safety)
ALTER TABLE public.profiles ALTER COLUMN user_id SET NOT NULL;
ALTER TABLE public.habits ALTER COLUMN user_id SET NOT NULL;
ALTER TABLE public.workouts ALTER COLUMN user_id SET NOT NULL;
ALTER TABLE public.food_logs ALTER COLUMN user_id SET NOT NULL;
ALTER TABLE public.weight_logs ALTER COLUMN user_id SET NOT NULL;
ALTER TABLE public.reminders ALTER COLUMN user_id SET NOT NULL;
ALTER TABLE public.reflections ALTER COLUMN user_id SET NOT NULL;
ALTER TABLE public.check_ins ALTER COLUMN user_id SET NOT NULL;
ALTER TABLE public.favorite_foods ALTER COLUMN user_id SET NOT NULL;

-- Attach ownership trigger to user-owned tables
CREATE TRIGGER set_owner_profiles
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_owner_id();

CREATE TRIGGER set_owner_habits
BEFORE INSERT OR UPDATE ON public.habits
FOR EACH ROW EXECUTE FUNCTION public.set_owner_id();

CREATE TRIGGER set_owner_workouts
BEFORE INSERT OR UPDATE ON public.workouts
FOR EACH ROW EXECUTE FUNCTION public.set_owner_id();

CREATE TRIGGER set_owner_food_logs
BEFORE INSERT OR UPDATE ON public.food_logs
FOR EACH ROW EXECUTE FUNCTION public.set_owner_id();

CREATE TRIGGER set_owner_weight_logs
BEFORE INSERT OR UPDATE ON public.weight_logs
FOR EACH ROW EXECUTE FUNCTION public.set_owner_id();

CREATE TRIGGER set_owner_reminders
BEFORE INSERT OR UPDATE ON public.reminders
FOR EACH ROW EXECUTE FUNCTION public.set_owner_id();

CREATE TRIGGER set_owner_reflections
BEFORE INSERT OR UPDATE ON public.reflections
FOR EACH ROW EXECUTE FUNCTION public.set_owner_id();

CREATE TRIGGER set_owner_check_ins
BEFORE INSERT OR UPDATE ON public.check_ins
FOR EACH ROW EXECUTE FUNCTION public.set_owner_id();

CREATE TRIGGER set_owner_favorite_foods
BEFORE INSERT OR UPDATE ON public.favorite_foods
FOR EACH ROW EXECUTE FUNCTION public.set_owner_id();
