require('dotenv').config();

const app = require('./src/app');
const { connectDB } = require('./src/utils/db');
const PORT = process.env.PORT || 3000;

async function startServer() {
  // Attempt an initial DB connection, but don't crash the server if it fails —
  // each /api request also ensures the connection, so the app can recover.
  try {
    await connectDB();
  } catch (error) {
    console.error('Initial MongoDB connection failed (will retry per request):', error.message);
  }

  app.listen(PORT, () => {
    console.log(`Rummage server running on port ${PORT}`);
  });
}

startServer();
