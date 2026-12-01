// Controller de categorias (tabela de apoio): listar e cadastrar.
import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';

// GET /api/categorias
export async function listar(req, res) {
  const categorias = await prisma.categoria.findMany({ orderBy: { nome: 'asc' } });
  res.json(categorias);
}

// POST /api/categorias
export async function criar(req, res) {
  const { nome } = req.body ?? {};
  if (typeof nome !== 'string' || nome.trim() === '') {
    throw new ErroApi(400, 'Dados inválidos', ['nome é obrigatório e precisa ser um texto']);
  }
  const limpo = nome.trim();
  // "spa" e "Spa" contam como a mesma categoria
  const repetida = await prisma.categoria.findFirst({
    where: { nome: { equals: limpo, mode: 'insensitive' } },
  });
  if (repetida) {
    throw new ErroApi(409, 'Essa categoria já existe');
  }
  const nova = await prisma.categoria.create({ data: { nome: limpo } });
  res.status(201).json(nova);
}
