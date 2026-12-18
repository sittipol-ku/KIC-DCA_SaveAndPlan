# DCA Planner & Saver

Full-stack web app for Dollar-Cost Averaging planning. Enter a lump sum (optional), a monthly amount, a duration and an expected return; the backend calculates the compound result, and you can save, reopen and delete plans.

## Tech stack and why

| Part | Choice | Why |
|---|---|---|
| Backend | Python + FastAPI | Short, readable code; automatic API docs at `/docs`; Pydantic handles input validation |
| Database | SQLite (Python standard library) | No server to install; one file; enough for a single-user app |
| Frontend | React + Vite | Fast dev server, simple component model. Chart is hand-written SVG, so no chart library is needed |

## Project structure

```
backend/   main.py (API + validation)  calc.py (DCA maths)  db.py (SQLite)  test_api.py
frontend/  src/App.jsx  src/Chart.jsx  src/validate.js  src/api.js
```

## Setup and run (Windows PowerShell)

Requirements: Python 3.10+, Node.js 20+.

**1. Backend** (terminal 1)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requriements.txt
uvicorn main:app --reload
```

The API runs at http://127.0.0.1:8000 (interactive docs: http://127.0.0.1:8000/docs).
No `.env` is required. To change the database location, set the `DB_PATH` environment variable (see `backend/.env.example`).

**2. Frontend** (terminal 2)

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite forwards `/api` requests to the backend on port 8000.

**3. Tests** (optional)

```powershell
cd backend
python -m pytest
```

## Calculation assumptions

- The lump sum is invested at month 0.
- The monthly amount is invested at the **end** of each month.
- Interest compounds **monthly** at `annual_return / 12`.
- `total_principal = lump_sum + monthly_amount * 12 * years`; `compound_profit = total_value - total_principal`.

## API endpoints

| Method | Path | Description | Success |
|---|---|---|---|
| GET | `/api/health` | Health check | 200 |
| POST | `/api/calculate` | Calculate DCA (nothing is saved) | 200 |
| POST | `/api/plans` | Save a plan (`name` + the 4 inputs; results are recalculated on the server) | 201 |
| GET | `/api/plans` | List saved plans (summary) | 200 |
| GET | `/api/plans/{id}` | Full plan with yearly breakdown | 200 |
| DELETE | `/api/plans/{id}` | Delete a plan | 204 |

Request body for `/api/calculate`:

```json
{ "lump_sum": 10000, "monthly_amount": 5000, "years": 10, "annual_return": 7 }
```

Response:

```json
{
  "inputs": { "...": "..." },
  "results": {
    "total_principal": 610000,
    "compound_profit": 0,
    "total_value": 0,
    "yearly_breakdown": [{ "year": 1, "principal": 0, "profit": 0, "value": 0 }]
  }
}
```

Validation rules (enforced on both frontend and backend): `lump_sum` 0 to 1,000,000,000 (optional, default 0); `monthly_amount` 0 to 100,000,000; `years` whole number 1 to 60; `annual_return` 0 to 100; lump sum and monthly amount cannot both be 0; plan `name` 1 to 100 characters. Invalid input returns **400** with `{"detail": [{"field": "...", "message": "..."}]}`; an unknown plan id returns **404**.

## Security

`.env` files and `*.db` files are listed in `.gitignore` and are not committed. The server never trusts client-sent results: saved plans are recalculated on the server, and SQL uses parameterised queries.

## AI Usage Log

<!-- Fill this in honestly with 3-5 lines, in your own words. Example structure: -->
- Tool(s) used: Claude
- What it helped with: 
project setup,elaborate how each line of code works,debugging backend code,coding the backend code
- Where AI made mistakes or missed requirements, and how I fixed them: 
setting .venv,claude suggest to create local env on the root project in the beginning but as i follow youtube tutorials they recommend to have them under the backend/