import express from 'express';

const router = express.Router();

// CMS API Base URL
const CMS_API_BASE = process.env.CMS_API_BASE || 'https://stageapi.stage.in/nest';

// Default headers for CMS API requests
const getDefaultHeaders = (dialect = 'har', token = null) => {
  const headers = {
    'Content-Type': 'application/json',
    'os': 'other',
    'platform': 'web',
    'lang': 'en',
    'dialect': dialect
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

// Store tokens in memory (in production, use Redis or similar)
const tokenStore = new Map();

// Login to CMS
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const loginUrl = `${CMS_API_BASE}/cms/cms-user/login`;
    console.log('CMS Login URL:', loginUrl);

    const response = await fetch(loginUrl, {
      method: 'POST',
      headers: getDefaultHeaders(),
      body: JSON.stringify({ email, password })
    });

    const responseText = await response.text();
    console.log('CMS Login response status:', response.status);
    console.log('CMS Login response:', responseText.substring(0, 500));

    if (!response.ok) {
      let error = {};
      try {
        error = JSON.parse(responseText);
      } catch (e) {}
      return res.status(response.status).json({
        error: error.message || error.error || 'Login failed'
      });
    }

    const data = JSON.parse(responseText);

    // Generate a session ID and store the token
    const sessionId = Math.random().toString(36).substring(2) + Date.now().toString(36);
    tokenStore.set(sessionId, {
      token: data.token,
      user: data.user,
      createdAt: Date.now()
    });

    // Set httpOnly cookie with session ID
    res.cookie('cms_session', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    res.json({
      success: true,
      user: data.user
    });
  } catch (err) {
    console.error('CMS login error:', err);
    res.status(500).json({ error: 'Failed to connect to CMS' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  const sessionId = req.cookies?.cms_session;
  if (sessionId) {
    tokenStore.delete(sessionId);
  }
  res.clearCookie('cms_session');
  res.json({ success: true });
});

// Check auth status
router.get('/auth-status', (req, res) => {
  const sessionId = req.cookies?.cms_session;
  const session = sessionId ? tokenStore.get(sessionId) : null;

  if (session) {
    res.json({
      authenticated: true,
      user: session.user
    });
  } else {
    res.json({ authenticated: false });
  }
});

// Middleware to check authentication
const requireAuth = (req, res, next) => {
  const sessionId = req.cookies?.cms_session;
  const session = sessionId ? tokenStore.get(sessionId) : null;

  if (!session) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  req.cmsToken = session.token;
  next();
};

// Get dialects
router.get('/dialects', async (req, res) => {
  try {
    const response = await fetch(`${CMS_API_BASE}/cms/common/dialects`, {
      headers: getDefaultHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to fetch dialects');
    }

    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error('Fetch dialects error:', err);
    res.status(500).json({ error: 'Failed to fetch dialects' });
  }
});

// Search/list content
router.get('/content', requireAuth, async (req, res) => {
  try {
    const {
      contentType = 'movie',
      dialect = 'har',
      keyword,
      page = 1,
      perPage = 20
    } = req.query;

    let url;
    const params = new URLSearchParams({
      contentType,
      page: String(page),
      perPage: String(perPage),
      status: 'active'
    });

    if (keyword && keyword.trim()) {
      url = `${CMS_API_BASE}/cms/content/search?${params}&keyword=${encodeURIComponent(keyword)}`;
    } else {
      url = `${CMS_API_BASE}/cms/content/all?${params}`;
    }

    const response = await fetch(url, {
      headers: getDefaultHeaders(dialect, req.cmsToken)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'Failed to fetch content');
    }

    const data = await response.json();

    // Log first item to see structure
    if (data.items && data.items.length > 0) {
      console.log('Sample content item:', JSON.stringify(data.items[0], null, 2).substring(0, 2000));
    }

    res.json(data);
  } catch (err) {
    console.error('Fetch content error:', err);
    res.status(500).json({ error: err.message || 'Failed to fetch content' });
  }
});

// Get content details (movie or show with episodes)
router.get('/content/:slug', requireAuth, async (req, res) => {
  try {
    const { slug } = req.params;
    const { contentType = 'movie', dialect = 'har' } = req.query;

    const endpoint = contentType === 'show'
      ? 'show-detail'
      : 'movie-detail';

    const detailUrl = `${CMS_API_BASE}/cms/content/get/${endpoint}?slug=${encodeURIComponent(slug)}`;
    console.log('Fetching details from:', detailUrl);

    const response = await fetch(detailUrl, {
      headers: getDefaultHeaders(dialect, req.cmsToken)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'Failed to fetch content details');
    }

    const data = await response.json();

    // Log full response
    console.log('FULL RESPONSE:', JSON.stringify(data, null, 2));

    res.json(data);
  } catch (err) {
    console.error('Fetch content details error:', err);
    res.status(500).json({ error: err.message || 'Failed to fetch content details' });
  }
});

export default router;
