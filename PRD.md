# 1:1 Copilot — Product Requirements Document

## Overview

1:1 Copilot is an internal AI-powered web tool that helps department leads at Lunar Rails (and similar organisations) run better 1:1s with their direct reports. It reads task data from Notion, generates AI-powered meeting briefs, tracks values feedback over time, and produces monthly sync summaries — all grounded in the company's values and performance framework.

## Problem

Leaders running 1:1s without structure tend to:
- Show up unprepared, relying on memory rather than board state
- Give feedback that is generic rather than values-aligned
- Lose track of individual development over time
- Fail to connect day-to-day tasks to OKRs

## Target Users

**Primary:** Department leads at Lunar Rails (Max, Marthe, Tom)
**Secondary:** Any leader in a values-driven organisation using Notion for task management

## User Stories

| As a... | I want to... | So that... |
|---|---|---|
| Leader | Generate a prep brief before a 1:1 | I show up informed, not improvising |
| Leader | See blocked and at-risk tasks at a glance | I can unblock my report quickly |
| Leader | Log values feedback after a meeting | I have a record to reference at monthly syncs |
| Leader | Generate a monthly summary | I can run a structured development conversation |
| Leader | Switch between direct reports | I manage multiple people from one tool |
| Leader | Set up my own workspace | I don't need IT or an admin to onboard me |

## Features

### MVP (built)

| Feature | Description |
|---|---|
| **Setup flow** | Browser-based onboarding: leader name, feedback DB, reports with optional boards |
| **Multi-report** | Dropdown to switch between direct reports; each has independent config |
| **Prep Brief** | AI-generated brief: board summary, blockers, coaching questions, value focus, OKR alignment |
| **Feedback Log** | Log skilled / overused / underskilled observations per value; stored in private Notion DB |
| **Monthly Sync Prep** | AI summary: delivery, values patterns, OKR contribution, growth edge, next objectives |
| **Value rotation** | Automatically cycles through all 5 values month by month |
| **Optional boards** | Reports with no Notion board (e.g. sole contributors) still get feedback-based briefs |

### Not in scope (v1)

- Authentication / user accounts
- Email or Slack reminders
- Calendar integration (auto-detect upcoming 1:1s)
- Mobile app
- Team-level dashboards (aggregate across all reports)

## Technical Architecture

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS |
| AI | Claude API (`claude-sonnet-4-6`) |
| Data | Notion API v2 (`@notionhq/client`) |
| Config storage | Browser localStorage (per leader, per device) |
| Hosting | Vercel (free tier) |
| Repo | github.com/maxismas/1on1 |

**Security model:**
- `NOTION_API_KEY` and `ANTHROPIC_API_KEY` live server-side on Vercel only
- Leader config (DB IDs, report names) stored in browser localStorage — never sent to a server
- Feedback data stored in each leader's private Notion database

## Notion Requirements

### Task board (per report, optional)
Properties: Title/Name, Status (select), Definition of Done (text), OKR Link (text), Due Date (date), Assignee (person — team boards only)

### Feedback log (per leader, private)
Properties: Person (text), Value (select), Assessment (select), Behaviour (text), Notes (text), Date (date), Meeting Type (select)

## Company Context

The AI is grounded in Lunar Rails context loaded from `public/lunar-rails-context.md`:
- 5 values with full skilled/overused/underskilled behavioural matrix
- 2026 OKRs (11 objectives across Capabilities, Revenue, Risk Mitigation)
- Performance framework (Mastery + Objectives + Behaviours)
- AI/automation mandate (#BuildInPublic, #LudicrousSpeed)

## Success Metrics

- Leaders use prep briefs before ≥80% of weekly 1:1s
- Feedback entries logged consistently (≥1 per monthly sync per report)
- Time to prep a 1:1 drops from ~15 min (manual) to ~2 min (with tool)
- Values feedback language (skilled/overused/underskilled) adopted across all leader conversations
