// server.js
const http = require('http');
const path = require('path');
const fs = require('fs/promises');
const router = require('./lib/router');


const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = process.env.PORT || 3000;


const server = http.createServer(async (req, res) => {
    try {
        // Basic logging
        console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);


        // Serve static html files: /index.html and fallback 404 for any other *.html
        if (req.method === 'GET' && req.url.endsWith('.html')) {
            const filename = path.basename(req.url);


            if (filename === 'index.html') {
                const filePath = path.join(PUBLIC_DIR, 'index.html');
                const data = await fs.readFile(filePath, 'utf8');
                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(data);
                return;
            }


            // any other *.html -> serve 404 page with 404 status
            const filePath = path.join(PUBLIC_DIR, '404.html');
            const data = await fs.readFile(filePath, 'utf8');
            res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(data);
            return;
        }


        // Delegate /api requests to router
        if (req.url.startsWith('/api')) {
            await router.handle(req, res);
            return;
        }


        // root -> redirect to /index.html
        if (req.method === 'GET' && (req.url === '/' || req.url === '')) {
            res.writeHead(302, { Location: '/index.html' });
            res.end();
            return;
        }


        // Unknown route -> 404
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: 'Not Found' }));
    } catch (err) {
        console.error('Server error', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: 'Internal Server Error' }));
    }
});


server.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});