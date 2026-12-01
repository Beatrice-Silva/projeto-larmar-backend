// Controller de autenticação: cadastro, login e "quem sou eu".
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';
import { papelDoEmail } from '../lib/papeis.js';
import { validarCadastro, validarLogin } from '../validacao/usuarioValidacao.js';

// dados do usuário que podem sair na resposta (nunca o senhaHash)
const publico = {
  id: true,
  nome: true,
  email: true,
  criadoEm: true,
};

// POST /api/auth/cadastro
export async function cadastrar(req, res) {
  const dados = req.body ?? {};
  validarCadastro(dados);
  const email = dados.email.trim().toLowerCase();

  const existente = await prisma.usuario.findUnique({ where: { email } });
  if (existente) {
    throw new ErroApi(409, 'Este e-mail já está cadastrado');
  }
  // guarda só o "hash" da senha: não dá para voltar à senha original
  const senhaHash = await bcrypt.hash(dados.senha, 10);
  const usuario = await prisma.usuario.create({
    data: { nome: dados.nome.trim(), email, senhaHash },
    select: publico,
  });
  res.status(201).json({ ...usuario, papel: papelDoEmail(usuario.email) });
}

// POST /api/auth/login
export async function login(req, res) {
  const dados = req.body ?? {};
  validarLogin(dados);
  const email = dados.email.trim().toLowerCase();

  const usuario = await prisma.usuario.findUnique({ where: { email } });
  // mesma mensagem para e-mail ou senha errados: não revela qual dos dois errou
  if (!usuario || !(await bcrypt.compare(dados.senha, usuario.senhaHash))) {
    throw new ErroApi(401, 'E-mail ou senha inválidos');
  }
  const token = jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: '8h' },
  );
  res.json({
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      papel: papelDoEmail(usuario.email),
    },
  });
}

// GET /api/auth/me (precisa de token)
export async function eu(req, res) {
  const usuario = await prisma.usuario.findUnique({ where: { id: req.usuario.id }, select: publico });
  if (!usuario) {
    throw new ErroApi(401, 'Token ausente ou inválido');
  }
  res.json({ ...usuario, papel: papelDoEmail(usuario.email) });
}
