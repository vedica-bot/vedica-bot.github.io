/* Optional first-party analytics. Only coarse, allowlisted fields leave this browser. */
(() => {
  'use strict';
  const choice='vedica_measurement_v1',visitorKey='vedica_browser_v1',sessionKey='vedica_visit_v1';
  const page=location.pathname.replace(/\.html$/,'').replace(/\/index$/,'/').replace(/\/$/,'')||'/';
  const blocked=()=>navigator.globalPrivacyControl===true || navigator.doNotTrack==='1';
  const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
  const enabled=()=>!blocked() && get(choice)==='yes';
  const link=document.createElement('a');
  link.href='/privacy-policy#analytics';
  link.textContent='Analytics choices';
  document.querySelector('.vfoot a[href="/privacy-policy"]')?.after(link);
  if(page==='/' && !blocked() && get(choice)===null){
    const prompt=document.createElement('aside');
    prompt.id='analytics-invite';
    prompt.className='vwrap vpanel';
    prompt.innerHTML='<strong>Help improve Vedica</strong><p>Allow optional analytics to count page views, invite clicks and dashboard visits on this browser? <a href="/privacy-policy#analytics">See what is collected</a></p><div class="vrow" style="flex-wrap:wrap"><button type="button" class="vbtn" data-analytics-choice="yes">Allow analytics</button><button type="button" class="vbtn" data-analytics-choice="no">Keep analytics off</button></div>';
    document.querySelector('.vfoot')?.before(prompt);
  }
  const buttons=document.querySelectorAll('[data-analytics-choice]');
  const status=document.querySelector('#analytics-state');
  let queue=[],timer,heartbeat,running=false;
  function source(){
    if(!document.referrer)return 'direct';
    const url=new URL(document.referrer);
    if(url.origin===location.origin)return 'internal';
    const host=url.hostname;
    if(/(^|\.)(discord\.com|discord\.gg)$/.test(host))return 'discord';
    if(/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com)$/.test(host))return 'search';
    if(/(^|\.)(x|twitter|reddit|instagram|youtube|facebook)\.com$/.test(host))return 'social';
    return 'other';
  }
  function send(){
    clearTimeout(timer);
    const events=queue.splice(0);
    if(!events.length || !enabled())return;
    try{
      fetch('/api/analytics',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/json'},body:JSON.stringify(events),
        keepalive:true,redirect:'error'}).catch(()=>{});
    }catch{}
  }
  function track(kind){
    if(!running||!enabled()||document.hidden && kind==='pulse')return;
    try{
      const now=Date.now();
      let v=JSON.parse(get(visitorKey)),s=JSON.parse(get(sessionKey));
      if(!v || now-v.created>=30*86400000){
        v={id:crypto.randomUUID(),created:now};
        localStorage.setItem(visitorKey,JSON.stringify(v));
        s=null;
      }
      if(!s || now-s.last>=1800000 || now-s.start>=86400000){
        if(kind==='pulse')return;
        s={id:crypto.randomUUID(),start:now,source:source()};
        if(kind!=='view'){
          s.last=now;
          localStorage.setItem(sessionKey,JSON.stringify(s));
          track('view');
        }
      }
      s.last=now;
      localStorage.setItem(sessionKey,JSON.stringify(s));
      const ua=navigator.userAgent;
      const device=/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)?'tablet':/Mobile/i.test(ua)?'phone':'desktop';
      const browser=/Edg\//.test(ua)?'Edge':/Firefox|FxiOS/.test(ua)?'Firefox':/Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'Other';
      queue.push({id:crypto.randomUUID(),kind,sid:s.id,visitor:v.id,page,source:s.source,device,browser});
      if(queue.length>=10||kind==='invite')send();
      else if(queue.length===1)timer=setTimeout(send,900);
    }catch{}
  }
  function refresh(){
    const allow=enabled();
    if(get(choice)!==null)document.querySelector('#analytics-invite')?.remove();
    if(status)status.textContent=blocked()?'Off · browser privacy signal detected':allow?'On for this browser':'Off for this browser';
    buttons.forEach(b=>{
      b.disabled=blocked() && b.dataset.analyticsChoice==='yes';
      b.setAttribute('aria-pressed',String((b.dataset.analyticsChoice==='yes')===allow));
    });
    if(!allow){
      running=false;queue=[];clearTimeout(timer);clearInterval(heartbeat);
      try{localStorage.removeItem(visitorKey);localStorage.removeItem(sessionKey)}catch{}
    }else if(!running){
      running=true;
      track('view');
      heartbeat=setInterval(()=>track('pulse'),60000);
    }
  }
  buttons.forEach(b=>b.addEventListener('click',()=>{
    try{localStorage.setItem(choice,b.dataset.analyticsChoice)}catch{}
    refresh();
  }));
  window.addEventListener('storage',e=>{if(!e.key||e.key===choice)refresh()});
  window.addEventListener('pagehide',send);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){send();return}
    if(!running || !enabled())return;
    try{
      const s=JSON.parse(get(sessionKey));
      if(!s || Date.now()-s.last>=1800000 || Date.now()-s.start>=86400000)track('view');
    }catch{}
  });
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[href]');
    if(!a)return;
    const url=new URL(a.href,location.href);
    if(url.hostname==='discord.com' && url.pathname.endsWith('/oauth2/authorize') &&
      url.searchParams.get('scope')?.split(' ').includes('bot'))track('invite');
  },true);
  if(page==='/dashboard'){
    window.addEventListener('vedica-login',()=>track('login'),{once:true});
    window.addEventListener('vedica-dashboard',()=>track('dashboard'));
  }
  refresh();
})();
