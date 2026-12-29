"""Ponto de entrada da API FastAPI: configura CORS, tabelas e todas as rotas HTTP."""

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

# Cria automaticamente as tabelas no financas.db caso ainda não existam.
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Finanças Pessoais API")

# Middleware de CORS: libera o navegador do frontend Next.js (porta 3000) a chamar esta API (porta 8000).
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Rota raiz: identificação básica da API e versão.
@app.get("/")
def root():
    return {
        "title": "Finanças Pessoais API",
        "version": "0.1.0",
    }


# Health check: usado para verificar rapidamente se o servidor está de pé.
@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "message": "API de Finanças rodando!"
    }


# Cria uma nova transação (HTTP 201 Created).
# Depends(get_db) injeta uma sessão limpa do banco e fecha automaticamente no fim da requisição.
@app.post(
    "/transactions",
    response_model=TransactionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_transaction(payload: TransactionCreate, db: Session = Depends(get_db)):
    # **payload.model_dump() transforma o schema validado em argumentos nomeados para o Model.
    new_transaction = Transaction(**payload.model_dump())
    db.add(new_transaction)      # Coloca na fila para inserção
    db.commit()                  # Grava de fato no arquivo SQLite
    db.refresh(new_transaction)  # Recarrega os campos gerados pelo banco (id e created_at)
    return new_transaction


# Lista transações ordenadas da mais recente para a mais antiga, com filtros opcionais via Query Params.
@app.get("/transactions", response_model=list[TransactionResponse])
def list_transactions(
    type: TransactionType | None = None, 
    category: str | None = None,
    month: int | None = None,
    year: int | None = None,
    db: Session = Depends(get_db),
):
    # Monta a consulta SQL dinamicamente, empilhando .where() só para os filtros preenchidos.
    stmt = select(Transaction).order_by(Transaction.transaction_date.desc())
    if type is not None:
        stmt = stmt.where(Transaction.type == type)
    if category is not None:
        stmt = stmt.where(Transaction.category == category)
    # extract() pede ao banco para extrair apenas o mês ou o ano da coluna transaction_date.
    if month is not None:
        stmt = stmt.where(extract("month", Transaction.transaction_date) == month)
    if year is not None:
        stmt = stmt.where(extract("year", Transaction.transaction_date) == year)
    return db.scalars(stmt).all()


# IMPORTANTE: esta rota fixa precisa ficar ANTES de /transactions/{transaction_id},
# senão o FastAPI tentaria interpretar a palavra "summary" como um ID numérico inteiro.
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
    
    # Soma entradas e saídas separadamente usando generator expressions.
    total_deposit = sum(t.amount for t in transactions if t.type == TransactionType.DEPOSIT)
    total_expense = sum(t.amount for t in transactions if t.type == TransactionType.EXPENSE)
    balance = total_deposit - total_expense
    count = len(transactions)
    
    # Agrupa somente as despesas por categoria para exibir onde o dinheiro está sendo gasto.
    by_category: dict[str, float] = {}
    for t in transactions:
        if t.type == TransactionType.EXPENSE:
            # .get(chave, 0) evita erro quando a categoria aparece pela primeira vez; round evita ruído de float.
            by_category[t.category] = round(by_category.get(t.category, 0) + t.amount, 2)    
    
    return TransactionSummary(
        total_deposit=total_deposit,
        total_expense=total_expense,
        balance=balance,
        count=count,
        by_category=by_category,
    )


# Busca uma única transação pelo ID; devolve 404 se não existir.
@app.get("/transactions/{transaction_id}", response_model=TransactionResponse)
def get_transaction(transaction_id: int, db: Session = Depends(get_db)):
    stmt = select(Transaction).where(Transaction.id == transaction_id)
    transaction = db.execute(stmt).scalars().first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transação não encontrada")
    return transaction


# Remove uma transação pelo ID (HTTP 204 No Content indica sucesso sem corpo de resposta).
@app.delete("/transactions/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(transaction_id: int, db: Session = Depends(get_db)):
    stmt = select(Transaction).where(Transaction.id == transaction_id)
    transaction = db.execute(stmt).scalars().first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transação não encontrada")
    db.delete(transaction)
    db.commit()
    

# Atualiza todos os campos de uma transação existente pelo ID.
@app.put("/transactions/{transaction_id}", response_model=TransactionResponse)
def update_transaction(transaction_id: int, payload: TransactionCreate, db: Session = Depends(get_db)):
    stmt = select(Transaction).where(Transaction.id == transaction_id)
    transaction = db.execute(stmt).scalars().first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transação não encontrada")
    
    # setattr atualiza dinamicamente cada atributo do objeto ORM com os novos valores do payload.
    for field, value in payload.model_dump().items():
        setattr(transaction, field, value)
    
    db.commit()
    db.refresh(transaction)
    return transaction