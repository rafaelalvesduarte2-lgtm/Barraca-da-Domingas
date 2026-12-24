
import express from 'express';
import produtosRoutes from './routes/produtos';
import pedidosRoutes from './routes/pedidos';
import { inicializarBanco } from './database/init';

const app = express();

// Endereços autorizados a acessar a API
const origensPermitidas: string[] = [
  'http://localhost:5173',
  'http://localhost:5174'
];

if (process.env.FRONTEND_URL) {
  origensPermitidas.push(
    ...process.env.FRONTEND_URL.split(',').map(origem => origem.trim())
  );
}

// Permitir comunicação entre frontend e API
app.use((req, res, next) => {
  const origem = req.headers.origin;

  if (!origem || origensPermitidas.includes(origem)) {
    res.header('Access-Control-Allow-Origin', origem || '*');
  }

  res.header(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, PATCH, DELETE, OPTIONS'
  );
  res.header('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json());

app.use('/produtos', produtosRoutes);
app.use('/pedidos', pedidosRoutes);

app.get('/', (req, res) => {
  res.json({
    mensagem: 'API Barraca da Domingas funcionando!'
  });
});

const PORT = Number(process.env.PORT) || 3000;

// Inicializar o banco antes de iniciar o servidor
inicializarBanco()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  })
  .catch((erro) => {
    console.error('Erro ao inicializar o banco de dados:', erro);
    process.exit(1);
  });
