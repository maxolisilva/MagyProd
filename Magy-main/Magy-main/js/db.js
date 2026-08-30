const API_URL = (window.location.protocol === 'file:')
  ? 'http://localhost:3000/api/data'
  : '/api/data';

// Função para garantir que os dados tenham a estrutura multi-tenant
function ensureMultiTenantData(db) {
  if (!db) return db;
  if (!db.users) db.users = [];
  if (!db.categories) db.categories = [];
  if (!db.items) db.items = [];
  if (!db.tables) db.tables = [];
  if (!db.orders) db.orders = [];

  const defaultOwner = db.users.length > 0 ? db.users[0].username : 'admin';

  // Migrar clientConfig da raiz para o primeiro usuário se aplicável
  if (db.clientConfig && db.users.length > 0 && !db.users[0].clientConfig) {
    db.users[0].clientConfig = { ...db.clientConfig };
  }

  db.categories.forEach(c => {
    if (!c.ownerUsername) c.ownerUsername = defaultOwner;
  });
  db.items.forEach(i => {
    if (!i.ownerUsername) i.ownerUsername = defaultOwner;
  });
  db.tables.forEach(t => {
    if (!t.ownerUsername) t.ownerUsername = defaultOwner;
  });
  db.orders.forEach(o => {
    if (!o.ownerUsername) o.ownerUsername = defaultOwner;
  });

  return db;
}

// Função para buscar dados do servidor
async function fetchDB() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    return ensureMultiTenantData(data);
  } catch (error) {
    console.error('Erro ao buscar dados:', error);
    return null;
  }
}

// Função para salvar dados no servidor
async function saveDB(data) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
  } catch (error) {
    console.error('Erro ao salvar dados:', error);
    return false;
  }
}

// Utilitário para gerenciar o tema
function initTheme() {
  const savedTheme = localStorage.getItem('magy-theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  const themeBtn = document.getElementById('btn-toggle-tema');
  if (themeBtn) {
    themeBtn.innerText = savedTheme === 'dark' ? 'Modo Claro' : 'Modo Escuro';
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('magy-theme', next);
      themeBtn.innerText = next === 'dark' ? 'Modo Claro' : 'Modo Escuro';
    });
  }
}

document.addEventListener('DOMContentLoaded', initTheme);

function setHeaderTitle(db) {
  const titleEl = document.getElementById('header-title');
  if (!titleEl) return;

  const session = (typeof getSession === 'function') ? getSession() : null;
  let businessName = 'Magy';

  if (session) {
    if (session.businessName) {
      businessName = session.businessName;
    } else if (session.type === 'owner' && db && db.users) {
      const user = db.users.find(u => u.username === session.username);
      if (user && user.businessName) businessName = user.businessName;
    } else if (session.type === 'client' && db && db.users) {
      if (session.ownerUsername) {
        const user = db.users.find(u => u.username === session.ownerUsername);
        if (user && user.businessName) businessName = user.businessName;
      }
    }
  }

  if (!titleEl.getAttribute('data-original-title')) {
    titleEl.setAttribute('data-original-title', titleEl.innerText);
  }
  const original = titleEl.getAttribute('data-original-title');
  titleEl.innerText = original.replace(/Magy/g, businessName);
}

