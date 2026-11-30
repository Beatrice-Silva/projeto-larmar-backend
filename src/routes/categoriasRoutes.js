// Routes de categorias: listar (livre) e cadastrar (exige login).
import { Router } from 'express';
import { listar, buscarPorId, criar, atualizar, excluir } from '../controllers/servicosController.js';
import { autenticar } from '../middleware/autenticar.js';

const router = Router();

router.get('/', listar);
router.get('/:id', buscarPorId);
router.post('/', autenticar, criar);
router.put('/:id', autenticar, atualizar);
router.delete('/:id', autenticar, excluir);

export default router;