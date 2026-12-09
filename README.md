# Job Search Command Center

A React dashboard that filters and scores job listings against your CV with a weighted rubric, auto-generates tailored CVs and cover letters, runs honesty and truthfulness checks, and stores everything in the browser's localStorage. Built with Vite, React, Tailwind CSS, and lucide-react.

All data stays in your browser. Nothing is sent to a server. Filters, your CV, tailoring rules, application profile, job statuses, generated drafts, and the activity log are saved in `localStorage`.

The included company list and job postings are sample data. The monitor replays that local pool on a timer. It does not call LinkedIn or an ATS.

## Features

- **Hard filters before scoring.** Location, salary floor, seniority, sector, work mode, employment type, posting age, and required or excluded keywords drop a role before it is scored.
- **Weighted match rubric.** Passing roles are scored out of 100: skills and keywords 35, role and title fit 20, seniority 15, sector and domain 15, location and compensation 15. A threshold (default 75) decides what enters tailoring.
- **Tailored application pack.** For roles at or above the threshold, the app writes a summary, reorders bullets by overlap with the posting, drafts a cover letter from static and dynamic sections, writes a recruiter note capped at 300 characters, and fills empty extra application questions.
- **Truthfulness check.** Locked employers, official titles, dates, and core metric text are compared to the master CV. Apply stays blocked while that check fails.
- **Review queue.** Diff and clean views of the tailored resume, copy, and `.txt` export of the resume and cover letter.
- **Local job monitor.** A countdown (default 15 minutes), manual sync, duplicate detection by job id and URL, an activity log, and a simulated rate-limit backoff over the sample postings.
- **Target companies.** Finance and big-tech companies with category, ATS, headquarters, and careers link, plus the sample roles tied to each company.
- **One-minute apply simulation.** A staged apply flow. Workday and custom portals pause for login, CAPTCHA, or a legal declaration instead of submitting on their own.
- **Editable profile and rules.** Master CV summary and narrative, locked versus editable resume sections, cover-letter static text, custom skill hooks, and a fill-once application profile. A `.txt`, `.md`, or `.json` upload replaces the summary and narrative and clears cached drafts.

## Tech Stack

- [Vite](https://vite.dev/)
- [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/) v3
- [lucide-react](https://lucide.dev/)

## Getting Started

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Personalize

`src/App.jsx` ships with placeholders instead of a real CV. Search for `put your` and replace each one:

- `put your name` — your name, including the header and the local sign-off
- `put your title` — headline, summary, and role titles
- `put your company` — each employer
- `put your dates` — employment dates
- `put your location` — where you live or want listed, and relocation text
- `put your achievement` — bullet text, metrics, and the sentences the generator inserts
- `put your skill` — skills and bullet tags
- `put your education` and `put your certification`
- `put your email`, `put your phone`, `put your linkedin`, `put your github`
- `put your work authorization`, `put your visa status`, `put your notice period`, `put your start date`, `put your languages`
- `put your expected salary` — compensation text for each currency. The numeric salary floor is `0`, with the comment `// put your expected salary`
- `put your answer`, `put your remote preference`, and `put your summary` — profile answers and the career narrative
- `put your experience` — years-of-experience wording inside generated summaries and notes

The storage key is `job_command_center_v1`. Sample target companies and sample job postings can stay as they are.
