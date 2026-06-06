const express = require('express');
const cors = require('cors');
const path = require('path');
const authRouter = require('./routes/auth');
const listingsRouter = require('./routes/listings');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '..', 'public')));

// Mount routers
app.use('/api', authRouter);
app.use('/api/listings', listingsRouter);

module.exports = app;
