from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import extract, select
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from model import Transaction
from schemas import (
    TransactionCreate,
    TransactionResponse,
    TransactionSummary,
    TransactionType,
)

# Cria as tabelas no finance.db automaticamente ao iniciar
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Finanças Pessoais API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "title": "Finanças Pessoais API",
        "version": "0.1.0",
    }


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "message": "API de Finanças rodando!"
    }


@app.post(
    "/transactions",
    response_model=TransactionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_transaction(payload: TransactionCreate, db: Session = Depends(get_db)):
    new_transaction = Transaction(**payload.model_dump())
    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)
    return new_transaction


@app.get("/transactions", response_model=list[TransactionResponse])
def list_transactions(
    type: TransactionType | None = None, 
    category: str | None = None,
    month: int | None = None,
    year: int | None = None,
    db: Session = Depends(get_db),
):
    
    stmt = select(Transaction).order_by(Transaction.transaction_date.desc())
    if type is not None:
        stmt = stmt.where(Transaction.type == type)
    if category is not None:
        stmt = stmt.where(Transaction.category == category)
    if month is not None:
        stmt = stmt.where(extract("month", Transaction.transaction_date) == month)
    if year is not None:
        stmt = stmt.where(extract("year", Transaction.transaction_date) == year)
    return db.scalars(stmt).all()


@app.get("/transactions/summary", response_model=TransactionSummary)
def get_summary(
    month: int | None = None,
    year: int | None = None,
    db: Session = Depends(get_db),
):
    stmt = select(Transaction)
    if month is not None:
        stmt = stmt.where(extract("month", Transaction.transaction_date) == month)
    if year is not None:
        stmt = stmt.where(extract("year", Transaction.transaction_date) == year)
    
    transactions = db.scalars(stmt).all()
    
    total_deposit = sum(t.amount for t in transactions if t.type == TransactionType.DEPOSIT)
    total_expense = sum(t.amount for t in transactions if t.type == TransactionType.EXPENSE)
    balance = total_deposit - total_expense
    count = len(transactions)
    
    by_category: dict[str, float] = {}
    for t in transactions:
        if t.type == TransactionType.EXPENSE:
            by_category[t.category] = round(by_category.get(t.category, 0) + t.amount, 2)    
    
    return TransactionSummary(
        total_deposit=total_deposit,
        total_expense=total_expense,
        balance=balance,
        count=count,
        by_category=by_category,
    )


@app.get("/transactions/{transaction_id}", response_model=TransactionResponse)
def get_transaction(transaction_id: int, db: Session = Depends(get_db)):
    stmt = select(Transaction).where(Transaction.id == transaction_id)
    transaction = db.execute(stmt).scalars().first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transação não encontrada")
    return transaction

@app.delete("/transactions/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(transaction_id: int, db: Session = Depends(get_db)):
    stmt = select(Transaction).where(Transaction.id == transaction_id)
    transaction = db.execute(stmt).scalars().first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transação não encontrada")
    db.delete(transaction)
    db.commit()
    
@app.put("/transactions/{transaction_id}", response_model=TransactionResponse)
def update_transaction(transaction_id: int, payload: TransactionCreate, db: Session = Depends(get_db)):
    stmt = select(Transaction).where(Transaction.id == transaction_id)
    transaction = db.execute(stmt).scalars().first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transação não encontrada")
    
    for field, value in payload.model_dump().items():
        setattr(transaction, field, value)
    
    db.commit()
    db.refresh(transaction)
    return transaction