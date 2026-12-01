// lib/papeis.js: perfis de acesso SEM mudar o banco.
// Quem é admin ou recepcionista fica no .env, por e-mail:
//   ADMIN_EMAILS="dona@larmar.com"
//   RECEPCIONISTA_EMAILS="ana@larmar.com,joao@larmar.com"
// Qualquer outro usuário cadastrado é "cliente".

function lerLista(nomeVariavel) {
  return (process.env[nomeVariavel] ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function papelDoEmail(email) {
  const e = String(email ?? '').trim().toLowerCase();
  if (lerLista('ADMIN_EMAILS').includes(e)) return 'admin';
  if (lerLista('RECEPCIONISTA_EMAILS').includes(e)) return 'recepcionista';
  return 'cliente';
}
