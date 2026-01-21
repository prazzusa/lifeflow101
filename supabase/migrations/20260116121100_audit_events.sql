-- Audit events table (append-only)
CREATE TABLE public.audit_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  actor_user_id UUID,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX audit_events_actor_idx ON public.audit_events (actor_user_id, created_at DESC);
CREATE INDEX audit_events_entity_idx ON public.audit_events (entity_type, entity_id);

ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own audit events"
ON public.audit_events
FOR SELECT
USING (auth.uid() = actor_user_id);

CREATE POLICY "Users can insert their own audit events"
ON public.audit_events
FOR INSERT
WITH CHECK (auth.uid() = actor_user_id);

-- No UPDATE/DELETE policies: only service role can modify

CREATE OR REPLACE FUNCTION public.log_audit_event()
RETURNS TRIGGER AS $$
DECLARE
  v_entity_id UUID;
BEGIN
  IF TG_OP = 'DELETE' THEN
    v_entity_id := OLD.id;
  ELSE
    v_entity_id := NEW.id;
  END IF;

  INSERT INTO public.audit_events (actor_user_id, action, entity_type, entity_id, metadata)
  VALUES (auth.uid(), TG_OP, TG_TABLE_NAME, v_entity_id, jsonb_build_object('schema', TG_TABLE_SCHEMA));

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Attach audit triggers to core user data tables
CREATE TRIGGER audit_habits
AFTER INSERT OR UPDATE OR DELETE ON public.habits
FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

CREATE TRIGGER audit_workouts
AFTER INSERT OR UPDATE OR DELETE ON public.workouts
FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

CREATE TRIGGER audit_reflections
AFTER INSERT OR UPDATE OR DELETE ON public.reflections
FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

CREATE TRIGGER audit_reminders
AFTER INSERT OR UPDATE OR DELETE ON public.reminders
FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

CREATE TRIGGER audit_food_logs
AFTER INSERT OR UPDATE OR DELETE ON public.food_logs
FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

CREATE TRIGGER audit_weight_logs
AFTER INSERT OR UPDATE OR DELETE ON public.weight_logs
FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

CREATE TRIGGER audit_check_ins
AFTER INSERT OR UPDATE OR DELETE ON public.check_ins
FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();
