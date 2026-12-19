import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {summarize} from './api/summarize.js';
const assets={'/':['index.html','text/html'],'/style.css':['style.css','text/css'],'/app.js':['app.js','text/javascript']};
createServer(async(req,res)=>{
 if(req.url==='/api/summarize' && req.method==='POST'){
 try{let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>200000){res.writeHead(413);return res.end();}}const [status,result]=await summarize(JSON.parse(raw).text);res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});return res.end(JSON.stringify(result));}catch{res.writeHead(400,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'Некорректный запрос.'}));}}
 const asset=assets[req.url];if(!asset){res.writeHead(404);return res.end('Not found');}try{const data=await readFile(new URL('./public/'+asset[0],import.meta.url));res.writeHead(200,{'Content-Type':asset[1]+'; charset=utf-8'});res.end(data);}catch{res.writeHead(500);res.end('Server error');}
}).listen(process.env.PORT||3000,()=>console.log('http://localhost:'+(process.env.PORT||3000)));
