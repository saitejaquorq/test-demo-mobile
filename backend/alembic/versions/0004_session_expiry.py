"""Session idle-expiry and revocation columns (US-003).

Adds `last_seen_at` (refreshed on every authenticated request, for the idle-expiry
check, AC-007) and `revoked_at` (set on sign-out, AC-006) to `sessions`.

Revision ID: 0004
Revises: 0003
"""

import sqlalchemy as sa
from alembic import op

revision: str = "0004"
down_revision: str | None = "0003"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.add_column(
        "sessions",
        sa.Column(
            "last_seen_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.alter_column("sessions", "last_seen_at", server_default=None)
    op.add_column("sessions", sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_column("sessions", "revoked_at")
    op.drop_column("sessions", "last_seen_at")
