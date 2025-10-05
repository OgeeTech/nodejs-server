// lib/router.js
const url = require('url');
const itemsController = require('./controllers/itemsController');

const jsonResponse = (res, statusCode, payload) => {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end(JSON.stringify(payload));
};

const parseBody = (req) => new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
        if (!body) return resolve(null);
        try { resolve(JSON.parse(body)); } catch (err) { reject(err); }
    });
    req.on('error', reject);
});

const handle = async (req, res) => {   // ✅ async here

    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        res.end();
        return;
    }

    const parsed = url.parse(req.url, true);
    const parts = parsed.pathname.replace(/^\/+|\/+$/g, '').split('/');  // ✅ FIXED LINE

    if (parts[0] === 'api' && parts[1] === 'items') {
        const id = parts[2];

        try {
            if (req.method === 'GET' && !id) {
                const result = await itemsController.getAll();
                return jsonResponse(res, 200, { success: true, data: result });
            }

            if (req.method === 'GET' && id) {
                const result = await itemsController.getOne(id);
                if (!result) return jsonResponse(res, 404, { success: false, error: 'Item not found' });
                return jsonResponse(res, 200, { success: true, data: result });
            }

            if (req.method === 'POST' && !id) {
                const body = await parseBody(req);
                const created = await itemsController.create(body);
                return jsonResponse(res, 201, { success: true, data: created });
            }

            if ((req.method === 'PUT' || req.method === 'PATCH') && id) {
                const body = await parseBody(req);
                const updated = await itemsController.update(id, body);
                if (!updated) return jsonResponse(res, 404, { success: false, error: 'Item not found' });
                return jsonResponse(res, 200, { success: true, data: updated });
            }

            if (req.method === 'DELETE' && id) {
                const deleted = await itemsController.remove(id);
                if (!deleted) return jsonResponse(res, 404, { success: false, error: 'Item not found' });
                return jsonResponse(res, 200, { success: true, data: deleted });
            }

            jsonResponse(res, 405, { success: false, error: 'Method Not Allowed' });
        } catch (err) {
            console.error('Router error', err);
            jsonResponse(res, 500, { success: false, error: 'Internal Server Error' });
        }
        return;
    }

    jsonResponse(res, 404, { success: false, error: 'Not Found' });
};

module.exports = { handle };
