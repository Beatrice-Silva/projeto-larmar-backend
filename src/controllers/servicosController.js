// Controller: as regras de cada operação de servicos. Os dados vêm do banco (Prisma).
import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';
import { validarServico, lerId } from '../validacao/servicoValidacao.js';

const incluir = { categoria: true }

// GET /api/servicos

function paraResposta(servico){ 
  const { categoria, ...resto} = servico
  return{ ...resto, categoria: categoria.nome,} 
}

async function conferirCategoria(categoriaId) {
  if (categoriaId === undefined) return;
  const categoria = await prisma.categoria.findUnique({ where: { id: categoriaId } });
  if (!categoria) {
    throw new ErroApi(400, 'Dados inválidos', ['categoriaId não existe']);
  }
}

async function buscarOuFalhar(id) {
  const servico = await prisma.servico.findUnique({ where: { id }, include: incluir });
  if (!servico) {
    throw new ErroApi(404, 'Serviço não encontrado');
  }
  return servico;
}

export async function listar(req, res) {
  const where = {};
  if (req.query.categoria !== undefined) {
    const categoriaId = Number(req.query.categoria);
    if (!Number.isInteger(categoriaId) || categoriaId <= 0) {
      throw new ErroApi(400, 'Dados inválidos', ['categoria precisa ser o id de uma categoria']);
    }
    where.categoriaId = categoriaId;
  }
  const servicos = await prisma.servico.findMany({ where, include: incluir, orderBy: { id: 'asc' } });
  res.json(servicos.map(paraResposta));
}
export async function buscarPorId(req, res) {
  const servico = await buscarOuFalhar(lerId(req.params.id));
  res.json(paraResposta(servico));
}

// POST /api/servicos (exige login)
export async function criar(req, res) {
  const dados = req.body ?? {};
  validarServico(dados);
  await conferirCategoria(dados.categoriaId);
  const novo = await prisma.servico.create({
    data: {
      nome: dados.nome.trim(),
      duracaoMin: dados.duracaoMin,
      preco: dados.preco,
      status: dados.status, // se não veio, o banco usa "ativo"
      categoriaId: dados.categoriaId,
    },
    include: incluir,
  });
  res.status(201).json(paraResposta(novo));
}

// PUT /api/servicos/:id (exige login)
export async function atualizar(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  const dados = req.body ?? {};
  validarServico(dados, true);
  await conferirCategoria(dados.categoriaId);
  // campos que não chegaram ficam undefined, e o Prisma não os altera
  const atualizado = await prisma.servico.update({
    where: { id },
    data: {
      nome: dados.nome === undefined ? undefined : dados.nome.trim(),
      duracaoMin: dados.duracaoMin,
      preco: dados.preco,
      status: dados.status,
      categoriaId: dados.categoriaId,
    },
    include: incluir,
  });
  res.json(paraResposta(atualizado));
}

// DELETE /api/servicos/:id (exige login)
export async function excluir(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  await prisma.servico.delete({ where: { id } });
  res.status(204).send();
}
