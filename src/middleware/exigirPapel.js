// middlewares/exigirPapel.js: barra quem está logado mas não tem permissão (403).
// Sempre depois do autenticar: router.post('/', autenticar, exigirPapel('admin', 'recepcionista'), criar)
import { ErroApi } from '../erros.js';

export function exigirPapel(...papeis) {
  return (req, res, next) => {
    if (!papeis.includes(req.usuario?.papel)) {
      throw new ErroApi(403, 'Você não tem permissão para fazer isso');
    }
    next();
  };
}
