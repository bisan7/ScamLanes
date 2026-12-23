"""Measure detection on independent datasets. Run from the project root.

evaluation/data/SMSSpamCollection  (UCI SMS Spam Collection, tab separated)
evaluation/data/feed.txt           (OpenPhish feed, one URL per line)
"""
import random
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent / "backend"))

from app.services.message_analyzer import analyze_message
from app.services.url_analyzer import InvalidUrlError, analyze_url

SAMPLE = 100
LEGIT_SITES = """google.com wikipedia.org github.com microsoft.com apple.com amazon.com paypal.com
netflix.com linkedin.com youtube.com altinbas.edu.tr turkiye.gov.tr trendyol.com bbc.com mozilla.org
python.org stackoverflow.com spotify.com zoom.us dropbox.com""".split()
LEGIT_PATHS = ["", "/", "/login", "/account/settings", "/help"]


def flagged(analyze, value):
    try:
        return analyze(value)["level"] != "Low"
    except InvalidUrlError:
        return None


def report(name, analyze, bad, good):
    hits = [f for f in (flagged(analyze, v) for v in bad) if f is not None]
    alarms = [f for f in (flagged(analyze, v) for v in good) if f is not None]
    tp, fp = sum(hits), sum(alarms)
    fn, tn = len(hits) - tp, len(alarms) - fp
    print(f"\n{name}: {len(hits)} malicious, {len(alarms)} legitimate")
    print(f"  TP={tp}  FN={fn}  FP={fp}  TN={tn}")
    print(f"  Accuracy  {(tp + tn) / max(1, len(hits) + len(alarms)):.1%}")
    print(f"  Precision {tp / max(1, tp + fp):.1%}")
    print(f"  Recall    {tp / max(1, len(hits)):.1%}")


def sample(items):
    random.seed(42)
    return random.sample(items, min(SAMPLE, len(items)))


sms = ROOT / "data" / "SMSSpamCollection"
if sms.exists():
    rows = [line.split("\t", 1) for line in sms.read_text(encoding="utf-8").splitlines() if "\t" in line]
    report("Messages (SMS Spam Collection)", analyze_message,
           sample([t for label, t in rows if label == "spam"]),
           sample([t for label, t in rows if label == "ham"]))
else:
    print("Missing", sms)

feed = ROOT / "data" / "feed.txt"
if feed.exists():
    report("URLs (OpenPhish vs known sites)", analyze_url,
           sample(feed.read_text(encoding="utf-8").split()),
           [f"https://{site}{path}" for site in LEGIT_SITES for path in LEGIT_PATHS])
else:
    print("Missing", feed)
