// prisma/seed.js: preenche categorias e serviços de exemplo (pode rodar várias vezes).
// Rode com: npm run seed
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const categorias = ['Lazer', 'Culinária', 'Estética', 'Entretenimento'];

const servicos = [
  { nome: 'Massagem relaxante', duracaoMin: 60, preco: 180, categoria: 'Estética' },
  { nome: 'Day use no spa', duracaoMin: 240, preco: 320, categoria: 'Estética' },
  { nome: 'Jantar à beira-mar', duracaoMin: 120, preco: 280, categoria: 'Culinária' },
  { nome: 'Café da manhã na varanda', duracaoMin: 60, preco: 95, categoria: 'Culinária' },
  { nome: 'Aula de stand-up paddle', duracaoMin: 90, preco: 150, categoria: 'Lazer' },
  { nome: 'Quadra de beach tennis', duracaoMin: 60, preco: 80, categoria: 'Lazer' },
  { nome: 'Passeio de barco', duracaoMin: 180, preco: 350, categoria: 'Entretenimento' },
  { nome: 'Trilha ecológica guiada', duracaoMin: 135, preco: 120, categoria: 'Entretenimento' },
];

// acha a categoria sem diferenciar maiúscula de minúscula (ou cria)
async function garantirCategoria(nome) {
  const existente = await prisma.categoria.findFirst({
    where: { nome: { equals: nome, mode: 'insensitive' } },
  });
  return existente ?? prisma.categoria.create({ data: { nome } });
}

const ids = {};
for (const nome of categorias) {
  ids[nome] = (await garantirCategoria(nome)).id;
}

for (const { categoria, ...dados } of servicos) {
  const existe = await prisma.servico.findFirst({ where: { nome: dados.nome } });
  if (!existe) {
    await prisma.servico.create({ data: { ...dados, categoriaId: ids[categoria] } });
  }
}

console.log('Categorias:', categorias.join(', '));
console.log('Serviços de exemplo conferidos:', servicos.length);
await prisma.$disconnect();
