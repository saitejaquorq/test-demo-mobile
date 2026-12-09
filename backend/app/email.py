"""Confirmation email sent on sign-up, via SendGrid.

SENDGRID_API_KEY and SENDGRID_FROM_EMAIL come from the environment. Unset, as in local
development and in tests, sending is skipped rather than failing: signing a student up
must never depend on an outbound network call succeeding. A send that SendGrid itself
refuses is logged, not raised, for the same reason.
"""

import logging
import os

from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail

logger = logging.getLogger(__name__)

_SUBJECT = "Confirm your account"
_BODY = "Thanks for signing up. Your account is ready to use."


def send_confirmation_email(to_email: str) -> None:
    """Send the sign-up confirmation email. Never raises: a delivery problem is logged."""
    api_key = os.getenv("SENDGRID_API_KEY", "")
    from_email = os.getenv("SENDGRID_FROM_EMAIL", "")
    if not api_key or not from_email:
        logger.info("SendGrid is not configured; skipping confirmation email to %s", to_email)
        return
    message = Mail(
        from_email=from_email,
        to_emails=to_email,
        subject=_SUBJECT,
        plain_text_content=_BODY,
    )
    try:
        SendGridAPIClient(api_key).send(message)
    except Exception:  # noqa: BLE001 - a send failure must never block signup
        logger.exception("Failed to send confirmation email to %s", to_email)
