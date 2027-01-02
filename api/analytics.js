/* Same-origin relay. Never forward cookies, raw addresses, user agents or arbitrary headers. */
const {createHmac} = require('node:crypto');
module.exports = async (req,res) => {
  res.setHeader('Cache-Control','no-store');
  const {ANALYTICS_EDGE_URL:url,ANALYTICS_INGEST_SECRET:secret,ANALYTICS_ORIGIN:origin}=process.env;
  if(req.method!=='POST')return res.status(405).end();
  if(!url || !url.startsWith('https://') || !secret || secret.length<32 || !origin)return res.status(503).end();
  if(req.headers.origin!==origin || !/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return res.status(403).end();
  const payload=JSON.stringify(req.body||null);
  if(payload.length>6000 || !Array.isArray(req.body) || req.body.length>12)return res.status(400).end();
  const addr=String(req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();
  const bucket=createHmac('sha256',secret).update(Math.floor(Date.now()/60000)+':'+addr).digest('hex');
  try{
    const response=await fetch(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(4000),
      headers:{'Content-Type':'application/json','X-Vedica-Key':secret,'X-Vedica-Bucket':bucket},body:payload});
    return res.status(response.ok?204:[400,429].includes(response.status)?response.status:503).end();
  }catch{return res.status(503).end()}
};
