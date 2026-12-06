from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base

from app.config import settings

engine = create_engine(settings.POOL_DB_URL)
base = declarative_base()


def migrate_wallet_member_since():
    with engine.begin() as connection:
        if any(column["name"] == "member_since" for column in inspect(connection).get_columns("wallets")):
            return

        if connection.dialect.name == "postgresql":
            connection.execute(text("ALTER TABLE wallets ADD COLUMN IF NOT EXISTS member_since TIMESTAMP"))
        else:
            connection.execute(text("ALTER TABLE wallets ADD COLUMN member_since TIMESTAMP"))

        connection.execute(text("""
            UPDATE wallets
            SET member_since = (
                SELECT MIN(contributions.created_at)
                FROM contributions
                WHERE contributions.user_id = wallets.user_id
            )
            WHERE member_since IS NULL
              AND EXISTS (
                SELECT 1 FROM contributions WHERE contributions.user_id = wallets.user_id
            )
        """))
