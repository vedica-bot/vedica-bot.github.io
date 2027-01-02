(() => {
  const get=id=>document.getElementById(id);
  const services=['Bot','Relay','Site'];
  function report(name,label,info,ok) {
    const pill=get('pill'+name);
    pill.className='status-pill'+(ok?'':' warn');
    pill.replaceChildren(Object.assign(document.createElement('span'),{className:'status-dot'}),label);
    get('meta'+name).textContent=info;
  }
  async function refresh(){
    get('refreshBtn').disabled=true;
    get('statusDate').textContent='Checking…';
    const start=performance.now();
    const opts={cache:'no-store',signal:AbortSignal.timeout(8000)};
    const site=Promise.all(['/', '/docs'].map(async path=>{
      const r=await fetch(path,opts);
      return r.ok && (await r.text()).includes('class="vtop"');
    })).then(all=>all.every(Boolean)).catch(()=>false);
    let relay=false, connected=false;
    try{
      const r=await fetch('https://a71h9mc65p.apps.bot-hosting.cloud/_vedica_relay_health',opts);
      const data=await r.json();
      relay=r.ok && data.ok===true;
      connected=relay && data.bot_connected===true;
    }catch{}
    const ping=relay?Math.round(performance.now()-start)+' ms':'—';
    const online=await site;
    get('relayPingVal').textContent=ping;
    get('relayStateVal').textContent=relay?'Online':'Unverified';
    get('botStateVal').textContent=connected?'Connected':relay?'Disconnected':'Unknown';
    report('Bot',get('botStateVal').textContent,'Relay link only',connected);
    report('Relay',relay?'Online':'Unverified',ping,relay);
    report('Site',online?'Online':'Unverified','Home + docs',online);
    const good=connected&&online;
    get('overallTitle').textContent=good?'All checked services online':'One or more checks need attention';
    get('overallBanner').className='card banner'+(good?'':' warn');
    get('overallPulse').className='pulse'+(good?'':' warn');
    get('statusDate').textContent='Last checked '+new Date().toLocaleString();
    get('refreshBtn').disabled=false;
  }
  function historyBars(samples){
    for(const name of services){
      const bars=get('bars'+name);
      bars.replaceChildren();
      // Represent each UTC date, including missed scheduled runs.
      for(let day=29;day>=0;day--){
        const date=new Date(Date.now()-day*86400000).toISOString().slice(0,10);
        const value=samples.find(s=>s.date===date)?.[name];
        const bar=document.createElement('span');
        bar.className=value===true?'':value===false?'down':'muted';
        bar.title=date+' UTC · '+(value===true?'Passed':value===false?'Failed':'No sample');
        bars.append(bar);
      }
    }
    const text=samples.length?[1,7,30].map(days=>{
      const recent=samples.filter(s=>s.date>=new Date(Date.now()-(days-1)*86400000).toISOString().slice(0,10));
      const passed=recent.filter(s=>services.every(name=>s[name]===true)).length;
      return days+'d · '+(recent.length?passed+'/'+recent.length+' checks passed':'no samples');
    }).join('　|　'):'No scheduled measurements available yet.';
    get('summaryV').textContent=text;
  }
  historyBars([]);
  fetch('/api/history',{signal:AbortSignal.timeout(6000)}).then(r=>r.json()).then(data=>{if(Array.isArray(data))historyBars(data)}).catch(()=>{});
  get('refreshBtn').onclick=refresh;
  refresh();
})();
