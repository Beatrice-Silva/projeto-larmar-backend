import bcrypt from 'bcrypt';
import { prisma } from '../lib/prisma.js';
import { gerarToken } from '../lib/jwt.js';
import { ErroApi } from '../erros.js';
import { validarCadastro, validarLogin } from '../validacao/usuarioValidacao.js';


export async function cadastrar(req, res) {
  const dados = req.body ?? {};
  validarCadastro(dados);
  const email = dados.email.trim().toLowerCase();

  const existente = await prisma.usuario.findUnique({ where: { email } });
  if (existente) {
    throw new ErroApi(409, 'Este e-mail já está cadastrado');
  }
  const senhaHash = await bcrypt.hash(dados.senha, 10);
  const usuario = await prisma.usuario.create({
    data: { nome: dados.nome.trim(), email, senhaHash },
  });
  // nunca devolve o senhaHash
  res.status(201).json({ id: usuario.id, nome: usuario.nome, email: usuario.email });
}

// POST /api/login
export async function entrar(req, res) {
  const dados = req.body ?? {};
  validarLogin(dados);
  const email = dados.email.trim().toLowerCase();

  const usuario = await prisma.usuario.findUnique({ where: { email } });
  const confere = usuario ? await bcrypt.compare(dados.senha, usuario.senhaHash) : false;
  //mesma mensagem para e-mail errado e senha errada
  if (!confere) {
    throw new ErroApi(401, 'E-mail ou senha incorretos');
  }
  
  // o front guarda token e nome com entrar(token, nome)
  res.json({ token: gerarToken(usuario), nome: usuario.nome });
}
