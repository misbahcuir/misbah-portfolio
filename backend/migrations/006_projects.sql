-- Research projects are entries too.
ALTER TABLE entries DROP CONSTRAINT IF EXISTS entries_section_check;
ALTER TABLE entries ADD CONSTRAINT entries_section_check
  CHECK (section IN ('education', 'experience', 'leadership', 'publication', 'project'));
