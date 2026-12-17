# ScamLens Backend

ScamLens is a web-based scam detection and investigation platform built with **FastAPI**, **Python**, **SQLAlchemy**, and **SQLite**.

The backend provides explainable scam analysis, user authentication, scan history, scam reporting, administrative review, and threat intelligence matching.

## Features

- **Message Analyzer:** Detects suspicious phrases, urgency, requests for sensitive information, and suspicious links.
- **URL Security Checker:** Examines URL structure and suspicious patterns without opening or visiting the URL.
- **QR Shield:** Decodes uploaded QR images and analyzes their destinations without opening links.
- **Authentication:** User registration, login, JWT-based authentication, and role-based access control.
- **Scan History:** Stores and retrieves authenticated users' scan records.
- **Scam Reporting:** Allows users to submit suspicious messages and URLs and track report statuses.
- **Admin Investigation:** Allows administrators to review reports, add notes, and mark reports as Pending, Confirmed, or Rejected.
- **Threat Intelligence:** Displays confirmed reports.
- **Intelligence Matching:** Identifies similar reports using exact URL matches, shared domains, and suspicious phrase similarity.

## Technologies

- Python
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- JWT
- Argon2 password hashing
- OpenCV
- Pytest

## Requirements

- Python 3.10 or newer
- pip

## Installation (Windows PowerShell)

From the project root:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

If PowerShell blocks virtual environment activation:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

## Environment Configuration

Create a `.env` file inside the `backend` directory.

```env
SCAMLENS_SECRET_KEY=replace_with_a_random_secret_at_least_32_characters
SCAMLENS_CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Use a strong, randomly generated secret key of at least 32 characters. Never commit the `.env` file or share its contents.

The application uses SQLite by default. The database file is created in the project root.

## Create an Admin Account

Set these variables in `backend/.env`:

```env
SCAMLENS_ADMIN_USERNAME=admin
SCAMLENS_ADMIN_EMAIL=admin@example.com
SCAMLENS_ADMIN_PASSWORD=your_secure_password
```

The password must contain at least 12 characters.

Run from the `backend` directory:

```powershell
python -m app.core.create_admin
```

## Run the Server

From the `backend` directory, with the virtual environment activated:

```powershell
python -m uvicorn app.main:app --reload
```

- API: http://127.0.0.1:8000
- Swagger documentation: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

## Run Tests

From the project root:

```powershell
python -m pytest backend\tests -q
```

Tests use an isolated in-memory SQLite database.

## API Endpoints

### General and Analysis

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/analyze/message` | Analyze message text |
| POST | `/api/analyze/url` | Analyze URL structure |
| POST | `/api/analyze/qr` | Decode and analyze a QR image |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate and receive a JWT |
| GET | `/api/auth/me` | Get current user information |
| GET | `/api/auth/admin-check` | Verify administrator access |

### Scan History

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/scans/` | Save a scan |
| GET | `/api/scans/` | Retrieve the current user's scans |
| DELETE | `/api/scans/{scan_id}` | Delete a scan |

### Scam Reports

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/reports/` | Submit a scam report |
| GET | `/api/reports/my` | Retrieve the current user's reports |
| GET | `/api/reports/` | Retrieve all reports (Admin) |
| PATCH | `/api/reports/{report_id}/review` | Review a report (Admin) |

### Threat Intelligence

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/threats/` | Retrieve confirmed threat reports |
| GET | `/api/intelligence/matches/{report_id}` | Find similar reports |

Protected endpoints require a bearer token:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Regular users can access their own reports and matching results. Matching results for regular users include only Confirmed reports. Administrators can review all report statuses.

## Analysis Limitations

- Detection is rule-based and explainable, not a guarantee that content is malicious or safe.
- Domain age, reputation, and blacklist checks are not currently performed.
- URLs are analyzed as text and are never fetched, resolved, or opened.
- QR decoding supports one QR code per image.
- Very small or blurry QR codes may fail to decode.

## Security and Privacy

- Passwords are stored as secure Argon2 hashes.
- Authentication uses signed JWT access tokens.
- Protected endpoints enforce user and administrator permissions.
- Users can access only their own scan history and reports.
- Regular users cannot view unconfirmed reports through intelligence matching.
- Uploaded QR images are processed for analysis; scan and report records are stored in the database.
- Submitted URLs are never opened or fetched by the analysis service.

## Project Structure

```text
backend/
├── app/
│   ├── api/
│   ├── core/
│   ├── database/
│   ├── models/
│   ├── schemas/
│   ├── services/
│   └── main.py
├── tests/
├── requirements.txt
└── README.md
```

## Future Improvements

- Domain age and reputation integrations.
- External threat intelligence feeds.
- More advanced scam detection techniques.
- Automated notifications for newly confirmed threats.