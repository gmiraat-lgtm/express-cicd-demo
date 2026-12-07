const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;
const VERSION = 'v4';

// Application-level middleware: every request passes through this logger
app.use((req, res, next) => {
  console.log('[' + new Date().toISOString() + '] ' + req.method + ' ' + req.url);
  next(); // hand the request to the next link in the chain
});

// Route-level middleware: guards only the routes it is attached to
function requireKey(req, res, next) {
  if (req.query.key === 'iqtech123') {
    next(); // authorized - continue to the route handler
  } else {
    res.status(403).send('<h1>403 Forbidden</h1><p>Missing or wrong key. Add ?key=iqtech123 to the URL.</p>');
  }
}

app.get('/', (req, res) => {
  res.send('<h1>Express CI/CD Demo ' + VERSION + '</h1>' +
    '<p>Module 7 - deployed automatically on every git push.</p>' +
    '<p>Routes: <a href="/about">/about</a> | <a href="/api/info">/api/info</a> | <a href="/status">/status</a> | <a href="/admin">/admin</a> (protected)</p>');
});

app.get('/about', (req, res) => {
  res.send('<h1>About</h1><p>Miraat Gupta - iQTech internship, Module 7. App version ' + VERSION + '.</p>');
});

app.get('/api/info', (req, res) => {
  res.json({ app: 'express-cicd-demo', version: VERSION, time: new Date().toISOString() });
});

app.get('/status', (req, res) => {
  res.send('<h1>Status</h1><p>App version ' + VERSION + '.</p>' +
    '<p>Server time: ' + new Date().toISOString() + '</p>' +
    '<p>Uptime since last deployment: ' + Math.round(process.uptime()) + ' seconds</p>');
});
app.get('/admin', requireKey, (req, res) => {
  res.send('<h1>Admin area</h1><p>You passed the route-level middleware check.</p>');
});

app.listen(PORT, () => console.log('Server running on port ' + PORT + ' - version ' + VERSION));


