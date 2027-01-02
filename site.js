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
    const directory = window.VedicaDirectory;
    const entries = [...document.querySelectorAll('#catalogV article')].map(node => {
      const {route, category} = node.dataset;
      const row = directory.byRoute.get(route);
      const hint = document.createElement('small');
      hint.className = 'commandHint';
      if (row) {
        const aliases = row.aliases.slice(0, 3).map(name => 'v.' + name);
        const parts = [row.slash ? '' : 'Prefix only',
          row.example ? 'Example  v.' + row.example : row.signature ? 'Usage  v.' + row.prefix + ' ' + row.signature : '',
          aliases.length ? 'Shortcuts  ' + aliases.join(' · ') : ''];
        hint.textContent = parts.filter(Boolean).join('   /   ');
        if (hint.textContent) node.append(hint);
      }
      return {node, route, category};
    });
    const filter = () => {
      const cat = el('categoryV').value;
      const scoped = entries.filter(item => !cat || item.category === cat);
      const matches = new Set(directory.search(scoped, el('queryV').value));
      for (const item of entries) item.node.hidden = !matches.has(item);
      el('resultsV').textContent = matches.size
        ? matches.size + (matches.size === 1 ? ' command' : ' commands')
        : 'No matches. Try a shorter name or choose All modules.';
    };
    el('queryV').oninput = el('categoryV').onchange = filter;
    filter();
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
    const res=await fetch(relay+'/api/status',{cache:'no-store',credentials:'omit',
      headers: token?{Authorization:'Bearer '+token}:{},signal:AbortSignal.timeout(7000)});
    if(!res.ok)throw Error('Status unavailable');
    return res.json();
  }
  if(el('profileV') && el('authorizeV') && el('permissionsV')){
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
})();
