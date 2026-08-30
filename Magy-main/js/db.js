const API_URL = (window.location.protocol === 'file:')
  ? 'http://localhost:3000/api/data'
  : '/api/data';

// Função para buscar dados do servidor
async function fetchDB() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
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
  if (titleEl && db) {
    let ownerName = 'Magy';
    if (db.users && db.users.length > 0) {
      ownerName = db.users[0].businessName || 'Magy';
    }
    titleEl.innerText = titleEl.innerText.replace('Magy', ownerName);
  }
}
