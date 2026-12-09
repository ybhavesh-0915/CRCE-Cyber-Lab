// Basic Auth popup — browser shows the login popup automatically on protected pages
const AUTH_USER = process.env.AUTH_USER;
const AUTH_PASS = process.env.AUTH_PASS;
// delete operations use a separate password so uploads can't be removed accidentally
const DELETE_PASS = process.env.AUTH_PASS;

// Uses a different realm per area so the browser remembers each login separately
function authWith(password, realm) {
  return function (req, res, next) {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Basic ')) {
      res.set('WWW-Authenticate', `Basic realm="${realm}", charset="UTF-8"`);
      return res.status(401).send('Login required');
    }
    const [user, pass] = Buffer.from(header.slice(6), 'base64').toString().split(':');
    if (user === AUTH_USER && pass === password) return next();
    res.set('WWW-Authenticate', `Basic realm="${realm}", charset="UTF-8"`);
    return res.status(401).send('Invalid credentials');
  };
}

const basicAuth = authWith(AUTH_PASS, 'Lab Upload Area');
const deleteAuth = authWith(DELETE_PASS, 'Lab Delete Area');

module.exports = { basicAuth, deleteAuth, AUTH_USER, AUTH_PASS, DELETE_PASS };
