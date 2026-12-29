"""Configuração da conexão e das sessões com o banco de dados SQLite."""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

# Caminho do banco local: cria o arquivo financas.db na pasta backend.
# Em produção, bastaria trocar esta URL para um PostgreSQL ou MySQL.
DATABASE_URL = "sqlite:///./financas.db"

# Engine é a conexão base do SQLAlchemy com o banco.
# check_same_thread=False é exigido pelo SQLite porque o FastAPI pode atender requisições em threads diferentes.
engine =  create_engine (
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

# Fábrica de sessões: cada requisição HTTP abre sua própria sessão isolada.
# autocommit/autoflush=False garantem que só gravamos no banco quando chamarmos db.commit().
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


# Classe-mãe de todas as tabelas (Models). O SQLAlchemy usa ela para saber quais tabelas criar.
class Base(DeclarativeBase):
    pass


# Dependência injetada nas rotas via Depends(get_db): garante abrir e SEMPRE fechar a conexão.
def get_db():
    db = SessionLocal() # 1. Abre a conexão com o banco
    try:
        yield db # 2. Entrega o 'db' para a rota usar e PAUSA aqui
    finally:
        db.close() # 3. Quando a rota terminar (com sucesso ou erro), FECHA a conexão