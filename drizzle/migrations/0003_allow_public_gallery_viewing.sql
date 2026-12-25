GRANT SELECT ON public.gallery_items TO anon;
CREATE POLICY gallery_public_read ON public.gallery_items FOR SELECT TO anon USING (byte_size > 0);
ALTER POLICY gallery_owner_read ON public.gallery_items TO authenticated USING (byte_size > 0);
CREATE POLICY gallery_public_storage_read ON storage.objects FOR SELECT TO anon USING (bucket_id = 'rae-gallery' AND EXISTS (SELECT 1 FROM public.gallery_items g WHERE g.storage_path = name));
ALTER POLICY gallery_storage_read ON storage.objects TO authenticated USING (bucket_id = 'rae-gallery' AND (EXISTS (SELECT 1 FROM public.gallery_items g WHERE g.storage_path = name) OR ((storage.foldername(name))[1] = (select auth.uid())::text AND (select public.has_role((select auth.uid()), 'admin')))));