(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const api='https://a71h9mc65p.apps.bot-hosting.cloud', key='vedica_dash_token';
  const colors=['#67e3fc','#9388ff','#59d3a4','#ffbd78','#ff89ae','#83adff','#d5d5ff'];
  const fmt=n=>n==null?'—':n.toLocaleString('en-US',{maximumFractionDigits:1});
  const ratio=(n,d)=>d?fmt(100*n/d)+'%':'—';
  const stamp=t=>new Date(t).toISOString().slice(0,16).replace('T',' ');
  const unit=(n,u)=>n==null?'—':fmt(n)+u;
  const charts=new Map();
  let report, request=0, active='', reportSession=null;
  function session(){
    try { return sessionStorage.getItem(key); } catch { return null; }
  }
  const hash=new URLSearchParams(location.hash.slice(1));
  const sid=hash.get('token');
  if(sid)history.replaceState(null,'',location.pathname);
  try{if(sid)sessionStorage.setItem(key,sid)}catch{}
  $('login').href=api+'/auth/login?return_to='+encodeURIComponent(location.origin+'/admin/analytics');
  $('from').max=$('to').max=new Date().toISOString().slice(0,10);
  $('from').value=$('to').value=$('to').max;
  function node(tag,text){
    const element=document.createElement(tag);
    element.textContent=text??'';
    return element;
  }
  function table(id,head,rows){
    const table=node('table'),row=table.createTHead().insertRow();
    for(const field of head)row.append(node('th',field));
    const body=table.createTBody();
    for(const fields of rows){
      const line=body.insertRow();
      for(const field of fields)line.append(node('td',field));
    }
    $(id).replaceChildren(rows.length?table:node('p','No records in this period.'));
  }
  function cards(id,items){
    const prev=report.previous;
    $(id).replaceChildren(...items.map(([name,value,k,note])=>{
      const tile=node('article');
      tile.append(node('span',name),node('strong',fmt(value)));
      if(k){
        const old=prev?.[k],diff=old?(report.summary[k]-old)*100/old:null;
        const delta=node('small',diff==null?'No comparison':(diff>0?'+':'')+fmt(diff)+'% vs prior period');
        if(diff)delta.className=diff>0?'up':'down';
        tile.append(delta);
      }else if(note)tile.append(node('small',note));
      return tile;
    }));
  }
  const split=k=>(report.breakdown||[]).filter(b=>b.k===k);
  function commandRows(){
    if(!report)return;
    const rows=split('commands');
    const recorded=new Set(rows.map(row=>row.v));
    for(const name of report.catalog||[])if(!recorded.has(name))rows.push({v:name,n:0,failed:0});
    if($('sort').value==='asc')rows.reverse();
    if($('sort').value==='errors')rows.sort((a,b)=>b.failed-a.failed);
    table('commandTable',['Command','Attempts','Failures','Success rate','Failure rate'],
      rows.map(b=>[b.v,fmt(b.n),fmt(b.failed),ratio(b.n-b.failed,b.n),ratio(b.failed,b.n)]));
  }
  function plot(id,type,labels,groups){
    charts.get(id)?.destroy();
    const canvas=$(id);
    canvas.parentElement.querySelector('p')?.remove();
    const hasValues=labels.length && groups.some(([,values])=>values.some(Number.isFinite));
    charts.delete(id);
    canvas.hidden=!hasValues || !window.Chart;
    if(canvas.hidden){
      canvas.after(node('p',hasValues?'Chart unavailable. Export the data as CSV.':'No samples in this period.'));
      return;
    }
    const round=type==='doughnut';
    const datasets=groups.map(([label,data],i)=>({
      label,data,borderColor:round?'#101828':colors[i],borderWidth:2,pointRadius:data.length>40?0:2,
      backgroundColor:round?colors:colors[i],borderRadius:type==='bar'?6:0,
      tension:0.22,yAxisID:id==='resources'&&i?'y2':'y'
    }));
    const axis={beginAtZero:true,ticks:{color:'#9aacc8',maxTicksLimit:6},grid:{color:'#ffffff0e'}};
    const scales=round?{}:{x:{ticks:{color:'#9aacc8',maxTicksLimit:7,maxRotation:0},grid:{display:false}},y:axis};
    if(id==='resources')scales.y2={...axis,position:'right',grid:{display:false}};
    canvas.setAttribute('aria-label',groups.map(g=>g[0]).join(', '));
    charts.set(id,new Chart(canvas,{type,data:{labels,datasets},options:{
      maintainAspectRatio:false,responsive:true,animation:false,scales,
      interaction:{mode:round?'nearest':'index',intersect:round},
      plugins:{legend:{display:round||groups.length>1,position:'bottom',labels:{color:'#bed0eb',boxWidth:10,padding:14}}}
    }}));
  }
  function funnel(id,total,rows){
    $(id).replaceChildren(...rows.map(([label,n])=>{
      const box=node('div',label),bar=node('span'),fill=node('i');
      box.className='meter';
      box.prepend(node('b',fmt(n)+' · '+ratio(n,total)));
      fill.style.width=(total?100*n/total:0)+'%';
      bar.append(fill);box.append(bar);
      return box;
    }));
  }
  function heatmap(){
    const rows=report.heat||[],max=Math.max(0,...rows.map(x=>x.n));
    const grid=$('heat'),days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    if(!max){grid.replaceChildren();$('peak').textContent='No command activity in this period.';return}
    grid.replaceChildren(node('span'));
    for(let h=0;h<24;h++)grid.append(node('span',h%3?'':h));
    days.forEach((day,d)=>{
      grid.append(node('span',day));
      for(let h=0;h<24;h++){
        const cell=node('i'),n=rows.find(a=>a.d===d+1 && a.hr===h)?.n||0;
        cell.title=day+' '+h+':00 UTC · '+fmt(n)+' attempts';
        cell.style.opacity=String(.08+.92*n/(max||1));grid.append(cell);
      }
    });
    const peak=rows.find(x=>x.n===max);
    $('peak').textContent=peak?'Peak · '+days[peak.d-1]+' '+peak.hr+':00 UTC · '+fmt(max)+' attempts':'No commands in this period.';
  }
  function render(){
    const s=report.summary,series=report.series||[],live=report.latest;
    const labels=series.map(p=>stamp(p.t).slice(0,$('range').value==='24h'?16:10));
    const data=k=>series.map(p=>p[k]);
    $('report').hidden=false;
    cards('cards',[['Commands',s.commands,'commands'],['Page views',s.views,'views'],['Server installs',s.joins,'joins'],['Removals',s.leaves,'leaves']]);
    table('now',['Metric','Latest'],[['Servers',fmt(live?.servers)],['Live browsers',fmt(report.live)],
      ['Current uptime',live?fmt(Math.floor(live.uptime/3600))+'h '+Math.floor(live.uptime/60%60)+'m':'—'],
      ['Last sample',live?stamp(live.at):'—']]);
    const [d,w,m]=report.rolling || [];
    cards('botStats',[['Active servers',fmt(s.active),null,'In selected period'],['Daily / weekly / monthly',[d,w,m].map(fmt).join(' / '),null,'Rolling now · commands'],
      ['Slash / prefix',fmt(s.slash)+' / '+fmt(s.commands-s.slash)],['Success rate',ratio(s.commands-s.failures,s.commands),null,fmt(s.failures)+' failed']]);
    cards('webStats',[['Unique browsers',s.unique],['Sessions',s.sessions,'sessions'],['Avg. duration',unit(s.duration,' s')],['Bounce rate',unit(s.bounce,'%')],
      ['Invite clicks',s.clicks,'clicks'],['Sign-ins',s.logins,'logins'],['Dashboard opens',s.opens,'opens'],['Captured payments',report.billing?s.purchases:'—',null,'Independent of visits']]);
    cards('perf',[['Command completion',unit(s.response,' ms')],['Gateway latency',unit(s.ping,' ms')],['Process CPU',unit(s.cpu,'%')],['Resident memory',unit(s.ram,' MiB')]]);
    plot('trend','line',labels,[['Commands',data('commands')],['Page views',data('views')]]);
    plot('growthChart','line',labels,[['Connected servers',data('servers')]]);
    plot('latency','line',labels,[['Gateway ms',data('ping')]]);
    plot('resources','line',labels,[['CPU % · left',data('cpu')],['RAM MiB · right',data('ram')]]);
    for(const id of ['features','sources','devices','browsers']){
      const rows=split(id).slice(0,8);
      plot(id,['features','sources'].includes(id)?'bar':'doughnut',rows.map(r=>r.v),[['Count',rows.map(r=>r.n)]]);
    }
    heatmap();
    commandRows();
    table('pages',['Page','Views'],split('pages').map(b=>[b.v,fmt(b.n)]));
    table('errorList',['Category','Count'],split('errors').map(b=>[b.v,fmt(b.n)]));
    table('activity',['UTC','Event','Detail'],(report.recent||[]).map(r=>[stamp(r.at),r.kind,r.failure||r.cmd||r.page||'—']));
    funnel('webFunnel',s.sessions,[['Sessions',s.sessions],['Clicked invite',s.invited]]);
    funnel('botFunnel',s.eligible,[['Mature installs',s.eligible],['Ran setup',s.configured],['First completed command',s.activated],['Retained',s.retained]]);
    $('coverage').textContent=(report.first?'First recorded hour · '+stamp(report.first)+' UTC.':'First recorded hour unavailable.')+' Comparisons use the preceding equal interval and may have partial coverage. A dash indicates unavailable data. Recent activity is limited to 20 retained events.';
  }
  function clear(message,login=false){
    for(const chart of charts.values())chart.destroy();
    charts.clear();
    report=null;reportSession=null;$('report').hidden=true;$('export').disabled=true;
    for(const id of ['cards','now','botStats','webStats','perf','heat','peak','commandTable',
                     'pages','errorList','activity','webFunnel','botFunnel','coverage']){
      $(id).replaceChildren();
    }
    for(const canvas of $('report').querySelectorAll('canvas')){
      canvas.hidden=true;
      canvas.width=canvas.width;
    }
    $('message').textContent=message;$('login').hidden=!login;
  }
  async function load(auto=false){
    const token=session(),seq=++request;
    if(reportSession && reportSession!==token)clear('Checking session…');
    if(!token)return clear('Sign in with the bot owner’s Discord account.',true);
    const range=$('range').value,q=new URLSearchParams({range});
    if(range==='custom'){
      if(!$('from').value||!$('to').value||$('from').value>$('to').value)return clear('Choose a valid start and end date.');
      q.set('from',$('from').value);q.set('to',$('to').value);
    }
    if(!auto)clear('Loading measurements…');
    active=q.toString();
    try{
      const response=await fetch(api+'/api/admin/analytics?'+q,{headers:{Authorization:'Bearer '+token},redirect:'error',
        signal:AbortSignal.timeout(15000),cache:'no-store',credentials:'omit'});
      if(seq!==request)return;
      if(session()!==token)return clear('Session changed. Sign in again.',true);
      if(response.status===401)return clear('Session expired. Sign in again.',true);
      if(response.status===403)return clear('Only the configured bot owner can view this report.',true);
      if(response.status===400)return clear('Choose a valid date range.');
      if(response.status===503)return clear('Analytics unavailable. Check the analytics configuration and retry.');
      if(response.status===429)return clear('Too many refreshes. Wait a minute and try again.');
      if(!response.ok)throw Error();
      const result=await response.json();
      if(seq!==request)return;
      if(session()!==token)return clear('Session changed. Sign in again.',true);
      if(!result.series?.length)return clear('No measurements yet for this period. Try a wider range.');
      reportSession=token;
      report=result;
      render();
      $('message').textContent=stamp(result.lo)+' – '+stamp(Math.min(Date.now(),Date.parse(result.hi)))+' UTC · Updated '+stamp(Date.now()).slice(-5)+' UTC';
      $('export').disabled=false;
    }catch{if(seq===request)clear('Analytics unavailable. Check the connection or configuration and refresh.')}
  }
  $('sort').onchange=commandRows;
  $('filters').onsubmit=e=>{e.preventDefault();load()};
  $('range').onchange=()=>{
    $('dates').hidden=$('range').value!=='custom';
    if($('dates').hidden)load();
    else{request++;active='';clear('Select dates and refresh.')}
  };
  $('dates').onchange=()=>{request++;active='';clear('Refresh to apply these dates.')};
  $('export').onclick=()=>{
    if(!report)return;
    if(session()!==reportSession)return clear('Session changed. Sign in again.',true);
    const rows=[['Period start UTC','Period end UTC','Section','Metric','Value','Failures']];
    const put=(...args)=>rows.push([report.lo,report.hi,...args]);
    for(const [k,v] of Object.entries(report.summary))if(k!=='purchases'||report.billing)put('Summary',k,v,'');
    for(const b of report.breakdown||[])put(b.k,b.v,b.n,b.failed);
    for(const p of report.series)for(const [k,v] of Object.entries(p))if(k!=='t')put(p.t,k,v,'');
    for(const h of report.heat||[])put('Heatmap',h.d+' / '+h.hr,h.n,'');
    const quote=v=>'"'+String(v??'').replace(/^[=+@\-\t\r]/,m=>"'"+m).replaceAll('"','""')+'"';
    const url=URL.createObjectURL(new Blob([rows.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv'}));
    const link=node('a');link.href=url;link.download='vedica-'+$('range').value+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  setInterval(()=>{if(!document.hidden&&active&&$('login').hidden)load(true)},60000);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){request++;clear('Checking session…')}
    else load();
  });
  window.addEventListener('pagehide',()=>{request++;clear('Checking session…')});
  window.addEventListener('pageshow',e=>{if(e.persisted)load()});
  load();
})();
