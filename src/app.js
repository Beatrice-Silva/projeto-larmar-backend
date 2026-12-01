// app.js: monta a aplicação Express (middlewares e rotas).
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import categoriasRoutes from './routes/categoriasRoutes.js';
import servicosRoutes from './routes/servicosRoutes.js';
import { ErroApi } from './erros.js';

const app = express();

// CORS: só o endereço do front pode chamar a API pelo navegador.
// FRONT_URL no .env (vários endereços separados por vírgula: local, Codespaces, Vercel).
const origens = (process.env.FRONT_URL ?? 'http://localhost:3000').split(',').map((o) => o.trim());
app.use(cors({ origin: origens }));

// Permite receber JSON no corpo das requisições (req.body)
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', horario: new Date().toISOString() });
});

app.get('/', (req, res) => {
  res.json({
    nome: 'API Agendamento de Serviços',
    versao: '0.4.0',
    rotas: [
      'POST /api/auth/cadastro',
      'POST /api/auth/login',
      'GET /api/auth/me (login)',

      'GET /api/categorias',
      'POST /api/categorias (admin/recepcionista)',

      'GET /api/servicos?categoria=ID',
      'GET /api/servicos/:id',
      'POST /api/servicos (admin/recepcionista)',
      'PUT /api/servicos/:id (admin/recepcionista)',
      'PATCH /api/servicos/:id/status (admin/recepcionista)',
      'DELETE /api/servicos/:id (admin/recepcionista)',
    ],
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/servicos', servicosRoutes);

// Qualquer rota que não existe: 404 em JSON
app.use((req, res) => {
  res.status(404).json({ erro: `Rota ${req.method} ${req.path} não existe` });
});

// Tratamento de erros: sempre o último app.use. Todo erro sai no mesmo formato.
app.use((erro, req, res, next) => {
  // erros que nós mesmos lançamos com throw new ErroApi(...)
  if (erro instanceof ErroApi) {
    return res.status(erro.status).json({ erro: erro.message, detalhes: erro.detalhes });
  }
  // JSON mal escrito no corpo da requisição
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição' });
  }
  // Prisma: valor repetido num campo único (@unique)
  if (erro.code === 'P2002') {
    return res.status(409).json({ erro: 'Já existe um registro com esse valor' });
  }
  // erro técnico: vai para o log do servidor, e o usuário vê só uma mensagem genérica
  console.error(erro);
  res.status(500).json({ erro: 'Erro interno no servidor' });
});

export default app;
