// prisma/seed.js: preenche categorias e serviços de exemplo (pode rodar várias vezes).
// Rode com: npm run seed
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const categorias = ['lazer', 'culinária', 'estética', 'entretenimento'];

for (const nome of categorias) {
  await prisma.categoria.upsert({
    where: { nome },
    update: {},
    create: { nome },
  });
}


console.log('Categorias:', categorias.join(', '));
await prisma.$disconnect();
