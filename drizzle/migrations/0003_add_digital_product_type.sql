ALTER TABLE public.products ADD COLUMN is_digital boolean NOT NULL DEFAULT false;
CREATE INDEX products_is_digital_created_at_idx ON public.products (is_digital, created_at DESC);
COMMENT ON COLUMN public.products.is_digital IS 'Digital products use direct payment without shipping or delivery details; existing products remain physical.';