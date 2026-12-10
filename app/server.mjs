// Tiny demo app with realistic async behaviour: random latency, shuffled API data,
// server-side state and clock-dependent UI. Zero dependencies.
import http from 'node:http';
import { randomInt } from 'node:crypto';

const PORT = Number(process.env.PORT ?? 3000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const todos = new Map(); // owner -> string[]; "global" when no owner is given

const page = (title, body) => `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>
<style>body{font-family:system-ui;margin:2rem}button{padding:.4rem .8rem}.toast{background:#222;color:#fff;padding:.5rem}</style>
</head><body><h1>${title}</h1>${body}</body></html>`;

const pages = {
  '/': page('Flaky Test Playbook demo app', `<ul>
    <li><a href="/products">Products (slow list)</a></li>
    <li><a href="/settings">Settings (async save)</a></li>
    <li><a href="/greeting">Greeting (clock based)</a></li>
    <li><a href="/report">Report (auto-loads data)</a></li>
    <li><a href="/todos">Todos (server state)</a></li></ul>`),

  // 1. List rendered after a random delay
  '/products': page('Products', `<ul id="products"></ul><script>
    // Sometimes data is cached (instant render), sometimes it comes from a slow backend.
    const render = (fn) => Math.random() < 0.4 ? fn() : setTimeout(fn, Math.random() * 600);
    render(() => {
      const ul = document.getElementById('products');
      ['Keyboard','Mouse','Monitor','Laptop','Headset'].forEach(n => {
        const li = document.createElement('li'); li.textContent = n; ul.appendChild(li);
      });
    });</script>`),

  // 2. Save button: status changes after a random delay
  '/settings': page('Settings', `<label>Display name <input id="name"></label>
    <button id="save">Save</button><p id="status">Idle</p><script>
    document.getElementById('save').onclick = () => {
      const s = document.getElementById('status'); s.textContent = 'Saving...';
      setTimeout(() => { s.textContent = 'Saved'; }, 200 + Math.random() * 1000);
    };</script>`),

  // 3. Greeting depends on the browser clock
  '/greeting': page('Greeting', `<p id="greeting"></p><script>
    const h = new Date().getHours();
    document.getElementById('greeting').textContent =
      h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';</script>`),

  // 4. Report is fetched automatically shortly after the page opens
  '/report': page('Report', `<pre id="out">Loading...</pre><script>
    const load = async () => {
      const r = await fetch('/api/report'); document.getElementById('out').textContent = await r.text();
    };
    // Half the time the request starts immediately, half the time after a short delay.
    Math.random() < 0.5 ? load() : setTimeout(load, 300);</script>`),

  // 5. Todo list backed by server state
  '/todos': page('Todos', `<p>Use the API: GET/POST /api/todos?owner=&lt;id&gt;</p>`),
};

const json = (res, code, data) => {
  res.writeHead(code, { 'content-type': 'application/json' });
  res.end(JSON.stringify(data));
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/api/report') {
    await sleep(randomInt(0, 20));
    return json(res, 200, { status: 'ready', rows: 42 });
  }

  // 6. API returns items in random order (like many real DB queries without ORDER BY)
  if (url.pathname === '/api/users') {
    const users = [
      { id: 1, name: 'Asha', role: 'admin' },
      { id: 2, name: 'Ben', role: 'viewer' },
      { id: 3, name: 'Chen', role: 'editor' },
    ].sort(() => Math.random() - 0.5);
    return json(res, 200, users);
  }

  if (url.pathname === '/api/todos') {
    const owner = url.searchParams.get('owner') ?? 'global';
    if (!todos.has(owner)) todos.set(owner, []);
    await sleep(randomInt(20, 120)); // realistic DB latency widens the race window
    const list = todos.get(owner);
    if (req.method === 'POST') {
      let body = '';
      for await (const chunk of req) body += chunk;
      list.push(JSON.parse(body || '{}').title ?? 'untitled');
      return json(res, 201, list);
    }
    if (req.method === 'DELETE') { list.length = 0; return json(res, 204, {}); }
    return json(res, 200, list);
  }

  const html = pages[url.pathname];
  if (html) {
    res.writeHead(200, { 'content-type': 'text/html' });
    return res.end(html);
  }
  res.writeHead(404).end('Not found');
});

server.listen(PORT, () => console.log(`Demo app on http://localhost:${PORT}`));
