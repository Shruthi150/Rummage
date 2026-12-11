require('dotenv').config();

const app = require('./src/app');
const { connectDB } = require('./src/utils/db');
let PORT = process.env.PORT || 3000;

async function startServer() {
  await connectDB();
  const startListening = (port) => {
    const server = app.listen(port, () => {
      console.log(`Rummage server running on port ${port}`);
    });
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        const newPort = port + 1;
        console.warn(`Port ${port} in use, trying ${newPort}`);
        startListening(newPort);
      } else {
        console.error('Server error:', err);
      }
    });
  };
  startListening(PORT);
}

startServer();
