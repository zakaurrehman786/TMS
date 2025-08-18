const express = require('express');
const db = require('../db');
const router = express.Router();

// Middleware: check if user is logged in
function requireLogin(req, res, next) {
	if (!req.session.userId) {
		return res.status(401).json({ error: 'Not authenticated' });
	}
	next();
}


// POST /add
router.post('/add', requireLogin, (req, res) => {
	const { subject, day, time_start, time_end, type, description } = req.body;
	if (!subject || !day || !time_start || !time_end) {
		return res.status(400).json({ error: 'All fields are required.' });
	}
	db.run(
		'INSERT INTO timetables (user_id, subject, day, time_start, time_end, type, description) VALUES (?, ?, ?, ?, ?, ?, ?)',
		[req.session.userId, subject, day, time_start, time_end, type || '', description || ''],
		function (err) {
			if (err) return res.status(500).json({ error: 'Database error.' });
			res.json({ message: 'Timetable entry added', id: this.lastID });
		}
	);
});


// GET /list
router.get('/list', requireLogin, (req, res) => {
	db.all(
		'SELECT * FROM timetables WHERE user_id = ?',
		[req.session.userId],
		(err, rows) => {
			if (err) return res.status(500).json({ error: 'Database error.' });
			res.json(rows);
		}
	);
});


// PUT /update/:id
router.put('/update/:id', requireLogin, (req, res) => {
	const { subject, day, time_start, time_end, type, description } = req.body;
	const { id } = req.params;
	db.run(
		'UPDATE timetables SET subject=?, day=?, time_start=?, time_end=?, type=?, description=? WHERE id=? AND user_id=?',
		[subject, day, time_start, time_end, type || '', description || '', id, req.session.userId],
		function (err) {
			if (err) return res.status(500).json({ error: 'Database error.' });
			if (this.changes === 0) return res.status(404).json({ error: 'Entry not found.' });
			res.json({ message: 'Timetable entry updated' });
		}
	);
});

// DELETE /delete/:id
router.delete('/delete/:id', requireLogin, (req, res) => {
	const { id } = req.params;
	db.run(
		'DELETE FROM timetables WHERE id=? AND user_id=?',
		[id, req.session.userId],
		function (err) {
			if (err) return res.status(500).json({ error: 'Database error.' });
			if (this.changes === 0) return res.status(404).json({ error: 'Entry not found.' });
			res.json({ message: 'Timetable entry deleted' });
		}
	);
});

module.exports = router;
