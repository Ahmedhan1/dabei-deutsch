-- Homework by week and skill (the API also adds these columns itself at first use; see hwTables in public/_worker.js).
-- required = 1: counts for the level exam and goes to the trainer; 0 = practice (done at once). src = 'plan': weekly plan
-- from public/learn/hwplan.json (tools/hw_plan.py). Submission status: submitted | reviewed | redo | done.
ALTER TABLE assignments ADD COLUMN week INTEGER;
ALTER TABLE assignments ADD COLUMN skill TEXT;
ALTER TABLE assignments ADD COLUMN model TEXT;
ALTER TABLE assignments ADD COLUMN ref TEXT;
ALTER TABLE assignments ADD COLUMN required INTEGER DEFAULT 1;
ALTER TABLE assignments ADD COLUMN src TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS asg_plan ON assignments(level, ref) WHERE src = 'plan';
