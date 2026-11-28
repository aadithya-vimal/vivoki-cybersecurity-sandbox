"""Audit events and user profiles."""
from alembic import op
import sqlalchemy as sa

revision = "0002_audit"
down_revision = "0001_initial"
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.create_table(
        "audit_events",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("attempt_id", sa.String(36), sa.ForeignKey("assessment_attempts.id", ondelete="CASCADE"), nullable=False),
        sa.Column("user_id", sa.String(128), nullable=False),
        sa.Column("event_type", sa.String(64), nullable=False),
        sa.Column("payload_json", sa.Text, default="{}", nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_audit_attempt", "audit_events", ["attempt_id"])
    op.create_index("ix_audit_user_time", "audit_events", ["user_id", "created_at"])
    op.create_table(
        "user_profiles",
        sa.Column("user_id", sa.String(128), primary_key=True),
        sa.Column("display_name", sa.String(128), nullable=True),
        sa.Column("preferences_json", sa.Text, default="{}", nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )

def downgrade() -> None:
    op.drop_table("user_profiles")
    op.drop_index("ix_audit_user_time", table_name="audit_events")
    op.drop_index("ix_audit_attempt", table_name="audit_events")
    op.drop_table("audit_events")
