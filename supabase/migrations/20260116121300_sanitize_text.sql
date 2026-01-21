-- Sanitization helpers for free-text fields
CREATE OR REPLACE FUNCTION public.sanitize_text_content(input TEXT)
RETURNS TEXT AS $$
BEGIN
  IF input IS NULL THEN
    RETURN NULL;
  END IF;

  -- Strip script tags
  input := regexp_replace(input, '(?is)<script.*?>.*?</script>', '', 'g');
  -- Strip inline event handlers (onload=, onclick=, etc.)
  input := regexp_replace(input, '(?i)on[a-z]+\\s*=\\s*(".*?"|''.*?''|[^\\s>]+)', '', 'g');
  -- Strip javascript: URLs
  input := regexp_replace(input, '(?i)javascript:', '', 'g');

  RETURN input;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

CREATE OR REPLACE FUNCTION public.sanitize_user_content()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_TABLE_NAME = 'habits' THEN
    NEW.title := public.sanitize_text_content(NEW.title);
    NEW.note := public.sanitize_text_content(NEW.note);
  ELSIF TG_TABLE_NAME = 'workouts' THEN
    NEW.exercise_name := public.sanitize_text_content(NEW.exercise_name);
    NEW.notes := public.sanitize_text_content(NEW.notes);
  ELSIF TG_TABLE_NAME = 'reflections' THEN
    NEW.content := public.sanitize_text_content(NEW.content);
  ELSIF TG_TABLE_NAME = 'reminders' THEN
    NEW.title := public.sanitize_text_content(NEW.title);
  ELSIF TG_TABLE_NAME = 'check_ins' THEN
    NEW.reflection := public.sanitize_text_content(NEW.reflection);
  ELSIF TG_TABLE_NAME = 'weight_logs' THEN
    NEW.notes := public.sanitize_text_content(NEW.notes);
  ELSIF TG_TABLE_NAME = 'favorite_foods' THEN
    NEW.name := public.sanitize_text_content(NEW.name);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sanitize_habits
BEFORE INSERT OR UPDATE ON public.habits
FOR EACH ROW EXECUTE FUNCTION public.sanitize_user_content();

CREATE TRIGGER sanitize_workouts
BEFORE INSERT OR UPDATE ON public.workouts
FOR EACH ROW EXECUTE FUNCTION public.sanitize_user_content();

CREATE TRIGGER sanitize_reflections
BEFORE INSERT OR UPDATE ON public.reflections
FOR EACH ROW EXECUTE FUNCTION public.sanitize_user_content();

CREATE TRIGGER sanitize_reminders
BEFORE INSERT OR UPDATE ON public.reminders
FOR EACH ROW EXECUTE FUNCTION public.sanitize_user_content();

CREATE TRIGGER sanitize_check_ins
BEFORE INSERT OR UPDATE ON public.check_ins
FOR EACH ROW EXECUTE FUNCTION public.sanitize_user_content();

CREATE TRIGGER sanitize_weight_logs
BEFORE INSERT OR UPDATE ON public.weight_logs
FOR EACH ROW EXECUTE FUNCTION public.sanitize_user_content();

CREATE TRIGGER sanitize_favorite_foods
BEFORE INSERT OR UPDATE ON public.favorite_foods
FOR EACH ROW EXECUTE FUNCTION public.sanitize_user_content();
