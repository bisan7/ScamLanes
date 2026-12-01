import cv2
import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    # raise_server_exceptions=False lets us test the generic 500 handler
    return TestClient(app, raise_server_exceptions=False)


@pytest.fixture
def make_qr():
    """Returns a function that creates a real QR code image (bytes) for the given text."""

    def _make(text: str, ext: str = ".png") -> bytes:
        qr = cv2.QRCodeEncoder.create().encode(text)
        img = cv2.resize(qr, None, fx=8, fy=8, interpolation=cv2.INTER_NEAREST)
        img = cv2.copyMakeBorder(img, 32, 32, 32, 32, cv2.BORDER_CONSTANT, value=255)
        return cv2.imencode(ext, img)[1].tobytes()

    return _make
