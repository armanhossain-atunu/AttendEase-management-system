
-- Add new profile columns
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS education text,
  ADD COLUMN IF NOT EXISTS contact_number text,
  ADD COLUMN IF NOT EXISTS salary numeric,
  ADD COLUMN IF NOT EXISTS id_photo_url text;

-- Create storage bucket for ID photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('id-photos', 'id-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: users can upload their own, admins can view all
CREATE POLICY "Users can upload own id photo"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'id-photos' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can update own id photo"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'id-photos' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Anyone can view id photos"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'id-photos');
