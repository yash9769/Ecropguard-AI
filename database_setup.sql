-- Reset the Public Schema (Safely drops tables without destroying the core schema extensions)
DROP TABLE IF EXISTS "public"."scan_history" CASCADE;
DROP TABLE IF EXISTS "public"."profiles" CASCADE;
DROP TABLE IF EXISTS "public"."diseases" CASCADE;

-- 1. Create User Profiles Table (Linked to Auth)
CREATE TABLE "public"."profiles" (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    name TEXT,
    location TEXT,
    language TEXT DEFAULT 'English',
    alerts_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Turn on Row Level Security (RLS)
ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;

-- Allow users to read and update their own profiles
CREATE POLICY "Users can view own profile" ON "public"."profiles" FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON "public"."profiles" FOR UPDATE USING (auth.uid() = id);

-- 2. Create Scan History Table
CREATE TABLE "public"."scan_history" (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    disease_name TEXT NOT NULL,
    confidence NUMERIC,
    severity TEXT,
    description TEXT,
    treatment JSONB,
    image_url TEXT,
    crop TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Turn on Row Level Security (RLS)
ALTER TABLE "public"."scan_history" ENABLE ROW LEVEL SECURITY;

-- Allow users to fully manage their own scans
CREATE POLICY "Users can insert own scans" ON "public"."scan_history" FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view own scans" ON "public"."scan_history" FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own scans" ON "public"."scan_history" FOR DELETE USING (auth.uid() = user_id);


-- Automatically create a profile when a new user registers in Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (new.id, new.raw_user_meta_data->>'full_name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger the profile creation on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
