"""Initial assessment attempt and action tables."""
from alembic import op
import sqlalchemy as sa

revision = "0001_initial"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "assessment_attempts",
        sa.Column("id", sa.String(length=36), primary_key=True),
        sa.Column("user_id", sa.String(length=128), nullable=False),
        sa.Column("scenario_slug", sa.String(length=96), nullable=False),
        sa.Column("status", sa.String(length=24), nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("submitted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("result_json", sa.Text(), nullable=True),
    )
    op.create_index("ix_assessment_attempts_user_id", "assessment_attempts", ["user_id"])
    op.create_index("ix_assessment_attempts_scenario_slug", "assessment_attempts", ["scenario_slug"])
    op.create_index("ix_attempt_user_status", "assessment_attempts", ["user_id", "status"])
    op.create_table(
        "assessment_actions",
        sa.Column("id", sa.String(length=36), primary_key=True),
        sa.Column("attempt_id", sa.String(length=36), sa.ForeignKey("assessment_attempts.id", ondelete="CASCADE"), nullable=False),
        sa.Column("actor_user_id", sa.String(length=128), nullable=False),
        sa.Column("action_type", sa.String(length=48), nullable=False),
        sa.Column("target_id", sa.String(length=128), nullable=True),
        sa.Column("payload_json", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_assessment_actions_attempt_id", "assessment_actions", ["attempt_id"])
    op.create_index("ix_action_attempt_type", "assessment_actions", ["attempt_id", "action_type"])
    op.create_index("ix_action_actor_time", "assessment_actions", ["actor_user_id", "created_at"])


def downgrade() -> None:
    op.drop_index("ix_action_actor_time", table_name="assessment_actions")
    op.drop_index("ix_action_attempt_type", table_name="assessment_actions")
    op.drop_index("ix_assessment_actions_attempt_id", table_name="assessment_actions")
    op.drop_table("assessment_actions")
    op.drop_index("ix_attempt_user_status", table_name="assessment_attempts")
    op.drop_index("ix_assessment_attempts_scenario_slug", table_name="assessment_attempts")
    op.drop_index("ix_assessment_attempts_user_id", table_name="assessment_attempts")
    op.drop_table("assessment_attempts")
