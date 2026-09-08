CREATE TABLE public.orders (
  reference text PRIMARY KEY,
  email text NOT NULL DEFAULT '',
  order_date date NOT NULL DEFAULT current_date,
  method text NOT NULL DEFAULT 'Mail-in',
  store text NOT NULL DEFAULT '',
  payment_status text NOT NULL DEFAULT 'unpaid',
  fulfillment_status text NOT NULL DEFAULT 'assessing',
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  total numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.orders TO anon;
GRANT SELECT, INSERT, UPDATE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read orders" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Anyone can create orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update orders" ON public.orders FOR UPDATE USING (true) WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.set_orders_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER orders_updated_at BEFORE UPDATE ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.set_orders_updated_at();

ALTER TABLE public.orders REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;

INSERT INTO public.orders (reference, email, order_date, method, store, payment_status, fulfillment_status, items, total) VALUES
('KS-20260803-A41C7D','customer@kaitori.jp','2026-08-03','Mail-in','Mail-in centre','processing','assessing','[{"name":"iPhone 15 Pro 256GB","condition":"Good","quantity":1,"amount":118000},{"name":"AirPods Pro (2nd gen)","condition":"Fair","quantity":1,"amount":14500}]'::jsonb,132500),
('KS-20260714-77B902','customer@kaitori.jp','2026-07-14','In-store','Akabane Store','paid','completed','[{"name":"Nintendo Switch OLED","condition":"Good","quantity":1,"amount":26800},{"name":"Yamazaki 12 Year 700ml","condition":"Sealed","quantity":2,"amount":96000}]'::jsonb,122800),
('KS-20260620-3F1E58','customer@kaitori.jp','2026-06-20','Mail-in','Mail-in centre','paid','received','[{"name":"Sony A7 III body","condition":"Good","quantity":1,"amount":92000}]'::jsonb,92000),
('KS-20260511-90CC12','guest@kaitori.jp','2026-05-11','Corporate','Ikebukuro Store','unpaid','cancelled','[{"name":"Galaxy S23 128GB x5","condition":"Mixed","quantity":5,"amount":210000}]'::jsonb,210000);