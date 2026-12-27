// Public counters only. Never forward browser credentials or entire dashboard responses.
module.exports = async (req,res) => {
  if(req.method!=='GET')return res.status(405).end();
  try{
    const response=await fetch('https://a71h9mc65p.apps.bot-hosting.cloud/api/status',
      {signal:AbortSignal.timeout(5000),redirect:'error'});
    if(!response.ok)throw Error();
    const source=await response.json();
    const counts={};
    for(const key of ['guild_count','member_count','latency_ms','command_total','uptime_seconds']){
      if(Number.isSafeInteger(source[key]) && source[key]>=0)counts[key]=source[key];
    }
    res.setHeader('Cache-Control','public, s-maxage=60');
    return res.json(counts);
  }catch{return res.status(503).json({})}
};
