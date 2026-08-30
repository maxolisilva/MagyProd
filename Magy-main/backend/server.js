const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Servir arquivos estáticos do frontend
const frontendPath = path.join(__dirname, '..');
app.use(express.static(frontendPath));

const dbPath = path.join(__dirname, 'database.json');

// Configuração MongoDB Atlas (se MONGO_URI for fornecida)
const MONGO_URI = process.env.MONGO_URI;
let magyCollection = null;

if (MONGO_URI) {
  const client = new MongoClient(MONGO_URI);
  client.connect()
    .then(() => {
      console.log('✅ Conectado com sucesso ao MongoDB Atlas!');
      const db = client.db('magy_db');
      magyCollection = db.collection('app_data');
    })
    .catch((err) => {
      console.error('❌ Erro ao conectar no MongoDB Atlas, usando arquivo local:', err.message);
    });
}

// Função padrão para dados vazios
const getDefaultData = () => ({
  users: [],
  clientConfig: null,
  categories: [],
  items: [],
  tables: [],
  orders: []
});

// Função para ler o banco de dados (MongoDB ou arquivo local)
const readDB = async () => {
  if (magyCollection) {
    try {
      const doc = await magyCollection.findOne({ _id: 'main_data' });
      if (doc) {
        const { _id, ...data } = doc;
        return data;
      }
      // Se a coleção ainda estiver vazia no MongoDB, inicializa com o database.json existente
      const initialData = fs.existsSync(dbPath) ? JSON.parse(fs.readFileSync(dbPath, 'utf8')) : getDefaultData();
      await magyCollection.updateOne({ _id: 'main_data' }, { $set: initialData }, { upsert: true });
      return initialData;
    } catch (err) {
      console.error('Erro ao ler do MongoDB:', err);
    }
  }

  // Fallback: Arquivo local
  if (!fs.existsSync(dbPath)) {
    return getDefaultData();
  }
  const data = fs.readFileSync(dbPath, 'utf8');
  return JSON.parse(data);
};

// Função para salvar o banco de dados (MongoDB e arquivo local)
const writeDB = async (data) => {
  if (magyCollection) {
    try {
      await magyCollection.updateOne(
        { _id: 'main_data' },
        { $set: data },
        { upsert: true }
      );
    } catch (err) {
      console.error('Erro ao salvar no MongoDB:', err);
    }
  }

  // Salva também localmente como redundância
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Erro ao salvar em disco:', err);
  }
};

// Rota GET para obter todos os dados
app.get('/api/data', async (req, res) => {
  try {
    const data = await readDB();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao ler banco de dados' });
  }
});

// Rota POST para atualizar todo o banco de dados
app.post('/api/data', async (req, res) => {
  try {
    await writeDB(req.body);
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

