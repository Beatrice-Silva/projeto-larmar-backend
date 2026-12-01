// middlewares/autenticar.js: barra quem não está logado (401).
import jwt from 'jsonwebtoken';
import { ErroApi } from '../erros.js';
import { papelDoEmail } from '../lib/papeis.js';

export function autenticar(req, res, next) {
  // o front manda: Authorization: Bearer <token>
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    throw new ErroApi(401, 'Token ausente ou inválido');
  }
  try {
    const dados = jwt.verify(token, process.env.JWT_SECRET);
    // o papel é conferido pelo e-mail a cada requisição: mudar o .env vale na hora
    req.usuario = {
      id: dados.id,
      nome: dados.nome,
      email: dados.email,
      papel: papelDoEmail(dados.email),
    };
  } catch {
    throw new ErroApi(401, 'Token ausente ou inválido');
  }
  next();
}
