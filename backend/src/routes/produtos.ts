
import { Router } from 'express';
import db from '../database/database';

const router = Router();

// Listar todos os produtos
router.get('/', async (req, res) => {
  try {
    const produtos = await db`
      SELECT id, nome, descricao, preco, ativo
      FROM produtos
      ORDER BY id
    `;

    res.json(produtos);
  } catch (erro) {
    console.error('Erro ao listar produtos:', erro);
    res.status(500).json({ mensagem: 'Erro ao listar produtos.' });
  }
});

// Consultar produto por ID
router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ mensagem: 'ID inválido.' });
    }

    const produtos = await db`
      SELECT id, nome, descricao, preco, ativo
      FROM produtos
      WHERE id = ${id}
    `;

    if (produtos.length === 0) {
      return res.status(404).json({
        mensagem: 'Produto não encontrado.'
      });
    }

    res.json(produtos[0]);
  } catch (erro) {
    console.error('Erro ao consultar produto:', erro);
    res.status(500).json({ mensagem: 'Erro ao consultar produto.' });
  }
});

// Cadastrar produto
router.post('/', async (req, res) => {
  try {
    const { nome, descricao, preco } = req.body;

    if (!nome || preco === undefined || !Number.isFinite(Number(preco))) {
      return res.status(400).json({
        mensagem: 'Nome e preço válido são obrigatórios.'
      });
    }

    const produtos = await db`
      INSERT INTO produtos (nome, descricao, preco)
      VALUES (${nome}, ${descricao || null}, ${Number(preco)})
      RETURNING id
    `;

    res.status(201).json({
      mensagem: 'Produto cadastrado com sucesso!',
      id: produtos[0].id
    });
  } catch (erro) {
    console.error('Erro ao cadastrar produto:', erro);
    res.status(500).json({ mensagem: 'Erro ao cadastrar produto.' });
  }
});

// Atualizar produto
router.put('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { nome, descricao, preco } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ mensagem: 'ID inválido.' });
    }

    if (!nome || preco === undefined || !Number.isFinite(Number(preco))) {
      return res.status(400).json({
        mensagem: 'Nome e preço válido são obrigatórios.'
      });
    }

    const produtos = await db`
      UPDATE produtos
      SET nome = ${nome},
          descricao = ${descricao || null},
          preco = ${Number(preco)}
      WHERE id = ${id}
      RETURNING id
    `;

    if (produtos.length === 0) {
      return res.status(404).json({
        mensagem: 'Produto não encontrado.'
      });
    }

    res.json({ mensagem: 'Produto atualizado com sucesso!' });
  } catch (erro) {
    console.error('Erro ao atualizar produto:', erro);
    res.status(500).json({ mensagem: 'Erro ao atualizar produto.' });
  }
});

// Desativar produto
router.patch('/:id/desativar', async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ mensagem: 'ID inválido.' });
    }

    const produtos = await db`
      UPDATE produtos
      SET ativo = 0
      WHERE id = ${id}
      RETURNING id
    `;

    if (produtos.length === 0) {
      return res.status(404).json({
        mensagem: 'Produto não encontrado.'
      });
    }

    res.json({ mensagem: 'Produto desativado com sucesso!' });
  } catch (erro) {
    console.error('Erro ao desativar produto:', erro);
    res.status(500).json({ mensagem: 'Erro ao desativar produto.' });
  }
});

// Ativar produto
router.patch('/:id/ativar', async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ mensagem: 'ID inválido.' });
    }

    const produtos = await db`
      UPDATE produtos
      SET ativo = 1
      WHERE id = ${id}
      RETURNING id
    `;

    if (produtos.length === 0) {
      return res.status(404).json({
        mensagem: 'Produto não encontrado.'
      });
    }

    res.json({ mensagem: 'Produto ativado com sucesso!' });
  } catch (erro) {
    console.error('Erro ao ativar produto:', erro);
    res.status(500).json({ mensagem: 'Erro ao ativar produto.' });
  }
});

export default router;
