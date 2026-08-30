const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Servir arquivos estáticos do frontend
const frontendPath = path.join(__dirname, '..');
app.use(express.static(frontendPath));

const dbPath = path.join(__dirname, 'database.json');

// Função para ler o banco de dados
const readDB = () => {
  if (!fs.existsSync(dbPath)) {
    return {
      users: [],
      clientConfig: null,
      categories: [],
      items: [],
      tables: [],
      orders: []
    };
  }
  const data = fs.readFileSync(dbPath, 'utf8');
  return JSON.parse(data);
};

// Função para salvar o banco de dados
const writeDB = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

// Rota GET para obter todos os dados
app.get('/api/data', (req, res) => {
  try {
    const data = readDB();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao ler banco de dados' });
  }
});

// Rota POST para atualizar todo o banco de dados
app.post('/api/data', (req, res) => {
  try {
    writeDB(req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao salvar banco de dados' });
  }
});

// Rota de fallback para a página inicial
app.get('/', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

