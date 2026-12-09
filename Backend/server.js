const express = require('express');
const cors = require('cors');
const path = require('path');

const labModel = require('./models/labModel');
const labRoutes = require('./routes/labRoutes');
const { AUTH_USER, AUTH_PASS, DELETE_PASS } = require('./middleware/basicAuth');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize schema, migrations and seed data before serving any request
labModel.init();

// ---------- middleware ----------
app.use(cors()); // allow JSON API access from any origin
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ---------- routes ----------
app.use('/', labRoutes);

app.listen(PORT, () => {
  console.log(`✓ Server running → http://localhost:${PORT}`);
  console.log(`  GET  /             → All labs as JSON`);
  console.log(`  /upload            → Login: ${AUTH_USER} / ${AUTH_PASS}`);
  console.log(`  GET|POST /edit/:id → Login: ${AUTH_USER} / ${AUTH_PASS}`);
  console.log(`  GET  /delete       → Delete labs (cards page, auth on delete)`);
  console.log(`  POST /delete/:id   → Login: ${AUTH_USER} / ${DELETE_PASS}`);
});
