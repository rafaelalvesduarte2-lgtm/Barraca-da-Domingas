
import db from './database';

export async function inicializarBanco() {
  await db`
    CREATE TABLE IF NOT EXISTS produtos (
      id SERIAL PRIMARY KEY,
      nome TEXT NOT NULL,
      descricao TEXT,
      preco NUMERIC(10, 2) NOT NULL,
      ativo INTEGER NOT NULL DEFAULT 1
    )
  `;

  await db`
    CREATE TABLE IF NOT EXISTS pedidos (
      id SERIAL PRIMARY KEY,
      cliente_nome TEXT NOT NULL,
      endereco TEXT NOT NULL,
      forma_pagamento TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Recebido',
      total NUMERIC(10, 2) NOT NULL
    )
  `;

  console.log('Banco PostgreSQL e tabelas prontos!');
}
