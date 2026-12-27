# Privacy Policy — Vedica Discord Bot

**Effective Date:** November 29, 2026  
**Last Updated:** December 27, 2026

This Privacy Policy explains what data **Vedica** ("the Bot") collects when invited to or used on Discord or its optional Web Dashboard, why that data is needed, how it is protected, and how server administrators or users can manage or request deletion of stored records.

---

## Analytics and your choices

**Website analytics are optional and off by default.** [Allow or decline analytics](https://vedicabot.vercel.app/privacy-policy#analytics) at any time. Declining has no effect on login, purchases, the website or bot features. We honor Global Privacy Control and Do Not Track. We keep your preference locally until changed or cleared. With permission we use a random browser ID for up to 30 days and a visit ID that resets after 30 minutes of inactivity or 24 hours. Turning measurement off clears these IDs and stops new website events.

We estimate visitor counts and duration from page names, times, visible-tab activity, referral categories, browser families, device classes, invite clicks, successful logins and dashboard opens. Analytics exclude full referrers, URL queries, fragments and field contents.

**Separate bot and purchase metrics.** We measure joins, removals, guided setup runs, public command names, types, outcomes, error categories, timing, uptime and resource use to improve reliability. A keyed server code measures activity and retention. Analytics exclude Discord user IDs, messages, DMs, command arguments, authentication tokens and raw errors. Optional signed Razorpay notifications are processed in Supabase to count captured payments, retaining only a hashed reference, event type and time. We do not connect browser IDs to Discord accounts, server codes or payments.

**Access and retention.** Vercel processes web requests and derives a short-lived rate-limit code from the network address. On `vedicabot.vercel.app`, we also run Vercel Web Analytics, a cookie-free service that records aggregate page views, referrers, country, device class and browser family. Supabase processes and stores analytics. Raw IP addresses are excluded from analytics tables. Providers may keep separate operational logs. The private dashboard is restricted to the bot owner. Public counters and optional private Discord reports contain totals only. We do not use analytics for advertising. Daily cleanup removes raw events and inactive sessions after 35 days by default (configurable from 31 to 90 days, plus time to next cleanup), including events received before withdrawal. Rate codes expire after one minute and are removed during cleanup. Grouped statistics without browser or server identifiers may remain indefinitely. Discord channel retention applies to reports. Contact support below for removal requests.

## 1. Data We Collect & Store

Vedica stores only the minimum configuration and operational data required for its moderation, security, ticket, giveaway, autoresponder, and community features to function across restarts:

- **Server Settings & Log Routing (`prefixes.json`, `guild_logs.json`):** Server IDs, custom command prefixes, and configured moderation or security log channel IDs.
- **Access Hub & Whitelists (`permissions_config.json`):** Server IDs, User IDs, and Role IDs granted access via `/access` (Extra Owners, Trusted Admins, and 16 per-module command/panel whitelists).
- **Moderation Warnings & Escalation Rules (`warnings.json`, `warn_rules.json`):** Server IDs, warned User IDs, moderator User IDs, warning IDs, reason text, timestamps, and automated escalation rules configured via `/warnrule`.
- **Verification Gate & Anti-Raid (`security_config.json`):** Server IDs, enabled flag, gate mode (`button` or `captcha`), Verification Channel & Panel Message IDs, Verified/Unverified/Main Role IDs, minimum account-age filter (`min_age_days`), and Anti-Raid join threshold, window, enforcement mode (`quarantine`, `kick`, or `alert`), and lockdown timestamps. Traced CAPTCHA answers remain strictly transient in memory until solved or expired.
- **Server Event Logs (`event_logs.json`):** Server IDs, enabled toggle, default and per-category log Channel IDs (`messages`, `members`, `voice`, `server`), per-event boolean toggles, and ignored Channel IDs.
- **AutoMod Configuration (`automod_config.json`):** Server IDs, toggle states, threshold numbers, exempt Role/Channel IDs, and custom blocked words/phrases added via `/automod`.
- **Anti-Nuke & Multi-Slot SQLite Backups (`antinuke_config.json`, `data/vedica_backups.db`):** Server IDs, creator/owner User IDs on backup slots, auto-backup schedules, enforcement mode (`ban` or `quarantine`), and compressed structural server snapshots indexed by Backup Codes (roles, categories, channels, settings, and channel permission overwrites—never user message histories).
- **Quarantine State & Role Backups (`quarantine.json`):** Server IDs, Quarantine Role IDs, optional Appeal Channel IDs, and—only while a member is quarantined—the quarantined User ID, reason, timestamp, and their prior Role IDs so roles can be restored on `/unquarantine`.
- **Temporary Roles & Sticky Messages (`temproles.json`, `sticky_messages.json`):** Active scheduled role-removal timers (Server ID, User ID, Role ID, expiry timestamp) until removed or expired, and per-channel sticky notice text/message IDs configured via `/sticky`.
- **AutoResponder Rules (`autoresponders.json`):** Server IDs, trigger phrases, configured reply templates, match modes (`contains`, `exact`, `startswith`), and display styles (`text` or `embed`).
- **Support Ticket Desk (`tickets.json`):** Server IDs, Ticket/Closed Category IDs, Transcript Archive Channel IDs, Support Role IDs, per-user open limits, panel definitions, and ticket records (ticket number, Channel ID, opener User ID, assigned staff User ID, added participant IDs, topic, initial summary/reason, and open/close timestamps).
- **Community Suggestions & Starboard (`community_config.json`):** Server IDs, Suggestions Channel ID, submitted suggestions (author User ID, suggestion text, status, message ID, and voter User IDs), Starboard Channel ID, reaction threshold/emoji, `self_star` flag, ignored Channel IDs, and posted Starboard Message IDs.
- **Self Roles, Levels, Welcomer & Reminders:** Server IDs, Self-Role reaction boards (`selfroles.json`), chat XP totals and level role rewards (`levels.json`), join/leave greeting settings (`welcomer.json`), and user-scheduled reminder timestamps/text (`reminders.json`).
- **Giveaways (`giveaways.json`):** Server IDs, Channel/Message IDs, host User IDs, prize text, winner counts, end timestamps, and entrant User IDs for active/recent giveaways.
- **AFK Status (`afk_config.json`):** Server IDs, User IDs, AFK reason text, timestamps, and previous nickname. Stored only while AFK is active and cleared automatically when the member sends a message.

Vedica also maintains a global `app_emojis.json` file containing only the Bot's own custom Discord Application Emoji IDs and file hashes (`assets/emojis/`), with zero user or server data.

---

## 2. What We Do Not Collect

- Permanent archives of ordinary server chat history, per-user command histories, or private direct messages (DMs).
- Payment card numbers or banking credentials. Razorpay processes payments.
- Any message contents inside `data/vedica_backups.db` server structure snapshots.

---

## 3. Transient Processing, HTML Transcripts & Web Dashboard OAuth2

- **Live Message Content:** Message text and timestamps are inspected **temporarily in memory** to process prefix commands, enforce AutoMod rules, apply XP cooldowns, match AutoResponder triggers, track Starboard reactions, detect AFK mentions, and enforce rate limits. Ordinary chat history is **not** stored in an external database or used to train AI/ML models.
- **Ticket HTML Transcripts (`/close`, `/delete` & Transcript buttons):** When a ticket is closed or a transcript is requested, Vedica temporarily fetches up to the most recent `500` messages in that ticket channel in memory to generate a self-contained `.html` archive file and uploads it directly inside that server's configured transcript archive channel (and DMs the ticket opener only if DM transcripts are enabled by that server). Vedica does not retain copies of ticket message contents on disk after generating and sending the file.
- **Moderation, Security & Event Log Channels:** Moderation actions, Verification Gate & Anti-Raid alerts, Quarantine events, Anti-Nuke interventions, EventLogger audit notices (message edits/deletes, member/voice/channel/role changes), and snippets of AutoMod-flagged messages (up to 500 characters) are posted inside the Discord log channels configured by your server's administrators.
- **Web Dashboard OAuth2 (`DASHBOARD_ENABLED=true`):** When signed in via Discord OAuth2 (`identify` + `guilds`), Vedica checks your Discord user ID, username, and manageable guilds using a short-lived HMAC-signed session (`vedica_sid` cookie or browser `sessionStorage` Bearer token) and `X-Vedica-CSRF` protection, expiring automatically after timeout or logout.

---

## 4. How We Use Stored Data

Stored data is used **strictly** to operate Vedica's features inside the Discord servers where Vedica is present—such as verifying Access Hub permissions, preserving server settings across restarts, gating verification & raid shields, restoring quarantined roles or server layouts, managing tickets, drawing giveaway winners, and logging server safety events to staff.

---

## 5. Data Sharing & Third Parties

- **No Selling or Marketing:** We **never** sell, rent, trade, or share server or user data with advertisers, data brokers, or unrelated third parties.
- **Platform Processing:** All Discord interactions, embeds, files, and slash commands are transmitted through Discord's official API subject to [Discord's Privacy Policy](https://discord.com/privacy).

---

## 6. Data Security & Retention

- Configuration and backup records are kept on the bot host or configured Supabase storage for server operations.
- Ticket HTML transcripts, moderation logs, EventLogger records, and security embeds posted in Discord channels are governed by the server's own Discord channel permissions and retention practices.

---

## 7. Your Controls & Data Deletion

Server administrators and users can remove data at any time:

- **Self-Service Deletion:** Clear Access Hub entries via `/access`, remove backup slots via `/backup delete`, clear AutoMod words via `/automod word clear`, reset warning rules via `/warnrule clear`, delete AutoResponder triggers via `/autoresponder remove`, remove temporary roles or sticky notices via `/temprole remove` and `/sticky remove`, remove warnings via `/delwarn` or `/clearwarns`, release quarantined users via `/unquarantine`, toggle/ignore Event Logs or Starboard via `/eventlog toggle` and `/starboard ignore`, close/delete tickets via `/delete` or the Web Dashboard, or send any message to clear your AFK status.
- **Full Server Data Removal:** Remove Vedica from your Discord server and contact the Bot developer to request deletion of any remaining server configuration records.

---

## 8. Children's Privacy

Vedica is intended solely for users who meet the minimum age required to use Discord under [Discord's Terms of Service](https://discord.com/terms) (at least 13 years old, or higher where required by local law). We do not knowingly collect personal data from children below Discord's minimum age.

---

## 9. Contact & Policy Updates

We may update this Privacy Policy as new features are added; the **Last Updated** date at the top indicates the latest revision.  
For privacy questions or data deletion requests, contact the developer on Discord at **`@soxhmmm`** or join the [Vedica Support Server](https://discord.gg/PqX3YXfh3g).
