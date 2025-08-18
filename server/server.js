const express = require('express');
const cors = require('cors');
const session = require('express-session');
const bodyParser = require('body-parser');
const authRoutes = require('./routes/auth');
const timetableRoutes = require('./routes/timetable');

const app = express();
// Allow CORS for Vite frontend (default localhost:5173)
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
  secret: 'tms_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

app.use('/api/auth', authRoutes);
app.use('/api/timetable', timetableRoutes);


// Root route returns JSON
app.get('/', (req, res) => {
  res.json({ message: 'TMS backend running' });
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
