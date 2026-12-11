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

const chatRouter = require('./routes/chat');

// Mount routers
app.use('/api', authRouter);
app.use('/api/listings', listingsRouter);
app.use('/api/chat', chatRouter);

module.exports = app;
