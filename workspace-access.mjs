import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';

const loginPage = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sign in · Optra360</title><main style="max-width:24rem;margin:12vh auto;font:1rem/1.6 system-ui"><h1>Optra360 AI Studio</h1><form method="post" action="/login"><p><label>Username<br><input name="name" autocomplete="username" required></label></p><p><label>Password<br><input type="password" name="password" autocomplete="current-password" required></label></p><button>Sign in</button></form></main></html>`;
const digest = value => createHash('sha256').update(value).digest();

export function workspaceAccess(config, origin) {
  if (config === undefined) return async () => ({name:null,role:'creator'});
  const parsed = JSON.parse(config);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || !Object.keys(parsed).length)
    throw Error('Configure at least one named account.');
  const accounts = new Map();
  for (const [name, settings] of Object.entries(parsed)) {
    const {password, role} = typeof settings === 'string' ? {password:settings,role:'creator'} : settings || {};
    if (!/^[a-z0-9_-]{1,48}$/.test(name) || typeof password !== 'string' || password.length < 16 || !['creator','viewer','reviewer'].includes(role))
      throw Error('Each account needs a valid username, password and supported role.');
    accounts.set(name,{digest:digest(password),role});
  }
  const sessions = new Map(), attempts = new Map();
  const cookie = (token,seconds) => 'studio_session='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+seconds;
  return async (req,res) => {
    res.setHeader('Cache-Control','no-store');
    const now = Date.now();
    for (const [key,value] of sessions) if (value.until <= now) sessions.delete(key);
    for (const [key,value] of attempts) if (value.until <= now) attempts.delete(key);
    const token = /(?:^|;\s*)studio_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1];
    const stop = (status,body,headers={}) => {res.writeHead(status,headers);res.end(body);return null;};
    if (req.method === 'POST' && ['/login','/logout'].includes(req.url)) {
      if (req.headers.origin !== origin) return stop(403,'Invalid origin.');
      if (req.url === '/logout') {
        sessions.delete(token);
        return stop(303,'',{Location:'/','Set-Cookie':cookie('',0)});
      }
      const ip = req.socket.remoteAddress;
      const attempt = attempts.get(ip) || {count:0,until:now+60000};
      if (attempt.count >= 10) return stop(429,'Too many attempts. Try again in a minute.');
      attempt.count++; attempts.set(ip,attempt);
      const chunks=[]; let size=0;
      for await (const chunk of req) {
        size+=chunk.length;
        if(size>4096) return stop(413,'Login request too large.');
        chunks.push(chunk);
      }
      const form=new URLSearchParams(Buffer.concat(chunks).toString());
      const name=form.get('name'), expected=accounts.get(name);
      if (!timingSafeEqual(digest(form.get('password') || ''),expected?.digest || Buffer.alloc(32)) || !expected)
        return stop(401,loginPage.replace('<form','<p>Username or password was incorrect.</p><form'),{'Content-Type':'text/html; charset=utf-8'});
      attempts.delete(ip); sessions.delete(token);
      const next=randomBytes(32).toString('hex');
      sessions.set(next,{name,role:expected.role,until:now+8*3600000});
      return stop(303,'',{Location:'/','Set-Cookie':cookie(next,8*3600)});
    }
    const session=sessions.get(token);
    if (session) return {...session,isReviewer:name => accounts.get(name)?.role === "reviewer",canShareWith:name => accounts.has(name) && name !== session.name};
    if(req.url==='/' && req.method==='GET') return stop(200,loginPage,{'Content-Type':'text/html; charset=utf-8'});
    return stop(401,JSON.stringify({error:'Session expired. Sign in again.'}),{'Content-Type':'application/json'});
  };
}
