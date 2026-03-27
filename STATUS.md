# 1:1 Copilot — Status & Checklist

Last updated: 2026-03-27

## Deployment

- [x] Code pushed to GitHub (`github.com/maxismas/1on1`)
- [ ] Vercel project created and connected to GitHub
- [ ] Environment variables added in Vercel (`NOTION_API_KEY`, `ANTHROPIC_API_KEY`)
- [ ] App live at production URL
- [ ] Production URL shared with Marthe and Tom

## Notion Setup (per leader)

- [ ] Notion integration created at notion.so/my-integrations
- [ ] Integration shared with team Kanban board
- [ ] Feedback Log database created with correct properties
- [ ] Integration shared with Feedback Log database
- [ ] Leader setup completed in the app (name, DB IDs, reports)

## Built ✅

- [x] Project scaffold (Next.js 14, TypeScript, Tailwind)
- [x] Setup / onboarding page (`/setup`)
- [x] Browser-based config (localStorage, no accounts needed)
- [x] Multi-leader support (each leader configures their own browser)
- [x] Multi-report support (dropdown switcher in nav)
- [x] Optional Notion board per report (team or personal)
- [x] Dashboard (`/`) with value focus and quick stats
- [x] 1:1 Prep Brief generator (`/prep`) — AI via Claude API
- [x] Feedback Log (`/feedback`) — list view with filters
- [x] Log Feedback form (`/feedback/new`) — saves to Notion
- [x] Monthly Sync Prep (`/monthly`) — AI summary
- [x] Notion board API route — filters by assignee for team boards
- [x] Feedback API route — filters by person and date range
- [x] Company context loaded as AI system prompt (`lunar-rails-context.md`)
- [x] Values rotation (1 value per month, auto-cycling)
- [x] README with setup instructions
- [x] PRD and STATUS docs

## Known Limitations

- Config is per-browser — if a leader switches devices, they need to set up again
- Notion `Assignee` filter requires the exact name as it appears in Notion
- No error handling if Notion DB properties are named differently than expected

## Next Steps (suggested)

### Short term
- [ ] Test end-to-end with real Notion data
- [ ] Add a "Copy to clipboard" button on prep briefs and monthly summaries
- [ ] Show the current value focus prominently on the prep page
- [ ] Add a simple feedback summary chart (per-value breakdown)

### Medium term
- [ ] Slack integration — post prep brief to a private channel before each 1:1
- [ ] Calendar awareness — detect upcoming 1:1 and auto-trigger prep
- [ ] Export monthly summary as a PDF or Notion page
- [ ] Config sync across devices (store in Notion instead of localStorage)

### Long term
- [ ] Team dashboard — aggregate view across all reports for a leader
- [ ] Auth layer — allow multiple leaders to share one URL without browser-only config
- [ ] Custom company context — let each company upload their own values/OKR file
