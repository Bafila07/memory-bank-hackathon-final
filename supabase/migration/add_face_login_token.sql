-- Add a secure face login token to profiles
-- This token will be used to authenticate via face recognition
alter table public.profiles add column if not exists face_login_token text;

-- Create a function to generate a random token
create or replace function generate_face_token()
returns text as $$
begin
  return encode(gen_random_bytes(32), 'hex');
end;
$$ language plpgsql;

-- Generate tokens for existing profiles that have face descriptors
update public.profiles
set face_login_token = generate_face_token()
where face_descriptor is not null and face_login_token is null;
