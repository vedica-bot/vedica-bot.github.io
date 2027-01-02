(() => {
  const demos = [
    ['Vedica Shield', 'Catch risks before a raid.', 'Check role permissions, spot gaps in protection and see which settings to fix first.', '/security', 'staff', 'Security score · 94/100', 'security',
      ['check','Anti-Nuke enabled'], ['check','AutoMod enabled'], ['warn','Review moderator 2FA']],
    ['AutoMod', 'Keep spam out of chat.', 'Filter suspicious links and repeated mentions. Send alerts to a staff channel so moderators can review what happened.', '/automod', 'mod-log', 'Message blocked', 'automod panel',
      ['shield','Rule · Invite links'], ['channel','Channel · # general'], ['check','Message removed']],
    ['Ticket support', 'Give each request a private space.', 'Route tickets to the right staff, assign a responder and save a transcript when the conversation ends.', '/tickets', 'ticket-042', 'Support request #042', 'ticket close',
      ['ticket','Account support'], ['user','Claimed by River'], ['clock','Waiting for a reply']],
    ['Giveaways', 'Run a draw in Discord.', 'Pick a prize, set entry requirements and let members check their own bonus tickets before the draw.', '/commands', 'giveaways', 'Community game pass', 'giveaway list',
      ['gift','1 winner · 32 entries'], ['clock','Ends in 2 hours'], ['ticket','Your entry · 2 tickets']],
    ['Levels', 'Reward regulars as they grow.', 'Set role milestones for active members. Let them track progress with rank cards and compare weekly XP on the leaderboard.', '/docs#levels', 'levels', 'Level 14 · Rank #3', 'rank',
      ['levels','10,770 XP earned'], ['bolt','1,055 XP to level 15'], ['roles','Next reward · Regular']]
  ];
  const buttons = document.querySelectorAll('.switcher button');
  function show(index) {
    const [name,heading,copy,url,room,title,command,...rows] = demos[index];
    const byId = id => document.getElementById(id);
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    byId('featureName').textContent = name;
    byId('featureHeading').textContent = heading;
    byId('featureCopy').textContent = copy;
    byId('featureLink').href = url;
    byId('featureLink').textContent = 'Explore ' + buttons[index].textContent.toLowerCase() + ' →';
    byId('sampleRoom').textContent = '# ' + room;
    byId('sampleTitle').textContent = title;
    byId('sampleCmd').textContent = '/' + command;
    byId('sampleRows').replaceChildren(...rows.map(([icon,text]) => {
      const line = document.createElement('div');
      const img = new Image(19,19);
      img.alt = '';
      img.src = '/assets/emojis/vedica_' + icon + '.png';
      line.append(img,text);
      return line;
    }));
  }
  buttons.forEach((button,i) => button.addEventListener('click', () => show(i)));
  show(0);
})();

// This example runs entirely in memory, independent of the signed-in dashboard.
(() => {
  const root = document.getElementById('demo');
  const el = id => root.querySelector('#' + id);
  const {actions, presets} = {
  "actions": [
    [
      "channel_create",
      "Create Channels"
    ],
    [
      "channel_delete",
      "Delete Channels"
    ],
    [
      "channel_update",
      "Edit Channels"
    ],
    [
      "category_create",
      "Create Categories"
    ],
    [
      "category_delete",
      "Delete Categories"
    ],
    [
      "category_update",
      "Edit Categories"
    ],
    [
      "role_create",
      "Create Roles"
    ],
    [
      "role_delete",
      "Delete Roles"
    ],
    [
      "role_update",
      "Edit Roles & Perms"
    ],
    [
      "member_role_update",
      "Assign / Remove Roles"
    ],
    [
      "member_ban",
      "Ban Members"
    ],
    [
      "member_kick",
      "Kick Members"
    ],
    [
      "member_prune",
      "Prune Members"
    ],
    [
      "guild_update",
      "Edit Server Settings"
    ],
    [
      "emoji_delete",
      "Delete Emojis"
    ],
    [
      "sticker_delete",
      "Delete Stickers"
    ],
    [
      "bot_add",
      "Add Bots"
    ],
    [
      "webhook_spam",
      "Create Webhooks"
    ]
  ],
  "presets": {
    "full": {
      "label": "Full Bypass",
      "description": "Exempt from every Anti-Nuke check (all 18 actions).",
      "actions": [
        "all"
      ]
    },
    "builder": {
      "label": "Builder",
      "description": "Create and edit channels & categories only.",
      "actions": [
        "channel_create",
        "channel_update",
        "category_create",
        "category_update"
      ]
    },
    "mod": {
      "label": "Mod Staff",
      "description": "Ban, kick, and assign/remove member roles.",
      "actions": [
        "member_ban",
        "member_kick",
        "member_role_update"
      ]
    },
    "designer": {
      "label": "Designer",
      "description": "Manage emojis, stickers, create roles, and edit channels.",
      "actions": [
        "emoji_delete",
        "sticker_delete",
        "role_create",
        "channel_update"
      ]
    }
  }
};
  const preset = el('presetV'), bar = el('miniDraft'), log = el('logV');
  preset.add(new Option('No exemptions','none'));
  for (const [key,p] of Object.entries(presets)) preset.add(new Option(p.label,key));
  const custom = new Option('Custom','custom');
  custom.disabled = true;
  preset.add(custom);
  const boxes = actions.map(([key, name]) => {
    const label = document.createElement('label'), box = document.createElement('input');
    box.type = 'checkbox';
    box.value = key;
    label.append(name,box);
    el('actionsV').append(label);
    return box;
  });
  const read = () => ({
    shield: el('shieldV').checked, mode: el('modeV').value,
    block: el('blockV').checked, preset: preset.value,
    exemptions: boxes.filter(b => b.checked).map(b => b.value)
  });
  let saved = {...read(), preset:'builder', exemptions:presets.builder.actions};
  const test = () => {
    el('verdictV').textContent = saved.block && /discord\.gg\/\S+/i.test(el('messageV').value)
      ? 'Blocked by the saved invite filter' : 'Allowed by the saved filter';
  };
  function update() {
    const current = read();
    el('totalV').textContent = current.exemptions.length+' of '+boxes.length+' actions exempt';
    bar.hidden = JSON.stringify(current) === JSON.stringify(saved);
    el('miniStatus').textContent = bar.hidden ? 'Sample only. Reload to restore defaults.' : 'Tests use the last saved settings.';
  }
  function restore() {
    el('modeV').value = saved.mode;
    el('shieldV').checked = saved.shield;
    el('blockV').checked = saved.block;
    preset.value = saved.preset;
    boxes.forEach(box => box.checked = saved.exemptions.includes(box.value));
    update();
    test();
  }
  function page(name) {
    root.querySelectorAll('[data-page]').forEach(b => b.setAttribute('aria-pressed',String(name === b.dataset.page)));
    root.querySelectorAll('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== name);
    el('simV').hidden = name === 'moderate';
  }
  root.querySelectorAll('[data-page]').forEach(b => b.onclick = () => {
    if (bar.hidden) return page(b.dataset.page);
    bar.focus();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      bar.animate?.([{translate:'-4px'},{translate:'4px'},{translate:'0'}],220);
  });
  root.onchange = e => {
    if (e.target === preset) {
      const keys = presets[preset.value]?.actions || [];
      boxes.forEach(b => b.checked = keys.includes('all') || keys.includes(b.value));
    }
    if (boxes.includes(e.target)) preset.value = 'custom';
    if (e.target !== el('messageV')) update();
  };
  el('miniUndo').onclick = restore;
  el('miniSave').onclick = () => {
    saved = read();
    update();
    test();
    el('miniStatus').textContent = 'Saved in this preview until reload.';
    log.replaceChildren();
    log.textContent = 'Run the simulation to test these settings.';
  };
  el('messageV').oninput = test;
  el('playV').onclick = () => {
    const exempt = saved.exemptions.includes('channel_delete');
    const events = ['@River · @Builders deleted #news and #events'];
    if (!saved.shield) events.push('Anti-Nuke is off. Both channels stay deleted.');
    else if (exempt) events.push('Delete Channels is exempt for @Builders. No action taken. Both channels stay deleted.');
    else events.push('Delete Channels is protected. @River was ' + (saved.mode === 'Ban' ? 'banned.' : 'quarantined.'),
                     'Restored both channels. Incident closes after 5 minutes of inactivity.');
    log.replaceChildren(...events.map(text => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
    log.dataset.result = !saved.shield ? 'off' : exempt ? 'exempt' : 'protected';
    el('playV').textContent = 'Run again';
  };
  restore();
  if (matchMedia('(max-width: 720px)').matches) root.querySelector('details').open = false;
  if (['#changelog','#simV','#presetV','#whitelist'].includes(location.hash)) {
    if (['#presetV','#whitelist'].includes(location.hash)) page('allow');
    root.scrollIntoView();
  }
})();
