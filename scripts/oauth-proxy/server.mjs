import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';

const PORT = Number(process.env.PORT || 9000);
const CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;
const REDIRECT_URI = process.env.REDIRECT_URI || `http://36.137.23.201:${PORT}/callback`;
const SCOPE = process.env.GITHUB_SCOPE || 'repo';

if (!CLIENT_ID || !CLIENT_SECRET) {
	console.error('Missing GITHUB_CLIENT_ID or GITHUB_CLIENT_SECRET');
	process.exit(1);
}

const pendingStates = new Map();
const STATE_TTL_MS = 10 * 60 * 1000;

function cleanupStates() {
	const now = Date.now();
	for (const [state, createdAt] of pendingStates.entries()) {
		if (now - createdAt > STATE_TTL_MS) pendingStates.delete(state);
	}
}

function send(res, status, body, headers = {}) {
	res.writeHead(status, {
		'Content-Type': 'text/html; charset=utf-8',
		'Cache-Control': 'no-store',
		...headers,
	});
	res.end(body);
}

function callbackPage(message, isSuccess = true) {
	const safeMessage = JSON.stringify(message);
	const title = isSuccess ? 'Authorized' : 'Authorization failed';
	return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${title}</title>
  </head>
  <body>
    <script>
      (function () {
        function receiveMessage(event) {
          window.opener.postMessage(${safeMessage}, event.origin);
          window.removeEventListener("message", receiveMessage, false);
          window.close();
        }

        window.addEventListener("message", receiveMessage, false);
        window.opener.postMessage("authorizing:github", "*");
      })();
    </script>
  </body>
</html>`;
}

async function exchangeCodeForToken(code) {
	const response = await fetch('https://github.com/login/oauth/access_token', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Accept: 'application/json',
			'User-Agent': 'roryspt-astro-blog-oauth-proxy',
		},
		body: JSON.stringify({
			client_id: CLIENT_ID,
			client_secret: CLIENT_SECRET,
			code,
			redirect_uri: REDIRECT_URI,
		}),
	});

	if (!response.ok) {
		throw new Error(`GitHub token exchange failed: ${response.status}`);
	}

	return response.json();
}

const server = createServer(async (req, res) => {
	try {
		cleanupStates();
		const url = new URL(req.url || '/', `http://${req.headers.host}`);

		if (url.pathname === '/' || url.pathname === '/healthz') {
			send(res, 200, 'ok', { 'Content-Type': 'text/plain; charset=utf-8' });
			return;
		}

		if (url.pathname === '/auth') {
			const state = randomUUID();
			pendingStates.set(state, Date.now());

			const authorizeUrl = new URL('https://github.com/login/oauth/authorize');
			authorizeUrl.searchParams.set('client_id', CLIENT_ID);
			authorizeUrl.searchParams.set('redirect_uri', REDIRECT_URI);
			authorizeUrl.searchParams.set('scope', SCOPE);
			authorizeUrl.searchParams.set('state', state);

			res.writeHead(302, { Location: authorizeUrl.toString(), 'Cache-Control': 'no-store' });
			res.end();
			return;
		}

		if (url.pathname === '/callback') {
			const code = url.searchParams.get('code');
			const state = url.searchParams.get('state');
			const error = url.searchParams.get('error');

			if (error) {
				send(res, 200, callbackPage(`authorization:github:error:${JSON.stringify({ error })}`, false));
				return;
			}

			if (!code || !state || !pendingStates.has(state)) {
				send(
					res,
					200,
					callbackPage(
						`authorization:github:error:${JSON.stringify({ error: 'Missing or invalid OAuth state/code' })}`,
						false,
					),
				);
				return;
			}

			pendingStates.delete(state);
			const tokenPayload = await exchangeCodeForToken(code);

			if (!tokenPayload.access_token) {
				send(
					res,
					200,
					callbackPage(
						`authorization:github:error:${JSON.stringify({ error: tokenPayload.error || 'No access token returned' })}`,
						false,
					),
				);
				return;
			}

			const payload = {
				token: tokenPayload.access_token,
				provider: 'github',
			};

			send(res, 200, callbackPage(`authorization:github:success:${JSON.stringify(payload)}`));
			return;
		}

		send(res, 404, 'not found', { 'Content-Type': 'text/plain; charset=utf-8' });
	} catch (error) {
		console.error(error);
		send(
			res,
			500,
			callbackPage(
				`authorization:github:error:${JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' })}`,
				false,
			),
		);
	}
});

server.listen(PORT, '0.0.0.0', () => {
	console.log(`Decap OAuth proxy listening on :${PORT}`);
});
