-- Two more lists: completed courses and activities, and awards.
ALTER TABLE entries DROP CONSTRAINT IF EXISTS entries_section_check;
ALTER TABLE entries ADD CONSTRAINT entries_section_check
  CHECK (section IN ('education', 'experience', 'leadership', 'publication', 'project', 'course', 'award'));

-- One sample in each, and in projects, to be replaced from the dashboard.
INSERT INTO entries (section, title, org, period, note, bullets, tags)
SELECT v.* FROM (VALUES
  ('course', 'Sample course', 'Platform or institution', 'Month Year', 'Sample entry: edit or delete it in the dashboard',
   ARRAY['Write one or two lines here about what the course or activity covered.'], ARRAY['Topic', 'Skill']),
  ('award', 'Sample award', 'Organization that gave it', 'Month Year', 'Sample entry: edit or delete it in the dashboard',
   ARRAY['Write one or two lines here about what the award was for.'], ARRAY[]::text[]),
  ('project', 'Sample research project', 'University or partners', '', 'In progress',
   ARRAY['Sample entry: edit or delete it in the dashboard. Write here what the project asks, how you are doing it, and your part in it.'], ARRAY['Topic', 'Method'])
) AS v (section, title, org, period, note, bullets, tags)
WHERE NOT EXISTS (SELECT 1 FROM entries e WHERE e.section = v.section);
