const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, 'public');
const API_KEY = process.env.GEMINI_API_KEY;

function send(res, status, body, type='application/json; charset=utf-8') {
  res.writeHead(status, {'Content-Type': type, 'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'strict-origin-when-cross-origin'});
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve,reject)=>{let data='';req.on('data',c=>{data+=c;if(data.length>12*1024*1024)reject(new Error('Request too large'))});req.on('end',()=>{try{resolve(JSON.parse(data||'{}'))}catch(e){reject(e)}});req.on('error',reject)});
}
const server = http.createServer(async (req,res)=>{
  const url = new URL(req.url, `http://${req.headers.host}`);
  if(req.method==='GET' && url.pathname==='/api/health') return send(res,200,JSON.stringify({ok:true,aiConfigured:!!API_KEY}));
  if(req.method==='POST' && url.pathname==='/api/chat'){
    try{
      const body=await readBody(req);
      if(!API_KEY) return send(res,503,JSON.stringify({error:'AI provider is not configured'}));
      const model='gemini-2.5-flash';
      const parts=[{text:`You are Bliss, the AI of Sunshines and Rainbows. Be helpful, clear, kind, and honest. The selected Bliss experience is "${body.model||'Bliss Shine 1.0'}". Agent instructions: ${body.system||'You are a general assistant.'}\n\nUser message:\n${body.message||''}`}];
      for(const f of (body.attachments||[])){
        if(!f || !f.data) continue;
        if(f.type && f.type.startsWith('image/')) parts.push({inline_data:{mime_type:f.type,data:f.data}});
        else if(f.text) parts.push({text:`Attached file ${f.name}:\n${f.text.slice(0,30000)}`});
        else parts.push({text:`The user attached ${f.name} (${f.type||'unknown type'}). This server version can read text files and images; PDF extraction is not configured.`});
      }
      const contents=[];
      for(const m of (body.history||[]).slice(-10)){
        if(!m.text) continue;
        contents.push({role:m.role==='model'?'model':'user',parts:[{text:String(m.text).slice(0,12000)}]});
      }
      contents.push({role:'user',parts});
      const upstream=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(API_KEY)}`,{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents,generationConfig:{temperature:0.8,maxOutputTokens:2048}})
      });
      const result=await upstream.json();
      if(!upstream.ok) return send(res,502,JSON.stringify({error:'AI provider request failed'}));
      const text=(result.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('\\n').trim();
      return send(res,200,JSON.stringify({text:text||'I could not create a response for that message.'}));
    }catch(e){return send(res,400,JSON.stringify({error:'Could not process this request'}))}
  }
  let requested=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname).replace(/^\/+/, '');
  let file=path.normalize(path.join(ROOT,requested));
  if(!file.startsWith(ROOT)) return send(res,403,'Forbidden','text/plain');
  fs.readFile(file,(err,data)=>{
    if(err) return send(res,404,'Not found','text/plain; charset=utf-8');
    const ext=path.extname(file);
    const types={'.html':'text/html; charset=utf-8','.png':'image/png','.css':'text/css','.js':'text/javascript'};
    res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream','X-Content-Type-Options':'nosniff'});
    res.end(data);
  });
});
server.listen(PORT,()=>console.log(`Bliss AI running on port ${PORT}`));
