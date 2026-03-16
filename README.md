# 🏊 Apanat Backend

API REST desenvolvida em Node.js para o gerenciamento da academia de natação Apanat. Responsável por autenticação, controle de usuários, aulas, check-ins e notificações.

---

## 🛠️ Tecnologias

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

- **Node.js** + **Express** — servidor e roteamento
- **PostgreSQL** hospedado na **NeonDB** — banco de dados em nuvem
- **JWT** — autenticação e controle de sessão
- **Bcrypt** — criptografia de senhas
- **Dotenv** — gerenciamento de variáveis de ambiente
- **Nodemon** — hot reload em desenvolvimento

---

## 📁 Estrutura de Pastas

```
apanat_backend/
├── src/
│   ├── config/
│   │   └── database.js          # Conexão com o PostgreSQL
│   ├── controllers/
│   │   ├── userControllers.js   # Lógica de usuários, aulas e check-ins
│   │   └── notificacoesController.js
│   ├── middlewares/
│   │   └── auth.js              # verificarToken e verificarAdmin
│   └── routes/
│       ├── userRoutes.js
│       └── notificacoes.routes.js
├── server.js
├── .env
└── package.json
```

---

## ⚙️ Instalação e Como Rodar

### Pré-requisitos
- Node.js v18+
- Conta na [NeonDB](https://neon.tech) com banco PostgreSQL criado

### 1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/apanat_backend.git
cd apanat_backend
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure as variáveis de ambiente
Crie um arquivo `.env` na raiz do projeto:
```env
DATABASE_URL=sua_connection_string_do_neondb
JWT_SECRET=sua_chave_secreta
PORT=3000
```

### 4. Rode o servidor
```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

O servidor estará disponível em `http://localhost:3000`.

---

## 🗄️ Banco de Dados

### Tabela `users`
```sql
CREATE TABLE users (
  id        SERIAL PRIMARY KEY,
  usuario   VARCHAR(100) NOT NULL,
  email     VARCHAR(150) UNIQUE NOT NULL,
  senha     TEXT NOT NULL,
  telefone  VARCHAR(20),
  foto      TEXT,
  role      VARCHAR(20) DEFAULT 'user',
  criado_em TIMESTAMP DEFAULT NOW()
);
```

### Tabela `aulas`
```sql
CREATE TABLE aulas (
  id             SERIAL PRIMARY KEY,
  dia_semana     VARCHAR(20),
  horario        VARCHAR(10),
  titulo         TEXT,
  nome_professor VARCHAR(100),
  vagas          INTEGER
);
```

### Tabela `checkins`
```sql
CREATE TABLE checkins (
  id         SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES users(id),
  aula       TEXT,
  aula_id    INTEGER,
  professor  TEXT,
  horario    VARCHAR(10),
  criado_em  TIMESTAMP DEFAULT NOW()
);
```

### Tabela `notificacoes`
```sql
CREATE TABLE notificacoes (
  id             SERIAL PRIMARY KEY,
  nome_professor VARCHAR(100),
  descricao      TEXT,
  data           DATE,
  horario        VARCHAR(10)
);
```

---

## 📡 Rotas da API

### Autenticação
| Método | Rota | Proteção | Descrição |
|--------|------|----------|-----------|
| POST | `/api/users` | ❌ | Cadastro de usuário |
| POST | `/api/users/login` | ❌ | Login — retorna token JWT |

### Usuários
| Método | Rota | Proteção | Descrição |
|--------|------|----------|-----------|
| GET | `/api/users` | 🔒 Token | Lista todos os usuários |
| GET | `/api/users/perfil` | 🔒 Token | Retorna perfil do usuário logado |
| PUT | `/api/users/:id` | 🔒 Token | Atualiza perfil do usuário |
| GET | `/api/users/professores` | 🔒 Token | Lista usuários com role admin |

### Aulas
| Método | Rota | Proteção | Descrição |
|--------|------|----------|-----------|
| GET | `/api/users/aulas` | 🔒 Token | Lista todas as aulas |
| POST | `/api/users/criarAula` | 🔒 Admin | Cria nova aula |
| DELETE | `/api/users/aulas/:id` | 🔒 Admin | Deleta uma aula |

### Check-ins
| Método | Rota | Proteção | Descrição |
|--------|------|----------|-----------|
| POST | `/api/users/checkin` | 🔒 Token | Realiza check-in em uma aula |
| DELETE | `/api/users/checkin` | 🔒 Token | Cancela check-in |
| GET | `/api/users/checkin/hoje` | 🔒 Token | Verifica check-in do dia |
| GET | `/api/users/checkin/mes` | 🔒 Token | Total de check-ins no mês |
| GET | `/api/users/checkin/historico` | 🔒 Token | Histórico completo de check-ins |
| GET | `/api/users/totalaulas` | 🔒 Token | Total de aulas realizadas |

### Notificações
| Método | Rota | Proteção | Descrição |
|--------|------|----------|-----------|
| GET | `/api/notificacoes` | 🔒 Token | Lista todas as notificações |
| POST | `/api/notificacoes` | 🔒 Admin | Cria nova notificação |
| PUT | `/api/notificacoes/:id` | 🔒 Admin | Edita notificação |
| DELETE | `/api/notificacoes/:id` | 🔒 Admin | Deleta notificação |

---

## 🔐 Autenticação

Todas as rotas protegidas exigem o token JWT no header:

```
Authorization: Bearer <token>
```

Rotas marcadas com **Admin** exigem que o usuário tenha `role = 'admin'` no banco de dados.

---

## 👤 Autor

**Mikaell Godoy**  
Desenvolvedor Mobile  
godoyvitorio99@gmail.com · [LinkedIn](https://br.linkedin.com/in/mikaell-de-godoy-vitorio-ab64422b2)
