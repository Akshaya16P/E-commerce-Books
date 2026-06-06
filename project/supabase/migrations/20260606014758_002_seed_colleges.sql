
-- Seed colleges data
INSERT INTO colleges (name, city, state) VALUES
  ('IIT Delhi', 'New Delhi', 'Delhi'),
  ('IIT Bombay', 'Mumbai', 'Maharashtra'),
  ('IIT Madras', 'Chennai', 'Tamil Nadu'),
  ('IIT Kanpur', 'Kanpur', 'Uttar Pradesh'),
  ('IIT Kharagpur', 'Kharagpur', 'West Bengal'),
  ('NIT Trichy', 'Trichy', 'Tamil Nadu'),
  ('NIT Surathkal', 'Surathkal', 'Karnataka'),
  ('NIT Calicut', 'Calicut', 'Kerala'),
  ('NIT Warangal', 'Warangal', 'Telangana'),
  ('NIT Rourkela', 'Rourkela', 'Odisha'),
  ('BITS Pilani', 'Pilani', 'Rajasthan'),
  ('BITS Goa', 'Goa', 'Goa'),
  ('BITS Hyderabad', 'Hyderabad', 'Telangana'),
  ('VIT Vellore', 'Vellore', 'Tamil Nadu'),
  ('DTU', 'New Delhi', 'Delhi'),
  ('IIIT Hyderabad', 'Hyderabad', 'Telangana'),
  ('IIIT Delhi', 'New Delhi', 'Delhi'),
  ('COEP Pune', 'Pune', 'Maharashtra'),
  ('Jadavpur University', 'Kolkata', 'West Bengal'),
  ('NSUT Delhi', 'New Delhi', 'Delhi')
ON CONFLICT DO NOTHING;
