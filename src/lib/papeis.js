import jwt from 'jsonwebtoken';

function segredo() {
  const chave = process.env.JWT_SECRET;
  if (!chave) throw new Error('Defina JWT_SECRET no arquivo .env');
  return chave;
}

export function gerarToken(usuario) {
  return jwt.sign({ id: usuario.id, nome: usuario.nome }, segredo(), { expiresIn: '1d' });
}

export function lerToken(token) {
  return jwt.verify(token, segredo());
}