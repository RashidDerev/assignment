from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '2025_01_0001'
down_revision = None
branch_labels = None
depends_on = None

def upgrade() -> None:
    status_enum = sa.Enum('pending', 'in_progress', 'done', name='status_enum')
    status_enum.create(op.get_bind(), checkfirst=True)

    op.create_table(
        'tasks',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('status', status_enum, nullable=False, server_default='pending'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_tasks_id'), 'tasks', ['id'], unique=False)

def downgrade() -> None:
    op.drop_index(op.f('ix_tasks_id'), table_name='tasks')
    op.drop_table('tasks')
    status_enum = sa.Enum('pending', 'in_progress', 'done', name='status_enum')
    status_enum.drop(op.get_bind(), checkfirst=True)
