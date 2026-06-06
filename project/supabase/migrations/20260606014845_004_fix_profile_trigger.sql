
-- Replace the handle_new_user function with a robust version that:
-- 1. Creates profile with all metadata fields (full_name, year, roll_number)
-- 2. Resolves college/department names to UUIDs from the reference tables
-- 3. Handles username collisions by appending a numeric suffix
-- 4. Never fails silently - uses EXCEPTION handling

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
DECLARE
  v_username text;
  v_full_name text;
  v_college_name text;
  v_dept_name text;
  v_year text;
  v_roll_number text;
  v_college_id uuid;
  v_dept_id uuid;
  v_suffix integer;
  v_base_username text;
BEGIN
  -- Extract metadata from the user's raw_user_meta_data
  v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', '');
  v_college_name := COALESCE(NEW.raw_user_meta_data->>'college', '');
  v_dept_name := COALESCE(NEW.raw_user_meta_data->>'department', '');
  v_year := COALESCE(NEW.raw_user_meta_data->>'year', '1');
  v_roll_number := COALESCE(NEW.raw_user_meta_data->>'roll_number', '');

  -- Derive base username from email prefix or provided username
  v_base_username := COALESCE(
    NEW.raw_user_meta_data->>'username',
    split_part(NEW.email, '@', 1)
  );

  -- Handle username uniqueness by appending suffix if needed
  v_username := v_base_username;
  v_suffix := 1;
  WHILE EXISTS (SELECT 1 FROM profiles WHERE username = v_username) LOOP
    v_username := v_base_username || v_suffix::text;
    v_suffix := v_suffix + 1;
  END LOOP;

  -- Resolve college name to UUID (case-insensitive match)
  IF v_college_name IS NOT NULL AND v_college_name <> '' THEN
    SELECT id INTO v_college_id FROM colleges WHERE name ILIKE v_college_name LIMIT 1;
  END IF;

  -- Resolve department name to UUID (match within the user's college, or any college)
  IF v_dept_name IS NOT NULL AND v_dept_name <> '' THEN
    IF v_college_id IS NOT NULL THEN
      SELECT id INTO v_dept_id FROM departments WHERE name ILIKE v_dept_name AND college_id = v_college_id LIMIT 1;
    END IF;
    -- Fallback: match department in any college
    IF v_dept_id IS NULL THEN
      SELECT id INTO v_dept_id FROM departments WHERE name ILIKE v_dept_name LIMIT 1;
    END IF;
  END IF;

  -- Insert the profile with all available data
  INSERT INTO profiles (
    id,
    username,
    full_name,
    college_id,
    department_id,
    year,
    roll_number,
    trust_score,
    trust_level,
    is_verified,
    is_admin,
    badges
  ) VALUES (
    NEW.id,
    v_username,
    v_full_name,
    v_college_id,
    v_dept_id,
    COALESCE(v_year::integer, 1),
    v_roll_number,
    0,
    'bronze',
    false,
    false,
    '{}'::text[]
  );

  RETURN NEW;

EXCEPTION WHEN OTHERS THEN
  -- If profile creation fails for any reason, log it but don't block user creation
  -- The profile can be created later via the application
  RAISE LOG 'handle_new_user failed for user %: %', NEW.id, SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
