
-- Seed departments for each college
-- We use a DO block to iterate through colleges and create departments for each
DO $$
DECLARE
  col RECORD;
  dept_name text;
  dept_code text;
  dept_names text[] := ARRAY['Computer Science', 'Electronics', 'Electrical', 'Mechanical', 'Civil', 'Chemical', 'Biotechnology', 'Information Technology', 'Physics', 'Mathematics'];
  dept_codes text[] := ARRAY['CS', 'ECE', 'EE', 'ME', 'CE', 'ChE', 'BT', 'IT', 'PHY', 'MATH'];
  i integer;
  short_name text;
BEGIN
  FOR col IN SELECT id, name FROM colleges LOOP
    short_name := split_part(col.name, ' ', 1);
    FOR i IN 1..array_length(dept_names, 1) LOOP
      INSERT INTO departments (college_id, name, code)
      VALUES (col.id, dept_names[i], dept_codes[i] || '-' || short_name)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;
END;
$$;
