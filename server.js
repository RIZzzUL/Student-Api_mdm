const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const connectDB = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Enable Cross-Origin Resource Sharing and JSON body parsing
app.use(cors());
app.use(express.json());

// Serve static frontend files (HTML, CSS, vanilla JS) from /public
app.use(express.static(path.join(__dirname, 'public')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

// Mount RESTful student endpoints
app.use('/api/students', studentRoutes);

// 404 handler and centralized error-handling middleware (must come last)
app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

// Connect to MongoDB first, then start listening for HTTP requests
async function startServer() {
  await connectDB();
  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Port ${PORT} is already in use (on macOS, AirPlay Receiver often occupies port 5000). ` +
          `Either disable AirPlay Receiver or run with another port (e.g. PORT=${PORT + 1} npm run dev).`
      );
      process.exit(1);
    }
    throw err;
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
