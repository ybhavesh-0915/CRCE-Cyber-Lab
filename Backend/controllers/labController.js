const crypto = require('crypto');
const labModel = require('../models/labModel');
const { validateLabLinks } = require('../utils/linkValidator');

// every lab field except the auto-generated id is mandatory
const REQUIRED_FIELDS = [
  'title', 'description', 'category', 'difficulty',
  'github_url', 'github_repo_name', 'github_issue_url',
  'aim', 'theory', 'objective', 'procedure', 'references'
];

// GET / → all labs as JSON
function getLabs(req, res) {
  res.json(labModel.getAllLabs());
}

// GET /upload → EJS upload form
function showUploadForm(req, res) {
  res.render('upload', {
    msg: req.query.msg || null,
    ok: req.query.ok === '1',
    values: {}
  });
}

// POST /upload → validate + save
function uploadLab(req, res) {
  const b = req.body;

  // every lab field (except the auto-generated id) must be filled in
  const missing = REQUIRED_FIELDS.filter(f => !((b[f] || '').toString().trim()));
  if (missing.length) {
    return res.render('upload', {
      msg: 'All fields are required! Missing: ' + missing.join(', '),
      ok: false,
      values: b
    });
  }

  // trim/normalize the input so stored links are clean
  const labData = {
    title: b.title.trim(),
    description: b.description || '',
    category: b.category || '',
    difficulty: b.difficulty || '',
    github_url: (b.github_url || '').trim(),
    github_issue_url: (b.github_issue_url || '').trim(),
    github_repo_name: (b.github_repo_name || '').trim(),
    aim: (b.aim || '').trim(),
    theory: (b.theory || '').trim(),
    objective: (b.objective || '').trim(),
    procedure: (b.procedure || '').trim(),
    references: (b.references || '').trim()
  };

  // link validation (before save)
  const linkErrors = validateLabLinks(labData);
  if (linkErrors.length) {
    // re-render the form with the user's values so nothing gets lost
    return res.render('upload', { msg: linkErrors.join(' | '), ok: false, values: b });
  }

  try {
    // ID is auto-generated with UUID (v4) — no manual input needed
    const id = crypto.randomUUID();
    labModel.createLab({ id, ...labData });
    return res.redirect('/upload?msg=' + encodeURIComponent(`Lab "${labData.title}" saved successfully! (ID: ${id})`) + '&ok=1');
  } catch (e) {
    const m = e.code === 'SQLITE_CONSTRAINT_PRIMARYKEY'
      ? 'This ID already exists!'
      : 'Failed to save: ' + e.message;
    return res.render('upload', { msg: m, ok: false, values: b });
  }
}

// GET /edit/:id → pre-filled edit form
function showEditForm(req, res) {
  const lab = labModel.getLabById(req.params.id);
  if (!lab) {
    return res.status(404).send(`No lab found with ID: ${req.params.id}`);
  }
  res.render('edit', {
    msg: req.query.msg || null,
    ok: req.query.ok === '1',
    lab
  });
}

// POST /edit/:id → validate + update
function editLab(req, res) {
  const { id } = req.params;
  const b = req.body;

  const lab = labModel.getLabById(id);
  if (!lab) {
    return res.status(404).send(`No lab found with ID: ${id}`);
  }

  // every lab field (except the never-changing id) must be filled in
  const missing = REQUIRED_FIELDS.filter(f => !((b[f] || '').toString().trim()));
  if (missing.length) {
    return res.render('edit', {
      msg: 'All fields are required! Missing: ' + missing.join(', '),
      ok: false,
      lab: { id, ...b }
    });
  }

  // trim/normalize the input so stored links are clean
  const labData = {
    title: b.title.trim(),
    description: b.description || '',
    category: b.category || '',
    difficulty: b.difficulty || '',
    github_url: (b.github_url || '').trim(),
    github_issue_url: (b.github_issue_url || '').trim(),
    github_repo_name: (b.github_repo_name || '').trim(),
    aim: (b.aim || '').trim(),
    theory: (b.theory || '').trim(),
    objective: (b.objective || '').trim(),
    procedure: (b.procedure || '').trim(),
    references: (b.references || '').trim()
  };

  // link validation (before save)
  const linkErrors = validateLabLinks(labData);
  if (linkErrors.length) {
    // re-render the form with the user's values so nothing gets lost
    return res.render('edit', { msg: linkErrors.join(' | '), ok: false, lab: { id, ...b } });
  }

  try {
    const result = labModel.updateLab(id, labData);
    if (result.changes === 0) {
      return res.status(404).send(`No lab found with ID: ${id}`);
    }
    return res.redirect('/edit/' + encodeURIComponent(id) +
      '?msg=' + encodeURIComponent('Lab updated successfully!') + '&ok=1');
  } catch (e) {
    return res.render('edit', { msg: 'Failed to save: ' + e.message, ok: false, lab: { id, ...b } });
  }
}

// GET /delete → cards page listing every lab (deletion itself asks for the delete password)
function showDeletePage(req, res) {
  res.render('delete', {
    msg: req.query.msg || null,
    ok: req.query.ok === '1',
    labs: labModel.getAllLabs()
  });
}

// POST /delete/:id (browser) or DELETE /labs/:id (REST) → remove a lab (requires the delete password)
function deleteLab(req, res) {
  const { id } = req.params;
  const lab = labModel.getLabById(id);
  if (!lab) {
    return res.status(404).send(`No lab found with ID: ${id}`);
  }
  labModel.deleteLab(id);

  if (req.method === 'DELETE') {
    // script/API callers get a plain response
    return res.send(`Lab "${lab.title}" deleted successfully`);
  }
  // browser flow → back to the cards page with a green banner
  return res.redirect('/delete?msg=' + encodeURIComponent(`Lab "${lab.title}" deleted successfully`) + '&ok=1');
}

module.exports = { getLabs, showUploadForm, uploadLab, showEditForm, editLab, showDeletePage, deleteLab };
