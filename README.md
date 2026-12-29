# 💰 Finanças Pessoais — Fullstack (Python + Next.js)

Aplicação fullstack de controle de finanças pessoais construída para praticar desenvolvimento backend em **Python (FastAPI + SQLAlchemy)** e recursos modernos de **Next.js (App Router)**.

---

## ✨ Funcionalidades

- Cadastro, listagem, atualização e exclusão de transações financeiras (entradas e saídas)
- Persistência em banco de dados relacional (**SQLite** via **SQLAlchemy 2.0**)
- Dashboard com cálculo automático de **Entradas**, **Saídas**, **Saldo** e **Gastos por Categoria**
- Filtros por **mês**, **ano** e **tipo** sincronizados na URL (`searchParams`)
- Atualização automática da interface via **Server Actions** + `revalidatePath`
- Carregamento em **Streaming** com `<Suspense>` e tratamento de erro nativo (`error.tsx`)
- Documentação interativa da API gerada automaticamente em `/docs` (Swagger UI)

---

## 🛠️ Tecnologias Utilizadas

### Backend (`backend/`)
- **Python 3**
- **FastAPI** — framework web assíncrono para APIs REST
- **Pydantic v2** — validação e serialização de dados
- **SQLAlchemy 2.0** — ORM com tipagem moderna (`Mapped`, `mapped_column`, `select`)
- **SQLite** — banco de dados relacional local (`financas.db`)
- **Uvicorn** — servidor ASGI

### Frontend (`frontend/`)
- **Next.js 16 (App Router)** — Server Components, Server Actions, Streaming (`<Suspense>`) e Cache Components
- **React 19** — `useTransition`, `useRef`, `useState`
- **TypeScript** — tipagem alinhada aos schemas do backend
- **Tailwind CSS v4** — estilização responsiva

---

## 📁 Estrutura do Projeto

```text
projeto-fullstack/
├── backend/
│   ├── database.py          # Conexão SQLite, SessionLocal, Base e get_db()
│   ├── model.py             # Model ORM da tabela transactions
│   ├── schemas.py           # Schemas Pydantic (entrada, saída e resumo)
│   ├── main.py              # App FastAPI, CORS e rotas da API
│   └── requirements.txt     # Dependências Python
└── frontend/
    └── src/
        ├── app/
        │   ├── actions.ts   # Server Actions ("use server") de criação e exclusão
        │   ├── error.tsx    # Error Boundary nativo do App Router
        │   └── page.tsx     # Dashboard (Server Component + Suspense + searchParams)
        ├── components/
        │   ├── DeleteButton.tsx
        │   ├── TransactionFilters.tsx
        │   └── TransactionForm.tsx
        ├── lib/
        │   ├── api.ts       # Camada HTTP de comunicação com o FastAPI
        │   └── format.ts    # Formatação de moeda (BRL) e data (DD/MM/YYYY)
        └── types/
            └── transactions.ts
```

---

## 🔌 Endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/` | Informações básicas e versão da API |
| `GET` | `/health` | Health check do servidor |
| `POST` | `/transactions` | Cria uma nova transação (`deposit` ou `expense`) |
| `GET` | `/transactions` | Lista transações (filtros opcionais: `type`, `category`, `month`, `year`) |
| `GET` | `/transactions/summary` | Retorna entradas, saídas, saldo, total e gastos por categoria (`month`, `year`) |
| `GET` | `/transactions/{id}` | Busca uma transação específica por ID |
| `PUT` | `/transactions/{id}` | Atualiza os dados de uma transação existente |
| `DELETE` | `/transactions/{id}` | Exclui uma transação por ID |

---

## 🚀 Como Rodar Localmente

### Pré-requisitos
- **Python 3.11+**
- **Node.js 20+** e **npm**

### 1. Subir o Backend (Python / FastAPI)

Abra um terminal na pasta `backend/`:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

- API disponível em: `http://127.0.0.1:8000`
- Documentação Swagger: `http://127.0.0.1:8000/docs`

> O arquivo do banco `financas.db` é criado automaticamente ao iniciar o servidor pela primeira vez.

### 2. Subir o Frontend (Next.js)

Com o backend rodando, abra um **segundo terminal** na pasta `frontend/`:

```powershell
cd frontend
npm install
```

Crie o arquivo `frontend/.env.local` com:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Inicie o servidor de desenvolvimento:

```powershell
npm run dev
```

- Aplicação disponível em: `http://localhost:3000`

---

## 🧠 Principais Conceitos Praticados

- Isolamento de dependências em Python com ambiente virtual (`.venv`)
- Separação entre **Models** (banco de dados) e **Schemas/DTOs** (contrato HTTP)
- Injeção de dependências com `Depends` e geradores (`try / yield / finally`)
- Configuração de **CORS** para integração entre portas distintas
- Arquitetura **Server Components vs. Client Components** no Next.js App Router
- Mutações sem estado manual duplicado usando **Server Actions** + `revalidatePath`
- Estado de filtros na URL (`searchParams`) e **Streaming** com `<Suspense>`
