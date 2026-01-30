import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { execSync } from 'child_process';
import clipRoutes from './routes/clip.js';
import logoRoutes from './routes/logo.js';
import cmsRoutes from './routes/cms.js';

const app = express();
const PORT = process.env.PORT || 3001;
const TEMP_DIR = path.join(process.cwd(), 'temp');
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

// Startup checks
function startupChecks() {
  // Ensure temp directory exists
  if (!fs.existsSync(TEMP_DIR)) {
    fs.mkdirSync(TEMP_DIR, { recursive: true });
    console.log('Created temp directory');
  }

  // Ensure uploads directory exists
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    console.log('Created uploads directory');
  }

  // Check if ffmpeg is installed
  try {
    execSync('which ffmpeg', { stdio: 'ignore' });
    console.log('ffmpeg found');
  } catch {
    console.error('ERROR: ffmpeg is not installed. Please install ffmpeg to use this application.');
    process.exit(1);
  }
}

startupChecks();

// Middleware
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(cookieParser());
app.use(express.json());

// API Routes
app.use('/api/clip', clipRoutes);
app.use('/api/logo', logoRoutes);
app.use('/api/cms', cmsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  // In Docker, client dist is copied to /app/public
  // In local prod build, it's at ../client/dist
  const clientDist = fs.existsSync(path.join(process.cwd(), 'public'))
    ? path.join(process.cwd(), 'public')
    : path.join(process.cwd(), '..', 'client', 'dist');

  console.log('Serving static files from:', clientDist);
  app.use(express.static(clientDist));

  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
