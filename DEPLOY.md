# Deployment Guide - Video Cutter

## Option 1: Railway (Recommended - Easiest)

### Prerequisites
- GitHub account
- Railway account (https://railway.app)

### Steps

1. **Push to GitHub** (if not already):
   ```bash
   git add .
   git commit -m "Add deployment configuration"
   git push origin main
   ```

2. **Deploy to Railway**:
   - Go to https://railway.app
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Railway will automatically detect the Dockerfile and deploy

3. **Configure (Optional)**:
   - In Railway dashboard, go to your service → Variables
   - Add any environment variables if needed:
     - `CMS_API_BASE` - Your CMS API URL (default: https://stageapi.stage.in/nest)

4. **Get your URL**:
   - Railway provides a free `*.railway.app` domain
   - Or configure a custom domain in Settings → Domains

---

## Option 2: Docker (Self-hosted)

### Prerequisites
- Server with Docker installed (DigitalOcean, AWS EC2, etc.)
- At least 2GB RAM recommended

### Local Testing
```bash
# Build and run locally
docker-compose up --build

# Access at http://localhost:3001
```

### Deploy to Server

1. **Copy files to server**:
   ```bash
   scp -r . user@your-server:/app/video-cutter
   ```

2. **On the server**:
   ```bash
   cd /app/video-cutter
   docker-compose up -d --build
   ```

3. **Setup reverse proxy (Nginx)**:
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;

       location / {
           proxy_pass http://localhost:3001;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_cache_bypass $http_upgrade;

           # Increase timeouts for video processing
           proxy_read_timeout 300s;
           proxy_connect_timeout 300s;
           proxy_send_timeout 300s;
       }
   }
   ```

---

## Option 3: Manual Server Setup

### Prerequisites
- Ubuntu/Debian server
- Node.js 20+
- ffmpeg

### Steps

1. **Install dependencies**:
   ```bash
   # Node.js
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs

   # ffmpeg
   sudo apt install -y ffmpeg

   # PM2 (process manager)
   sudo npm install -g pm2
   ```

2. **Clone and build**:
   ```bash
   git clone <your-repo> /app/video-cutter
   cd /app/video-cutter
   npm install
   cd client && npm install && npm run build && cd ..
   ```

3. **Start with PM2**:
   ```bash
   NODE_ENV=production pm2 start server/index.js --name video-cutter
   pm2 save
   pm2 startup
   ```

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3001` |
| `NODE_ENV` | Environment | `development` |
| `CMS_API_BASE` | CMS API URL | `https://stageapi.stage.in/nest` |

---

## Troubleshooting

### Video processing fails
- Ensure ffmpeg is installed: `ffmpeg -version`
- Check server has enough RAM (2GB+ recommended)
- Check temp directory permissions

### CMS login issues
- Verify `CMS_API_BASE` is correct
- Check network connectivity to CMS API

### Slow performance
- Increase server resources
- Consider adding CDN for video delivery
