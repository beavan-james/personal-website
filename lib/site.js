export const site = {
  name: "James Beavan",
  role: "Data Engineering · Math @ Georgia Tech",
  location: "Atlanta, GA",
  email: "beavan@gatech.edu",
  socials: [
    { label: "GitHub", href: "https://github.com/beavan-james" },
    { label: "LinkedIn", href: "https://linkedin.com/in/jamesbeavan" },
  ],
  // Expandable details under the hero's role line.
  // A value may be an array to put each item on its own line.
  heroDetails: [
    { label: "Building", value: "CR, a cost-aware model router for Claude Code" },
    {
      label: "Reading",
      value: [
        "Designing Data-Intensive Applications by Martin Kleppmann",
        "Efficient Estimation of Word Representations in Vector Space by Tomáš Mikolov et al.",
      ],
    },
    { label: "Learning", value: "Terraform · Soda" },
  ],
  about: {
    title: "About Me",
    paragraphs: [
      "I've always enjoyed problem solving, which is why I chose to major in math, though I spent just as much of high school doing graphic design. I was always told you don't get paid for knowing math; you get paid for how you apply it. So when it came time to pick my concentration, I knew I wanted something applied.",
      "As I've taken more higher-level math classes I've come to appreciate the subject more as the classes have transitioned from memorization to understanding. Problem solving is inherently non-linear in that often there is no one-line answer but instead a string of clues that you must uncover to solve the problem.",
      "Data science clicked because it mirrored this behavior. Problems typically don't have one right solution but instead various possible solutions with different tradeoffs that you'd need to weigh. The more I learned, the more I was drawn upstream into data engineering through the pipelines, schemas, and infrastructure that every analytics dashboard and data-heavy application depends on.",
      "Seeing how quickly AI is being adopted into the workforce has sparked my interest in machine learning and foundations of generative models. I've grown curious about not just what the black box does, but how it came to be. My long-term goal is to shift towards machine learning engineering since I enjoy building models and the data collection process behind them.",
      "Outside of school and work, I'm usually climbing. I started my first semester at Tech and it's become my third place. I really enjoy the process in climbing, breaking down a route and understanding the physics behind making moves easier.",
    ],
  },
  projectsIntro: "What I've been building.",
  experienceIntro: "Where I've worked and what I shipped.",
};

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Experience", href: "/experience" },
  { label: "Contact", href: "/contact" },
];

// Each project gets a card on /portfolio (hover previews `metrics` and
// `pipeline`) and a case-study page at /portfolio/<slug>. `repo` and `live`
// are optional (leave `repo` out while a repository is private); `video`
// ({ src, poster, caption }) plays under the case-study header. Stockidence,
// the main project, comes first; the rest are most recent first.
export const projects = [
  {
    slug: "stockidence",
    title: "Stockidence",
    category: "Data Platform, Applied ML",
    description:
      "A platform that ranks the S&P 500 every quarter and every week with XGBoost ranking models, fed by a Dagster and DuckDB pipeline over free-tier market-data APIs and self-hosted on Oracle Cloud.",
    tags: ["Dagster", "DuckDB", "XGBoost", "FastAPI", "React", "OCI", "S3"],
    repo: "https://github.com/beavan-james/Stockidence",
    live: "https://stockidence.com",
    metrics: [
      { value: "11", label: "Dagster schedules, each on its source's own cadence, from overnight to quarterly" },
      { value: "12 GB", label: "DuckDB warehouse in three layers, backed up to S3 every night" },
      { value: "+1.5 pp", label: "Quarterly top 20 vs the S&P 500 over 26 walk-forward quarters; mostly market exposure (beta 1.6)" },
    ],
    pipeline: [
      { step: "Ingest", detail: "Dagster schedules on each source's cadence plus quarterly and weekly refreshes of every ticker, gated by per-endpoint watermarks" },
      { step: "Model", detail: "DuckDB raw → staging → mart; indicators, yearly-rate fundamentals and point-in-time S&P 500 membership built in the warehouse" },
      { step: "Rank", detail: "XGBoost rank:ndcg, quarterly (a 15-seed ensemble) and weekly, with per-stock SHAP breakdowns" },
      { step: "Serve", detail: "FastAPI + React on one Oracle Ampere box; deploys wait for CI, the warehouse goes to S3 nightly" },
    ],
    // Long-form case-study sections, rendered in order on the project page.
    // `body` is a string or an array of paragraphs; `bullets` and `table`
    // ({ rows: [[label, value], ...] }) are optional.
    sections: [
      {
        heading: "What it is",
        body: [
          "Stockidence ranks S&P 500 stocks by how a model expects them to do against each other. The Quarterly page orders 464 stocks for the next three months, split into tiers. Stocks of the Week is a second model, re-ranked every Friday after the close for the week ahead. Each stock page shows its rank, tier and sector rank, and which inputs pushed its score up or down. Each model has a method page with its out-of-sample track record and what it weighs. A News page has a daily summary and a weekly article written by a small local model, and a Market page collects movers, calendars, macro indicators, and commodities.",
          "The models are the visible part, but most of the engineering is the data underneath them: a pipeline that keeps about 600 tickers' prices and filings current on free-tier API limits, and quarterly and weekly jobs that refresh, rebuild, retrain, and republish without anyone touching them.",
        ],
      },
      {
        heading: "Ingestion",
        body: [
          "Market-wide data arrives on Dagster schedules, each on its source's own cadence, mostly to stay under Alpha Vantage's very small free-tier quota: news twice a day and overnight, movers after each session, IPO and earnings calendars on weekdays, the tracked companies' 8-K filings and Fed, BLS, SEC, and FTC releases each weekday morning, VIX and S&P 500 levels daily from FRED, and macro indicators, commodities, the symbol listing, and the S&P 500's membership history monthly.",
          "Per-ticker data (prices, financials, company profiles) is refreshed for the whole universe before each retrain: once a quarter, and every Friday with prices forced through so each ticker lands that day's close. Every fetch goes through a staleness gate keyed on (source, ticker, endpoint), with a watermark per combination, so each run pulls only what has actually gone stale:",
        ],
        bullets: [
          "Prices: continue from each ticker's own high watermark (Twelve Data, split-adjusted), never a full re-download",
          "As-reported financials: no clock at all. The gate works out the latest period that should exist from SEC filing deadlines and only refetches if the warehouse is behind it",
          "Balance sheets Finnhub serves empty: filled from SEC EDGAR, matched to the same filing by accession number",
          "Profiles and other fundamentals: fixed TTLs ranging from days to months",
          "Failures: each fetch retries three times, then is recorded and skipped, so one bad symbol can't stall a multi-hour run",
        ],
      },
      {
        heading: "Warehouse",
        body: [
          "A single DuckDB file (about 12 GB) holds three layers. Raw lands provider responses as-is, staging unnests and types them, and mart holds the aggregates, model inputs, and published rankings. The website never talks to a provider directly; it only reads the warehouse through the API.",
          "Anything that can be computed is not fetched. MACD is a premium Alpha Vantage endpoint, so it's derived in the mart layer from EMA12 and EMA26. The same goes for every technical indicator (SMA, EMA, RSI, STOCH, ADX, CCI, AD, OBV, ATR, BBANDS) and the rolling volatility and drawdown stats, which are Dagster assets downstream of the cleaned daily bars.",
          "Three modeling problems took the most thought. As-reported financials arrive as raw XBRL tags that aren't standardized across companies, so the mart layer maps them to canonical metrics with alias and prefix matching plus coalesce fallbacks. Quarterly filings report income and cash flow for the fiscal year to date (a Q3 filing holds nine months), so each filing's flows are scaled to a yearly rate by the span they cover, and ROE means the same thing in every quarter. And because one news article mentions several tickers and each ticker appears in many articles, sentiment is stored at the article level with a junction table carrying per-ticker relevance and sentiment scores.",
        ],
      },
      {
        heading: "The ranking models",
        body: [
          "The quarterly model is XGBoost with a rank:ndcg objective. It doesn't predict prices or returns; it orders each quarter's cohort so the top of the list beats the bottom. Inputs are 13 raw point-in-time features from each quarter's end-of-quarter snapshot: trend and momentum (price vs SMA200, 3- and 12-month returns, distance from the 52-week high), risk (252-day volatility, max drawdown, ATR %), and balance-sheet quality (ROE, ROA, debt/equity, current ratio, cash and free cash flow to assets). A 40-feature engineered variant halved the rank IC, so I kept the simpler set.",
          "It trains on every finished quarter since 2012: 20,870 rows across 544 stocks, each stock counted only for the quarters it was actually in the S&P 500. Every fit is 15 models with different random seeds, and a stock's score is their average. One seed's top 20 shares only two thirds of its names with another seed's; two 15-seed ensembles share 92%. I also tested tree depths 1, 2, 4, and 6 against the current 3, with 15 to 45 seeds each. Shallower trees lose clearly, and deeper ones overfit as single models and don't beat depth 3 by more than seed noise as ensembles.",
          "The weekly model uses the same 13 inputs plus two short-term ones: last week's move against its sector, and the past year's return without its latest month. It retrains every Friday on 282,391 stock-weeks and publishes a list held from Monday's open to Friday's close.",
        ],
      },
      {
        heading: "Validation",
        body: "Walk-forward backtests with no lookahead. For every quarter from 2019 to mid-2025, the quarterly model trains only on earlier snapshots and is graded on that quarter's returns: 26 out-of-sample quarters and 10,780 stock-quarters. The weekly model refits once a quarter and ranks the next 13 weeks: 411 weeks. Both are measured against the S&P 500 and against the whole ranked list, with beta and alpha from a fit on the index, because a volatile list beats the index in rising markets without any skill.",
        table: {
          rows: [
            ["Quarterly top 20 vs S&P 500", "+1.50 pp/qtr (t = 0.7), ahead in 46% of quarters"],
            ["Quarterly top 20 vs the whole list", "+2.37 pp/qtr (t = 1.3)"],
            ["Quarterly beta / alpha", "1.58 / −0.66 pp/qtr"],
            ["Quarterly rank IC, within each quarter", "+0.024 (t = 0.65; random = 0)"],
            ["Quarterly precision@10", "11.5% (random 2.4%)"],
            ["Weekly top 10 vs S&P 500", "+0.15 pp/week, ahead in 50% of weeks"],
            ["Weekly top 10 vs the whole list", "+0.19 pp/week (t = 0.97)"],
            ["Weekly beta / alpha", "1.72 / −0.06 pp/week"],
          ],
        },
      },
      {
        heading: "Honest limits",
        body: "The track record is honest now, which mostly means it's modest.",
        bullets: [
          "Most of the lead is market exposure. The quarterly top 20 has a beta of 1.58 and an alpha of about zero: it led the S&P by 3.1 pp in the 20 rising quarters and trailed it by 3.8 in the 6 falling ones, and 82% of its picks sit in the most volatile fifth of the list. The weekly list is the same story at a beta of 1.72.",
          "No t-stat clears 2. Over 26 quarters, a lead of 1.5 pp a quarter can't be told apart from luck.",
          "The headline moves with chance. A single seed's quarterly lead ranges from about −0.2 to +2.6 pp, and the same seed gives a different model on my Mac than on the server, so I quote averages over many seeds; even two 15-seed ensembles land up to 0.7 pp apart.",
          "Delisted stocks are still missing. The free price API returns nothing for tickers that stopped trading, so the warehouse lacks about a quarter of the 2012 index and 1% of 2025's. That flatters absolute returns, so I read the lead over the list rather than the raw return.",
          "The validation window is mostly a bull market; 2022 is the only sustained decline.",
        ],
      },
      {
        heading: "Scheduled retrains",
        body: [
          "At 03:00 UTC on the first day of each quarter, one Dagster job runs the whole chain: an incremental refresh of every ticker, a rebuild of the training and scoring datasets, a re-execution of the production notebook to refit the model, and publication of the new ranking with its SHAP contributions, input weights, track record, and ranking-quality metrics. Those metrics used to exist only in the notebook's printed output, inside a container that every deploy recreates; each run now records them in the warehouse, which also makes runs comparable. Every Friday at 17:30 New York time a second job does the same on a weekly grain and grades the previous week's list. Each has a twin that skips the refresh, for when the data is already fresh.",
          "The jobs are defensive about bad data. If fewer than half of a typical cohort has fresh prices, the job fails loudly and leaves the current rankings live instead of publishing a thin or stale list. Undersized cohorts are dropped from grading, and stale tickers and failed endpoints are logged so the cause shows up in Dagster.",
          "Those guards caught a real bug. Landing prices for one ticker was bumping the watermark of every ticker in the table, so the staleness gate skipped nearly the whole universe: in production, 3 of 525 tickers got fresh prices. The fix scoped watermark updates to the rows actually landed and added a resync that rebuilds every ticker's watermark from the data itself.",
        ],
      },
      {
        heading: "News summaries",
        body: [
          "The News page has a one-paragraph summary each weekday morning and a long article on Saturdays, written from the full text of the articles by Qwen3.5-4B running in Ollama on the same box. The stories come from the tracked companies' 8-K filings and from Fed, BLS, SEC, and FTC releases.",
          "Code chooses the stories, fetches and checks the text, and plans each piece; the model only turns the facts it's given into sentences, and every summary lists its sources. The model loads only while a summary job runs, so it never holds memory during a retrain.",
        ],
      },
      {
        heading: "Serving and explainability",
        body: [
          "A plain-Python service layer over DuckDB is wrapped by a typed, read-only FastAPI surface: both rankings, per-stock detail, the model overviews, the news summaries, and the market data. The React + TypeScript frontend consumes it with TanStack Query.",
          "Every retrain exports per-stock SHAP contributions that sum exactly to the model's score. Each stock page uses them to show \"how the model got here\": every input's value next to the cohort median and how much it moved the score, with a plain-English verdict. The method pages show the input weights, the track record by quarter or year, beta and alpha, and the latest run's ranking-quality metrics, so the claims on the site can be checked against the evidence.",
        ],
      },
      {
        heading: "Deployment",
        body: [
          "The whole stack (FastAPI, the Dagster webserver and daemon, Ollama, and the SPA behind nginx with HTTPS via certbot) runs under Docker Compose on a single always-free Oracle Cloud Ampere A1 instance with 2 OCPUs and 12 GB of RAM. The warehouse is a mounted volume, so deploys can't overwrite it, and the Dagster UI is bound to localhost and reached over an SSH tunnel.",
          "SSH is open to one admin IP, which rules out push-to-deploy from GitHub Actions. Instead the box deploys itself: a lock-guarded cron script runs every five minutes, fast-forwards to master, and rebuilds and health-checks only when the commit has changed. It deploys a commit only after CI has passed for it, and holds while a Dagster run is in progress, since recreating the containers would kill it.",
          "Every night at 03:15 New York time a job writes a compacted, verified copy of the warehouse and uploads it to S3, keeping 14 daily, 8 weekly, and 12 monthly copies. The health endpoint reports the latest backup's age, and one command restores the box or fills a laptop.",
        ],
      },
      {
        heading: "How it changed",
        body: [
          "Stockidence started as an on-demand lookup tool: search any ticker, and the API launched a Dagster run to fetch and score it, showing a fair-value estimate and technical statistics. The ranking model became the most useful part of the project, so I rebuilt the site around it. The any-ticker search and fair-value pages are gone, and ingestion moved from per-request runs to scheduled jobs and the bulk refreshes. The staleness gates and watermarks built for the on-demand version carried over and now keep those refreshes incremental.",
          "The first published track record said the quarterly top 20 beat the S&P 500 by 4.6 pp a quarter, with a rank IC of +0.14. The universe was the warehouse's tickers, all still trading, so stocks that fell out of the index never appeared in the test, and those losses land hardest on the volatile names this model favors. I rebuilt the universe point in time from the S&P 500's membership history, so a stock counts only for quarters it was actually in the index, and backfilled the former members that still trade. The lead fell to about 1.5 pp.",
          "The measurement changed with it. The +0.14 IC was pooled across quarters, which mostly rewards scores that run high before rising markets; within each quarter it's about +0.02. Results now average 15 seeds instead of quoting one, and the top 20 is compared with the ranked list as well as the index, with beta and alpha, which is how the remaining lead turned out to be mostly market exposure.",
        ],
      },
    ],
  },
  {
    slug: "cr",
    title: "CR",
    category: "Applied ML, LLM Infrastructure",
    description:
      "A cost-aware router for Claude Code. A fine-tuned 0.4B decision model, self-hosted on Oracle Cloud, reads every turn and sends it to the cheapest Claude model (Haiku, Sonnet, or Opus) likely to answer it as well as Opus.",
    tags: ["Python", "Laya", "ModernBERT", "Claude Code", "Kaggle T4", "OCI"],
    repo: "https://github.com/beavan-james/CR",
    metrics: [
      { value: "9.2%", label: "Of the bill saved at 97.1% quality, on 205 held-out prompts" },
      { value: "91%", label: "Quality weighted by task size, since the misses are big tasks" },
      { value: "+5 pts", label: "Quality vs random routing at the same model mix (risk threshold)" },
    ],
    video: {
      src: "/projects/cr-demo.mp4",
      poster: "/projects/cr-demo-poster.jpg",
      caption: "How CR routes a turn, in a minute and a half. Made with Manim; the router outputs and benchmark numbers are real.",
    },
    pipeline: [
      { step: "Read", detail: "A fine-tuned Laya model answers two questions about the turn: how hard is it, and how long will a complete answer be" },
      { step: "Estimate", detail: "A small regression turns predicted answer length and prompt length into the turn's expected Opus cost" },
      { step: "Route", detail: "A risk threshold or a cost-aware score picks Haiku, Sonnet, or Opus for the quality target you set" },
      { step: "Run", detail: "Claude Code runs the turn headless on that model and resumes the same session, so context carries across switches" },
    ],
    sections: [
      {
        heading: "What it is",
        body: [
          "CR is Claude Code with a router in front. You run it in a project directory and it works like Claude Code: it reads and edits files and runs commands. The difference is that every turn first goes to a small self-hosted model that decides whether Haiku, Sonnet, or Opus should answer it. Haiku costs a fortieth of Opus per output token and Sonnet half, so every turn that doesn't need Opus saves money or, on a Pro/Max plan, usage limit.",
          "You don't pick a model; you pick a quality target, such as 95% of answers as good as Opus, and CR uses the routing setting that met it on a benchmark. Each turn prints which model it used, why, what it cost, and what Opus would have cost.",
        ],
      },
      {
        heading: "The router",
        body: [
          "The router is Laya, an open 0.4B-parameter ModernBERT encoder that answers typed questions with probabilities instead of generating text. It runs on CPU on an always-free Oracle Cloud Ampere A1 instance, bound to localhost and reached over an SSH tunnel, so a routing decision costs nothing but about 2.7 seconds.",
          "Out of the box it couldn't tell easy prompts from hard ones; zero-shot, its routing did no better than random. So I built training data from 1,500 prompts drawn from OpenAssistant, Dolly, and Arena-Hard. Opus acted as a teacher and estimated which model each prompt needed, recalibrated against real judge verdicts, and about 300 of the prompts were also answered by all three models and judged directly. Haiku answered nearly all 1,500 to supply answer-length labels: Haiku and Opus answer lengths correlate at 0.90, and Haiku is far cheaper to run. I fine-tuned on a Kaggle T4 with both questions at once.",
        ],
      },
      {
        heading: "Two routing rules",
        body: [
          "The first rule is a risk threshold: send the turn to the cheapest model whose estimated chance of falling short of Opus is below ε. One number trades quality for savings, and each router keeps a stored curve of what every ε achieved on the benchmark, so a quality target maps straight to a setting.",
          "That saves turns, but most of a bill sits in a few long answers; on the first benchmark the five most expensive prompts were 44% of the total cost. The second rule weighs dollars instead. A regression turns the predicted answer length into an expected Opus cost, and each model gets a score: what it would save on this turn, minus λ times its chance of falling short. Cheaper models get risked where answers are expensive, which is where the money is. It is also where they most often fall short, which the benchmark below measures.",
        ],
      },
      {
        heading: "Benchmark",
        body: [
          "Every benchmark prompt was answered once by all three models, and an Opus judge compared the Haiku and Sonnet answers with Opus's in both orders. If the two orders disagree it counts as a tie, and a win or tie counts as \"as good as Opus\". Everything is cached, so any routing policy can be replayed offline without new calls. Settings are chosen on a 155-prompt tune split and reported on a 205-prompt test split.",
          "Counting prompts hides where the losses land, so the table also weights each prompt by what it costs on Opus. The cost-aware rule saves by sending the biggest jobs to Haiku, and the bigger the job, the more often Haiku's answer loses to Opus's: 41% of the time on the cheapest quarter of prompts, 94% on the most expensive. At 93.7% quality it saves 28% of the bill, but 25 of those 28 points come from the 13 prompts judged worse, which together are a quarter of the work. The risk threshold's misses are mostly small prompts, so its weighted quality stays high, but it saves less.",
          "I quote the cost-aware rule at 97.1% quality: 9.2% of the bill saved, 91.1% weighted. A loss means the judge preferred Opus's answer, not that the cheaper answer was wrong.",
        ],
        table: {
          rows: [
            ["Cost-aware, 97.1% quality (91.1% weighted)", "9.2% of the bill saved"],
            ["Cost-aware, 95.6% quality (77.5% weighted)", "24.8% saved"],
            ["Cost-aware, 93.7% quality (74.5% weighted)", "28.0% saved"],
            ["Risk threshold, 95.6% quality (96.4% weighted)", "5.0% of the bill, 11.5% per prompt"],
            ["vs random routing at the same mix", "Risk threshold: +5 quality points. Cost-aware: about the same quality, 2.4× the savings"],
            ["Length signal", "Predicted length vs log Opus cost: r = 0.77 (prompt length alone: 0.25)"],
            ["Router cost", "$0 per call, self-hosted; about 2.7 s per turn"],
          ],
        },
      },
      {
        heading: "Running on a subscription",
        body: [
          "CR doesn't call the API. Each turn runs the official Claude Code CLI headless under your own Pro/Max login with the routed model, resuming the same session, so the conversation keeps its context when the model changes. API keys are stripped from its environment so it can't silently bill an API account, and it never reads the subscription's login token.",
          "Costs are reported in API-equivalent dollars, a proxy for how much of the usage limit each model uses. Claude Code reports a running total for a resumed session, so per-turn cost is the difference between totals. An early version of the cost line missed this and overstated later turns.",
        ],
        bullets: [
          "Thanks and sign-offs skip the router and go to Haiku, since they ask for no work. \"ok\" and \"go ahead\" are still routed, because after a plan they mean \"do it\".",
          "Short follow-ups such as \"yes, do it\" are routed together with the request they answer, so a one-line reply to a hard task doesn't drop to Haiku.",
          "If the router is unreachable, the turn goes to Opus and says so. An outage costs money, never quality.",
        ],
      },
      {
        heading: "Honest limits",
        body: "The benchmark shows the idea works; it doesn't settle every number.",
        bullets: [
          "Opus judges answers from its own family, which likely favors Opus, so savings probably err low rather than high.",
          "205 test prompts is enough to rank routing rules, not to pin exact percentages. At a 95% target, the tune split couldn't separate two settings that saved 9% and 25% on test, so CR keeps the safer one.",
          "In an agent session every turn re-sends the whole context, about 38K tokens even for a one-word reply, so turns cost about the same and the length signal helps less. The interactive CLI defaults to the risk threshold; the cost-aware rule is for long-answer work.",
          "Switching models loses the prompt cache, because the new model re-reads the full context. The router doesn't account for that yet.",
          "The difficulty signal is cautious: even \"What is the capital of France?\" gets only a 42% chance of simple, so at a 95% target easy turns go to Sonnet rather than Haiku.",
        ],
      },
    ],
  },
];

export const experienceItems = [
  {
    period: "Jun 2026 to Aug 2026",
    title: "Data Insights Intern at Northrop Grumman",
    place: "Falls Church, VA",
    detail:
      "Manufacturing Analytics Team, Chief Information & Digital Office (CIDO)",
    bullets: [
      "Developed Python scripts to automate documentation generation for 50+ SQL objects (stored procedures, views) across ~20 manufacturing sites",
      "Diagnosed and resolved conflicting aggregation logic across two dashboard views, aligning metric definitions and eliminating reporting discrepancies",
      "Optimized a core Tableau dashboard, cutting filter time by 25%",
      "Won CIDO Intern Hackathon with an app that tracks and filters international procurement data for $3M+ orders",
      "Built a two-stage documentation chatbot using LangChain and OpenAI with dynamic file routing and context filtering, optimizing prompts and token allocation to reduce irrelevant context",
    ],
  },
  {
    period: "May 2025 to May 2026",
    title: "Software & Data Intern at Lindaben Foundation",
    place: "Columbia, MD",
    detail: "Focused on data ingestion and analytics.",
    bullets: [
      "Built and deployed a Dagster + DuckDB + Docker pipeline on AWS EC2 processing 180K records, with incremental loads, timestamp-based deduplication, and seven aggregation tables powering an analytics dashboard",
      "Built and documented 30+ REST API endpoints with filtering, pagination, and sorting, plus role-based access control across five user roles",
      "Developed a GPT-4-assisted migration tool converting legacy Excel delivery files into relational JSON",
      "Analyzed Excel time logs with Python, Pandas, and Openpyxl, detecting 300+ data entry errors and visualizing them as heat maps",
    ],
  },
  {
    period: "Sep 2024 to Jan 2025",
    title: "Data Science Intern at Intechgambit",
    place: "Falls Church, VA",
    detail: "Supported development of a gene-sequence retrieval tool.",
    bullets: [
      "Stress-tested a Python/Biopython-based tool for retrieving gene sequences from NCBI, identifying its upper limit at 40,000 entries before failure",
      "Evaluated AI models (ChatGPT, Gemini, Copilot) by testing 50+ prompts; recorded accuracy and runtime metrics to compare performance across tasks",
    ],
  },
  {
    period: "Jul 2025 to May 2028",
    title: "Georgia Institute of Technology",
    place: "Atlanta, GA",
    detail: "B.S. Mathematics, Data Science Concentration",
    bullets: [
      "GPA: 3.6/4.0",
      "Relevant coursework: Data Structures & Algorithms, Object-Oriented Programming, Mathematics of Data Science, Statistics and Probability, Discrete Mathematics",
    ],
  },
];
