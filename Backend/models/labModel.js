const db = require('../config/database');

// ---------- schema ----------
const LAB_SCHEMA = `
  CREATE TABLE IF NOT EXISTS labs (
    id          TEXT PRIMARY KEY,
    title       TEXT NOT NULL,
    description TEXT DEFAULT '',
    category    TEXT DEFAULT '',
    difficulty  TEXT DEFAULT '',
    github_url  TEXT DEFAULT '',
    github_issue_url TEXT DEFAULT '',
    github_repo_name TEXT DEFAULT '',
    aim         TEXT DEFAULT '',
    theory      TEXT DEFAULT '',
    objective   TEXT DEFAULT '',
    procedure   TEXT DEFAULT '',
    "references" TEXT DEFAULT '',
    created_at  TEXT DEFAULT (datetime('now'))
  );
`;

// Applied on every boot; idempotent so older DBs stay in sync with the schema above
function init() {
  db.exec(LAB_SCHEMA);

  // ---------- migration: drop legacy columns, add new ones ----------
  const existingCols = db.prepare('PRAGMA table_info(labs)').all().map(r => r.name);
  for (const col of ['icon', 'assignment', 'simulation']) {
    if (existingCols.includes(col)) {
      db.exec(`ALTER TABLE labs DROP COLUMN "${col}"`);
    }
  }

  // DBs created before this column existed need it added, or new inserts fail
  if (!existingCols.includes('github_issue_url')) {
    db.exec(`ALTER TABLE labs ADD COLUMN github_issue_url TEXT DEFAULT ''`);
  }
  // simulation was removed in favour of a plain repo-name field
  if (!existingCols.includes('github_repo_name')) {
    db.exec(`ALTER TABLE labs ADD COLUMN github_repo_name TEXT DEFAULT ''`);
  }
}

// ---------- queries ----------
function getAllLabs() {
  return db.prepare('SELECT * FROM labs ORDER BY created_at DESC').all();
}

function getLabById(id) {
  return db.prepare('SELECT * FROM labs WHERE id = ?').get(id);
}

function createLab(data) {
  return db.prepare(`
    INSERT INTO labs (id,title,description,category,difficulty,github_url,github_issue_url,github_repo_name,aim,theory,objective,procedure,"references")
    VALUES (@id,@title,@description,@category,@difficulty,@github_url,@github_issue_url,@github_repo_name,@aim,@theory,@objective,@procedure,@references)
  `).run(data);
}

// never carries the id or created_at — those stay fixed for the lifetime of a lab
function updateLab(id, data) {
  return db.prepare(`
    UPDATE labs
    SET title = @title, description = @description, category = @category, difficulty = @difficulty,
        github_url = @github_url, github_issue_url = @github_issue_url, github_repo_name = @github_repo_name, aim = @aim, theory = @theory,
        objective = @objective, procedure = @procedure, "references" = @references
    WHERE id = @id
  `).run({ ...data, id });
}

function deleteLab(id) {
  return db.prepare('DELETE FROM labs WHERE id = ?').run(id);
}

module.exports = { init, getAllLabs, getLabById, createLab, updateLab, deleteLab };
