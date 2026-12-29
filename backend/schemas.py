"""Schemas Pydantic: definem o formato e a validação do JSON que entra e sai da API."""

from datetime import date, datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field


# Enum limita o campo 'type' a apenas duas strings válidas (evita valores inválidos no JSON).
class TransactionType(str, Enum):
    DEPOSIT = "deposit"
    EXPENSE = "expense"
    
    
# Schema de ENTRADA (o que o cliente envia no POST/PUT).
# Não inclui 'id' nem 'created_at' porque quem gera esses campos é o banco de dados.
class TransactionCreate(BaseModel):
    title: str = Field(min_length=2, max_length=100)
    # gt=0 ("greater than 0") barra automaticamente valores negativos ou zerados com erro 422.
    amount: float = Field(gt=0, description="Valor deve ser maior que zero")
    type: TransactionType
    category: str = Field(min_length=2, max_length=50)
    transaction_date: date



# Schema de SAÍDA: herda todos os campos de TransactionCreate e adiciona o que o banco gerou.
class TransactionResponse(TransactionCreate):
    id: int
    created_at: datetime
    
    # Permite ao Pydantic ler atributos direto do objeto SQLAlchemy (ex: obj.id) em vez de exigir um dict.
    model_config = ConfigDict(from_attributes=True)


# Schema do resumo financeiro usado nos cards e na seção de gastos por categoria do dashboard.
class TransactionSummary(BaseModel):
    total_deposit: float
    total_expense: float
    balance: float
    count: int
    # Dicionário no formato {"Nome da Categoria": total_gasto}
    by_category: dict[str, float]