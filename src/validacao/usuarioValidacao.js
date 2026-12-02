// validacao/usuarioValidacao.js: 
// confere os dados de cadastro e de login.

import { ErroApi } from '../erros.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const texto = (valor) => typeof valor === 'string' && valor.trim() !== '';

export function validarCadastro(dados) {
  const erros = [];
  if (!texto(dados.nome)) erros.push('nome é obrigatório');
  if (!texto(dados.email) || !EMAIL.test(dados.email.trim())) erros.push('email precisa ser um e-mail válido');
  
  // o bcrypt só usa os 72 primeiros caracteres da senha
  if (typeof dados.senha !== 'string' || dados.senha.length < 6 || dados.senha.length > 72) {
    erros.push('senha precisa ter de 6 a 72 caracteres');
  }
  if (erros.length > 0) throw new ErroApi(400, 'Dados inválidos', erros);
}

export function validarLogin(dados) {
  const erros = [];
  if (!texto(dados.email)) erros.push('email é obrigatório');
  if (typeof dados.senha !== 'string' || dados.senha === '') erros.push('senha é obrigatória');
  if (erros.length > 0) throw new ErroApi(400, 'Dados inválidos', erros);
}
