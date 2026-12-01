// validacao/servicoValidacao.js: confere os dados antes de gravar no banco.
// Junta todos os problemas numa lista e responde 400 com todos eles de uma vez.
import { ErroApi } from '../erros.js';

export const STATUS_VALIDOS = ['ativo', 'inativo'];
const PRECO_MAXIMO = 99999999.99; // limite do campo Decimal(10, 2)

// parcial = true no PUT: só confere os campos que chegaram
export function validarServico(dados, parcial = false) {
  const erros = [];
  const veio = (campo) => dados[campo] !== undefined;

  if (!parcial || veio('nome')) {
    if (typeof dados.nome !== 'string' || dados.nome.trim() === '') {
      erros.push('nome é obrigatório e precisa ser um texto');
    }
  }
  if (!parcial || veio('duracaoMin')) {
    const d = dados.duracaoMin;
    if (!Number.isInteger(d) || d < 15 || d > 480 || d % 15 !== 0) {
      erros.push('duracaoMin é obrigatório: múltiplo de 15, entre 15 e 480 minutos');
    }
  }
  if (!parcial || veio('preco')) {
    const p = dados.preco;
    if (typeof p !== 'number' || !Number.isFinite(p) || p <= 0 || p > PRECO_MAXIMO) {
      erros.push('preco é obrigatório e precisa ser um número maior que zero');
    }
  }
  if (veio('status') && !STATUS_VALIDOS.includes(dados.status)) {
    erros.push(`status precisa ser: ${STATUS_VALIDOS.join(', ')}`);
  }
  if (!parcial || veio('categoriaId')) {
    if (!Number.isInteger(dados.categoriaId) || dados.categoriaId <= 0) {
      erros.push('categoriaId é obrigatório e precisa ser um número inteiro');
    }
  }
  if (erros.length > 0) {
    throw new ErroApi(400, 'Dados inválidos', erros);
  }
}

// Converte o :id da rota em número. Se não for um inteiro positivo, responde 400.
export function lerId(texto) {
  const id = Number(texto);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErroApi(400, 'O id precisa ser um número inteiro positivo');
  }
  return id;
}
