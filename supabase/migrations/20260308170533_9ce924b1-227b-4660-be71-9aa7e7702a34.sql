
-- Add employee_id column
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS employee_id text UNIQUE;

-- Create a function to auto-generate employee IDs
CREATE OR REPLACE FUNCTION public.generate_employee_id()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  next_num integer;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(employee_id FROM 5) AS integer)), 0) + 1
  INTO next_num
  FROM public.profiles
  WHERE employee_id IS NOT NULL AND employee_id LIKE 'EMP-%';
  
  NEW.employee_id := 'EMP-' || LPAD(next_num::text, 3, '0');
  RETURN NEW;
END;
$$;

-- Trigger to auto-set employee_id on insert
CREATE TRIGGER set_employee_id
  BEFORE INSERT ON public.profiles
  FOR EACH ROW
  WHEN (NEW.employee_id IS NULL)
  EXECUTE FUNCTION public.generate_employee_id();

-- Backfill existing profiles
DO $$
DECLARE
  rec RECORD;
  counter integer := 1;
BEGIN
  FOR rec IN SELECT id FROM public.profiles WHERE employee_id IS NULL ORDER BY created_at ASC
  LOOP
    UPDATE public.profiles SET employee_id = 'EMP-' || LPAD(counter::text, 3, '0') WHERE id = rec.id;
    counter := counter + 1;
  END LOOP;
END;
$$;
