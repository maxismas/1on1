# 1:1 Copilot

AI-powered 1:1 meeting tool for leaders. Reads Notion task boards, generates prep briefs, tracks values feedback, and produces monthly sync summaries.

## Features

- **Prep Brief** — AI brief before each 1:1: board state, blockers, coaching questions, value focus, OKR alignment
- **Feedback Log** — Log skilled / overused / underskilled observations per value, stored in your private Notion database
- **Monthly Sync** — AI summary: delivery, values patterns, OKR contribution, growth edge, next objectives
- **Multi-report** — Switch between direct reports; each can have their own board or no board
- **Multi-leader** — Each leader configures their own setup in the browser; only 2 secrets live on the server

## Admin setup (one-time)

### 1. Create a Notion integration
Go to [notion.so/my-integrations](https://www.notion.so/my-integrations) → New integration → copy the secret.
Share it with each leader's task board and feedback log databases.

### 2. Deploy to Vercel via GitHub

```bash
git remote add origin https://github.com/YOUR_ORG/1on1-copilot.git
git push -u origin main
```

Connect the repo in [vercel.com](https://vercel.com) → New Project → import from GitHub.

Set these two environment variables in Vercel:
```
NOTION_API_KEY=secret_xxxxxxxxxxxxxxxxxxxx
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxx
```

## Leader setup (one-time, in the browser)

Open the app URL → Setup page loads automatically. Fill in:
- Your name
- Feedback log database ID (your private Notion DB — paste URL or 32-char ID)
- Direct reports: name (must match Notion exactly), optional board DB ID, board type (team = filter by assignee, personal = show all)

Settings are saved in your browser only.

## Notion database schemas

### Task board (per report, optional)
| Property | Type |
|---|---|
| Title / Name | Title |
| Status | Select: `Backlog` `This Week` `In Progress` `Blocked` `Done` |
| Definition of Done | Text |
| OKR Link | Text |
| Due Date | Date |
| Assignee | Person (team boards only) |

### Feedback log (per leader, private)
| Property | Type |
|---|---|
| Person | Text |
| Value | Select |
| Assessment | Select: `Skilled` `Overused` `Underskilled` |
| Behaviour | Text |
| Notes | Text |
| Date | Date |
| Meeting Type | Select: `Weekly` `Monthly` |

## Local development

```bash
npm install
cp .env.example .env.local   # add your two keys
npm run dev
```

Open [localhost:3000](http://localhost:3000) — setup page loads on first visit.
