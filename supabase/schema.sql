CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  batch TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE exams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  duration_mins INT NOT NULL DEFAULT 90,
  total_marks INT NOT NULL DEFAULT 70,
  passing_marks INT NOT NULL DEFAULT 30,
  is_active BOOLEAN DEFAULT false,
  shuffle_questions BOOLEAN DEFAULT true,
  max_violations INT DEFAULT 3,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
  section TEXT NOT NULL CHECK (section IN ('A','B','C')),
  section_label TEXT,
  marks_per_q INT NOT NULL DEFAULT 1,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option TEXT NOT NULL CHECK (correct_option IN ('A','B','C','D')),
  explanation TEXT,
  scenario_text TEXT,
  order_index INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE exam_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exam_id UUID REFERENCES exams(id),
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress','submitted','auto_submitted','terminated')),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  time_remaining_secs INT,
  score INT,
  total_marks INT,
  percentage FLOAT,
  grade TEXT,
  violation_count INT DEFAULT 0,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES exam_sessions(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id),
  selected_option TEXT CHECK (selected_option IN ('A','B','C','D') OR selected_option IS NULL),
  is_correct BOOLEAN,
  marks_earned INT DEFAULT 0,
  time_spent_secs INT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, question_id)
);

CREATE TABLE violations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES exam_sessions(id) ON DELETE CASCADE,
  violation_type TEXT NOT NULL CHECK (violation_type IN (
    'tab_switch', 'window_blur', 'fullscreen_exit',
    'visibility_change', 'right_click', 'keyboard_shortcut',
    'copy_attempt', 'devtools_open', 'idle_timeout'
  )),
  occurred_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE violations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "student_own_profile" ON profiles
  FOR ALL USING (auth.uid() = id);

CREATE POLICY "student_read_active_exams" ON exams
  FOR SELECT USING (is_active = true);

CREATE POLICY "student_read_active_exam_questions" ON questions
  FOR SELECT USING (
    exam_id IN (SELECT id FROM exams WHERE is_active = true)
  );

CREATE POLICY "student_own_sessions" ON exam_sessions
  FOR ALL USING (auth.uid() = student_id);

CREATE POLICY "student_own_answers" ON answers
  FOR ALL USING (
    session_id IN (
      SELECT id FROM exam_sessions
      WHERE student_id = auth.uid()
    )
  );

CREATE POLICY "student_own_violations" ON violations
  FOR INSERT WITH CHECK (
    session_id IN (
      SELECT id FROM exam_sessions
      WHERE student_id = auth.uid()
    )
  );

-- SECURITY DEFINER function to check the user's role without triggering RLS recursion
CREATE OR REPLACE FUNCTION check_user_role(required_role TEXT)
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT role = required_role
    FROM profiles
    WHERE id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql;

CREATE POLICY "admin_full_access_profiles" ON profiles
  FOR ALL USING (
    check_user_role('admin')
  );

CREATE POLICY "admin_full_access_exams" ON exams
  FOR ALL USING (
    check_user_role('admin')
  );

CREATE POLICY "admin_full_access_questions" ON questions
  FOR ALL USING (
    check_user_role('admin')
  );

CREATE POLICY "admin_full_access_sessions" ON exam_sessions
  FOR ALL USING (
    check_user_role('admin')
  );

CREATE POLICY "admin_full_access_answers" ON answers
  FOR ALL USING (
    check_user_role('admin')
  );

CREATE POLICY "admin_full_access_violations" ON violations
  FOR ALL USING (
    check_user_role('admin')
  );
