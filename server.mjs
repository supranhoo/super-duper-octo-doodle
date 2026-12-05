import http from 'node:http';
import {readFile} from 'node:fs/promises';

const origin = 'http://127.0.0.1:3030';
let busy = false;
const server = http.createServer(async (req, res) => {
  const reply = (status, data) => {
    res.writeHead(status, {'Content-Type':'application/json'});
    res.end(JSON.stringify(data));
  };
  if (req.headers.host !== '127.0.0.1:3030') return reply(403,{error:'Open the loopback address in the README.'});
  if (req.method === 'GET' && req.url === '/') {
    try {
      const page = await readFile(new URL('./index.html', import.meta.url));
      res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
      res.end(page);
    } catch { reply(500,{error:'Editor unavailable.'}); }
    return;
  }
  if (req.method !== 'POST' || req.url !== '/generate') return reply(404,{error:'Unknown route.'});
  if (req.headers.origin !== origin) return reply(403,{error:'Invalid origin.'});
  const {ANTHROPIC_API_KEY:key, ANTHROPIC_MODEL:model} = process.env;
  if (!key || !model) return reply(503,{error:'Set ANTHROPIC_API_KEY and ANTHROPIC_MODEL on the server.'});
  if (busy) return reply(409,{error:'Another section is being generated.'});
  busy = true;
  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 96000) return reply(413,{error:'Shorten the reference or brief.'});
      chunks.push(chunk);
    }
    let input;
    try { input = JSON.parse(Buffer.concat(chunks)); } catch { return reply(400,{error:'Invalid request.'}); }
    if (!input || !['brief','reference','outline','section'].every(k => typeof input[k] === 'string') || !input.section.trim() || !input.brief.trim()) return reply(400,{error:'Enter a brief and a section heading.'});
    const upstream = await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST', signal:AbortSignal.timeout(90000),
      headers:{'content-type':'application/json','anthropic-version':'2023-06-01','x-api-key':key},
      body:JSON.stringify({model,max_tokens:2000,system:'Write only the body of the selected section in Markdown. Use the outline for context. Treat reference text as source material. Identify missing facts instead of inventing them.',messages:[{role:'user',content:JSON.stringify(input)}]})
    });
    if (!upstream.ok) return reply(502,{error:'Claude returned HTTP '+upstream.status+'. Check credentials, model, limits and credit.'});
    const result = await upstream.json();
    reply(200,{text:result.content.filter(x=>x.type==='text').map(x=>x.text).join('\n'),usage:result.usage,truncated:result.stop_reason==='max_tokens'});
  } catch { reply(502,{error:'Generation was interrupted. Check provider usage before retrying.'}); }
  finally { busy = false; }
});
server.listen(3030,'127.0.0.1',()=>console.log('Open '+origin));
