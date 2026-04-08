-- ============================================================
-- REACH / Arc Health — Initial Schema
-- HIPAA-compliant Supabase migration
-- ============================================================
-- Run via: supabase db push  (or paste in Supabase SQL editor)
-- ============================================================

-- Enable pgcrypto for UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ─── PRACTICES (multi-tenant root) ───────────────────────────────────────────

CREATE TABLE IF NOT EXISTS practices (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name         TEXT        NOT NULL,
  brand_color  TEXT        DEFAULT '#5B82B0',
  tagline      TEXT,
  owner_id     UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for owner lookup
CREATE INDEX IF NOT EXISTS idx_practices_owner ON practices(owner_id);

-- ─── PATIENTS ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS patients (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  practice_id     UUID        NOT NULL REFERENCES practices(id) ON DELETE CASCADE,
  user_id         UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name       TEXT        NOT NULL,
  date_of_birth   DATE,
  phone           TEXT,
  avatar_url      TEXT,
  onboarded_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)   -- one patient record per auth user
);

CREATE INDEX IF NOT EXISTS idx_patients_practice   ON patients(practice_id);
CREATE INDEX IF NOT EXISTS idx_patients_user        ON patients(user_id);

-- ─── DEVICE CONNECTIONS ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS device_connections (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id   UUID        NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  device_type  TEXT        NOT NULL CHECK (device_type IN ('apple_health','garmin','fitbit','google_fit','oura')),
  device_name  TEXT,
  last_sync    TIMESTAMPTZ,
  connected    BOOLEAN     NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(patient_id, device_type)
);

CREATE INDEX IF NOT EXISTS idx_device_connections_patient ON device_connections(patient_id);

-- ─── REACH LOGS (one row per patient per day) ─────────────────────────────────

CREATE TABLE IF NOT EXISTS reach_logs (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id        UUID        NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  log_date          DATE        NOT NULL DEFAULT CURRENT_DATE,

  -- R: Rest (auto-populated from HealthKit)
  sleep_hours       NUMERIC(4,2),
  sleep_quality     SMALLINT    CHECK (sleep_quality BETWEEN 1 AND 5),
  sleep_bedtime     TIMESTAMPTZ,
  sleep_wake        TIMESTAMPTZ,
  sleep_deep_hours  NUMERIC(4,2),
  sleep_rem_hours   NUMERIC(4,2),

  -- E: Exercise (auto-populated from HealthKit)
  active_minutes    SMALLINT,
  steps             INTEGER,
  calories_burned   SMALLINT,
  resting_hr        SMALLINT,

  -- A: Attitude (manual)
  attitude_done     BOOLEAN     NOT NULL DEFAULT false,
  attitude_note     TEXT,

  -- C: Chiropractic (manual)
  chiro_feel        SMALLINT    CHECK (chiro_feel BETWEEN 1 AND 5),
  chiro_note        TEXT,

  -- H: Healthy Diet (manual)
  diet_score        SMALLINT    CHECK (diet_score BETWEEN 1 AND 5),
  water_glasses     SMALLINT    CHECK (water_glasses BETWEEN 0 AND 8),

  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(patient_id, log_date)
);

CREATE INDEX IF NOT EXISTS idx_reach_logs_patient      ON reach_logs(patient_id);
CREATE INDEX IF NOT EXISTS idx_reach_logs_patient_date ON reach_logs(patient_id, log_date DESC);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER reach_logs_updated_at
  BEFORE UPDATE ON reach_logs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─── MESSAGES (office → patient) ─────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS messages (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  practice_id  UUID        NOT NULL REFERENCES practices(id)  ON DELETE CASCADE,
  patient_id   UUID        NOT NULL REFERENCES patients(id)   ON DELETE CASCADE,
  sender_type  TEXT        NOT NULL CHECK (sender_type IN ('practice','patient')),
  body         TEXT        NOT NULL,
  read         BOOLEAN     NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_messages_patient  ON messages(patient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_practice ON messages(practice_id, created_at DESC);

-- ─── FAMILY LINKS ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS family_links (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  primary_patient_id   UUID        NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  linked_patient_id    UUID        NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  relationship         TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(primary_patient_id, linked_patient_id)
);

-- ─── PRACTICE STAFF (for RLS) ────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS practice_staff (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  practice_id  UUID        NOT NULL REFERENCES practices(id) ON DELETE CASCADE,
  user_id      UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role         TEXT        NOT NULL DEFAULT 'staff' CHECK (role IN ('owner','staff','viewer')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(practice_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_practice_staff_user ON practice_staff(user_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE practices         ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients          ENABLE ROW LEVEL SECURITY;
ALTER TABLE device_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE reach_logs        ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages          ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_links      ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_staff    ENABLE ROW LEVEL SECURITY;

-- ─── Helper functions ────────────────────────────────────────────────────────

-- Returns the patient.id for the current auth user (null if not a patient)
CREATE OR REPLACE FUNCTION my_patient_id()
RETURNS UUID AS $$
  SELECT id FROM patients WHERE user_id = auth.uid() LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Returns the practice_id for the current auth user's patient record
CREATE OR REPLACE FUNCTION my_practice_id()
RETURNS UUID AS $$
  SELECT practice_id FROM patients WHERE user_id = auth.uid() LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Returns true if the current user is staff/owner of a given practice
CREATE OR REPLACE FUNCTION is_practice_staff(p_practice_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM practice_staff
    WHERE practice_id = p_practice_id
      AND user_id     = auth.uid()
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- ─── PRACTICES policies ───────────────────────────────────────────────────────

CREATE POLICY "Owner can manage their practice"
  ON practices FOR ALL
  USING (owner_id = auth.uid());

CREATE POLICY "Staff can view their practice"
  ON practices FOR SELECT
  USING (is_practice_staff(id));

-- ─── PATIENTS policies ────────────────────────────────────────────────────────

-- Patients see only their own record
CREATE POLICY "Patient sees own record"
  ON patients FOR SELECT
  USING (user_id = auth.uid());

-- Practice staff/owner can see all patients in their practice
CREATE POLICY "Staff sees patients in practice"
  ON patients FOR SELECT
  USING (is_practice_staff(practice_id));

-- Practice owner can insert/update patients
CREATE POLICY "Owner manages patients"
  ON patients FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM practices
      WHERE id = practice_id AND owner_id = auth.uid()
    )
  );

-- ─── DEVICE CONNECTIONS policies ─────────────────────────────────────────────

CREATE POLICY "Patient manages own devices"
  ON device_connections FOR ALL
  USING (patient_id = my_patient_id());

CREATE POLICY "Staff views patient devices"
  ON device_connections FOR SELECT
  USING (
    patient_id IN (
      SELECT id FROM patients WHERE practice_id = my_practice_id()
    )
  );

-- ─── REACH LOGS policies ──────────────────────────────────────────────────────

CREATE POLICY "Patient sees own logs"
  ON reach_logs FOR SELECT
  USING (patient_id = my_patient_id());

CREATE POLICY "Patient writes own logs"
  ON reach_logs FOR INSERT WITH CHECK (patient_id = my_patient_id());

CREATE POLICY "Patient updates own logs"
  ON reach_logs FOR UPDATE
  USING (patient_id = my_patient_id());

CREATE POLICY "Staff sees all logs in practice"
  ON reach_logs FOR SELECT
  USING (
    patient_id IN (
      SELECT id FROM patients
      WHERE practice_id IN (
        SELECT practice_id FROM practice_staff WHERE user_id = auth.uid()
        UNION
        SELECT id FROM practices WHERE owner_id = auth.uid()
      )
    )
  );

-- ─── MESSAGES policies ────────────────────────────────────────────────────────

CREATE POLICY "Patient sees own messages"
  ON messages FOR SELECT
  USING (patient_id = my_patient_id());

CREATE POLICY "Staff sees practice messages"
  ON messages FOR SELECT
  USING (is_practice_staff(practice_id));

CREATE POLICY "Staff can send messages"
  ON messages FOR INSERT WITH CHECK (is_practice_staff(practice_id));

CREATE POLICY "Patient can send messages"
  ON messages FOR INSERT WITH CHECK (patient_id = my_patient_id());

CREATE POLICY "Patient marks messages read"
  ON messages FOR UPDATE
  USING (patient_id = my_patient_id());

-- ─── PRACTICE STAFF policies ─────────────────────────────────────────────────

CREATE POLICY "Owner manages staff"
  ON practice_staff FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM practices
      WHERE id = practice_id AND owner_id = auth.uid()
    )
  );

CREATE POLICY "Staff sees own record"
  ON practice_staff FOR SELECT
  USING (user_id = auth.uid());

-- ─── AUDIT LOG (HIPAA) ───────────────────────────────────────────────────────
-- Stores every data access event for HIPAA audit trail

CREATE TABLE IF NOT EXISTS audit_log (
  id           BIGSERIAL   PRIMARY KEY,
  user_id      UUID        REFERENCES auth.users(id),
  action       TEXT        NOT NULL, -- SELECT, INSERT, UPDATE, DELETE
  table_name   TEXT        NOT NULL,
  record_id    TEXT,
  ip_address   INET,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Audit log is append-only — no RLS deletions
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owner reads audit log"
  ON audit_log FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM practices WHERE owner_id = auth.uid()
    )
  );

-- ─── SEED: Default practice for pilot (Columbia, TN) ─────────────────────────
-- Remove or modify before production deployment
-- INSERT INTO practices (name, brand_color, tagline, owner_id)
-- VALUES ('Arc Health - Columbia', '#5B82B0', 'Wellness rooted in your spine.', '<OWNER_UUID>');

-- ============================================================
-- DONE
-- ============================================================
