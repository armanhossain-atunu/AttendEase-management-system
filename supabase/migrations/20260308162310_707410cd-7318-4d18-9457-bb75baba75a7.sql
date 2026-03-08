
-- Add foreign keys to profiles for join support
ALTER TABLE public.attendance
  ADD CONSTRAINT attendance_user_id_profiles_fk
  FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.leave_requests
  ADD CONSTRAINT leave_requests_user_id_profiles_fk
  FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
