// ---------- link validation helpers ----------
function isHttpUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function isGithubUrl(value) {
  if (!isHttpUrl(value)) return false;
  const u = new URL(value);
  return u.hostname === 'github.com' || u.hostname === 'www.github.com';
}

// valid GitHub issue link: https://github.com/{owner}/{repo}/issues[/{number}]
function isGithubIssueUrl(value) {
  if (!isGithubUrl(value)) return false;
  return /^\/[^/]+\/[^/]+\/issues(?:\/|$)/.test(new URL(value).pathname);
}

// Validates every link field of a lab upload; returns a list of error messages
function validateLabLinks(lab) {
  const errors = [];

  for (const field of ['aim', 'theory', 'objective', 'procedure', 'references']) {
    const value = (lab[field] || '').toString().trim();
    if (value && !isHttpUrl(value)) {
      errors.push(`${field} must be a valid URL (http/https)`);
    }
  }

  const ghUrl = (lab.github_url || '').toString().trim();
  if (ghUrl && !isGithubUrl(ghUrl)) {
    errors.push('github_url must be a valid GitHub link (e.g. https://github.com/owner/repo)');
  }

  const ghIssue = (lab.github_issue_url || '').toString().trim();
  if (ghIssue && !isGithubIssueUrl(ghIssue)) {
    errors.push('github_issue_url must be a valid GitHub issue link (e.g. https://github.com/owner/repo/issues/1)');
  }

  return errors;
}

module.exports = { isHttpUrl, isGithubUrl, isGithubIssueUrl, validateLabLinks };
