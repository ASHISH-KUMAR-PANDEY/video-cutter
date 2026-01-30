import { Router } from 'express';
import fs from 'fs';
import { clipVideo, deleteTempFile } from '../services/ffmpeg.js';
import { applyFraming } from '../services/framing.js';

const router = Router();

function isValidHttpsUrl(string) {
  try {
    const url = new URL(string);
    return url.protocol === 'https:';
  } catch {
    return false;
  }
}

router.post('/', async (req, res) => {
  const {
    videoUrl,
    startSeconds,
    endSeconds,
    // Framing options
    framing
  } = req.body;

  // Validation
  if (!videoUrl || startSeconds === undefined || endSeconds === undefined) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  if (!isValidHttpsUrl(videoUrl)) {
    return res.status(400).json({ error: 'Invalid URL format - must be HTTPS' });
  }

  const start = Number(startSeconds);
  const end = Number(endSeconds);

  if (isNaN(start) || start < 0) {
    return res.status(400).json({ error: 'Start time must be >= 0' });
  }

  if (isNaN(end) || end <= start) {
    return res.status(400).json({ error: 'End time must be after start time' });
  }

  const duration = end - start;
  if (duration > 600) {
    return res.status(400).json({ error: 'Max clip duration is 10 minutes' });
  }

  let clipPath = null;
  let framedPath = null;

  try {
    // Step 1: Cut the clip
    clipPath = await clipVideo(videoUrl, start, end);

    // Step 2: Apply framing if options provided
    let outputPath = clipPath;

    if (framing && (
      framing.aspectRatio !== 'original' ||
      framing.topCaption ||
      framing.bottomCaption ||
      framing.includeLogo
    )) {
      framedPath = await applyFraming(clipPath, {
        aspectRatio: framing.aspectRatio || 'original',
        paddingColor: framing.paddingColor || '#000000',
        topCaption: framing.topCaption || '',
        bottomCaption: framing.bottomCaption || '',
        captionFontSize: framing.captionFontSize || 32,
        captionColor: framing.captionColor || 'white',
        captionFont: framing.captionFont || 'sans-serif',
        // Caption positions
        topCaptionX: framing.topCaptionX || '50',
        topCaptionY: framing.topCaptionY || '10',
        bottomCaptionX: framing.bottomCaptionX || '50',
        bottomCaptionY: framing.bottomCaptionY || '90',
        // Logo positions
        logoX: framing.logoX || 85,
        logoY: framing.logoY || 15,
        logoScale: framing.logoScale || 0.15
      });

      outputPath = framedPath;

      // Delete the intermediate clip file
      deleteTempFile(clipPath);
      clipPath = null;
    }

    // Set response headers
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Disposition', 'attachment; filename="clip.mp4"');

    // Stream the file
    const fileStream = fs.createReadStream(outputPath);

    fileStream.pipe(res);

    // Cleanup after response ends
    const cleanup = () => {
      if (clipPath) deleteTempFile(clipPath);
      if (framedPath) deleteTempFile(framedPath);
    };

    res.on('finish', cleanup);
    res.on('close', cleanup);

  } catch (err) {
    // Cleanup on error
    if (clipPath) deleteTempFile(clipPath);
    if (framedPath) deleteTempFile(framedPath);

    console.error('Processing error:', err);

    if (err.message.includes('timeout')) {
      return res.status(504).json({ error: 'Processing timeout' });
    }

    return res.status(500).json({
      error: 'Processing failed',
      details: err.message
    });
  }
});

export default router;
