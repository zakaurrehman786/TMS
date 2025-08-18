
const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db');
const router = express.Router();

// GET /me
router.get('/me', (req, res) => {
	if (!req.session.userId) {
		return res.json({ user: null });
	}
	db.get('SELECT id, email FROM users WHERE id = ?', [req.session.userId], (err, user) => {
		if (err || !user) return res.json({ user: null });
		res.json({ user });
	});
});

// POST /signup
router.post('/signup', async (req, res) => {
	const { name, email, password } = req.body;
	if (!name || !email || !password) {
		return res.status(400).json({ error: 'All fields are required.' });
	}
	try {
		const hash = await bcrypt.hash(password, 10);
		db.run(
			'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
			[name, email, hash],
			function (err) {
				if (err) {
					if (err.message.includes('UNIQUE')) {
						return res.status(409).json({ error: 'Email already exists.' });
					}
					return res.status(500).json({ error: 'Database error.' });
				}
				req.session.userId = this.lastID;
				res.json({ message: 'Signup successful', userId: this.lastID });
			}
		);
	} catch (e) {
		res.status(500).json({ error: 'Server error.' });
	}
});

// POST /login
router.post('/login', (req, res) => {
	const { email, password } = req.body;
	if (!email || !password) {
		return res.status(400).json({ error: 'Email and password required.' });
	}
	db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
		if (err) return res.status(500).json({ error: 'Database error.' });
		if (!user) return res.status(401).json({ error: 'Invalid email or password.' });
		const match = await bcrypt.compare(password, user.password_hash);
		if (!match) return res.status(401).json({ error: 'Invalid email or password.' });
		req.session.userId = user.id;
		res.json({ message: 'Login successful', userId: user.id });
	});
});

// GET /logout
router.get('/logout', (req, res) => {
	req.session.destroy(err => {
		if (err) return res.status(500).json({ error: 'Logout failed.' });
		res.json({ message: 'Logged out.' });
	});
});

module.exports = router;
