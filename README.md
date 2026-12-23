# ScamLens

**ScamLens** is a web-based scam detection and investigation platform that helps users examine suspicious messages, URLs, and QR codes. It combines explainable, rule-based analysis with user accounts, scan history, community reporting, administrative review, and threat intelligence matching.

> ScamLens provides risk indicators to support safer decisions. It does not guarantee that content is malicious or safe.

## Features

- **Message Analyzer** — analyzes SMS messages, emails, and chat text; highlights suspicious phrases, extracts links, and explains risk indicators. The main warning signs are also recognized in Arabic and Turkish.
- **URL Security Checker** — examines URL structure and suspicious patterns without visiting, opening, or fetching the submitted URL, including brand imitation and free hosting platforms.
- **QR Shield** — accepts QR images, decodes their destination, and analyzes the resulting URL without opening it.
- **User accounts** — registration, login, JWT authentication, password hashing, and role-based access control.
- **Scan History** — authenticated users can review their saved scans.
- **Scam Reporting** — users can submit suspicious messages or URLs and track report status.
- **Administrative Investigation** — administrators can review submitted reports, add notes, and mark reports as Pending, Confirmed, or Rejected.
- **Threat Intelligence** — presents confirmed reports as a shared source of reported threats.
- **Intelligence Matching** — identifies similar reports using exact URL matches, shared domains, identical content, and word similarity.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite, CSS |
| Backend | Python, FastAPI, Pydantic |
| Database | SQLite, SQLAlchemy |
| Authentication | JWT, Argon2 password hashing |
| QR processing | OpenCV |
| Testing | Pytest |
| Version control | Git, GitHub |

## Project Structure

```text
ScamLanes/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   ├── tests/
│   ├── requirements.txt
│   └── README.md
└── frontend/
    ├── src/
    ├── package.json
    └── ...
```

## Requirements

- Python 3.10 or newer
- Node.js and npm

## Getting Started

Run the backend and frontend in separate terminals.

### 1. Backend setup

From the project root:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create a `.env` file inside `backend/`:

```env
SCAMLENS_SECRET_KEY=replace_with_a_strong_random_secret_at_least_32_characters
SCAMLENS_CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Use a strong, randomly generated secret. Never commit or share the `.env` file.

Start the API from the `backend` directory:

```powershell
python -m uvicorn app.main:app --reload
```

The API is available at:

- API base: http://127.0.0.1:8000
- Interactive API documentation: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

### 2. Frontend setup

In a second terminal, from the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

The frontend uses `http://127.0.0.1:8000` as its default API base URL. To override it, create `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

If the frontend runs on a different port, add that exact frontend origin to `SCAMLENS_CORS_ORIGINS` in `backend/.env`, then restart the backend.

### 3. Create an administrator account

Configure the following variables in `backend/.env`:

```env
SCAMLENS_ADMIN_USERNAME=admin
SCAMLENS_ADMIN_EMAIL=admin@example.com
SCAMLENS_ADMIN_PASSWORD=use_a_secure_password_of_at_least_12_characters
```

From the `backend` directory, with the Python environment activated:

```powershell
python -m app.core.create_admin
```

Do not use the example credentials in a real deployment. Keep administrator credentials private.

## Run Tests

From the `backend` directory, with the Python environment activated:

```powershell
python -m pytest -q
```

## Detection Evaluation

Place the [SMS Spam Collection](https://archive.ics.uci.edu/dataset/228/sms+spam+collection) file and an [OpenPhish](https://openphish.com) `feed.txt` in `evaluation/data/`, then run `python evaluation/evaluate.py` from the project root.

Results from December 2026 (100 malicious and 100 legitimate items per test):

| Test | Accuracy | Precision | Recall |
|---|---|---|---|
| Messages | 87% | 100% | 74% |
| URLs | 82% | 100% | 64% |

The rules were improved after a first run on the same samples, and the legitimate URLs come from a small list of well-known sites, so real-world results are likely lower.

## Production Build

From the `frontend` directory:

```powershell
npm run build
```

The generated production assets are placed in `frontend/dist/`.

## Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/analyze/message` | Analyze message text |
| POST | `/api/analyze/url` | Analyze a URL |
| POST | `/api/analyze/qr` | Decode and analyze a QR image |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/scans/` | Save a scan |
| GET | `/api/scans/` | Get the current user's scan history |
| DELETE | `/api/scans/{scan_id}` | Delete a scan |
| POST | `/api/reports/` | Submit a report |
| GET | `/api/reports/my` | Get the current user's reports |
| GET | `/api/reports/` | Get all reports (Admin) |
| PATCH | `/api/reports/{report_id}/review` | Review a report (Admin) |
| GET | `/api/threats/` | Get confirmed threat reports |
| GET | `/api/intelligence/matches/{report_id}` | Find similar reports |

Protected endpoints require a bearer access token:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## Security and Privacy Notes

- Passwords are stored as password hashes, not plaintext.
- Protected API routes enforce authentication and role-based authorization.
- Login tokens expire after seven days.
- Five failed logins for one email block further attempts for five minutes (held in memory).
- Saved scan scores are calculated by the server, not taken from the browser.
- The threat list does not expose who submitted a report.
- Users can access their own scan history and reports; administrative operations require an administrator account.
- Regular users receive intelligence matches from confirmed reports only.
- Submitted URLs are analyzed as text and are not opened, fetched, or resolved by the analysis service.
- Scam detection is rule-based and explainable. It is not a substitute for independent verification or professional security review.

## Current Limitations

- Domain age, live reputation, and blacklist checks are not currently performed.
- A suspicious score is an indicator, not proof of fraud.
- QR decoding may fail for very small, blurry, or damaged images.

## Backend Documentation

For backend-specific installation details, configuration, endpoint descriptions, and implementation notes, see [backend/README.md](backend/README.md).

## Future Improvements

- Domain age and reputation integrations.
- External threat-intelligence feeds.
- More advanced detection methods.
- Notifications for newly confirmed threats.
