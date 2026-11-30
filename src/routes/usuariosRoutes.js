// Routes: liga cada endereço e método HTTP à função do controller.
import { Router } from 'express';
import { cadastrar, entrar } from '../controllers/usuariosController.js';

const router = Router();

router.post('/usuarios', cadastrar);
router.post('/login', entrar);

export default router;