class AnalysisError(Exception):
    """An expected, user-facing error. The message is safe to show to the user."""

    def __init__(self, status_code: int, message: str):
        super().__init__(message)
        self.status_code = status_code
        self.message = message
