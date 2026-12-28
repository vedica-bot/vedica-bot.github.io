(() => {
  const demos = [
    ['Vedica Shield', 'Catch risks before a raid.', 'Check role permissions, spot gaps in protection and see which settings to fix first.', '/security', 'staff', 'Security score · 94/100', 'security',
      ['check','Anti-Nuke enabled'], ['check','AutoMod enabled'], ['warn','Review moderator 2FA']],
    ['AutoMod', 'Keep spam out of chat.', 'Filter suspicious links and repeated mentions. Send alerts to a staff channel so moderators can review what happened.', '/automod', 'mod-log', 'Message blocked', 'automod panel',
      ['shield','Rule · Invite links'], ['channel','Channel · # general'], ['check','Message removed']],
    ['Ticket support', 'Give each request a private space.', 'Route tickets to the right staff, assign a responder and save a transcript when the conversation ends.', '/tickets', 'ticket-042', 'Support request #042', 'close',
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
