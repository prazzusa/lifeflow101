-- Rate limiting table for Edge Functions
CREATE TABLE public.rate_limits (
  key TEXT PRIMARY KEY,
  count INT NOT NULL DEFAULT 0,
  window_start TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX rate_limits_window_idx ON public.rate_limits (key, window_start);

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- No policies for authenticated/anon; service role bypasses RLS.
