/*─────────────────────────────────────────────────────────────
  Bulk‑insert skills from a text file (one skill per line).
  Matches table "dropdown_option" with column "option_metadata".
  Usage:
      psql -U jobmeinadmin -d obmeindb \
           -v skills_file='/absolute/path/skills.txt' \
           -f load_skills.sql
─────────────────────────────────────────────────────────────*/

\echo === Loading skills from :skills_file ===

BEGIN;

-- 1. Temp staging table
DROP TABLE IF EXISTS tmp_raw_skill;
CREATE TEMP TABLE tmp_raw_skill (label text);

-- 2. Copy file (client side).  ***Use an absolute path!***
\copy tmp_raw_skill(label) FROM '/home/kumail/Documents/JobMeIn/webapp/jmi-wa/skills.txt' WITH (FORMAT text, ENCODING 'UTF8')

-- 3. Clean & insert, skipping duplicates without relying on constraints
WITH cleaned AS (
  SELECT
     trim(label)                                                        AS label_raw,
     regexp_replace(
       regexp_replace(lower(trim(label)), '[^a-z0-9]+', '_', 'g'),
       '_{2,}', '_', 'g'
     )                                                                  AS value_code,
     row_number() over ()                                               AS rn
  FROM tmp_raw_skill
  WHERE trim(label) <> ''
)
INSERT INTO dropdown_option
  (kind, value, label,
   icon_uri, parent_id, sort_order,
   option_metadata, is_active, created_at, updated_at)
SELECT
   'skill',
   value_code,
   label_raw,
   NULL,            -- icon_uri
   NULL,            -- parent_id
   rn,              -- sort_order
   '{}'::json,      -- option_metadata
   TRUE,            -- is_active
   now(), now()
FROM cleaned c
WHERE NOT EXISTS (
        SELECT 1
        FROM   dropdown_option d
        WHERE  d.kind = 'skill'
          AND  d.value = c.value_code
      );

DROP TABLE tmp_raw_skill;
COMMIT;

\echo === Skill import finished.  Run:
\echo   SELECT COUNT(*) FROM dropdown_option WHERE kind = 'skill';
\echo to verify.
