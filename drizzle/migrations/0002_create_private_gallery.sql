CREATE TABLE public.gallery_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL,
 storage_path text NOT NULL UNIQUE,
 filename text NOT NULL CHECK (char_length(filename) BETWEEN 1 AND 255),
 caption text NOT NULL DEFAULT '' CHECK (char_length(caption) <= 1000),
 mime_type text NOT NULL CHECK (mime_type IN ('image/jpeg','image/png','image/webp','image/gif','image/avif','image/heic','image/heif','image/tiff','image/bmp','video/mp4','video/webm','video/quicktime','video/x-m4v','video/x-msvideo','video/x-matroska','video/mpeg','video/3gpp')),
 byte_size bigint NOT NULL CHECK (byte_size > 0 AND byte_size <= 2147483648),
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (storage_path = owner_id::text || '/' || id::text || '/original')
);
CREATE INDEX gallery_items_owner_order ON public.gallery_items(owner_id, created_at DESC, id DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gallery_items TO authenticated;
GRANT ALL ON public.gallery_items TO service_role;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY gallery_owner_read ON public.gallery_items FOR SELECT TO authenticated USING (owner_id = auth.uid() AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY gallery_owner_insert ON public.gallery_items FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid() AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY gallery_owner_update ON public.gallery_items FOR UPDATE TO authenticated USING (owner_id = auth.uid() AND public.has_role(auth.uid(), 'admin')) WITH CHECK (owner_id = auth.uid() AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY gallery_owner_delete ON public.gallery_items FOR DELETE TO authenticated USING (owner_id = auth.uid() AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY gallery_storage_read ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'rae-gallery' AND (storage.foldername(name))[1] = auth.uid()::text AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY gallery_storage_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'rae-gallery' AND (storage.foldername(name))[1] = auth.uid()::text AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY gallery_storage_delete ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'rae-gallery' AND (storage.foldername(name))[1] = auth.uid()::text AND public.has_role(auth.uid(), 'admin'));