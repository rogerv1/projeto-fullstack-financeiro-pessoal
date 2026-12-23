from datetime import date, datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field


class TransactionType(str, Enum):
    DEPOSIT = "deposit"
    EXPENSE = "expense"
    
    
class TransactionCreate(BaseModel):
    title: str = Field(min_length=2, max_length=100)
    amount: float = Field(gt=0, description="Valor deve ser maior que zero")
    type: TransactionType
    category: str = Field(min_length=2, max_length=50)
    transaction_date: date



class TransactionResponse(TransactionCreate):
    id: int
    created_at: datetime
    
    
    model_config = ConfigDict(from_attributes=True)


class TransactionSummary(BaseModel):
    total_deposit: float
    total_expense: float
    balance: float
    count: int
    by_category: dict[str, float]