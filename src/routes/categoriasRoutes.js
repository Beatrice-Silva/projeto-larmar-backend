// Routes de categorias: listar (livre) e cadastrar (admin ou recepcionista).
import { Router } from 'express';
import { listar, criar } from '../controllers/categoriasController.js';
import { autenticar } from '../middlewares/autenticar.js';
import { exigirPapel } from '../middlewares/exigirPapel.js';

const router = Router();

router.get('/', listar);
router.post('/', autenticar, exigirPapel('admin', 'recepcionista'), criar);

export default router;
