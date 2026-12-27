(() => {
  const el = id => document.getElementById(id);
  const nav = el('navV'), menu = el('menuV');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('openV',open);
    if (!open) nav.querySelector('details').open = false;
  }
  menu.onclick = () => setMenu(!nav.classList.contains('openV'));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) && (!nav.contains(e.target) || e.target.closest('a'))) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (nav.classList.contains('openV')) menu.focus();
      setMenu(false);
      if (el('docsSidebar')?.classList.contains('open')) el('sidebarToggle').click();
    }
  });
  function check(label, container, value) {
    const item=document.createElement('label'), input=document.createElement('input');
    input.type='checkbox';
    input.value=value;
    item.append(input,label);
    container.append(item);
    return input;
  }
  async function copy(btn,text){
    try {
      await navigator.clipboard.writeText(text);
      const original=btn.textContent;
      btn.textContent='Copied ✓';
      btn.disabled=true;
      setTimeout(()=>{btn.textContent=original; btn.disabled=false},1500);
    } catch { window.prompt('Copy this text', text) }
  }
  if(el('queryV')){
    const entries=[...document.querySelectorAll('#catalogV article')];
    const filter=()=>{
      const q=el('queryV').value.toLowerCase().trim(), cat=el('categoryV').value;
      let count=0;
      for(const item of entries){
        item.hidden=!!(cat && item.dataset.category!==cat) || !item.textContent.toLowerCase().includes(q);
        if(!item.hidden)count++;
      }
      el('resultsV').textContent=count?count+' entries':'No matches. Try another term or select all modules.';
    };
    el('queryV').oninput=el('categoryV').onchange=filter;
    document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy(b,b.dataset.copy));
  }
  if(el('docTitleV')){
    document.querySelectorAll('.cmd-ex').forEach(cmd=>{
      if(cmd.nextElementSibling?.classList.contains('copy-btn')) return;
      const btn=document.createElement('button');
      btn.className='vclip';
      btn.textContent='Copy';
      btn.setAttribute('aria-label','Copy '+cmd.dataset.cmd);
      btn.onclick=()=>copy(btn,cmd.textContent);
      cmd.after(btn);
    });
  }
  const relay='https://a71h9mc65p.apps.bot-hosting.cloud';
  async function status(token){
    const res=await fetch(token ? relay+'/api/status' : '/api/stats',{cache:'no-store',credentials:'omit',
      headers: token?{Authorization:'Bearer '+token}:{},signal:AbortSignal.timeout(7000)});
    if(!res.ok)throw Error('Status unavailable');
    return res.json();
  }
  if(el('serversV')){
    status().then(s=>{
      if(Number.isSafeInteger(s.command_total) && el('commandsV')){
        el('commandsV').textContent=s.command_total.toLocaleString();
        el('commandsLabel').textContent='Commands since tracking began';
      }
      if(Number.isSafeInteger(s.uptime_seconds) && el('uptimeV')){
        const minutes=Math.floor(s.uptime_seconds/60);
        el('uptimeV').textContent=minutes>=1440?Math.floor(minutes/1440)+'d '+Math.floor(minutes/60%24)+'h':
          minutes>=60?Math.floor(minutes/60)+'h '+minutes%60+'m':minutes+'m';
        el('uptimeLabel').textContent='Current uptime';
      }
      if(Number.isInteger(s.guild_count)){
        el('serversV').textContent=s.guild_count.toLocaleString();
        el('serverLabel').textContent='Connected servers';
      }
      if(Number.isInteger(s.member_count)){
        el('pingV').textContent=s.member_count.toLocaleString();
        el('pingLabel').textContent='Server memberships';
      }else if(Number.isInteger(s.latency_ms)){
        el('pingV').textContent=s.latency_ms+' ms';
        el('pingLabel').textContent='Discord gateway';
      }
    }).catch(()=>{}); // Static labels remain when the bot is offline.
    const permissions={1:'Kick members',2:'Ban members',3:'Administrator',4:'Manage channels',5:'Manage server',6:'Add reactions',7:'View audit log',10:'View channels',11:'Send messages',13:'Manage messages',14:'Embed links',15:'Attach files',16:'Read message history',18:'External emojis',27:'Manage nicknames',28:'Manage roles',29:'Manage webhooks',34:'Manage threads',38:'Send in threads',40:'Timeout members'};
    const preset=el('profileV'), invite=el('authorizeV');
    const boxes=Object.entries(permissions).map(([bit,label])=>check(label,el('permissionsV'),1n<<BigInt(bit)));
    const update=()=>{
      const admin=boxes.find(b=>b.value==='8').checked;
      let bits=0n;
      boxes.forEach(b=>{
        b.disabled=admin && b.value!=='8';
        if(b.checked && !b.disabled)bits|=BigInt(b.value);
      });
      const url=new URL(invite.href);
      url.searchParams.set('permissions',bits.toString());
      invite.href=url.href;
      el('scopeV').textContent=admin?'Administrator grants every permission. Only choose this if necessary.':'Permission value · '+bits;
    };
    preset.onchange=()=>{
      boxes.forEach(b=>b.checked=!!(BigInt(preset.value)&BigInt(b.value)));
      update();
    };
    boxes.forEach(b=>b.onchange=()=>{preset.value='custom';update()});
    preset.onchange();
    el('copyInvite').onclick=()=>copy(el('copyInvite'),invite.href);
  }
  if(el('guildV')){
    const picker=el('guildV');
    let token;
    try { token=sessionStorage.getItem('vedica_dash_token') } catch {}
    if(token)status(token).then(s=>{
      for(const g of s.guilds||[]) picker.add(new Option(g.name+' · '+g.id,g.id));
      picker.hidden=picker.options.length<=1;
    }).catch(()=>{});
    picker.onchange=()=>el('serverIdInput').value=picker.value;
    el('serverIdInput').addEventListener('input',()=>picker.value='');
  }
  if(el('playV')){
    el('playV').onclick=async()=>{
      const log=el('logV'), mode=el('modeV'), btn=el('playV');
      mode.disabled=btn.disabled=true;
      log.replaceChildren();
      for(const event of ['@River deleted #news and #events','Deletion threshold reached',mode.value==='Ban'?'@River banned':'@River isolated and roles saved','Channel layout restored from snapshot']){
        const li=document.createElement('li');
        li.textContent=event;
        log.append(li);
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches) await new Promise(r=>setTimeout(r,480));
      }
      mode.disabled=btn.disabled=false;
      btn.textContent='Run again ↻';
    };
  }
  if(el('presetV')){
    const preset=el('presetV'),list=el('actionsV');
    fetch('/assets/whitelist.json').then(r=>r.json()).then(({actions,presets})=>{
      list.replaceChildren();
      const boxes=actions.map(([key,label])=>check(label,list,key));
      const count=()=>el('totalV').textContent=boxes.filter(b=>b.checked).length+' / '+boxes.length+' exempt';
      for(const [key,p] of Object.entries(presets)) preset.add(new Option(p.label,key));
      const custom=new Option('Custom','custom');custom.disabled=true;preset.add(custom);
      preset.onchange=()=>{
        const selected=presets[preset.value]?.actions || [];
        boxes.forEach(b=>b.checked=selected.includes('all')||selected.includes(b.value));
        count();
      };
      boxes.forEach(b=>b.onchange=()=>{preset.value='custom';count()});
      preset.value='builder';preset.onchange();
    }).catch(()=>list.textContent='Actions unavailable. Reload to retry.');
    const test=()=>el('verdictV').textContent=el('blockV').checked && /discord\.gg\/\S+/i.test(el('messageV').value)?'Blocked · Discord invite':'Allowed by this sample rule';
    el('messageV').oninput=el('blockV').onchange=test;
    test();
  }
  if(location.hostname==='vedicabot.vercel.app' && !document.querySelector('script[src="/_vercel/insights/script.js"]')){
    window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};
    const vaScript=document.createElement('script');
    vaScript.defer=true;
    vaScript.src='/_vercel/insights/script.js';
    document.head.appendChild(vaScript);
  }
})();
