// Ler é livre. Cadastrar, alterar e excluir: só admin e recepcionista.
import { Router } from 'express';
import {
  listar,
  buscarPorId,
  criar,
  atualizar,
  alterarStatus,
  excluir,
} from '../controllers/servicosController.js';
import { autenticar } from '../middlewares/autenticar.js';
import { exigirPapel } from '../middlewares/exigirPapel.js';

const router = Router();
const equipe = [autenticar, exigirPapel('admin', 'recepcionista')];

router.get('/', listar);
router.get('/:id', buscarPorId);
router.post('/', ...equipe, criar);
router.put('/:id', ...equipe, atualizar);
router.patch('/:id/status', ...equipe, alterarStatus);
router.delete('/:id', ...equipe, excluir);

export default router;
