const express = require('express');
const cors = require('cors');
const path = require('path');
const authRouter = require('./routes/auth');
const listingsRouter = require('./routes/listings');
const { connectDB } = require('./utils/db');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api', async (req, res, next) => {
	try {
		await connectDB();
		next();
	} catch (error) {
		next(error);
	}
});

// Mount routers
app.use('/api', authRouter);
app.use('/api/listings', listingsRouter);

// JSON error handler so the frontend always receives parseable responses,
// even when the database connection or a route handler fails.
app.use((err, req, res, next) => {
	console.error('Unhandled API error:', err);
	if (res.headersSent) {
		return next(err);
	}
	res.status(500).json({
		success: false,
		message: 'Something went wrong on the server. Please try again.'
	});
});

module.exports = app;
