// Shared search for the public directory and the dashboard command builder.
(() => {
  const rows = window.VedicaCommands;
  const byRoute = new Map(rows.map(row => [row.route, row]));

  function normalize(text, prefix) {
    const value = text.toLowerCase().trim().replace(/\s+/g, ' ');
    const lead = [prefix.toLowerCase(), 'v.', '/'].find(p => p && value.startsWith(p));
    return lead ? value.slice(lead.length).trim() : value;
  }

  function search(items, text, prefix = 'v.') {
    const key = normalize(text, prefix);
    const query = key === 'botstats' ? 'stats' : key;
    if (!query) return items;
    const exact = items.filter(item => {
      const row = byRoute.get(item.route);
      return row && [row.route, row.name, ...row.aliases].includes(query);
    });
    if (exact.length) return exact;
    const words = query.split(' ');
    return items.filter(item => {
      const row = byRoute.get(item.route);
      if (!row) return false;
      const haystack = [row.route, row.cog, ...row.aliases, row.description,
        item.category, item.extra].join(' ').toLowerCase();
      return words.every(word => haystack.includes(word));
    });
  }

  // Keep hand-written category labels and argument hints, but use the bot's
  // current routes, shortcut names and option names for everything executable.
  function dashboard(cards) {
    const metadata = new Map(cards.map(card => [card.cmd, card]));
    return rows.map(row => {
      const key = row.route === 'help' ? 'commands' : row.route === 'stats' ? 'botstats' : row.name;
      const card = metadata.get(row.route) || metadata.get(key);
      const args = row.options.map(option => {
        const hint = card?.args.find(arg => arg.name === option.name);
        return {...option, placeholder: hint?.placeholder || option.name};
      });
      const serverOwner = row.route.startsWith('whitelist ') || row.route.startsWith('roleping ');
      const staff = ['unknowncmd', 'invites reset', 'notes clear'].includes(row.route);
      const access = card?.access || (serverOwner ? 'owner' : staff ? 'staff' : 'everyone');
      const label = row.route.startsWith('whitelist ') && row.route !== 'whitelist list'
        ? 'Server Owner' : serverOwner ? 'Owner / Extra Owner' : staff ? 'Staff' : 'Everyone';
      return {
        mod: card?.mod || row.cog, cmd: row.route, prefixName: row.prefix,
        slash: row.slash, aliases: row.aliases, desc: row.description,
        access, accessLabel: card?.accessLabel || label,
        args, example: row.example,
      };
    });
  }
  window.VedicaDirectory = {byRoute, search, dashboard};
})();
