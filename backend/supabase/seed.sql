-- Sample content from src/lib/data/fixtures.ts. Rows flagged sample stay labelled in the UI.
-- Idempotent: safe to run again.

insert into public.circles (slug, name, summary, format, tags, sort_order) values
  ('impromptu-debates', 'Impromptu Debates', 'Get a surprise topic, speak for two minutes, hear honest and kind feedback.', 'Weekend online rounds', array['speaking']::public.circle_tag[], 1),
  ('fluency-coaching', 'Certified Fluency Coaching', 'Weekly coaching in groups of four with Shweta Shukla. Small enough that everyone speaks every session.', 'Weekly, 4 people per batch', array['speaking', 'career']::public.circle_tag[], 2),
  ('connect-circle', 'Connect Circle', 'Curated wellness circles of 10 to 12 peers. Share stories, play bonding games, make real friends.', 'Small group sessions', array['wellness']::public.circle_tag[], 3),
  ('mind-nutrients', 'Mind Nutrients', 'Invite-only weekly micro-sharing on hard skills: case frameworks, valuation, operations.', 'Weekly peer sessions', array['skills', 'career']::public.circle_tag[], 4),
  ('blueprint-syndicate', 'Blueprint Syndicate', 'Co-create business ideas and co-lead startup projects with other student builders.', 'Project teams', array['startup', 'skills']::public.circle_tag[], 5),
  ('weirdo-theatre', 'Weirdo Theatre Collective', 'Writing, script reading and live acting meetups for people who like a stage with a story.', 'Volunteer meetups', array['creative', 'speaking']::public.circle_tag[], 6),
  ('professionals-mba', 'Professionals Group (MBA and CA)', 'City meetups for MBA and CA students and graduates. Referrals, skills, no ego.', 'Local city chapters', array['career']::public.circle_tag[], 7),
  ('professionals-open', 'Professionals Group (Open)', 'Local corporate chapters and referrals for everyone outside MBA and CA tracks.', 'Local city chapters', array['career']::public.circle_tag[], 8),
  ('casing-challenge', 'Soft Skills Casing Challenge', 'Solve practical business and social problems in teams of three. Practise leading a discussion.', 'Ongoing team challenge', array['skills', 'speaking']::public.circle_tag[], 9)
on conflict (slug) do nothing;

insert into public.events (slug, title, kind, starts_at, city, format, capacity, summary, details, status, sample) values
  ('impromptu-debates-stage-presence', 'Impromptu Debates and Stage Presence', 'competition', '2026-12-13T11:00:00+05:30', 'Online', 'Online', 60, 'A surprise topic, two minutes, and a supportive room. Winners get a certified badge.', array['You get your topic 30 seconds before you speak.', 'Each speaker gets two minutes and short feedback from peers.', 'Open to first-timers. Nobody is marked down for nerves.']::text[], 'published', true),
  ('connect-circle-wellness-mixer', 'Connect Circle Wellness Mixer', 'workshop', '2026-12-20T17:30:00+05:30', 'Bengaluru', 'In person', 24, 'Share stories, play bonding games and meet people who care about the same things.', array['Groups of 10 to 12 with a trained host.', 'Phones down for the first hour.', 'Ends with an optional open-mic round.']::text[], 'published', true),
  ('soft-skills-casing-challenge', 'Collaborative Soft Skills Casing Challenge', 'challenge', '2027-01-09T10:00:00+05:30', 'Online', 'Online', null, 'Solve a real business or social problem in a team of three and present it in five minutes.', array['Teams are matched across colleges.', 'Every team member presents one part.', 'Feedback focuses on structure and clarity.']::text[], 'published', true),
  ('delhi-speakers-meetup', 'Delhi Speakers Meetup', 'meetup', '2027-01-17T16:00:00+05:30', 'New Delhi', 'In person', 40, 'An evening of short talks, table topics and chai. Bring a friend who never speaks up.', array['Five-minute talks from members.', 'Table topics for anyone who wants a turn.', 'Meet the city chapter leads.']::text[], 'published', true),
  ('immersion-campus-day', 'University Immersion Day', 'workshop', '2027-01-24T09:30:00+05:30', 'Pune', 'In person', 120, 'A full campus day of speaking drills, team challenges and a closing showcase.', array['Morning drills in small groups.', 'Afternoon team challenge.', 'Showcase in front of faculty and peers.']::text[], 'published', true)
on conflict (slug) do nothing;

insert into public.announcements (id, title, body, published_at, sample) values
  ('00000000-0000-4000-8000-a00000000001', 'New fluency coaching batch', 'Slots are open for the next four-person batch. Places go in order of sign-up.', '2026-12-01T10:00:00+05:30', true),
  ('00000000-0000-4000-8000-a00000000002', 'Weekend debate topics are live', 'This week''s impromptu themes cover technology, food and small acts of courage.', '2026-11-28T10:00:00+05:30', true),
  ('00000000-0000-4000-8000-a00000000003', 'Bengaluru chapter meetup', 'The city chapter meets again this month. Newcomers get the first speaking slot if they want it.', '2026-11-24T10:00:00+05:30', true)
on conflict (id) do nothing;

insert into public.speak_prompts (id, text, difficulty, sort_order) values
  ('00000000-0000-4000-8000-b00000000001', 'Describe a small habit that changed your week.', 'warm-up', 1),
  ('00000000-0000-4000-8000-b00000000002', 'Convince us that your hometown deserves a visit.', 'warm-up', 2),
  ('00000000-0000-4000-8000-b00000000003', 'What is the most useful thing you learned outside a classroom?', 'warm-up', 3),
  ('00000000-0000-4000-8000-b00000000004', 'Should every college have a compulsory public speaking course?', 'steady', 4),
  ('00000000-0000-4000-8000-b00000000005', 'Explain your favourite app to someone who has never used a phone.', 'steady', 5),
  ('00000000-0000-4000-8000-b00000000006', 'Tell us about a time you changed your mind.', 'steady', 6),
  ('00000000-0000-4000-8000-b00000000007', 'Pitch a festival that does not exist yet.', 'stretch', 7),
  ('00000000-0000-4000-8000-b00000000008', 'Defend the side of an argument you disagree with: exams are fair.', 'stretch', 8),
  ('00000000-0000-4000-8000-b00000000009', 'If you ran your college for a day, what would you change first?', 'stretch', 9)
on conflict (id) do nothing;

insert into public.impact_stats (id, label, value, suffix, source_note, sort_order) values
  ('00000000-0000-4000-8000-c00000000001', 'community members', 5000, '+', 'Reported on interactup.in', 1),
  ('00000000-0000-4000-8000-c00000000002', 'colleges reached', 45, '+', 'Reported on interactup.in', 2),
  ('00000000-0000-4000-8000-c00000000003', 'speaking and debate showcases', 120, '+', 'Reported on interactup.in', 3),
  ('00000000-0000-4000-8000-c00000000004', 'students helped with stage anxiety', 300, '+', 'Reported by InteractUp', 4),
  ('00000000-0000-4000-8000-c00000000005', 'case outlines solved together', 400, '+', 'Reported by InteractUp', 5),
  ('00000000-0000-4000-8000-c00000000006', 'active initiatives', 14, '+', 'Reported on interactup.in', 6)
on conflict (id) do nothing;

-- Demo certificate (codes starting IU-DEMO- are shown as samples).
insert into public.certificates (code, user_id, holder_name, title, streak_days, issued_at) values
  ('IU-DEMO-0001', null, 'Sample Member', '21-day speaking streak', 21, '2026-11-30T12:00:00+05:30')
on conflict (code) do nothing;
