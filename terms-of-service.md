# Terms of Service — Vedica Discord Bot

**Effective Date:** November 29, 2026  
**Last Updated:** December 6, 2026

By inviting **Vedica** ("the Bot") to a Discord server, configuring its settings, or interacting with any of its commands, panels, optional Web Dashboard, or automated features, you agree to these Terms of Service. If you do not agree, do not use the Bot and remove it from your server.

---

## 1. Eligibility & Acceptable Use

- You must meet Discord's minimum age requirement (at least 13 years old, or higher where required by local law) and comply with [Discord's Terms of Service](https://discord.com/terms) and [Discord's Community Guidelines](https://discord.com/guidelines) at all times.
- You may not use Vedica to harass users, conduct raids or spam campaigns, automate abuse, circumvent Discord moderation, or violate any applicable laws.
- You may not reverse-engineer, disrupt, rate-limit flood, or attempt to bypass Access Control or Web Dashboard OAuth2 protections.

---

## 2. Features, Backups & Server Administrator Responsibility

Vedica provides server protection, moderation, and community management tools, including:
- **Access Hub & Two-Factor Whitelisting (`/access`, `/setup`):** Role- and user-based permission delegation (`Extra Owner`, `Trusted Admin`, and per-module whitelists).
- **Moderation, Staff Tools & Isolation (`Moderation`, `StaffTools`, `Quarantine`):** Kick, ban, unban, timeout, purge, warning tracking & automated escalation rules (`/warnrule`), temporary role assignments (`/temprole`), sticky channel notices (`/sticky`), and self-defending Quarantine isolation with role backup/restore.
- **Verification Gate & Automated Protection (`SecurityGate`, `AutoMod`, `AntiNuke`, `Backup`):** Member verification gates (`button` or traced image `CAPTCHA`), minimum account-age screening, Anti-Raid join-burst lockdown (`quarantine`, `kick`, or `alert`), AutoMod message filters, Anti-Nuke protection (`ban` or `quarantine`), and compressed SQLite server snapshots/restoration via Backup Codes.
- **Audit Logging & Community Workflows (`EventLogger`, `Community`, `Tickets`, `AutoResponder`, `SelfRoles`, `Levels`, `Welcomer`, `Giveaway`, `Utility`, `Fun`):** Categorized server event logging (`/eventlog`), Community Suggestions (`/suggest`, `/suggestions`) and reaction Starboard (`/starboard`), support ticket panels & HTML transcripts, auto-replies, reaction role boards, XP leveling, welcome cards/auto-roles, giveaways, custom prefixes, reminders, and utility/fun commands.

Server Owners and delegated staff (`Extra Owners`, `Trusted Admins`, support agents, and whitelisted moderators) are **solely responsible** for:
1. Reviewing and configuring Access Hub whitelists, Verification Gate roles/channel overwrites, minimum account-age filters, Anti-Raid enforcement actions, support roles, log channels, and Anti-Nuke/AutoMod rules carefully.
2. Any moderation actions, verification approvals/kicks, raid lockdowns, temporary role expirations, sticky messages, quarantines, bans, role changes, giveaways, ticket archives, or auto-replies triggered by their server configuration or staff team.
3. Ensuring they have proper authority inside their Discord server before running destructive actions such as Clean Rebuild restores (`/backup load ... clean`), `/antinuke restore`, `/nuke`, or `/delete`.
4. Keeping Backup Codes restricted to authorized Server Owners and snapshot creators—Anti-Nuke and Backup Vault features operate on a best-effort basis within Discord API limits, and snapshots must not be sold, redistributed, or abused across unauthorized servers.

---

## 3. Custom Emojis & Intellectual Property

- Vedica's codebase, custom emblem and icon assets (`assets/emojis/`), HTML transcript templates, and branding belong to the Bot owner/operator.
- You may not falsely impersonate Vedica or redistribute its proprietary assets as your own.

---

## 4. Service Availability & Modifications

- Vedica is provided **"as is"** and **"as available"** without any express or implied warranties of continuous uptime, error-free operation, or fitness for a particular purpose.
- Features, slash commands, prefix defaults, or availability may be updated, limited, or discontinued at any time without prior notice.

---

## 5. Limitation of Liability

- To the fullest extent permitted by law, the Bot developer/operator is **not liable** for any direct, indirect, incidental, or consequential damages, server disruptions, lost messages, giveaway disputes, or moderation/anti-nuke actions executed by automated protections or server administrators.

---

## 6. Termination & Suspension

- We reserve the right to restrict, block, or terminate access to Vedica without advance notice for any user or Discord server that abuses the Bot, attempts to exploit vulnerabilities, floods Discord rate limits, or violates these Terms or Discord's platform policies.

---

## 7. Governing Changes & Contact

- Continued use of Vedica after updates to these Terms constitutes acceptance of the revised Terms.
- For questions, bug reports, or support inquiries, contact the developer on Discord at **`@soxhmmm`** or join the [Vedica Support Server](https://discord.gg/PqX3YXfh3g).
