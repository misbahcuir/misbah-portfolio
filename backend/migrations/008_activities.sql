-- Courses became Activities: conferences, seminars, webinars and courses in one list, with the kind in `note`.
-- Only the untouched sample changes; entries written in the dashboard stay as they are.
INSERT INTO entries (section, title, org, period, note, bullets, tags)
SELECT 'course', v.title, 'Organizer or institution', 'Month Year', v.kind,
       ARRAY['Sample entry: edit or delete it in the dashboard.'], ARRAY['Topic']
FROM (VALUES ('Sample conference', 'Conference'), ('Sample webinar', 'Webinar')) AS v (title, kind)
WHERE EXISTS (SELECT 1 FROM entries WHERE section = 'course' AND title = 'Sample course' AND org = 'Platform or institution');

UPDATE entries
SET note = 'Course', org = 'Organizer or institution', bullets = ARRAY['Sample entry: edit or delete it in the dashboard.'], tags = ARRAY['Topic']
WHERE section = 'course' AND title = 'Sample course' AND org = 'Platform or institution';
