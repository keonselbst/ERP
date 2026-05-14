from __future__ import annotations

from typing import Callable

from django.utils.deprecation import MiddlewareMixin


class AuditMiddleware(MiddlewareMixin):
    """
    MVP placeholder. In next todos we'll persist domain events on mutating requests.
    """

    def __init__(self, get_response: Callable):
        super().__init__(get_response)
        self.get_response = get_response

