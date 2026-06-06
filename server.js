require('dotenv').config();

const app = require('./src/app');
const { connectDB } = require('./src/utils/db');
const PORT = process.env.PORT || 3000;

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Rummage server running on port ${PORT}`);
  });
}

startServer();
