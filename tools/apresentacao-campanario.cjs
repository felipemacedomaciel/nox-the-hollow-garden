"use strict";
// Servidor local exclusivo da apresentação; não altera os arquivos públicos.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {createServer,ROOT}=require('./serve.cjs');
const port=Number(process.env.TOUR_PORT||8797);
const serve=createServer().listeners('request')[0];
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8').replace('</head>','  <script src="/__tour.js" defer></script>\n</head>');
const script=fs.readFileSync(path.join(ROOT,'tests/helpers/tower-driver.cjs'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'apresentacao-campanario-client.js'),'utf8');
http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(req.method==='GET'&&(url.pathname==='/'||url.pathname==='/index.html')){
    if(!url.searchParams.has('tower')||!url.searchParams.has('test')){res.writeHead(302,{Location:'/?tower=1&test=1'}).end();return;}
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(html);return;
  }
  if(req.method==='GET'&&url.pathname==='/__tour.js'){res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store'}).end(script);return;}
  serve(req,res);
}).listen(port,'127.0.0.1',()=>console.log('Apresentação assistida: http://localhost:'+port+'/?tower=1&test=1'));
