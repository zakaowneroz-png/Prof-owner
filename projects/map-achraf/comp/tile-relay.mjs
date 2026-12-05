// Local relay for map tiles and styles: Remotion's Chrome connects directly, so it fetches
// http://127.0.0.1:8787/<host>/<path> and this relay fetches https://<host>/<path>, caching to disk.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const PORT = 8787;
const CACHE = path.resolve('cache');
fs.mkdirSync(CACHE, {recursive: true});

http
	.createServer(async (req, res) => {
		res.setHeader('Access-Control-Allow-Origin', '*');
		const target = 'https://' + req.url.slice(1);
		const key = crypto.createHash('sha1').update(target).digest('hex');
		const file = path.join(CACHE, key);
		try {
			if (!fs.existsSync(file)) {
				const r = await fetch(target);
				if (!r.ok) {
					res.writeHead(r.status);
					return res.end();
				}
				const buf = Buffer.from(await r.arrayBuffer());
				fs.writeFileSync(file, buf);
				fs.writeFileSync(file + '.type', r.headers.get('content-type') || 'application/octet-stream');
			}
			res.writeHead(200, {'Content-Type': fs.readFileSync(file + '.type', 'utf8')});
			res.end(fs.readFileSync(file));
		} catch (e) {
			console.error(target, e.message);
			res.writeHead(502);
			res.end();
		}
	})
	.listen(PORT, () => console.log('tile relay on', PORT));
