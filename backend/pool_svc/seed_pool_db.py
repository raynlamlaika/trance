"""
Seed script for pool_svc database.

Creates:
- 1 pool (id=1) with available_cash_minor and active_principal_minor
- 13 wallets (user_id 1..13) with balances and active contributions
- ~20 days of random historical transactions:
    * Contributions (CONTRIBUTION) -> wallet tx + pool tx + contribution record
    * Withdrawals (WITHDRAWAL) -> wallet tx + pool tx + withdrawal record (QUEUED/SETTLED)
    * Topups (TOPUP) -> wallet tx + pool tx (DISBURSEMENT adds cash to pool)
    * Transfers (TRANSFER_OUT / TRANSFER_IN) -> paired wallet txs
    * Repayments (REPAYMENT) -> wallet tx + pool tx (reduces active principal)

Run:
    DB_URL_POOL=postgresql+psycopg://pool_svc:12345678@localhost:5433/mlend \
    python seed_pool_db.py
"""

import os
import sys
import uuid
import random
from datetime import datetime, timedelta

# Add the app directory to the path so we can import the models
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "app"))

from sqlalchemy import create_engine, select, func, delete
from sqlalchemy.orm import Session

from app.db.database import base, engine
from app.models import (
    Pool, PoolTransaction, PoolTransactionType,
    Wallet, WalletTransaction, WalletTransactionType,
    Contribution, ContributionStatus,
    Withdrawal, WithdrawalStatus,
)

# ── Configuration ─────────────────────────────────────────────────────────────

DB_URL = os.environ.get(
    "DB_URL_POOL",
    "postgresql+psycopg://pool_svc:12345678@backend-postgresql:5432/pool_db",
)

# DB_URL = "postgresql+psycopg://micro:12345678@localhost:5433/mlend"

NUM_WALLETS = 13
DAYS_BACK = 30
SEED = 42

random.seed(SEED)

# ── Helpers ───────────────────────────────────────────────────────────────────

def new_idem_key(prefix: str, user_id: int, day_offset: int, seq: int) -> str:
    """Generate a unique idempotency key."""
    return f"{prefix}:{user_id}:d{day_offset}:s{seq}:{uuid.uuid4().hex[:8]}"


def random_amount(minor_min: int = 1000, minor_max: int = 50000) -> int:
    """Random amount in minor units (e.g. 1000 = 10.00 MLC)."""
    return random.randint(minor_min, minor_max)


def random_day_offset() -> int:
    """Return a day offset between 0 (20 days ago) and DAYS_BACK-1 (yesterday)."""
    return random.randint(0, DAYS_BACK - 1)


def random_time_of_day() -> timedelta:
    """Random time during business hours (9:00-17:00)."""
    hours = random.randint(9, 16)
    minutes = random.randint(0, 59)
    seconds = random.randint(0, 59)
    return timedelta(hours=hours, minutes=minutes, seconds=seconds)


def timestamp_for(day_offset: int) -> datetime:
    """Create a timestamp `day_offset` days ago at a random time."""
    base = datetime.utcnow() - timedelta(days=day_offset)
    return base - timedelta(
        days=base.day,
        hours=base.hour,
        minutes=base.minute,
        seconds=base.second,
        microseconds=base.microsecond,
    ) + timedelta(days=day_offset) + random_time_of_day()


# ── Main seeding logic ────────────────────────────────────────────────────────

def main():
    print(f"Connecting to: {DB_URL}")
    eng = create_engine(DB_URL)

    # Ensure tables exist
    base.metadata.create_all(bind=eng)

    db: Session = Session(eng)

    try:
        # ── Clear existing data ─────────────────────────────────────────────
        print("Clearing existing data...")
        db.execute(delete(WalletTransaction))
        db.execute(delete(PoolTransaction))
        db.execute(delete(Contribution))
        db.execute(delete(Withdrawal))
        db.execute(delete(Wallet))
        db.execute(delete(Pool))
        db.commit()

        # ── Create pool (id=1) ──────────────────────────────────────────────
        print("Creating pool...")
        pool = Pool(
            id=1,
            available_cash_minor=0,
            active_principal_minor=0,
            created_at=datetime.utcnow() - timedelta(days=DAYS_BACK + 5),
        )
        db.add(pool)
        db.flush()

        # ── Create wallets ──────────────────────────────────────────────────
        print(f"Creating {NUM_WALLETS} wallets...")
        wallets = {}
        for user_id in range(1, NUM_WALLETS + 1):
            username = f"user_{user_id}"
            initial_balance = random_amount(50000, 300000)  # 500 - 3000 MLC
            wallets[user_id] = Wallet(
                user_id=user_id,
                username=username,
                balance_minor=initial_balance,
                contribution_active=0,
                total_withdrawal_queued=0,
                status="ACTIVE",
            )
            db.add(wallets[user_id])
        db.flush()

        # Track running balances (we'll update at the end)
        wallet_balances = {uid: w.balance_minor for uid, w in wallets.items()}
        wallet_contrib_active = {uid: 0 for uid in range(1, NUM_WALLETS + 1)}
        wallet_queued = {uid: 0 for uid in range(1, NUM_WALLETS + 1)}
        pool_available_cash = 0
        pool_active_principal = 0

        seq_counter = 0

        # ── Generate transactions over 20 days ──────────────────────────────
        print(f"Generating transactions over {DAYS_BACK} days...")
        for day_offset in range(DAYS_BACK, -1, -1):
            # Number of transactions this day (weighted toward recent days)
            tx_count_today = random.randint(3, 12)

            for _ in range(tx_count_today):
                seq_counter += 1
                ts = timestamp_for(day_offset)

                # Pick a random user
                user_id = random.randint(1, NUM_WALLETS)
                wallet = wallets[user_id]
                username = wallet.username

                # Decide transaction type with weighted probabilities
                roll = random.random()
                if roll < 0.30:
                    tx_type = "CONTRIBUTION"
                elif roll < 0.55:
                    tx_type = "WITHDRAWAL"
                elif roll < 0.70:
                    tx_type = "TOPUP"
                elif roll < 0.82:
                    tx_type = "TRANSFER"
                else:
                    tx_type = "REPAYMENT"

                # ── CONTRIBUTION ──────────────────────────────────────────
                if tx_type == "CONTRIBUTION":
                    amount = random_amount(1000, 100000)  # 10 - 1000 MLC
                    if wallet_balances[user_id] < amount:
                        continue  # insufficient funds

                    if wallet.member_since is None or ts < wallet.member_since:
                        wallet.member_since = ts

                    idem_key = new_idem_key("contrib", user_id, day_offset, seq_counter)

                    # WalletTransaction (debit)
                    wt = WalletTransaction(
                        id=str(uuid.uuid4()),
                        user_id=user_id,
                        username=username,
                        type=WalletTransactionType.CONTRIBUTION,
                        amount_minor=-amount,
                        reference_id=None,
                        idem_key=idem_key,
                        created_at=ts,
                    )
                    db.add(wt)

                    # Contribution record
                    contrib = Contribution(
                        id=str(uuid.uuid4()),
                        user_id=user_id,
                        username=username,
                        amount_minor=amount,
                        status=ContributionStatus.ACTIVE,
                        idem_key=idem_key,
                        created_at=ts,
                    )
                    db.add(contrib)
                    db.flush()

                    # PoolTransaction
                    pt = PoolTransaction(
                        id=str(uuid.uuid4()),
                        user_id=user_id,
                        username=username,
                        type=PoolTransactionType.CONTRIBUTION,
                        amount_minor=amount,
                        reference_id=contrib.id,
                        created_at=ts,
                    )
                    db.add(pt)

                    # Update tracked balances
                    wallet_balances[user_id] -= amount
                    wallet_contrib_active[user_id] += amount
                    pool_available_cash += amount
                    pool_active_principal += amount

                # ── WITHDRAWAL ────────────────────────────────────────────
                elif tx_type == "WITHDRAWAL":
                    amount = random_amount(1000, 100000)  # 10 - 1000 MLC
                    available_for_withdrawal = (
                        wallet_contrib_active[user_id] - wallet_queued[user_id]
                    )
                    if available_for_withdrawal < amount:
                        continue  # insufficient contribution balance

                    idem_key = new_idem_key("withdraw", user_id, day_offset, seq_counter)

                    # Decide status: 60% SETTLED, 30% QUEUED, 10% REJECTED
                    status_roll = random.random()
                    if status_roll < 0.60:
                        status = WithdrawalStatus.SETTLED
                    elif status_roll < 0.90:
                        status = WithdrawalStatus.QUEUED
                    else:
                        status = WithdrawalStatus.REJECTED

                    settled_at = None
                    if status == WithdrawalStatus.SETTLED:
                        settled_at = ts + timedelta(hours=random.randint(1, 48))

                    # Withdrawal record
                    wd = Withdrawal(
                        id=str(uuid.uuid4()),
                        user_id=user_id,
                        username=username,
                        amount_minor=amount,
                        status=status,
                        idem_key=idem_key,
                        created_at=ts,
                        settled_at=settled_at,
                    )
                    db.add(wd)
                    db.flush()

                    # WalletTransaction
                    if status == WithdrawalStatus.SETTLED:
                        # Credit wallet (money comes back)
                        wt = WalletTransaction(
                            id=str(uuid.uuid4()),
                            user_id=user_id,
                            username=username,
                            type=WalletTransactionType.WITHDRAWAL,
                            amount_minor=amount,
                            reference_id=wd.id,
                            idem_key=idem_key,
                            created_at=ts,
                        )
                        db.add(wt)

                        # PoolTransaction (cash leaves pool)
                        pt = PoolTransaction(
                            id=str(uuid.uuid4()),
                            user_id=user_id,
                            username=username,
                            type=PoolTransactionType.WITHDRAWAL,
                            amount_minor=-amount,
                            reference_id=wd.id,
                            created_at=ts,
                        )
                        db.add(pt)

                        wallet_balances[user_id] += amount
                        wallet_contrib_active[user_id] -= amount
                        pool_available_cash -= amount
                        pool_active_principal -= amount
                    elif status == WithdrawalStatus.QUEUED:
                        # No wallet credit yet, just mark queued
                        wallet_queued[user_id] += amount
                    # REJECTED: no balance changes

                # ── TOPUP ─────────────────────────────────────────────────
                elif tx_type == "TOPUP":
                    amount = random_amount(5000, 200000)  # 50 - 2000 MLC
                    idem_key = new_idem_key("topup", user_id, day_offset, seq_counter)

                    # WalletTransaction (credit)
                    wt = WalletTransaction(
                        id=str(uuid.uuid4()),
                        user_id=user_id,
                        username=username,
                        type=WalletTransactionType.TOPUP,
                        amount_minor=amount,
                        reference_id=None,
                        idem_key=idem_key,
                        created_at=ts,
                    )
                    db.add(wt)

                    # PoolTransaction (DISBURSEMENT - cash enters pool)
                    pt = PoolTransaction(
                        id=str(uuid.uuid4()),
                        user_id=user_id,
                        username=username,
                        type=PoolTransactionType.DISBURSEMENT,
                        amount_minor=amount,
                        reference_id=None,
                        created_at=ts,
                    )
                    db.add(pt)

                    wallet_balances[user_id] += amount
                    pool_available_cash += amount

                # ── TRANSFER ──────────────────────────────────────────────
                elif tx_type == "TRANSFER":
                    # Pick a different recipient
                    recipient_id = random.randint(1, NUM_WALLETS)
                    while recipient_id == user_id:
                        recipient_id = random.randint(1, NUM_WALLETS)

                    amount = random_amount(1000, 50000)  # 10 - 500 MLC
                    if wallet_balances[user_id] < amount:
                        continue  # insufficient funds

                    idem_key = new_idem_key("transfer", user_id, day_offset, seq_counter)

                    # Sender: TRANSFER_OUT
                    wt_out = WalletTransaction(
                        id=str(uuid.uuid4()),
                        user_id=user_id,
                        username=wallets[user_id].username,
                        type=WalletTransactionType.TRANSFER_OUT,
                        amount_minor=-amount,
                        reference_id=None,
                        idem_key=idem_key,
                        created_at=ts,
                    )
                    db.add(wt_out)

                    # Recipient: TRANSFER_IN
                    wt_in = WalletTransaction(
                        id=str(uuid.uuid4()),
                        user_id=recipient_id,
                        username=wallets[recipient_id].username,
                        type=WalletTransactionType.TRANSFER_IN,
                        amount_minor=amount,
                        reference_id=None,
                        idem_key=new_idem_key("transfer_in", recipient_id, day_offset, seq_counter),
                        created_at=ts,
                    )
                    db.add(wt_in)

                    wallet_balances[user_id] -= amount
                    wallet_balances[recipient_id] += amount

                # ── REPAYMENT ─────────────────────────────────────────────
                elif tx_type == "REPAYMENT":
                    amount = random_amount(2000, 100000)  # 20 - 1000 MLC
                    principal_part = random.randint(amount // 2, amount)
                    interest_part = amount - principal_part

                    if wallet_balances[user_id] < amount:
                        continue  # insufficient funds

                    idem_key = new_idem_key("repay", user_id, day_offset, seq_counter)

                    # WalletTransaction (debit)
                    wt = WalletTransaction(
                        id=str(uuid.uuid4()),
                        user_id=user_id,
                        username=username,
                        type=WalletTransactionType.REPAYMENT,
                        amount_minor=-amount,
                        reference_id=None,
                        idem_key=idem_key,
                        created_at=ts,
                    )
                    db.add(wt)

                    # PoolTransaction (cash enters pool, reduces active principal)
                    pt = PoolTransaction(
                        id=str(uuid.uuid4()),
                        user_id=user_id,
                        username=username,
                        type=PoolTransactionType.REPAYMENT,
                        amount_minor=amount,
                        reference_id=None,
                        created_at=ts,
                    )
                    db.add(pt)

                    wallet_balances[user_id] -= amount
                    pool_available_cash += amount
                    pool_active_principal -= principal_part

                # ── Commit per transaction to avoid huge transactions ─────
                db.commit()

        # ── Update wallet aggregates ────────────────────────────────────────
        print("Updating wallet aggregates...")
        for user_id in range(1, NUM_WALLETS + 1):
            db.execute(
                Wallet.__table__.update()
                .where(Wallet.user_id == user_id)
                .values(
                    balance_minor=wallet_balances[user_id],
                    contribution_active=wallet_contrib_active[user_id],
                    total_withdrawal_queued=wallet_queued[user_id],
                )
            )

        # ── Update pool aggregates ──────────────────────────────────────────
        db.execute(
            Pool.__table__.update()
            .where(Pool.id == 1)
            .values(
                available_cash_minor=pool_available_cash,
                active_principal_minor=pool_active_principal,
            )
        )

        db.commit()
        print("Seed complete!")
        print(f"  Pool: available_cash={pool_available_cash}, active_principal={pool_active_principal}")
        for uid in range(1, NUM_WALLETS + 1):
            w = wallets[uid]
            print(f"  Wallet {uid} ({w.username}): balance={wallet_balances[uid]}, "
                  f"contrib_active={wallet_contrib_active[uid]}, queued={wallet_queued[uid]}")

    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
