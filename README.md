# CloserPrep

CloserPrep grades sales calls. You paste a transcript, and about 90 seconds later you get a letter grade, six ratings and specific feedback, backed by quotes from the call.

<p>
  <img src="docs/report-grade.png" width="49%" alt="Report with a D+ grade, the reasons for it, and a count of strong and missed moments">
  <img src="docs/report-moments.png" width="49%" alt="One phase of the call, with quoted moments marked as a strong move or missed">
</p>

_A report from the app. The sales call is AI-generated test data._

I built it in May and June 2026 for owners of small B2B service businesses who run their own sales calls. The first version was live after four days, and I added paid plans in June. It's no longer running.

## How it works

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as API route
    participant D as Postgres
    participant H as Claude Haiku
    participant S as Claude Sonnet
    B->>A: Send transcript
    A->>D: Paid plan, or free reports left?
    A->>H: Is this a sales call?
    A->>D: Create job
    A-->>B: Job id
    Note over A,S: Runs in the background
    A->>S: Grade the call
    S-->>A: Report as JSON
    A->>D: Save report
    loop Until the report is ready
        B->>A: Check status
    end
```

- **Payments:** Stripe Checkout sells the paid plan. Webhooks copy each subscription's status into Postgres.
- **Sign-in:** magic links through Supabase Auth, so there are no passwords to store.
- **Data:** the tables have row-level security with no public access. Only the server can read them.
- **Stack:** Next.js 16, TypeScript, Tailwind CSS, Supabase, Stripe, Claude API, Vercel.

## Where to look

| File                                                                   | What's in it                                            |
| ---------------------------------------------------------------------- | ------------------------------------------------------- |
| [`app/api/analyze/route.ts`](app/api/analyze/route.ts)                 | Input checks, the free limit and the background job     |
| [`lib/analyze.ts`](lib/analyze.ts), [`lib/prompts.ts`](lib/prompts.ts) | The calls to Claude and the prompts                     |
| [`app/api/stripe/webhook/route.ts`](app/api/stripe/webhook/route.ts)   | Keeps each plan in sync with Stripe                     |
| [`tests/`](tests)                                                      | Tests for the API, the webhook and the sign-in redirect |

## What broke in production

1. **Long requests died.** An analysis takes about 80 seconds, and Vercel cut the connection before it finished. It had worked locally. Now the API creates a job and answers without waiting for the analysis, and the page polls for the result.
2. **Two missing variables took the whole site down.** The release with paid plans added code that runs on every request and needs two Supabase variables. They weren't set in Vercel, so every page returned an error. I added them and redeployed. The lesson: check new variables before a deploy, not after.

## How I tested the AI

| Check                       | What it does                                                     | Result                                                                        |
| --------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `npm run check:quotes`      | Looks up every quote from a report in the transcript             | Found reworded quotes in an early version. Clean after I tightened the prompt |
| `npm run check:consistency` | Grades the same call several times                               | Same grade in 3 of 3 runs, and 5 of 6 ratings never changed                   |
| `npm run check:input`       | Sends junk, source code and prompt injections to the input check | Handled all 7 cases in this repo and my 4 test transcripts correctly          |

**Choosing the model:** Haiku graded weak calls too high. One poor call got a C+ from Haiku and a D+ from Sonnet. So Sonnet grades the calls, and Haiku only checks that the input is a sales call.

The transcripts I tested with aren't in this repo, because two of them are real calls. To run the first two checks, put your own `.txt` files in `test-transcripts/` and run `npm run test:analyze` first.

## Known limits

- The free limit counts the email address someone types, without verifying it.
- Anyone with a report's link can open it. The link can't be guessed, but there's no login behind it.
- I run the checks by hand. There's no CI.

## Run it locally

You need Node 20.9 or newer, a Supabase project, and API keys for Anthropic and Stripe.

1. Run `npm install`.
2. Run the two files in `supabase/migrations/` in the Supabase SQL editor.
3. In Supabase, link the magic-link email to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`.
4. Copy `.env.example` to `.env.local` and fill it in.
5. Run `npm run dev`.

`npm test` works without any keys.

## Built with Claude Code

I built this with Claude Code. Most commits list it as co-author.
