
import { useEffect, useState } from "react"
import './App.css';
const API_URL = import.meta.env.VITE_API_URL || "https://barraca-da-domingas-api.onrender.com"

function App() {
  const [tela, setTela] = useState("login")
  const [produtoSelecionado, setProdutoSelecionado] = useState(null)
  const [carrinho, setCarrinho] = useState([])
  const [formaPagamento, setFormaPagamento] = useState("")
  const [endereco, setEndereco] = useState("")

  const [nomeCliente, setNomeCliente] = useState("")
  const [pedidoId, setPedidoId] = useState(null)
  const [enviandoPedido, setEnviandoPedido] = useState(false)
  const [erroPedido, setErroPedido] = useState("")

  const [produtos, setProdutos] = useState([])
  const [pedidos, setPedidos] = useState([])
const [carregandoPedidos, setCarregandoPedidos] = useState(false)
const [erroPedidos, setErroPedidos] = useState("")
  const [carregandoProdutos, setCarregandoProdutos] = useState(true)
  const [erroProdutos, setErroProdutos] = useState("")

  // Buscar produtos na API
  useEffect(() => {
    async function carregarProdutos() {
      try {
        setCarregandoProdutos(true)
        setErroProdutos("")

        const resposta = await fetch(`${API_URL}/produtos`)

        if (!resposta.ok) {
          throw new Error("Não foi possível carregar os produtos.")
        }

        const dados = await resposta.json()

        const produtosAtivos = dados
          .filter((produto) => Number(produto.ativo) === 1)
          .map((produto) => ({
            ...produto,
            preco: new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL"
            }).format(Number(produto.preco))
          }))

        setProdutos(produtosAtivos)
      } catch (erro) {
        console.error("Erro ao carregar produtos:", erro)
        setErroProdutos(
          "Não foi possível carregar o cardápio. Verifique se a API está funcionando."
        )
      } finally {
        setCarregandoProdutos(false)
      }
    }

    carregarProdutos()
  }, [])

  function entrar(event) {
    if (event) {
      event.preventDefault()
    }

    setTela("cardapio")
  }

  // Guardar o nome informado no cadastro
  function criarConta(event) {
    event.preventDefault()

    if (!nomeCliente.trim()) {
      return
    }

    setNomeCliente(nomeCliente.trim())
    setTela("login")
  }

  function abrirCriarConta(event) {
    if (event) {
      event.preventDefault()
    }

    setTela("criarConta")
  }

  function voltarLogin(event) {
    if (event) {
      event.preventDefault()
    }

    setTela("login")
  }

  function abrirDetalhes(produto) {
    setProdutoSelecionado(produto)
    setTela("detalhes")
  }

  function voltarCardapio(event) {
    if (event) {
      event.preventDefault()
    }

    setTela("cardapio")
    setProdutoSelecionado(null)
  }

  function adicionarAoCarrinho() {
    if (!produtoSelecionado) {
      return
    }

    const produtoExistente = carrinho.find(
      (produto) => produto.id === produtoSelecionado.id
    )

    if (produtoExistente) {
      setCarrinho(
        carrinho.map((produto) =>
          produto.id === produtoSelecionado.id
            ? {
                ...produto,
                quantidade: (produto.quantidade || 1) + 1
              }
            : produto
        )
      )
    } else {
      setCarrinho([
        ...carrinho,
        {
          ...produtoSelecionado,
          quantidade: 1
        }
      ])
    }

    setTela("cardapio")
    setProdutoSelecionado(null)
  }

  function removerDoCarrinho(idProduto) {
    setCarrinho(
      carrinho.filter((produto) => produto.id !== idProduto)
    )
  }

  function aumentarQuantidade(idProduto) {
    setCarrinho(
      carrinho.map((produto) =>
        produto.id === idProduto
          ? {
              ...produto,
              quantidade: (produto.quantidade || 1) + 1
            }
          : produto
      )
    )
  }

  function diminuirQuantidade(idProduto) {
    setCarrinho(
      carrinho
        .map((produto) =>
          produto.id === idProduto
            ? {
                ...produto,
                quantidade: (produto.quantidade || 1) - 1
              }
            : produto
        )
        .filter((produto) => produto.quantidade > 0)
    )
  }

  function abrirCarrinho(event) {
    if (event) {
      event.preventDefault()
    }

    setTela("carrinho")
  }
    async function abrirMeusPedidos(event) {
    if (event) {
      event.preventDefault()
    }

    try {
      setCarregandoPedidos(true)
      setErroPedidos("")

      const resposta = await fetch(`${API_URL}/pedidos`)

      if (!resposta.ok) {
        throw new Error("Não foi possível carregar os pedidos.")
      }

      const dados = await resposta.json()
      setPedidos(dados)
      setTela("pedidos")
    } catch (erro) {
      setErroPedidos(erro.message)
    } finally {
      setCarregandoPedidos(false)
    }
  }

  function finalizarPedido() {
    setErroPedido("")
    setTela("finalizacao")
  }

  function converterPreco(preco) {
    return Number(
      String(preco)
        .replace(/[^\d,]/g, "")
        .replace(",", ".")
    )
  }

  function calcularTotal() {
    return carrinho.reduce((total, produto) => {
      const valor = converterPreco(produto.preco)
      const quantidade = produto.quantidade || 1

      return total + valor * quantidade
    }, 0)
  }

  function quantidadeTotal() {
    return carrinho.reduce(
      (total, produto) => total + (produto.quantidade || 1),
      0
    )
  }

  // Enviar pedido para a API
  async function confirmarPedido() {
    if (!nomeCliente.trim()) {
      setErroPedido("Não encontramos seu nome. Faça seu cadastro antes de confirmar o pedido.")
      return
    }

    if (!endereco.trim() || !formaPagamento || carrinho.length === 0) {
      setErroPedido("Preencha todos os dados para confirmar o pedido.")
      return
    }

    try {
      setEnviandoPedido(true)
      setErroPedido("")

      const dadosPedido = {
        cliente_nome: nomeCliente,
        endereco: endereco.trim(),
        forma_pagamento: formaPagamento,
        total: calcularTotal()
      }

      const resposta = await fetch(`${API_URL}/pedidos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(dadosPedido)
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem || "Não foi possível registrar o pedido."
        )
      }

      setPedidoId(dados.id)
      setCarrinho([])
      setEndereco("")
      setFormaPagamento("")
      setTela("pedidoConfirmado")
    } catch (erro) {
      console.error("Erro ao confirmar pedido:", erro)
      setErroPedido(
        erro.message || "Erro ao enviar o pedido. Verifique se a API está funcionando."
      )
    } finally {
      setEnviandoPedido(false)
    }
  }

  return (
    <div className="menu-page">

      {tela === "login" && (
        <main className="menu-content">

          <h1>Barraca da Domingas</h1>

          <h2>Seu pastel, do seu jeito!</h2>

          <h2>Bem-vindo!</h2>

          <p>Entre para fazer seu pedido.</p>

          <form onSubmit={entrar}>

            <label>Email:</label>

            <input
              type="email"
              placeholder="Digite seu Email"
            />

            <label>Senha:</label>

            <input
              type="password"
              placeholder="Digite sua senha"
            />

            <button type="submit">
              Entrar
            </button>

          </form>

          <a href="#">
            Esqueceu sua senha?
          </a>

          <p>
            Não possui conta?{" "}
            <a href="#" onClick={abrirCriarConta}>
              Criar conta
            </a>
          </p>

        </main>
      )}

      {tela === "criarConta" && (
        <main className="menu-content">

          <h1>Barraca da Domingas</h1>

          <h2>Criar conta</h2>

          <p>Preencha seus dados para criar sua conta.</p>

          <form onSubmit={criarConta}>

            <label>Nome:</label>

            <input
              type="text"
              placeholder="Digite seu nome"
              value={nomeCliente}
              onChange={(event) => setNomeCliente(event.target.value)}
              required
            />

            <label>Email:</label>

            <input
              type="email"
              placeholder="Digite seu email"
            />

            <label>Telefone:</label>

            <input
              type="tel"
              placeholder="Digite seu telefone"
            />

            <label>Senha:</label>

            <input
              type="password"
              placeholder="Digite sua senha"
            />

            <button type="submit">
              Criar conta
            </button>

          </form>

          <button onClick={voltarLogin}>
            ← Voltar para login
          </button>

        </main>
      )}

      {tela !== "login" && tela !== "criarConta" && (
        <header className="menu-header">

          <h1>Barraca da Domingas</h1>

          <nav>

            <a href="#" onClick={voltarCardapio}>
              Cardápio
            </a>

           <a href="#" onClick={abrirMeusPedidos}>
  Meus pedidos
</a>

            <a href="#" onClick={abrirCarrinho}>
              🛒 Carrinho ({quantidadeTotal()})
            </a>

          </nav>

        </header>
      )}

      {tela === "cardapio" && (
        <main className="menu-content">

          <h2>Cardápio</h2>

          <p>Escolha seus produtos</p>

          {carregandoProdutos && (
            <p>Carregando produtos...</p>
          )}

          {erroProdutos && (
            <p>{erroProdutos}</p>
          )}

          {!carregandoProdutos &&
            !erroProdutos &&
            produtos.length === 0 && (
              <p>Nenhum produto disponível no momento.</p>
            )}

          {!carregandoProdutos && !erroProdutos && (
            <div className="products">

              {produtos.map((produto) => (
                <div
                  className="product-card"
                  key={produto.id}
                >

                  <div className="product-image">
                    Imagem
                  </div>

                  <h3>{produto.nome}</h3>

                  <p>{produto.descricao}</p>

                  <strong>{produto.preco}</strong>

                  <button
                    onClick={() => abrirDetalhes(produto)}
                  >
                    Ver detalhes
                  </button>

                </div>
              ))}

            </div>
          )}

        </main>
      )}

      {tela === "detalhes" && produtoSelecionado && (
        <main className="menu-content">

          <button onClick={voltarCardapio}>
            ← Voltar ao cardápio
          </button>

          <div className="product-detail">

            <div className="product-detail-image">
              Imagem do produto
            </div>

            <div className="product-detail-info">

              <h2>{produtoSelecionado.nome}</h2>

              <p>{produtoSelecionado.descricao}</p>

              <strong className="product-detail-price">
                {produtoSelecionado.preco}
              </strong>

              <button
                className="add-cart-button"
                onClick={adicionarAoCarrinho}
              >
                Adicionar ao carrinho
              </button>

            </div>

          </div>

        </main>
      )}

      {tela === "carrinho" && (
        <main className="menu-content">

          <button onClick={voltarCardapio}>
            ← Voltar ao cardápio
          </button>

          <h2>Meu Carrinho</h2>

          <p>Confira os produtos adicionados</p>

          {carrinho.length === 0 ? (

            <p>Seu carrinho está vazio.</p>

          ) : (

            <div>

              {carrinho.map((produto) => {

                const valor = converterPreco(produto.preco)
                const quantidade = produto.quantidade || 1
                const subtotal = valor * quantidade

                return (
                  <div
                    key={produto.id}
                    className="product-card"
                    style={{ marginBottom: "20px" }}
                  >

                    <h3>{produto.nome}</h3>

                    <p>{produto.descricao}</p>

                    <strong>{produto.preco}</strong>

                    <p>
                      Quantidade:
                    </p>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        marginBottom: "10px"
                      }}
                    >

                      <button
                        onClick={() => diminuirQuantidade(produto.id)}
                      >
                        −
                      </button>

                      <strong>{quantidade}</strong>

                      <button
                        onClick={() => aumentarQuantidade(produto.id)}
                      >
                        +
                      </button>

                    </div>

                    <p>
                      Subtotal:{" "}
                      <strong>
                        R$ {subtotal.toFixed(2).replace(".", ",")}
                      </strong>
                    </p>

                    <button
                      onClick={() => removerDoCarrinho(produto.id)}
                    >
                      Remover
                    </button>

                  </div>
                )
              })}

              <div style={{ marginTop: "30px" }}>

                <h3>
                  Total: R$ {calcularTotal().toFixed(2).replace(".", ",")}
                </h3>

                <button
                  onClick={finalizarPedido}
                  disabled={carrinho.length === 0}
                >
                  Finalizar pedido
                </button>

              </div>

            </div>
          )}

        </main>
      )}
      {tela === "pedidos" && (
        <main className="menu-content">

          <button onClick={voltarCardapio}>
            ← Voltar ao cardápio
          </button>

          <h2>Meus pedidos</h2>

          {carregandoPedidos && (
            <p>Carregando pedidos...</p>
          )}

          {erroPedidos && (
            <p style={{ color: "red" }}>{erroPedidos}</p>
          )}

          {!carregandoPedidos && !erroPedidos && (
            <>
              {pedidos.filter(
                (pedido) =>
                  pedido.cliente_nome?.toLowerCase() === nomeCliente.toLowerCase()
              ).length === 0 ? (

                <p>Você ainda não possui pedidos.</p>

              ) : (

                pedidos
                  .filter(
                    (pedido) =>
                      pedido.cliente_nome?.toLowerCase() === nomeCliente.toLowerCase()
                  )
                  .map((pedido) => (
                    <div
                      key={pedido.id}
                      className="product-card"
                      style={{ marginBottom: "20px" }}
                    >
                      <h3>Pedido nº {pedido.id}</h3>
                      <p>Endereço: {pedido.endereco}</p>
                      <p>Pagamento: {pedido.forma_pagamento}</p>
                      <p>Status: <strong>{pedido.status}</strong></p>
                      <p>
                        Total: R$ {Number(pedido.total).toFixed(2).replace(".", ",")}
                      </p>
                    </div>
                  ))

              )}
            </>
          )}

        </main>
      )}
      {tela === "finalizacao" && (
        <main className="menu-content">

          <button onClick={abrirCarrinho}>
            ← Voltar ao carrinho
          </button>

          <h2>Finalizar Pedido</h2>

          <p>Confira os dados do seu pedido antes de confirmar.</p>

          <h3>Cliente: {nomeCliente || "Nome não informado"}</h3>

          <h3>Resumo do pedido</h3>

          {carrinho.map((produto) => {

            const valor = converterPreco(produto.preco)
            const quantidade = produto.quantidade || 1
            const subtotal = valor * quantidade

            return (
              <div
                key={produto.id}
                className="product-card"
                style={{ marginBottom: "15px" }}
              >

                <h3>{produto.nome}</h3>

                <p>
                  Quantidade: {quantidade}
                </p>

                <p>
                  Subtotal: R$ {subtotal.toFixed(2).replace(".", ",")}
                </p>

              </div>
            )
          })}

          <h3>
            Total: R$ {calcularTotal().toFixed(2).replace(".", ",")}
          </h3>

          <div style={{ marginTop: "30px" }}>

            <h3>Endereço de entrega</h3>

            <input
              type="text"
              placeholder="Digite seu endereço"
              value={endereco}
              onChange={(event) => setEndereco(event.target.value)}
            />

          </div>

          <div style={{ marginTop: "20px" }}>

            <h3>Forma de pagamento</h3>

            <select
              value={formaPagamento}
              onChange={(event) => setFormaPagamento(event.target.value)}
            >

              <option value="">
                Selecione uma forma de pagamento
              </option>

              <option value="Pix">
                Pix
              </option>

              <option value="Dinheiro">
                Dinheiro
              </option>

              <option value="Cartão">
                Cartão
              </option>

            </select>

          </div>

          {erroPedido && (
            <p style={{ color: "red", marginTop: "20px" }}>
              {erroPedido}
            </p>
          )}

          <button
            style={{ marginTop: "30px" }}
            onClick={confirmarPedido}
            disabled={
              !nomeCliente.trim() ||
              !endereco.trim() ||
              !formaPagamento ||
              carrinho.length === 0 ||
              enviandoPedido
            }
          >
            {enviandoPedido ? "Enviando pedido..." : "Confirmar pedido"}
          </button>

        </main>
      )}

      {tela === "pedidoConfirmado" && (
        <main className="menu-content">

          <h2>Pedido confirmado!</h2>

          <p>Seu pedido foi registrado com sucesso.</p>

          {pedidoId && (
            <p>
              Número do pedido: <strong>{pedidoId}</strong>
            </p>
          )}

          <p>
            Obrigado pela preferência, {nomeCliente}!
          </p>

          <button onClick={voltarCardapio}>
            Voltar ao cardápio
          </button>

        </main>
      )}

    </div>
  )
}

export default App
