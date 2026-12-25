CREATE OR REPLACE FUNCTION public.is_store_image_owner(_owner_id text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id::text = _owner_id
      AND ur.role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_store_image_owner(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_store_image_owner(text) TO anon, authenticated, service_role;

UPDATE storage.objects
SET owner_id = (
  SELECT ur.user_id::text
  FROM public.user_roles ur
  WHERE ur.role = 'admin'
  ORDER BY ur.user_id
  LIMIT 1
)
WHERE bucket_id = 'product-images'
  AND owner_id IS NULL;

ALTER POLICY product_images_public_referenced ON storage.objects
TO anon
USING (
  bucket_id = 'product-images'
  AND EXISTS (
    SELECT 1
    FROM public.products p
    WHERE storage.objects.name = ANY(p.images)
  )
  AND (
    owner_id = (select auth.uid()::text)
    OR public.is_store_image_owner(owner_id)
  )
);

ALTER POLICY product_images_authenticated_read ON storage.objects
TO authenticated
USING (
  bucket_id = 'product-images'
  AND (
    (
      owner_id = (select auth.uid()::text)
      AND (select public.has_role((select auth.uid()), 'admin'))
    )
    OR (
      public.is_store_image_owner(owner_id)
      AND EXISTS (
        SELECT 1
        FROM public.products p
        WHERE storage.objects.name = ANY(p.images)
      )
    )
  )
);