-- Add face_descriptor column to profiles table
alter table public.profiles 
add column if not exists face_descriptor text;

-- This column will store the face recognition data as JSON string
-- Format: "[0.123, -0.456, 0.789, ...]" (128 numbers)
