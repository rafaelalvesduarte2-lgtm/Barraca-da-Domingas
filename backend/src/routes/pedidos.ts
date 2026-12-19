
import { Router } from 'express';
import db from '../database/database';

const router = Router();

const statusPermitidos = [
  'Recebido',
  'Em preparo',
  'Saiu para entrega',
  'Entregue',
  'Cancelado'
];

// Listar pedidos
router.get('/', async (req, res) => {
  try {
    const pedidos = await db`
      SELECT id, cliente_nome, endereco, forma_pagamento, status, total
      FROM pedidos
      ORDER BY id DESC
    `;

    res.json(pedidos);
  } catch (erro) {
    console.error('Erro ao listar pedidos:', erro);
    res.status(500).json({ mensagem: 'Erro ao listar pedidos.' });
  }
});

// Criar pedido
router.post('/', async (req, res) => {
  try {
    const {
      cliente_nome,
      endereco,
      forma_pagamento,
      total
    } = req.body;

    if (
      !cliente_nome ||
      !endereco ||
      !forma_pagamento ||
      total === undefined ||
      !Number.isFinite(Number(total)) ||
      Number(total) < 0
    ) {
      return res.status(400).json({
        mensagem: 'Cliente, endereço, forma de pagamento e total válido são obrigatórios.'
      });
    }

    const pedidos = await db`
      INSERT INTO pedidos (
        cliente_nome,
        endereco,
        forma_pagamento,
        total
      )
      VALUES (
        ${cliente_nome},
        ${endereco},
        ${forma_pagamento},
        ${Number(total)}
      )
      RETURNING id
    `;

    res.status(201).json({
      mensagem: 'Pedido criado com sucesso!',
      id: pedidos[0].id
    });
  } catch (erro) {
    console.error('Erro ao criar pedido:', erro);
    res.status(500).json({ mensagem: 'Erro ao criar pedido.' });
  }
});

// Atualizar status do pedido
router.patch('/:id/status', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ mensagem: 'ID inválido.' });
    }

    if (!statusPermitidos.includes(status)) {
      return res.status(400).json({ mensagem: 'Status inválido.' });
    }

    const pedidos = await db`
      UPDATE pedidos
      SET status = ${status}
      WHERE id = ${id}
      RETURNING id
    `;

    if (pedidos.length === 0) {
      return res.status(404).json({
        mensagem: 'Pedido não encontrado.'
      });
    }

    res.json({
      mensagem: 'Status do pedido atualizado com sucesso!'
    });
  } catch (erro) {
    console.error('Erro ao atualizar status:', erro);
    res.status(500).json({
      mensagem: 'Erro ao atualizar status do pedido.'
    });
  }
});

export default router;
