import {mkdir,readFile,readdir,writeFile,rename,link,unlink} from 'node:fs/promises';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';

export async function reviews(req, account, root, origin, reply) {
  if (!account.name || !['creator','reviewer'].includes(account.role)) return reply(403,{error:'Review access unavailable.'});
  const dir=join(root,'reviews');
  const read=async file=>JSON.parse(await readFile(join(dir,file),'utf8'));
  async function decision(id) {
    try { return await read(id+'.decision'); }
    catch(error) { if(error.code==='ENOENT') return null; throw error; }
  }
  try {
    await mkdir(dir,{recursive:true,mode:0o700});
    if(req.method==='GET' && req.url==='/reviews'){
      const rows=[];
      for(const file of await readdir(dir)){
        if(!file.endsWith('.request')) continue;
        const {id,owner,reviewer,title,created}=await read(file);
        if([owner,reviewer].includes(account.name)) rows.push({id,owner,reviewer,title,created,decision:await decision(id)});
      }
      return reply(200,rows.sort((a,b)=>b.created.localeCompare(a.created)));
    }
    const match=/^\/reviews\/([a-f0-9-]{36})$/.exec(req.url);
    if(req.method==='GET' && match){
      const row=await read(match[1]+'.request');
      if(![row.owner,row.reviewer].includes(account.name)) return reply(404,{error:'Review unavailable.'});
      return reply(200,{...row,decision:await decision(row.id)});
    }
    if(req.method!=='POST' || req.headers.origin!==origin) return reply(403,{error:'Request denied.'});
    let size=0; const chunks=[];
    for await(const chunk of req){size+=chunk.length;if(size>16000)return reply(413,{error:'Review note too long.'});chunks.push(chunk);}
    let body;try{body=JSON.parse(Buffer.concat(chunks));}catch{return reply(400,{error:'Invalid request.'});}
    if(req.url==='/reviews' && account.role==='creator'){
      if(!/^[a-f0-9-]{36}$/.test(body?.revision) || !account.isReviewer(body?.reviewer) || body.reviewer===account.name) return reply(400,{error:'Select a saved revision and enter a configured reviewer.'});
      const snapshot=JSON.parse(await readFile(join(root,'accounts',account.name,'revisions',body.revision+'.json'),'utf8'));
      const id=randomUUID(), tmp=join(dir,id+'.tmp');
      await writeFile(tmp,JSON.stringify({id,owner:account.name,reviewer:body.reviewer,title:snapshot.title,created:new Date().toISOString(),snapshot}),{flag:'wx',mode:0o600});
      await rename(tmp,join(dir,id+'.request'));
      return reply(201,{id});
    }
    if(match && account.role==='reviewer'){
      const row=await read(match[1]+'.request');
      if(row.reviewer!==account.name)return reply(404,{error:'Review unavailable.'});
      if(!['Approved','Changes requested'].includes(body?.status) || typeof body.note!=='string' || (body.status==='Changes requested' && !body.note.trim()))return reply(400,{error:'Choose a decision and describe requested changes.'});
      const tmp=join(dir,randomUUID()+'.tmp');
      await writeFile(tmp,JSON.stringify({status:body.status,note:body.note.trim(),by:account.name,at:new Date().toISOString()}),{flag:'wx',mode:0o600});
      try { await link(tmp,join(dir,row.id+'.decision')); } finally { await unlink(tmp); }
      return reply(200,{id:row.id});
    }
    return reply(403,{error:'Action unavailable for this account.'});
  } catch(error){
    if(error.code==='EEXIST')return reply(409,{error:'This revision already has a decision.'});
    if(error.code==='ENOENT')return reply(404,{error:'Review or revision unavailable.'});
    return reply(500,{error:'Could not access review storage.'});
  }
}
