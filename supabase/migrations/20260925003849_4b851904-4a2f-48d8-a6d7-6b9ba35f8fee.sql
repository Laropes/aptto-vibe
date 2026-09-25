DROP POLICY IF EXISTS "categories_public_write" ON public.categories;
DROP POLICY IF EXISTS "products_public_write" ON public.products;
REVOKE INSERT, UPDATE, DELETE ON public.categories FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.products FROM anon, authenticated;