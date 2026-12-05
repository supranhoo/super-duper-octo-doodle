import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {execFile} from 'node:child_process';

function protect(value,decrypt=false){
  const method=decrypt?'Unprotect':'Protect';
  const input=decrypt?'[Convert]::FromBase64String($value)':'[Text.Encoding]::UTF8.GetBytes($value)';
  const output=decrypt?'[Text.Encoding]::UTF8.GetString($result)':'[Convert]::ToBase64String($result)';
  const command="Add-Type -AssemblyName System.Security; $ErrorActionPreference='Stop'; $value=[Console]::In.ReadToEnd(); $result=[Security.Cryptography.ProtectedData]::"+method+"("+input+",$null,[Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Write("+output+")";
  return new Promise((resolve,reject)=>{
    const child=execFile('powershell.exe',['-NoProfile','-NonInteractive','-Command',command],{windowsHide:true,timeout:10000},(err,stdout)=>err?reject(Error('Windows credential storage unavailable.')):resolve(stdout));
    child.stdin.on('error',reject);
    child.stdin.end(value);
  });
}
export function claudeSettings(dir,env=process.env){
  const file=join(dir,'claude-settings.json');
  let saving=false;
  async function read(){
    try{return JSON.parse(await readFile(file,'utf8'));}
    catch(error){if(error.code==='ENOENT')return {};throw error;}
  }
  async function credentials(record){
    return {key:record.protectedKey?await protect(record.protectedKey,true):env.ANTHROPIC_API_KEY,model:record.model||env.ANTHROPIC_MODEL};
  }
  async function handle(req,reply,allowed,origin){
    if(!allowed)return reply(403,{error:'Owner access required.'});
    try{
      if(req.method==='GET'){
        const record=await read();
        return reply(200,{configured:Boolean(record.protectedKey||env.ANTHROPIC_API_KEY),model:record.model||env.ANTHROPIC_MODEL||''});
      }
      if(req.method!=='POST'||req.headers.origin!==origin)return reply(403,{error:'Request denied.'});
      if(saving)return reply(409,{error:'A settings update is in progress.'});
      saving=true;
      try{
        const chunks=[];let bytes=0;
        for await(const chunk of req){bytes+=chunk.length;if(bytes>8192)return reply(413,{error:'Settings too large.'});chunks.push(chunk);}
        let form;try{form=JSON.parse(Buffer.concat(chunks));}catch{return reply(400,{error:'Invalid settings.'});}
        const listing=form?.action==='list';
        if(!form||(!listing && (typeof form.model!=='string'||!/^[-a-zA-Z0-9._]{1,160}$/.test(form.model)))||typeof form.key!=='string'||/[^\x21-\x7e]/.test(form.key))return reply(400,{error:'Enter a valid model ID and key.'});
        const record=await read();
        const key=form.key||(await credentials(record)).key;
        if(!key)return reply(400,{error:'Enter a Claude API key.'});
        if(listing){
          const models=[];
          const url=new URL('https://api.anthropic.com/v1/models');
          url.searchParams.set('limit','100');
          const seen=new Set();
          do{
            const response=await fetch(url,{headers:{'anthropic-version':'2023-06-01','x-api-key':key},signal:AbortSignal.timeout(15000),redirect:'error'});
            if(!response.ok)return reply(422,{error:'Model list unavailable (HTTP '+response.status+'). Check your Anthropic API key and account access.'});
            const page=await response.json();
            for(const model of page.data)if(typeof model.id==='string')models.push({id:model.id,name:model.display_name||model.id});
            if(!page.has_more)break;
            if(!page.last_id||seen.has(page.last_id))throw Error('Invalid pagination');
            seen.add(page.last_id);url.searchParams.set('after_id',page.last_id);
          }while(true);
          return reply(200,{models});
        }
        const result=await fetch('https://api.anthropic.com/v1/models/'+encodeURIComponent(form.model),{headers:{'anthropic-version':'2023-06-01','x-api-key':key},signal:AbortSignal.timeout(15000),redirect:'error'});
        if(result.status===404)return reply(422,{error:"This model ID was not found for this key. Click Load available models and choose a returned model."});
        if(!result.ok)return reply(422,{error:'Claude could not verify this key and model (HTTP '+result.status+'). Existing settings were kept.'});
        const protectedKey=form.key?await protect(key):record.protectedKey;
        await mkdir(dir,{recursive:true,mode:0o700});
        const tmp=file+'.'+randomUUID()+'.tmp';
        await writeFile(tmp,JSON.stringify({model:form.model,protectedKey}),{mode:0o600,flag:'wx'});
        await rename(tmp,file);
        return reply(200,{configured:true,model:form.model});
      }finally{saving=false;}
    }catch{return reply(503,{error:'Claude settings unavailable. Check network access and Windows credential storage.'});}
  }
  return {handle,async current(){return credentials(await read());}};
}
