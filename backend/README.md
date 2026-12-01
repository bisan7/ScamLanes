# ScamLens Backend

FastAPI backend for ScamLens. It provides three analysis endpoints: messages, URLs and QR codes.
Detection is **rule-based and explainable**. Nothing is stored, no database is used, and no
submitted URL is ever opened.

## Requirements
- Python 3.10 or newer

## Setup (Windows PowerShell)
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```
macOS / Linux: `python3 -m venv .venv && source .venv/bin/activate`.

If PowerShell blocks the activate script:
`Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

## Run the server
```powershell
uvicorn app.main:app --reload
```
- API: http://127.0.0.1:8000
- Swagger docs: http://127.0.0.1:8000/docs

CORS allows the Vite dev server (`http://localhost:5173` and `http://127.0.0.1:5173`).
To allow other origins set `SCAMLENS_CORS_ORIGINS` (comma-separated).

## Run the tests
```powershell
pytest
```

## Endpoints
| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| POST | `/api/analyze/message` | Analyze message text (JSON) |
| POST | `/api/analyze/url` | Analyze a URL as text (JSON) |
| POST | `/api/analyze/qr` | Decode and analyze a QR image (multipart) |

### Message
```json
POST /api/analyze/message
{ "text": "Your account is suspended. Verify immediately." }
```
```json
{
  "score": 50, "level": "Medium",
  "indicators": ["Creates urgency or pressure", "Asks you to verify account details"],
  "phrases": ["immediately", "account is suspended", "Verify immediately"],
  "urls": [],
  "recommendations": ["Be cautious: verify the sender through another channel.", "..."]
}
```

### URL
```json
POST /api/analyze/url
{ "url": "http://secure-login-example.xyz" }
```
```json
{
  "score": 65, "level": "Medium",
  "indicators": ["Does not use a secure HTTPS connection",
                 "Uses a top-level domain often seen in scams",
                 "Contains sensitive keywords (login, verify, bank...)"],
  "details": [{ "label": "Protocol", "value": "HTTP" }, "..."],
  "recommendations": ["..."]
}
```

### QR
```
POST /api/analyze/qr   (multipart/form-data, field name: file)
```
```json
{
  "decoded": "https://example.com", "type": "url",
  "score": 15, "level": "Low",
  "indicators": ["QR codes hide the destination until scanned, so it needs verification"],
  "recommendations": ["Do not open the link until you verify its destination.", "..."],
  "details": [ "..." ]
}
```

### Errors
All errors return `{ "detail": "<user-friendly message>" }`.

| Status | Meaning |
| --- | --- |
| 400 | Empty file |
| 413 | File over 5 MB, or image resolution too large |
| 415 | Not a PNG/JPG image |
| 422 | Invalid input, invalid URL, unreadable image, or no QR code found |
| 500 | Unexpected error (details are never exposed) |

## Risk scoring
The score (0-98) is the sum of the weights of the suspicious indicators found.
**It is not a probability that content is malicious, and a low score never proves safety.**

| Level | Score |
| --- | --- |
| Low | below 35 |
| Medium | 35 to 69 |
| High | 70 or above |

Every analysis starts at a base score of 5.

**Message rules**

| Indicator | Points |
| --- | --- |
| Urgency (urgent, immediately, act now, within 24 hours...) | +20 |
| Account verification / suspension wording | +25 |
| Unusual payment methods (gift card, wire transfer, crypto...) | +25 |
| Unrealistic reward (you have won, prize, lottery...) | +20 |
| Requests for password, OTP, PIN, card number, CVV | +20 |
| Contains a link | +15 |

**URL rules**

| Indicator | Points |
| --- | --- |
| HTTP instead of HTTPS | +20 |
| No protocol given | +10 |
| IP address instead of domain | +30 |
| `@` in the address | +20 |
| Suspicious TLD (xyz, top, click, work, tk...) | +20 |
| Sensitive keywords (login, verify, bank, wallet...) | +20 |
| Link shortener | +15 |
| Punycode (`xn--`) domain | +15 |
| 3 or more hyphens in the domain | +10 |
| URL longer than 75 characters | +10 |

**QR rules**
- The QR image is decoded with OpenCV. If the content is a URL it uses the URL rules plus **+10**
  because a QR code hides its destination.
- If the content is not a URL, it is analyzed with the message rules. Dangerous payloads such as
  `javascript:` add **+50**.

## Security and privacy
- URLs are parsed as text only: never fetched, resolved, or redirected.
- Messages and uploaded images are processed in memory and never stored or logged.
- Limits: 5000 characters per message, 2048 per URL, 5 MB and 25 megapixels per image.
- Uploads are validated by file extension and by actual file signature (PNG/JPEG).

## Structure
```
app/main.py        app setup, CORS, error handlers
app/api/routes.py  HTTP endpoints (thin)
app/services/      message / url / qr analysis (no web code, easy to test)
app/schemas/       Pydantic request and response models
app/utils/risk.py  levels and recommendations
tests/             pytest tests
```
A database can be added later behind the routes without changing the services.

## Known limitations
- Rule-based: it cannot detect every scam, and it can flag legitimate content.
- No domain-age, reputation or blacklist lookups (these are reported as "Not checked").
- QR decoding handles one QR code per image, and blurry or very small codes may fail.
