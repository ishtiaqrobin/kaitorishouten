DROP POLICY IF EXISTS "Anyone can read reservations" ON public.reservations;
DROP POLICY IF EXISTS "Anyone can create reservations" ON public.reservations;
DROP POLICY IF EXISTS "Anyone can update reservations" ON public.reservations;

DROP POLICY IF EXISTS "Anyone can read orders" ON public.orders;
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;
DROP POLICY IF EXISTS "Anyone can update orders" ON public.orders;

REVOKE ALL ON public.reservations FROM anon, authenticated;
REVOKE ALL ON public.orders FROM anon, authenticated;

GRANT ALL ON public.reservations TO service_role;
GRANT ALL ON public.orders TO service_role;

ALTER PUBLICATION supabase_realtime DROP TABLE public.reservations;
ALTER PUBLICATION supabase_realtime DROP TABLE public.orders;