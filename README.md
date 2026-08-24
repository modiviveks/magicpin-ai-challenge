# magicpin AI Challenge — Vera Bot & Evaluation Platform

Production-ready implementation of **Vera** (magicpin's Merchant AI Assistant) and interactive Judge Simulator for the **magicpin AI Challenge**.

---

## 1. System Architecture & 4-Context Framework

Vera composes hyper-personalized, high-converting WhatsApp communications for local merchants across 5 core verticals (Dentists, Salons, Restaurants, Gyms, Pharmacies) by layering four distinct contexts:

```
                  ┌──────────────────────────────────────────────┐
                  │ 1. Category Context (Vertical Voice & Bench) │
                  ├──────────────────────────────────────────────┤
                  │ 2. Merchant Context (State, Performance, GBP)│
                  ├──────────────────────────────────────────────┤
                  │ 3. Trigger Context  (Event, Signal, Urgency) │
                  ├──────────────────────────────────────────────┤
                  │ 4. Customer Context (History & Preferences)  │
                  └──────────────────────┬───────────────────────┘
                                         │
                         ┌───────────────▼───────────────┐
                         │   Vera Engine (Deterministic) │
                         │   Temperature = 0, Zero-Halluc│
                         └───────────────┬───────────────┘
                                         │
            ┌────────────────────────────┴────────────────────────────┐
            │                                                         │
   [Merchant-Facing Action]                                  [Customer-Facing Action]
   • Peer-to-peer tone (e.g. Dr. prefix)                     • Direct service @ price
   • Specific metrics & citations                            • Preferred slot 1 vs 2 options
   • Single binary confirm CTA (YES/NO)                      • 1-click WhatsApp booking
```

---

## 2. Challenge Endpoints Contract (`/v1/*`)

The HTTP server exposes all 5 required spec endpoints conforming to `challenge-testing-brief.md`:

| Method | Path | Purpose | Behavior & Contract |
|---|---|---|---|
| `GET` | `/v1/healthz` | Liveness Probe | Returns status `ok`, uptime in seconds, and loaded context count. |
| `GET` | `/v1/metadata` | Bot Identity | Returns team name, architecture approach, model, version, contact email. |
| `POST` | `/v1/context` | Context Ingestion | Atomic version replacement; returns `409 Conflict` on stale versions, `400` on invalid scopes. |
| `POST` | `/v1/tick` | Periodic Wake-up | Evaluates active triggers and composes outbound actions with dedup suppression keys. |
| `POST` | `/v1/reply` | Multi-turn Handler | State machine with auto-reply backoff (`wait`/`end`), hostile opt-out (`end`), and immediate intent transition (`send`). |

---

## 3. Rubric & Scoring Strengths (50/50 Target)

| Rubric Dimension | Max | Vera Engine Implementation |
|---|---|---|
| **Specificity** | 10 | Real numbers (+38% recall efficacy, ₹149 veg thali, 1.0 mSv DCI limit, JIDA Oct 2026 p.14 citation). No generic "10% off". |
| **Category Fit** | 10 | Clinical-peer tone for dentists ("caries", "fluoride varnish"), warm expert for salons ("smoothening", "keratin"), operator-to-operator for restaurants ("covers", "IPL combos"). Strict zero-tolerance for taboos ("guaranteed", "cure"). |
| **Merchant Fit** | 10 | Personalized to owner first name, locality, 30-day views/calls baseline, and verified catalog items. |
| **Decision Quality** | 10 | Clear *why now* trigger grounding (loss aversion for 7d metric drops, momentum capture for spikes, urgent compliance deadlines). |
| **Engagement Compulsion** | 10 | Effort externalization ("I've drafted it — reply YES to publish"), low-friction binary choice, zero re-qualification loops. |

---

## 4. Multi-Turn State Machine & Edge Cases

1. **WhatsApp Business Auto-Reply Detection**:
   - Matches automated canned greetings (*"Thank you for contacting us..."*, *"Our team will respond shortly..."*).
   - Turn 1-2: Returns `wait` (`wait_seconds: 14400`) to let human merchants see the thread.
   - Turn 3+ or consecutive duplicate: Returns `end` to preserve WhatsApp channel reputation.

2. **Hostile / Opt-out Filtering**:
   - Recognizes *"stop messaging"*, *"unsubscribe"*, *"useless spam"*, *"mat bhejo"*.
   - Returns immediate `end` and suppresses further triggers.

3. **Zero-Friction Intent Handoff**:
   - Recognizes commitments (*"Let's do it"*, *"I want to join"*, *"Send the abstract"*, *"Confirm"*).
   - **Immediately switches to ACTION mode** (fulfilling draft, sending PDF summary, or confirming booking slot) without asking redundant qualifying questions.

---

## 5. Running & Testing

### Running the Test Suite
```bash
npm test
```
Runs 24 automated unit and integration tests verifying category voice, auto-reply detection, hostile handling, determinism across 100 runs, and rubric scoring.

### Running the Node.js Server & Dashboard
```bash
npm run dev
```
Serves the full UI dashboard at `http://localhost:3000` with the visual WhatsApp sandbox, API explorer, dataset browser, and interactive Judge Simulator.

### Running the Python Bot & Judge Simulator
```bash
# Generate 30 canonical test submission rows
python3 generate_submission.py

# Run standalone Python bot server
python3 bot.py 8080

# Run Judge Simulator against local bot
python3 judge_simulator.py
```

---

## 6. How to Deploy & Get Public Submission URL

### Option A: Cloud Run (Google Cloud)
```bash
gcloud run deploy magicpin-vera \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 3000
```

### Option B: Docker Container
```bash
docker build -t magicpin-vera .
docker run -p 3000:3000 magicpin-vera
```

### Option C: Render / Railway / Fly.io
1. Connect this GitHub repository.
2. Build command: `npm run build`
3. Start command: `npm start`
4. Set environment variable: `PORT=3000`

---

## 7. Submission Artifacts
- **`bot.py`**: Standalone candidate Python bot implementing `compose` and `respond`.
- **`submission.jsonl`**: 30 canonical test case outputs.
- **`server/veraEngine.ts`**: TypeScript core composition engine.
- **`test_suite.ts`**: Automated verification harness.
