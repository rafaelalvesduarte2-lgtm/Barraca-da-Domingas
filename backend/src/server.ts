
import express from 'express';
import produtosRoutes from './routes/produtos';
import pedidosRoutes from './routes/pedidos';
import './database/init';
import './database/pedidos';

const app = express();

// Permitir comunicação entre o frontend e a API
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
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

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
