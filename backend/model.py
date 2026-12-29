"""Model (entidade ORM) que representa a tabela de transações no banco de dados."""

from datetime import date, datetime

from sqlalchemy import DateTime, Date, Enum as SqlEnum, Float, String, func
from sqlalchemy.orm import Mapped, mapped_column

from database  import Base
from schemas import TransactionType


# Herdar de Base registra esta classe no SQLAlchemy para que a tabela seja criada automaticamente.
class Transaction(Base):
    __tablename__ = "transactions"

    # Chave primária gerada automaticamente pelo banco (1, 2, 3...)
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    # Mapped[...] define o tipo em Python; mapped_column(...) define as regras da coluna no SQL.
    title: Mapped[str] = mapped_column(String(100), nullable=False)
    amount: Mapped[float] = mapped_column(Float, nullable=False)
    # Restringe a coluna apenas aos valores válidos do Enum (deposit ou expense).
    type: Mapped[TransactionType] = mapped_column(SqlEnum(TransactionType), nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False)
    transaction_date: Mapped[date] = mapped_column(Date, nullable=False)
    # server_default=func.now() faz o próprio banco preencher a data/hora de criação.
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())