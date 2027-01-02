// GET /api/history returns public daily samples. A bearer-authenticated cron request records today's check.
module.exports = async (req,res) => {
  const {CRON_SECRET, KV_REST_API_URL, KV_REST_API_TOKEN}=process.env;
  const write=req.query?.record==='1';
  if(req.method!=='GET')return res.status(405).end();
  if(write && (!CRON_SECRET || req.headers.authorization!=='Bearer '+CRON_SECRET))return res.status(401).end();
  if(!KV_REST_API_URL || !KV_REST_API_TOKEN)return res.status(write?503:200).json([]);
  const date=d=>new Date(Date.now()-d*86400000).toISOString().slice(0,10);
  const keys=Array.from({length:30},(_,i)=>'vedica:daily:'+date(i));
  async function redis(command){
    const r=await fetch(KV_REST_API_URL,{method:'POST',headers:{Authorization:'Bearer '+KV_REST_API_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(3000)});
    const data=await r.json();
    if(!r.ok || data.error)throw Error('History unavailable');
    return data.result;
  }
  try{
    if(write){
      const check=async path=>{
        try{
          const r=await fetch('https://vedicabot.vercel.app'+path,{signal:AbortSignal.timeout(5000),cache:'no-store'});
          return r.ok && (await r.text()).includes('class="vtop"');
        }catch{return false}
      };
      const [home,docs,relay]=await Promise.all([check('/'),check('/docs'),fetch('https://a71h9mc65p.apps.bot-hosting.cloud/_vedica_relay_health',{signal:AbortSignal.timeout(5000),cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)]);
      const sample={date:date(0),Site:home&&docs,Relay:relay?.ok===true,Bot:relay?.ok===true?relay.bot_connected===true:null};
      await redis(['SET',keys[0],JSON.stringify(sample),'EX',31*86400]);
      return res.json(sample);
    }
    const rows=await redis(['MGET',...keys]);
    res.setHeader('Cache-Control','public, s-maxage=900');
    return res.json(rows.filter(Boolean).map(x=>typeof x==='string'?JSON.parse(x):x));
  }catch{return res.status(503).json([])}
};
