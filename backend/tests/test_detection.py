import pytest

from app.services.intelligence_service import compare_reports
from app.services.message_analyzer import analyze_message
from app.services.url_analyzer import analyze_url
from app.models import Report


@pytest.mark.parametrize("text", [
    "عاجل: تم إيقاف حسابك البنكي. أرسل كلمة السر ورمز التحقق خلال 24 ساعة",
    "Acil: Hesabınız askıya alındı. Şifrenizi hemen gönderin.",
])
def test_arabic_and_turkish_scams_are_high_risk(text):
    assert analyze_message(text)["level"] == "High"


def test_security_advice_is_not_a_request():
    result = analyze_message("Your code is 4821. Never share your OTP or password with anyone.")
    assert "Requests sensitive information" not in result["indicators"]


def test_link_without_protocol_is_found_but_email_is_not():
    assert analyze_message("Pay here: secure-pay.xyz/track")["urls"] == ["secure-pay.xyz/track"]
    assert analyze_message("Write to ali@gmail.com")["urls"] == []


@pytest.mark.parametrize("url", ["http://paypa1.com", "https://paypal.com.account-check.com"])
def test_brand_imitation_is_flagged(url):
    assert analyze_url(url)["level"] != "Low"


@pytest.mark.parametrize("url", ["https://paypal.com", "https://www.google.com.tr"])
def test_official_brand_domains_are_low(url):
    assert analyze_url(url)["level"] == "Low"


@pytest.mark.parametrize("first,second", [
    ("https://bit.ly/aaa", "https://bit.ly/zzz"),
    ("Contact me at ali@gmail.com about rent", "Lottery winner! write to x@gmail.com"),
])
def test_unrelated_reports_do_not_match(first, second):
    a = Report(id=1, content=first, report_type="message", status="Confirmed")
    b = Report(id=2, content=second, report_type="message", status="Confirmed")
    assert compare_reports(a, b) is None
