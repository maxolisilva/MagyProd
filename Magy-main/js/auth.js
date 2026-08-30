// Gerenciamento de Sessão (Login)

// Salva quem está logado no localStorage
function setSession(type, username, tableNumber = null) {
  const session = { type, username, tableNumber };
  localStorage.setItem('magy-session', JSON.stringify(session));
}

// Retorna a sessão atual
function getSession() {
  const session = localStorage.getItem('magy-session');
  return session ? JSON.parse(session) : null;
}

// Faz logout e redireciona para a home
function logout() {
  localStorage.removeItem('magy-session');
  localStorage.removeItem('magy-client-cart');
  const pathParts = window.location.pathname.split('/');
  const magyIndex = pathParts.indexOf('Magy');
  if (magyIndex !== -1) {
    window.location.href = pathParts.slice(0, magyIndex + 1).join('/') + '/index.html';
  } else {
    window.location.href = '/index.html';
  }
}

// Verifica se está logado como Proprietário, se não, redireciona
function requireOwner() {
  const session = getSession();
  if (!session || session.type !== 'owner') {
    window.location.href = '/Magy/index.html';
  }
}

// Verifica se está logado como Cliente, se não, redireciona
function requireClient() {
  const session = getSession();
  if (!session || session.type !== 'client') {
    window.location.href = '/Magy/index.html';
  }
}
