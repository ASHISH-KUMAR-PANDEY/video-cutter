# Video Cutter - Complete Project Documentation

A web-based video clipping and framing tool that integrates with Stage CMS for content selection.

## Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [Component Reference](#component-reference)
- [Server Services](#server-services)
- [CMS Integration](#cms-integration)
- [Deployment](#deployment)

---

## Overview

Video Cutter allows users to:
- Select videos from Stage CMS (movies and shows)
- Clip specific time segments from videos
- Apply aspect ratio transformations (16:9, 9:16, 1:1)
- Add text captions with customizable fonts, colors, and positions
- Overlay brand logos with drag-and-drop positioning
- Export processed videos

### Tech Stack
- **Frontend:** React 18 + Vite
- **Backend:** Node.js + Express
- **Video Processing:** FFmpeg
- **CMS:** Stage Backstage API

---

## Features

### Video Selection
- Direct URL input for any HTTPS video
- CMS integration with dialect/content type filtering
- Support for movies and TV shows (with episode selection)

### Video Clipping
- Visual timeline preview
- Precise start/end time selection
- Duration validation (max 10 minutes)

### Framing Options
- **Aspect Ratios:** Original, 16:9, 9:16, 1:1
- **Padding:** Customizable background color
- **Captions:** Top and bottom text with:
  - Multiple font families
  - Adjustable font size (16-72px)
  - Custom text color
  - Drag-and-drop positioning
- **Logo Overlay:**
  - Upload custom logo
  - Drag-and-drop positioning
  - Automatic scaling

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (React)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ VideoInput  │  │ TimeInput   │  │ FramingPanel        │  │
│  │ CMSPicker   │  │ VideoPreview│  │ VideoFramePreview   │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTP/REST
┌────────────────────────────▼────────────────────────────────┐
│                      Server (Express)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ /api/clip   │  │ /api/logo   │  │ /api/cms/*          │  │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘  │
│         │                │                     │             │
│  ┌──────▼──────┐  ┌──────▼──────┐  ┌──────────▼──────────┐  │
│  │ ffmpeg.js   │  │ logo.js     │  │ Stage CMS API       │  │
│  │ framing.js  │  │ (storage)   │  │ (proxy)             │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
video-cutter/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── cms/          # CMS integration components
│   │   │   │   ├── CMSContentPicker.jsx
│   │   │   │   ├── CMSLogin.jsx
│   │   │   │   ├── ContentSearch.jsx
│   │   │   │   ├── ContentTypeSelector.jsx
│   │   │   │   ├── DialectSelector.jsx
│   │   │   │   └── EpisodePicker.jsx
│   │   │   ├── AspectRatioSelector.jsx
│   │   │   ├── CaptionInput.jsx
│   │   │   ├── ClipButton.jsx
│   │   │   ├── ColorPicker.jsx
│   │   │   ├── FontSelector.jsx
│   │   │   ├── FramingPanel.jsx
│   │   │   ├── LogoUpload.jsx
│   │   │   ├── TimeInput.jsx
│   │   │   ├── VideoFramePreview.jsx
│   │   │   ├── VideoInput.jsx
│   │   │   └── VideoPreview.jsx
│   │   ├── App.jsx           # Main application
│   │   ├── App.css           # Styles
│   │   └── main.jsx          # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── server/                    # Express backend
│   ├── routes/
│   │   ├── clip.js           # Video processing endpoint
│   │   ├── cms.js            # CMS proxy endpoints
│   │   └── logo.js           # Logo upload/management
│   ├── services/
│   │   ├── ffmpeg.js         # Video clipping service
│   │   └── framing.js        # Aspect ratio & overlay service
│   └── index.js              # Server entry point
│
├── Dockerfile                 # Production Docker build
├── docker-compose.yml         # Local Docker testing
├── railway.toml              # Railway deployment config
├── package.json              # Root dependencies
└── DEPLOY.md                 # Deployment guide
```

---

## Installation

### Prerequisites
- Node.js 20+
- FFmpeg installed and in PATH
- npm or yarn

### Local Development

```bash
# Clone the repository
git clone <your-repo-url>
cd video-cutter

# Install root dependencies
npm install

# Install client dependencies
cd client && npm install && cd ..

# Start development servers (runs both client and server)
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

### Production Build

```bash
# Build client
npm run build

# Start production server
npm start
```

---

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3001` |
| `NODE_ENV` | Environment (`development`/`production`) | `development` |
| `CMS_API_BASE` | Stage CMS API base URL | `https://stageapi.stage.in/nest` |

### CMS Configuration

The app connects to Stage Backstage CMS for content. Videos are served from S3:
```
https://stagemediavideo.s3.ap-south-1.amazonaws.com/episode/main-video/1080/{videoFile}
```

---

## API Reference

### POST /api/clip

Process a video clip with optional framing.

**Request Body:**
```json
{
  "videoUrl": "https://example.com/video.mp4",
  "startSeconds": 0,
  "endSeconds": 30,
  "framing": {
    "aspectRatio": "16:9",
    "paddingColor": "#000000",
    "topCaption": "Title Text",
    "bottomCaption": "Subtitle",
    "captionFontSize": 32,
    "captionColor": "#ffffff",
    "captionFont": "sans-serif",
    "topCaptionX": "50",
    "topCaptionY": "10",
    "bottomCaptionX": "50",
    "bottomCaptionY": "90",
    "logoX": 85,
    "logoY": 15,
    "logoScale": 0.15,
    "includeLogo": true
  }
}
```

**Response:** Binary video file (video/mp4)

---

### POST /api/logo/upload

Upload a brand logo.

**Request:** `multipart/form-data` with `logo` file field

**Response:**
```json
{
  "success": true,
  "filename": "logo.png"
}
```

---

### GET /api/logo

Check if logo exists.

**Response:**
```json
{
  "exists": true,
  "filename": "logo.png"
}
```

---

### DELETE /api/logo

Remove uploaded logo.

**Response:**
```json
{
  "success": true
}
```

---

### POST /api/cms/login

Authenticate with Stage CMS.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password"
}
```

**Response:**
```json
{
  "success": true,
  "user": { "email": "user@example.com", ... }
}
```

---

### GET /api/cms/auth-status

Check CMS authentication status.

**Response:**
```json
{
  "authenticated": true,
  "user": { "email": "user@example.com" }
}
```

---

### GET /api/cms/dialects

Get available dialects.

**Response:**
```json
[
  { "name": "Haryanvi", "abbreviation": "har" },
  { "name": "Rajasthani", "abbreviation": "raj" },
  { "name": "Bhojpuri", "abbreviation": "bho" },
  { "name": "Gujarati", "abbreviation": "guj" }
]
```

---

### GET /api/cms/content

Search/list CMS content.

**Query Parameters:**
- `contentType`: `movie` or `show`
- `dialect`: Dialect abbreviation (e.g., `har`)
- `keyword`: Search term (optional)
- `page`: Page number (default: 1)
- `perPage`: Items per page (default: 20)

**Response:**
```json
{
  "items": [
    {
      "slug": "movie-slug",
      "meta": { "en": { "title": "Movie Title" } },
      "thumbnail": "https://..."
    }
  ],
  "total": 100,
  "page": 1
}
```

---

### GET /api/cms/content/:slug

Get content details (movie or show with episodes).

**Query Parameters:**
- `contentType`: `movie` or `show`
- `dialect`: Dialect abbreviation

**Response (Movie):**
```json
{
  "videoFile": "filename.mp4",
  "meta": { "en": { "title": "Movie Title" } }
}
```

**Response (Show):**
```json
{
  "show": {
    "meta": { "en": { "title": "Show Title" } },
    "seasons": [
      {
        "meta": { "en": { "title": "Season 1" } },
        "episodes": [
          {
            "episodeOrder": 1,
            "videoFile": "episode1.mp4",
            "meta": { "en": { "title": "Episode 1" } }
          }
        ]
      }
    ]
  }
}
```

---

## Component Reference

### App.jsx (Main Application)

```jsx
// State management for video processing
const [videoUrl, setVideoUrl] = useState('');
const [startTime, setStartTime] = useState('');
const [endTime, setEndTime] = useState('');
const [framingOptions, setFramingOptions] = useState({
  aspectRatio: 'original',
  paddingColor: '#000000',
  topCaption: '',
  bottomCaption: '',
  captionFontSize: 32,
  captionColor: '#ffffff',
  captionFont: 'sans-serif',
  topCaptionX: '50',
  topCaptionY: '10',
  bottomCaptionX: '50',
  bottomCaptionY: '90',
  includeLogo: false,
  logoX: 85,
  logoY: 15,
  logoScale: 0.15
});
```

---

### VideoFramePreview.jsx

Live preview component with drag-and-drop positioning.

**Key Features:**
- Real-time video playback
- Aspect ratio visualization with padding
- Draggable captions and logo
- Syncs positions with parent state

**Position Calculation:**
```jsx
// Positions are percentages of the output frame
const positions = {
  topCaption: { x: Number(topCaptionX), y: Number(topCaptionY) },
  bottomCaption: { x: Number(bottomCaptionX), y: Number(bottomCaptionY) },
  logo: { x: Number(logoX), y: Number(logoY) }
};

// During drag, update parent state
const handleMouseMove = (e) => {
  const rect = containerRef.current.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / dims.frameWidth) * 100;
  const y = ((e.clientY - rect.top) / dims.frameHeight) * 100;

  const clampedX = Math.max(5, Math.min(95, x));
  const clampedY = Math.max(5, Math.min(95, y));

  onCaptionPositionChange?.(dragging, { x: clampedX, y: clampedY });
};
```

---

### CMSContentPicker.jsx

Multi-step content picker with authentication.

**Flow:**
1. Check auth status → Login if needed
2. Select dialect (har/raj/bho/guj)
3. Select content type (movie/show)
4. Search and select content
5. For shows: Select episode
6. Return video URL to parent

**S3 URL Construction:**
```jsx
const S3_BASE = 'https://stagemediavideo.s3.ap-south-1.amazonaws.com';

function buildVideoUrl(sourceLink) {
  if (!sourceLink) return null;
  return `${S3_BASE}/episode/main-video/1080/${sourceLink}`;
}
```

---

## Server Services

### ffmpeg.js - Video Clipping

```javascript
export async function clipVideo(url, startSeconds, endSeconds) {
  const outputPath = path.join(TEMP_DIR, `${uuidv4()}.mp4`);

  return new Promise((resolve, reject) => {
    ffmpeg(url)
      .setStartTime(startSeconds)
      .setDuration(endSeconds - startSeconds)
      .outputOptions([
        '-c:v', 'libx264',
        '-c:a', 'aac',
        '-preset', 'fast'
      ])
      .output(outputPath)
      .on('end', () => resolve(outputPath))
      .on('error', reject)
      .run();
  });
}
```

---

### framing.js - Aspect Ratio & Overlays

**Dimension Calculation:**
```javascript
function calculatePaddedDimensions(inputWidth, inputHeight, targetAspect) {
  const inputAspect = inputWidth / inputHeight;

  // Video stays at original size, canvas extends to achieve target ratio
  const scaledWidth = inputWidth;
  const scaledHeight = inputHeight;

  if (targetAspect === '1:1') {
    const size = Math.max(inputWidth, inputHeight);
    outputWidth = size;
    outputHeight = size;
  } else if (targetAspect === '16:9') {
    const targetRatio = 16 / 9;
    if (inputAspect > targetRatio) {
      outputWidth = inputWidth;
      outputHeight = Math.round(inputWidth / targetRatio);
    } else {
      outputHeight = inputHeight;
      outputWidth = Math.round(inputHeight * targetRatio);
    }
  }
  // ... similar for 9:16

  padX = Math.round((outputWidth - scaledWidth) / 2);
  padY = Math.round((outputHeight - scaledHeight) / 2);

  return { outputWidth, outputHeight, scaledWidth, scaledHeight, padX, padY };
}
```

**FFmpeg Filter Complex:**
```javascript
// Scale and pad
filters.push(`[0:v]scale=${dims.scaledWidth}:${dims.scaledHeight}[scaled]`);
filters.push(`[scaled]pad=${dims.outputWidth}:${dims.outputHeight}:${dims.padX}:${dims.padY}:color=#${colorHex}[padded]`);

// Add text caption (position as percentage)
const xPos = `(w*${xPercent}/100-text_w/2)`;
const yPos = `(h*${yPercent}/100-text_h/2)`;
filters.push(`[padded]drawtext=text='${text}':fontsize=${fontSize}:fontcolor=0x${color}:x=${xPos}:y=${yPos}[captioned]`);

// Add logo overlay
const overlayX = `(W*${logoXPercent}/100-w/2)`;
const overlayY = `(H*${logoYPercent}/100-h/2)`;
filters.push(`[captioned][logo]overlay=${overlayX}:${overlayY}[final]`);
```

---

## CMS Integration

### Authentication Flow

```javascript
// Server stores JWT in httpOnly cookie
router.post('/login', async (req, res) => {
  const response = await fetch(`${CMS_API_BASE}/cms/cms-user/login`, {
    method: 'POST',
    headers: getDefaultHeaders(),
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();

  // Store token server-side, give client a session ID
  const sessionId = generateSessionId();
  tokenStore.set(sessionId, { token: data.token, user: data.user });

  res.cookie('cms_session', sessionId, { httpOnly: true, secure: true });
  res.json({ success: true, user: data.user });
});
```

### Content Fetching

```javascript
// Headers required for CMS API
const getDefaultHeaders = (dialect = 'har', token = null) => ({
  'Content-Type': 'application/json',
  'os': 'other',
  'platform': 'web',
  'lang': 'en',
  'dialect': dialect,
  ...(token && { 'Authorization': `Bearer ${token}` })
});
```

---

## Deployment

See [DEPLOY.md](./DEPLOY.md) for detailed deployment instructions.

### Quick Deploy to Railway

1. Push to GitHub
2. Connect Railway to your repo
3. Railway auto-deploys using the Dockerfile

### Docker Commands

```bash
# Build image
docker build -t video-cutter .

# Run container
docker run -p 3001:3001 video-cutter

# Using docker-compose
docker-compose up --build
```

---

## Troubleshooting

### Common Issues

**"FFmpeg not found"**
- Install FFmpeg: `brew install ffmpeg` (Mac) or `apt install ffmpeg` (Linux)

**"Video URL not available"**
- Check CMS credentials
- Verify content has `videoFile` field

**"Position mismatch between preview and output"**
- Ensure all position props are passed to `applyFraming`
- Check that `topCaptionX`, `topCaptionY`, etc. are included

**"CMS login fails"**
- Verify CMS_API_BASE environment variable
- Check network connectivity

---

## License

Internal use only - Stage Media

---

## Contributors

- Stage Development Team
- Built with assistance from Claude AI
