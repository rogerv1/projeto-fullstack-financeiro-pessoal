from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

DATABASE_URL = "sqlite:///./financas.db"

engine =  create_engine (
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal() # 1. Abre a conexão com o banco
    try:
        yield db # 2. Entrega o 'db' para a rota usar e PAUSA aqui
    finally:
        db.close() # 3. Quando a rota terminar (com sucesso ou erro), FECHA a conexão