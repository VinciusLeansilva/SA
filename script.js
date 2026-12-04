const CHAVE_STORAGE = "stockcontrol_dados_v2";

const dadosPadrao = {
  tema: "escuro",
  usuarioLogado: null,
  totalEstoqueBase: 1248,
  itensBaixoEstoque: 23,

  produtos: [
    {
      id: 1,
      nome: "Tampa Móvel de Vidro da Lavadora Lumina",
      sku: "W11225557",
      preco: 287.99,
      estoque: 36,
      promocao: "Dia Preço",
      codBarras: "7891129255571",
      fornecedor: "EletroSul Indústria S.A.",
      plataforma: "Loja Virtual Central",
      categoria: "Componentes e Peças",
      local: "Matriz - A 21 Caixa 5 / Filial C22",
      breveDescricao: "Esta tampa é do tipo móvel superior, com acabamento seguro, indicada para a reposição e manutenção de lavadoras residenciais",
      descricaoCompleta: "- Marca: Lumina / EletroSul\n- Código: W11225557 (Substituído por W11393157)\n- Tipo: Tampa móvel superior\n- Material: Vidro temperado e acabamento plástico\n- Capacidade: 12kg / 13kg / 14kg\n- Cor: Borda cinza-escuro e vidro transparente\n- Conexão: Dispositivo de segurança mecânico para interrupção de ciclo",
      imagem: "https://placehold.co/220x220/e6e6e6/333333?text=Tampa+Movel"
    },
    {
      id: 2,
      nome: "Filtro Secadora Lumina",
      sku: "326043145",
      preco: 64.90,
      estoque: 18,
      promocao: "Padrão",
      codBarras: "7891129326043",
      fornecedor: "EletroSul Indústria S.A.",
      plataforma: "Loja Virtual Central",
      categoria: "Componentes e Peças",
      local: "Matriz - B 04 Caixa 2",
      breveDescricao: "Filtro coletor de fiapos original para secadoras de roupas.",
      descricaoCompleta: "- Marca: Lumina\n- Código: 326043145\n- Material: Tela sintética resistente",
      imagem: "https://placehold.co/220x220/e6e6e6/333333?text=Filtro+Secadora"
    },
    {
      id: 3,
      nome: "Válvula Lavadora Lumina",
      sku: "W11245250",
      preco: 49.99,
      estoque: 42,
      promocao: "Padrão",
      codBarras: "7891129112452",
      fornecedor: "EletroSul Indústria S.A.",
      plataforma: "Portal Vendas Online",
      categoria: "Componentes e Peças",
      local: "Matriz - A 12 Caixa 9",
      breveDescricao: "Válvula solenóide dupla de entrada de água 127V/220V.",
      descricaoCompleta: "- Marca: Lumina\n- Código: W11245250\n- Aplicação: Lavadoras automáticas",
      imagem: "https://placehold.co/220x220/e6e6e6/333333?text=Valvula+Lavadora"
    },
    {
      id: 4,
      nome: "Tampa Lumina Modelo L11",
      sku: "W10512610",
      preco: 239.90,
      estoque: 9,
      promocao: "Queima Estoque",
      codBarras: "7891129105126",
      fornecedor: "EletroSul Indústria S.A.",
      plataforma: "Loja Virtual Central",
      categoria: "Componentes e Peças",
      local: "Filial C22 - Corredor 3",
      breveDescricao: "Tampa superior articulada com vidro temperado para modelo L11.",
      descricaoCompleta: "- Marca: Lumina\n- Código: W10512610\n- Capacidade: 11kg",
      imagem: "https://placehold.co/220x220/e6e6e6/333333?text=Tampa+L11"
    }
  ],

  movimentacoes: [
    { dataHora: "20/05/2024 10:45", tipo: "Entrada", produto: "Teclado Mecânico RGB", quantidade: "+50 un.", usuario: "Administrador" },
    { dataHora: "20/05/2024 09:30", tipo: "Saída", produto: "Mouse Gamer Pro", quantidade: "-15 un.", usuario: "Administrador" },
    { dataHora: "20/05/2024 08:15", tipo: "Entrada", produto: "Monitor 24\" Full HD", quantidade: "+20 un.", usuario: "João Silva" },
    { dataHora: "19/05/2024 16:50", tipo: "Saída", produto: "Headset Bluetooth", quantidade: "-10 un.", usuario: "Maria Souza" },
    { dataHora: "19/05/2024 14:20", tipo: "Entrada", produto: "Cadeira Escritório Premium", quantidade: "+5 un.", usuario: "Administrador" }
  ],

  pedidos: [
    {
      id: 1,
      numeroPedido: "1385",
      numeroNota: "1351",
      cliente: "Comercial Aurora S.A.",
      codigoInterno: "10159",
      categoria: "Tampa de Máquina de lavar",
      quantidade: 15,
      localizacao: "A-01",
      entrada: "25/05/2026",
      dataPedido: "29/05/2026",
      dataEmissao: "09/06/2026",
      transportadora: "Transportadora Rápida",
      volumes: 1,
      statusSep: "Em separação",
      statusAtivo: "Ativo",
      itensNota: [
        { produto: "Tampa Móvel de Vidro da Lavadora Lumina", sku: "W11225557", quantidade: 10, transportadora: "Transportadora Rápida" }
      ]
    }
  ],

  usuarios: [
    { id: 1, nome: "Felipe", email: "Estoquista@gmail.com", telefone: "(11) 98888-1111", cargo: "Estoquista", senha: "123" },
    { id: 2, nome: "Vitor", email: "Assistente@gmail.com", telefone: "(11) 98888-2222", cargo: "Assistente", senha: "123" },
    { id: 3, nome: "Gustavo", email: "Gerente@gmail.com", telefone: "(11) 98888-3333", cargo: "Gerente", senha: "123" },
    { id: 4, nome: "João", email: "Supervisor@gmail.com", telefone: "(11) 98888-4444", cargo: "Supervisor", senha: "123" },
    { id: 5, nome: "Maria", email: "Vendedor@gmail.com", telefone: "(11) 98888-5555", cargo: "Vendedor", senha: "123" }
  ],

  historicoAtividades: [
    { nome: "Felipe", cargo: "Estoquista", logou: "14:23" },
    { nome: "Vitor", cargo: "Assistente", logou: "12:45" },
    { nome: "Gustavo", cargo: "Gerente", logou: "10:20" },
    { nome: "João", cargo: "Supervisor", logou: "09:06" },
    { nome: "Maria", cargo: "Vendedor", logou: "08:06" }
  ],

  categorias: [
    "Dispositivos e Wearables",
    "Periféricos e Acessórios",
    "Componentes e Peças",
    "Casa Inteligente",
    "Serviços especializados"
  ],

  chamadosSuporte: [
    { protocolo: "SUP-1024", assunto: "Dúvida sobre etiqueta de expedição", status: "Respondido", data: "08/06/2026" }
  ]
};

let banco = carregarBanco();
let telaAtual = "dashboard";
let subTelaCadastros = "novo-produto";
let produtoEmEdicaoId = null;
let imagemProdutoTemp = "";
let pedidoSelecionadoId = 1;
let usuarioSelecionadoId = null;

function carregarBanco() {
  try {
    const salvo = localStorage.getItem(CHAVE_STORAGE);
    if (salvo) {
      return JSON.parse(salvo);
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(dadosPadrao));
}

function salvarBanco() {
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(banco));
  } catch (e) {}
}

function mostrarAviso(texto) {
  const el = document.getElementById("aviso-sistema");
  el.textContent = texto;
  el.classList.remove("oculto");
  clearTimeout(window.tempoAviso);
  window.tempoAviso = setTimeout(() => {
    el.classList.add("oculto");
  }, 3000);
}

function formatarMoeda(valor) {
  return "R$" + Number(valor || 0).toFixed(2).replace(".", ",");
}

function dataHoraAtual() {
  const agora = new Date();
  const dia = String(agora.getDate()).padStart(2, "0");
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const ano = agora.getFullYear();
  const hora = String(agora.getHours()).padStart(2, "0");
  const min = String(agora.getMinutes()).padStart(2, "0");
  return `${dia}/${mes}/${ano} ${hora}:${min}`;
}

function horaAtual() {
  const agora = new Date();
  return String(agora.getHours()).padStart(2, "0") + ":" + String(agora.getMinutes()).padStart(2, "0");
}

function abrirModal(titulo, corpoHtml, botoesHtml) {
  const fundo = document.getElementById("modal-fundo");
  const conteudo = document.getElementById("modal-conteudo");
  conteudo.innerHTML = `
    <div class="modal-topo">
      <strong>${titulo}</strong>
      <button type="button" onclick="fecharModal()" style="background:none; border:none; color:#cccccc; font-size:18px; cursor:pointer;">X</button>
    </div>
    <div>${corpoHtml}</div>
    <div class="modal-botoes">${botoesHtml}</div>
  `;
  fundo.classList.remove("oculto");
}

function fecharModal() {
  document.getElementById("modal-fundo").classList.add("oculto");
}

function fecharModalSeClicarFora(event) {
  if (event.target.id === "modal-fundo") {
    fecharModal();
  }
}

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    fecharModal();
  }
});

function mostrarOcultarSenha(botao) {
  const campo = document.getElementById("input-senha");
  if (campo.type === "password") {
    campo.type = "text";
    if (botao) botao.textContent = "Ocultar";
  } else {
    campo.type = "password";
    if (botao) botao.textContent = "Mostrar";
  }
}

function acessoRapido(email, senha) {
  document.getElementById("input-email").value = email;
  document.getElementById("input-senha").value = senha;
  fazerLogin(new Event("submit"));
}

function abrirModalEsqueceuSenha() {
  abrirModal(
    "Recuperar Senha",
    `
      <p style="margin-bottom: 10px; font-size: 13px; color: #cccccc;">
        Informe seu email cadastrado para redefinir sua senha:
      </p>
      <input id="email-recuperacao" type="email" class="campo" placeholder="Digite seu email" />
    `,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar</button>
      <button type="button" class="btn-azul" onclick="enviarRecuperacaoSenha()">confirmar</button>
    `
  );
}

function enviarRecuperacaoSenha() {
  const email = document.getElementById("email-recuperacao").value.trim();
  if (!email) {
    mostrarAviso("Digite um email válido.");
    return;
  }
  fecharModal();
  mostrarAviso("Instruções de redefinição enviadas para " + email);
}

function fazerLogin(event) {
  event.preventDefault();
  const email = document.getElementById("input-email").value.trim();
  const senha = document.getElementById("input-senha").value.trim();

  let usuarioEncontrado = banco.usuarios.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.senha === senha
  );

  if (!usuarioEncontrado && email && senha) {
    const cargoInferido = email.toLowerCase().includes("assistente") ? "Assistente" : "Gerente";
    usuarioEncontrado = {
      id: Date.now(),
      nome: email.split("@")[0],
      email: email,
      cargo: cargoInferido,
      senha: senha
    };
  }

  if (!usuarioEncontrado) {
    mostrarAviso("Email ou senha inválidos.");
    return;
  }

  banco.usuarioLogado = usuarioEncontrado;
  banco.historicoAtividades.unshift({
    nome: usuarioEncontrado.nome,
    cargo: usuarioEncontrado.cargo,
    logou: horaAtual()
  });
  salvarBanco();

  iniciarInterfaceLogada();
}

function fazerLogout() {
  banco.usuarioLogado = null;
  salvarBanco();
  document.getElementById("sistema-wrapper").classList.add("oculto");
  document.getElementById("tela-login").classList.remove("oculto");
}

function iniciarInterfaceLogada() {
  document.getElementById("tela-login").classList.add("oculto");
  document.getElementById("sistema-wrapper").classList.remove("oculto");

  aplicarTema();

  const ehGerente = banco.usuarioLogado.cargo === "Gerente";
  document.getElementById("mobile-cargo").textContent = banco.usuarioLogado.cargo;

  const itensSomenteGerente = document.querySelectorAll(".somente-gerente");
  itensSomenteGerente.forEach((el) => {
    if (ehGerente) {
      el.classList.remove("oculto");
    } else {
      el.classList.add("oculto");
    }
  });

  abrirTela("dashboard");
}

function aplicarTema() {
  if (banco.tema === "claro") {
    document.body.classList.add("tema-claro");
  } else {
    document.body.classList.remove("tema-claro");
  }
}

function recolherSidebar() {
  document.getElementById("sidebar").classList.toggle("recolhida");
}

function alternarMenuMobile() {
  document.getElementById("sidebar").classList.toggle("aberta-mobile");
}

function abrirTela(nomeTela) {
  telaAtual = nomeTela;

  document.getElementById("sidebar").classList.remove("aberta-mobile");

  document.querySelectorAll(".item-menu").forEach((item) => item.classList.remove("ativo"));
  const itemAtivo = document.getElementById("nav-" + nomeTela);
  if (itemAtivo) {
    itemAtivo.classList.add("ativo");
  }

  if (nomeTela === "dashboard") renderizarDashboard();
  else if (nomeTela === "cadastros") renderizarCadastros();
  else if (nomeTela === "separacao") renderizarSeparacao();
  else if (nomeTela === "dados-nota") renderizarDadosNota();
  else if (nomeTela === "vendas") renderizarVendas();
  else if (nomeTela === "expedicao") renderizarExpedicao();
  else if (nomeTela === "suporte") renderizarSuporte();
  else if (nomeTela === "configuracoes") renderizarConfiguracoes();
  else if (nomeTela === "gerenciar-usuarios") renderizarGerenciarUsuarios();
  else if (nomeTela === "adicionar-usuario") renderizarAdicionarUsuario();
  else if (nomeTela === "historico-atividades") renderizarHistoricoAtividades();
  else if (nomeTela === "gerenciar-categorias") renderizarGerenciarCategorias();
  else if (nomeTela === "adicionar-categoria") renderizarAdicionarCategoria();
}

function renderizarDashboard() {
  const somaProdutos = banco.produtos.reduce((acc, p) => acc + Number(p.estoque || 0), 0);
  const totalExibido = banco.totalEstoqueBase + somaProdutos;
  const cargoUsuario = banco.usuarioLogado ? banco.usuarioLogado.cargo : "Gerente";

  const linhasTabela = banco.movimentacoes
    .map((m) => {
      const ehEntrada = m.tipo === "Entrada";
      const corTipo = ehEntrada ? "#2e7d32" : "#d32f2f";
      const seta = ehEntrada ? "↓" : "↑";
      return `
        <tr>
          <td>${m.dataHora}</td>
          <td style="color: ${corTipo}; font-weight: bold;">${seta} ${m.tipo}</td>
          <td>${m.produto}</td>
          <td>${m.quantidade}</td>
          <td>${m.usuario}</td>
        </tr>
      `;
    })
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <div class="dash-topo">
      <h1 style="font-size: 24px;">Bem vindo!</h1>

      <div class="dash-busca-perfil">
        <input id="busca-dash" type="text" class="campo" style="width: 240px;" placeholder="Pesquisar..." onkeyup="filtrarTabelaDashboard()" />
        <div class="tag-cargo">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          <span>${cargoUsuario}</span>
        </div>
      </div>
    </div>

    <div class="grid-cards-dash">
      <div class="card-branco-dash">
        <div class="card-branco-topo">
          <div class="icone-quadrado-azul">
            <svg width="24" height="24" fill="none" stroke="#1a73e8" stroke-width="2" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
          </div>
          <div>
            <div style="font-size: 14px; font-weight: bold;">Produtos em estoque</div>
            <div class="numero-grande-azul">${totalExibido.toLocaleString("pt-BR")}</div>
            <div style="font-size: 13px; color: #666666;">Total de itens disponíveis</div>
          </div>
        </div>
      </div>

      <div class="card-branco-dash">
        <div class="card-branco-topo">
          <div class="icone-quadrado-vermelho">!</div>
          <div>
            <div style="font-size: 14px; font-weight: bold;">Itens com baixo estoque</div>
            <div class="numero-grande-vermelho">${banco.itensBaixoEstoque}</div>
            <div style="font-size: 13px; color: #666666;">Precisam de atenção</div>
          </div>
        </div>
      </div>
    </div>

    <div class="caixa">
      <h2 style="font-size: 16px; margin-bottom: 12px;">Movimentações Recentes</h2>
      <div class="tabela-wrap">
        <table class="tabela" id="tabela-movimentacoes">
          <thead>
            <tr>
              <th>Data/Hora</th>
              <th>Tipo</th>
              <th>Produto</th>
              <th>Quantidade</th>
              <th>Usuário</th>
            </tr>
          </thead>
          <tbody>
            ${linhasTabela}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function filtrarTabelaDashboard() {
  const termo = document.getElementById("busca-dash").value.toLowerCase();
  const linhas = document.querySelectorAll("#tabela-movimentacoes tbody tr");
  linhas.forEach((tr) => {
    tr.style.display = tr.textContent.toLowerCase().includes(termo) ? "" : "none";
  });
}

function renderizarCadastros() {
  let conteudoSub = "";

  if (subTelaCadastros === "novo-produto") {
    conteudoSub = montarFormularioProduto();
  } else if (subTelaCadastros === "estoque") {
    conteudoSub = montarListaProdutosCadastrados();
  }

  document.getElementById("area-dinamica").innerHTML = `
    <div class="cad-barra-topo">
      <div class="cad-abas">
        <button type="button" class="btn-sub-cad ${subTelaCadastros === "novo-produto" ? "ativo-sub" : ""}" onclick="mudarSubCadastros('novo-produto')">
          Novo Produto
        </button>
        <button type="button" class="btn-sub-cad ${subTelaCadastros === "estoque" ? "ativo-sub" : ""}" onclick="mudarSubCadastros('estoque')">
          Estoque (${banco.produtos.length})
        </button>
      </div>

      <input id="busca-cadastros" type="text" class="campo" style="width: 240px;" placeholder="Pesquisar produto..." onkeyup="filtrarNoCadastros()" />
    </div>

    <div>
      ${conteudoSub}
    </div>
  `;
}

function mudarSubCadastros(sub) {
  subTelaCadastros = sub;
  if (sub === "novo-produto") {
    produtoEmEdicaoId = null;
    imagemProdutoTemp = "";
  }
  renderizarCadastros();
}

function filtrarNoCadastros() {
  const termo = document.getElementById("busca-cadastros").value.toLowerCase();
  if (subTelaCadastros !== "estoque") {
    subTelaCadastros = "estoque";
    renderizarCadastros();
    const campo = document.getElementById("busca-cadastros");
    campo.value = termo;
    campo.focus();
  }
  document.querySelectorAll(".item-filtravel-cad").forEach((el) => {
    el.style.display = el.textContent.toLowerCase().includes(termo) ? "" : "none";
  });
}

function montarFormularioProduto() {
  const prod = produtoEmEdicaoId
    ? banco.produtos.find((p) => p.id === produtoEmEdicaoId)
    : null;

  const nome = prod ? prod.nome : "";
  const sku = prod ? prod.sku : "";
  const preco = prod ? prod.preco : "";
  const estoque = prod ? prod.estoque : "";
  const promocao = prod ? prod.promocao : "";
  const codBarras = prod ? prod.codBarras : "";
  const fornecedor = prod ? prod.fornecedor : "";
  const plataforma = prod ? prod.plataforma : "";
  const local = prod ? prod.local : "";
  const breve = prod ? prod.breveDescricao : "";
  const completa = prod ? prod.descricaoCompleta : "";
  const img = imagemProdutoTemp || (prod ? prod.imagem : "https://placehold.co/220x220/2a2a2a/888888?text=Sem+Imagem");

  return `
    <div class="caixa">
      <div class="cad-cabecalho">
        <h2 style="font-size: 18px;">${prod ? "EDITAR PRODUTO" : "CADASTRO DE PRODUTOS"}</h2>
        ${prod ? `<button type="button" class="btn-borda-vermelha" onclick="abrirModalExcluirProduto(${prod.id})">Excluir Produto</button>` : ""}
      </div>

      <form onsubmit="salvarProdutoFormulario(event)">
        <div class="campo-grupo" style="margin-bottom: 18px;">
          <label>Nome do Produto</label>
          <input id="prod-nome" type="text" class="campo" required placeholder="Ex: Tampa Móvel de Vidro" value="${nome}" />
        </div>

        <div class="grid-form-produto">
          <div class="caixa-imagem-produto">
            <strong style="font-size: 13px;">Imagens</strong>
            <div class="preview-foto">
              <img id="img-preview-prod" src="${img}" alt="Produto" style="max-width: 100%; max-height: 155px;" />
            </div>
            <input type="file" id="input-foto-prod" accept="image/*" class="oculto" onchange="carregarFotoProduto(event)" />
            <button type="button" class="btn-cinza" style="width: 100%; font-size: 12px;" onclick="document.getElementById('input-foto-prod').click()">
              Selecionar Imagem
            </button>
          </div>

          <div>
            <div class="grid-campos-3">
              <div class="campo-grupo">
                <label>SKU:</label>
                <input id="prod-sku" type="text" class="campo" required placeholder="Código SKU" value="${sku}" />
              </div>
              <div class="campo-grupo">
                <label>Preço (R$):</label>
                <input id="prod-preco" type="number" step="0.01" class="campo" required placeholder="0,00" value="${preco}" />
              </div>
              <div class="campo-grupo">
                <label>Estoque (un.):</label>
                <input id="prod-estoque" type="number" class="campo" required placeholder="0" value="${estoque}" />
              </div>
            </div>

            <div class="grid-campos-3" style="margin-top: 14px;">
              <div class="campo-grupo">
                <label>Promoção:</label>
                <input id="prod-promocao" type="text" class="campo" placeholder="Ex: Padrão" value="${promocao}" />
              </div>
              <div class="campo-grupo">
                <label>Cód. Barras:</label>
                <input id="prod-barras" type="text" class="campo" placeholder="Código EAN" value="${codBarras}" />
              </div>
              <div class="campo-grupo">
                <label>Local no Estoque:</label>
                <input id="prod-local" type="text" class="campo" placeholder="Ex: Matriz - A 01" value="${local}" />
              </div>
            </div>

            <div class="grid-campos-3" style="margin-top: 14px;">
              <div class="campo-grupo">
                <label>Fornecedor:</label>
                <input id="prod-fornecedor" type="text" class="campo" placeholder="Nome do fornecedor" value="${fornecedor}" />
              </div>
              <div class="campo-grupo">
                <label>Plataforma:</label>
                <input id="prod-plataforma" type="text" class="campo" placeholder="Ex: Loja Virtual" value="${plataforma}" />
              </div>
            </div>
          </div>
        </div>

        <div class="grid-campos-2">
          <div class="campo-grupo">
            <label>Breve descrição:</label>
            <textarea id="prod-breve" class="campo" rows="6" placeholder="Resumo curto do produto...">${breve}</textarea>
          </div>

          <div class="campo-grupo">
            <label>Descrição do Produto:</label>
            <textarea id="prod-completa" class="campo" rows="6" placeholder="Especificações técnicas e detalhes...">${completa}</textarea>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
          <button type="submit" class="btn-azul">Salvar Produto</button>
        </div>
      </form>
    </div>
  `;
}

function carregarFotoProduto(event) {
  const arquivo = event.target.files[0];
  if (!arquivo) return;
  const leitor = new FileReader();
  leitor.onload = function (e) {
    imagemProdutoTemp = e.target.result;
    document.getElementById("img-preview-prod").src = imagemProdutoTemp;
  };
  leitor.readAsDataURL(arquivo);
}

function salvarProdutoFormulario(event) {
  if (event) event.preventDefault();

  const nome = document.getElementById("prod-nome").value.trim();
  const sku = document.getElementById("prod-sku").value.trim();
  const preco = parseFloat(document.getElementById("prod-preco").value) || 0;
  const estoque = parseInt(document.getElementById("prod-estoque").value) || 0;

  if (!nome || !sku) {
    mostrarAviso("Preencha pelo menos o Nome e o SKU do produto.");
    return;
  }

  const dadosProduto = {
    id: produtoEmEdicaoId || Date.now(),
    nome: nome,
    sku: sku,
    preco: preco,
    estoque: estoque,
    promocao: document.getElementById("prod-promocao").value.trim(),
    codBarras: document.getElementById("prod-barras").value.trim(),
    fornecedor: document.getElementById("prod-fornecedor").value.trim(),
    plataforma: document.getElementById("prod-plataforma").value.trim(),
    local: document.getElementById("prod-local").value.trim() || "Matriz - A 01",
    breveDescricao: document.getElementById("prod-breve").value.trim(),
    descricaoCompleta: document.getElementById("prod-completa").value.trim(),
    imagem: imagemProdutoTemp || document.getElementById("img-preview-prod").src
  };

  if (produtoEmEdicaoId) {
    const idx = banco.produtos.findIndex((p) => p.id === produtoEmEdicaoId);
    if (idx >= 0) banco.produtos[idx] = dadosProduto;
  } else {
    banco.produtos.unshift(dadosProduto);
  }

  banco.movimentacoes.unshift({
    dataHora: dataHoraAtual(),
    tipo: "Entrada",
    produto: dadosProduto.nome,
    quantidade: `+${dadosProduto.estoque} un.`,
    usuario: banco.usuarioLogado ? banco.usuarioLogado.nome : "Administrador"
  });

  salvarBanco();
  produtoEmEdicaoId = null;
  imagemProdutoTemp = "";
  mostrarAviso("Produto salvo no estoque com sucesso!");
  mudarSubCadastros("estoque");
}

function editarProduto(id) {
  produtoEmEdicaoId = id;
  imagemProdutoTemp = "";
  subTelaCadastros = "novo-produto";
  renderizarCadastros();
}

function montarListaProdutosCadastrados() {
  const cards = banco.produtos
    .map(
      (p) => `
      <div class="card-produto-item item-filtravel-cad">
        <div class="card-produto-dados">
          <div>
            <div style="font-size: 12px; color: var(--texto-suave);">Produto:</div>
            <div style="font-weight: 600;">${p.nome}</div>
          </div>
          <div>
            <div style="font-size: 12px; color: var(--texto-suave);">SKU:</div>
            <div>${p.sku}</div>
          </div>
          <div>
            <div style="font-size: 12px; color: var(--texto-suave);">Preço:</div>
            <div style="font-weight: 600; color: var(--azul-claro);">${formatarMoeda(p.preco)}</div>
          </div>
        </div>
        <div style="font-size: 12px; color: var(--texto-suave); margin-bottom: 10px;">
          Local: <strong>${p.local || "Matriz - A 01"}</strong>
        </div>
        <div class="card-produto-rodape">
          <span>Estoque: <strong>${p.estoque} un.</strong></span>
          <div style="display: flex; gap: 8px;">
            <button type="button" class="btn-borda-azul" onclick="editarProduto(${p.id})">Editar</button>
            <button type="button" class="btn-borda-vermelha" onclick="abrirModalExcluirProduto(${p.id})">Excluir</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");

  return `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <h2 style="font-size: 18px;">ESTOQUE DE PRODUTOS</h2>
      <button type="button" class="btn-azul" onclick="mudarSubCadastros('novo-produto')">+ Novo Produto</button>
    </div>
    <div class="grid-produtos-lista">${cards}</div>
  `;
}

function abrirModalExcluirProduto(id) {
  abrirModal(
    "StockControl - Excluir Produto",
    `
      <p style="font-weight: bold; margin-bottom: 8px;">
        Tem certeza de que deseja excluir o Produto do Estoque?
      </p>
      <p style="font-size: 13px; color: #cccccc;">
        Obs: Apos clicar em "Sim" todo progresso será perdido, exclua com consideração total!
      </p>
    `,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">Não</button>
      <button type="button" class="btn-borda-vermelha" onclick="confirmarExclusaoProduto(${id})">Sim</button>
    `
  );
}

function confirmarExclusaoProduto(id) {
  banco.produtos = banco.produtos.filter((p) => p.id !== id);
  salvarBanco();
  fecharModal();
  produtoEmEdicaoId = null;
  mostrarAviso("Produto excluído do estoque.");
  mudarSubCadastros("estoque");
}

function renderizarSeparacao() {
  const emSep = banco.pedidos.filter((p) => p.statusSep === "Em separação").length;
  const separado = banco.pedidos.filter((p) => p.statusSep === "Separado").length;
  const pronto = banco.pedidos.filter((p) => p.statusSep === "Pronto para envio").length;

  const linhas = banco.pedidos
    .map(
      (p) => `
      <tr style="cursor: pointer;" onclick="abrirDadosNota(${p.id})">
        <td><strong>${p.cliente}</strong></td>
        <td>${p.codigoInterno}</td>
        <td>${p.categoria}</td>
        <td>${p.quantidade}</td>
        <td>${p.localizacao}</td>
        <td>${p.entrada}</td>
        <td><span style="color: #66bb6a; font-weight: bold;">${p.statusAtivo}</span></td>
        <td><button type="button" class="btn-borda-azul">Abrir Nota</button></td>
      </tr>
    `
    )
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
      <h1 style="font-size: 22px;">Separação de Pedidos</h1>
      <div style="display: flex; gap: 10px; flex-wrap: wrap;">
        <input id="busca-sep" type="text" class="campo" style="width: 220px;" placeholder="Pesquisar..." onkeyup="filtrarTabelaSeparacao()" />
        <button type="button" class="btn-azul" onclick="abrirModalNovoPedido()">+ Novo Pedido</button>
      </div>
    </div>

    <div class="grid-status-sep">
      <div class="card-status-sep" onclick="abrirDadosNota(${banco.pedidos[0] ? banco.pedidos[0].id : 1})">
        <div style="font-size: 13px; color: var(--texto-suave);">Em separação</div>
        <div style="font-size: 26px; font-weight: bold; color: #3399ff;">${emSep}</div>
      </div>
      <div class="card-status-sep">
        <div style="font-size: 13px; color: var(--texto-suave);">Separado</div>
        <div style="font-size: 26px; font-weight: bold; color: #66bb6a;">${separado}</div>
      </div>
      <div class="card-status-sep">
        <div style="font-size: 13px; color: var(--texto-suave);">Pronto para envio</div>
        <div style="font-size: 26px; font-weight: bold;">${pronto}</div>
      </div>
    </div>

    <div class="caixa" style="margin-bottom: 16px;">
      <div class="tabela-wrap">
        <table class="tabela" id="tabela-separacao">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Código</th>
              <th>Categoria</th>
              <th>Quantidade</th>
              <th>Localização</th>
              <th>Entrada</th>
              <th>Status</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            ${linhas}
          </tbody>
        </table>
      </div>
    </div>

    ${
      banco.pedidos[0]
        ? `
      <div class="caixa" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; cursor: pointer;" onclick="abrirDadosNota(${banco.pedidos[0].id})">
        <div><span style="color: var(--texto-suave);">N° Pedido:</span> <strong>${banco.pedidos[0].numeroPedido}</strong></div>
        <div><span style="color: var(--texto-suave);">Data:</span> <strong>${banco.pedidos[0].dataPedido}</strong></div>
        <div><span style="color: var(--texto-suave);">Transportadora:</span> <strong>${banco.pedidos[0].transportadora}</strong></div>
        <div><span style="color: var(--texto-suave);">Volumes:</span> <strong>${banco.pedidos[0].volumes}</strong></div>
        <button type="button" class="btn-azul">Dados da nota →</button>
      </div>
    `
        : ""
    }
  `;
}

function filtrarTabelaSeparacao() {
  const termo = document.getElementById("busca-sep").value.toLowerCase();
  document.querySelectorAll("#tabela-separacao tbody tr").forEach((tr) => {
    tr.style.display = tr.textContent.toLowerCase().includes(termo) ? "" : "none";
  });
}

function abrirModalNovoPedido() {
  const prod = banco.produtos[0] || { nome: "Produto Padrão", sku: "0000" };
  abrirModal(
    "Novo Pedido para Separação",
    `
      <div style="display: grid; gap: 10px;">
        <input id="ped-cliente" class="campo" placeholder="Destinatário (Ex: Comercial Aurora S.A.)" value="Comercial Aurora S.A." />
        <input id="ped-numero" class="campo" placeholder="Número do Pedido" value="${Math.floor(1400 + Math.random() * 500)}" />
        <input id="ped-qtd" type="number" class="campo" placeholder="Quantidade" value="5" />
        <input id="ped-transp" class="campo" placeholder="Transportadora" value="Transportadora Rápida" />
      </div>
    `,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar</button>
      <button type="button" class="btn-azul" onclick="salvarNovoPedido('${prod.nome}', '${prod.sku}')">confirmar</button>
    `
  );
}

function salvarNovoPedido(nomeProd, skuProd) {
  const cliente = document.getElementById("ped-cliente").value.trim() || "Cliente";
  const num = document.getElementById("ped-numero").value.trim() || "1400";
  const qtd = parseInt(document.getElementById("ped-qtd").value) || 1;
  const transp = document.getElementById("ped-transp").value.trim() || "Transportadora Rápida";

  banco.pedidos.unshift({
    id: Date.now(),
    numeroPedido: num,
    numeroNota: String(Number(num) + 10),
    cliente: cliente,
    codigoInterno: "10160",
    categoria: "Componentes e Peças",
    quantidade: qtd,
    localizacao: "A-02",
    entrada: "09/06/2026",
    dataPedido: "09/06/2026",
    dataEmissao: "09/06/2026",
    transportadora: transp,
    volumes: 1,
    statusSep: "Em separação",
    statusAtivo: "Ativo",
    itensNota: [{ produto: nomeProd, sku: skuProd, quantidade: qtd, transportadora: transp }]
  });

  salvarBanco();
  fecharModal();
  mostrarAviso("Pedido #" + num + " criado!");
  renderizarSeparacao();
}

function abrirDadosNota(id) {
  pedidoSelecionadoId = id;
  abrirTela("dados-nota");
}

function renderizarDadosNota() {
  const pedido = banco.pedidos.find((p) => p.id === pedidoSelecionadoId) || banco.pedidos[0];

  if (!pedido) {
    abrirTela("separacao");
    return;
  }

  const linhasItens = pedido.itensNota
    .map(
      (item, index) => `
      <tr>
        <td>${item.produto}</td>
        <td>${item.sku}</td>
        <td>${item.quantidade} Un</td>
        <td>${item.transportadora}</td>
        <td>
          <button type="button" class="btn-borda-vermelha" onclick="abrirModalRemoverItemNota(${index})">
            Remover da separação
          </button>
        </td>
      </tr>
    `
    )
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <button type="button" class="btn-voltar" onclick="abrirTela('separacao')">← Voltar</button>

    <div class="caixa" style="margin-bottom: 16px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <h2 style="font-size: 18px;">Dados da nota</h2>
        <span style="padding: 4px 10px; border: 1px solid #007bff; color: #3399ff; font-size: 12px;">
          ${pedido.statusSep === "Em separação" ? "aguardando separação" : pedido.statusSep}
        </span>
      </div>

      <div class="grid-dados-nota">
        <div>
          <div style="font-size: 12px; color: var(--texto-suave);">Destinatário</div>
          <strong>${pedido.cliente}</strong>
        </div>
        <div>
          <div style="font-size: 12px; color: var(--texto-suave);">Número</div>
          <strong>${pedido.numeroNota}</strong>
        </div>
        <div>
          <div style="font-size: 12px; color: var(--texto-suave);">Data de emissão</div>
          <strong>${pedido.dataEmissao}</strong>
        </div>
        <div>
          <div style="font-size: 12px; color: var(--texto-suave);">Volumes</div>
          <strong>${pedido.volumes}</strong>
        </div>
      </div>
    </div>

    <div class="caixa">
      <h3 style="font-size: 16px; margin-bottom: 12px;">Itens da nota</h3>

      <div class="tabela-wrap" style="margin-bottom: 18px;">
        <table class="tabela">
          <thead>
            <tr>
              <th>Produto</th>
              <th>Cód. (SKU)</th>
              <th>Quantidade</th>
              <th>Transportadora</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            ${linhasItens || '<tr><td colspan="5">Nenhum item na nota.</td></tr>'}
          </tbody>
        </table>
      </div>

      <div style="display: flex; justify-content: flex-end; gap: 10px; flex-wrap: wrap;">
        <button type="button" class="btn-borda-azul" onclick="abrirModalAtualizarVolumes()">
          Atualizar volumes
        </button>
        <button type="button" class="btn-azul" onclick="separarPedido(${pedido.id})">
          Separar pedido
        </button>
      </div>
    </div>
  `;
}

function abrirModalRemoverItemNota(indexItem) {
  abrirModal(
    "Confirmação",
    `<p>Você confirma a remoção do item selecionado da separação?</p>`,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar (ESC)</button>
      <button type="button" class="btn-borda-vermelha" onclick="confirmarRemoverItemNota(${indexItem})">confirmar</button>
    `
  );
}

function confirmarRemoverItemNota(indexItem) {
  const pedido = banco.pedidos.find((p) => p.id === pedidoSelecionadoId);
  if (pedido) {
    pedido.itensNota.splice(indexItem, 1);
    salvarBanco();
  }
  fecharModal();
  mostrarAviso("Item removido da separação.");
  renderizarDadosNota();
}

function abrirModalAtualizarVolumes() {
  const pedido = banco.pedidos.find((p) => p.id === pedidoSelecionadoId);
  abrirModal(
    "Número de volumes",
    `
      <label style="display: block; margin-bottom: 6px; font-size: 13px;">Número de volumes</label>
      <input id="input-volumes-nota" type="number" min="1" class="campo" placeholder="Informar volumes..." value="${pedido ? pedido.volumes : 1}" />
    `,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar (ESC)</button>
      <button type="button" class="btn-azul" onclick="salvarVolumesNota()">confirmar</button>
    `
  );
}

function salvarVolumesNota() {
  const qtdVolumes = parseInt(document.getElementById("input-volumes-nota").value) || 1;
  const pedido = banco.pedidos.find((p) => p.id === pedidoSelecionadoId);
  if (pedido) {
    pedido.volumes = qtdVolumes;
    salvarBanco();
  }
  fecharModal();
  mostrarAviso("Volumes atualizados para " + qtdVolumes);
  renderizarDadosNota();
}

function separarPedido(id) {
  const pedido = banco.pedidos.find((p) => p.id === id);
  if (!pedido) return;

  pedido.statusSep = "Separado";

  pedido.itensNota.forEach((item) => {
    const prod = banco.produtos.find((p) => p.sku === item.sku);
    if (prod) {
      prod.estoque = Math.max(0, prod.estoque - Number(item.quantidade || 0));
    }
    banco.movimentacoes.unshift({
      dataHora: dataHoraAtual(),
      tipo: "Saída",
      produto: item.produto,
      quantidade: `-${item.quantidade} un.`,
      usuario: banco.usuarioLogado ? banco.usuarioLogado.nome : "Administrador"
    });
  });

  salvarBanco();
  mostrarAviso("Pedido separado com sucesso.");
  renderizarDadosNota();
}

function renderizarVendas() {
  const opcoesProdutos = banco.produtos
    .map((p) => `<option value="${p.id}">${p.nome} (${p.estoque} un. - ${formatarMoeda(p.preco)})</option>`)
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <h1 style="font-size: 22px; margin-bottom: 16px;">Vendas</h1>

    <div class="caixa" style="margin-bottom: 20px;">
      <h2 style="font-size: 16px; margin-bottom: 12px;">Registrar Nova Venda</h2>
      <form onsubmit="registrarVenda(event)" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; align-items: end;">
        <div class="campo-grupo">
          <label>Cliente</label>
          <input id="venda-cliente" class="campo" required placeholder="Nome do cliente" />
        </div>
        <div class="campo-grupo">
          <label>Produto</label>
          <select id="venda-produto" class="campo">${opcoesProdutos}</select>
        </div>
        <div class="campo-grupo">
          <label>Quantidade</label>
          <input id="venda-qtd" type="number" min="1" class="campo" value="1" required />
        </div>
        <button type="submit" class="btn-azul">Confirmar Venda</button>
      </form>
    </div>

    <div class="caixa">
      <h2 style="font-size: 16px; margin-bottom: 12px;">Pedidos de Venda</h2>
      <div class="tabela-wrap">
        <table class="tabela">
          <thead>
            <tr>
              <th>N° Pedido</th>
              <th>Cliente</th>
              <th>Data</th>
              <th>Transportadora</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${banco.pedidos
              .map(
                (p) => `
              <tr>
                <td>#${p.numeroPedido}</td>
                <td>${p.cliente}</td>
                <td>${p.dataPedido}</td>
                <td>${p.transportadora}</td>
                <td>${p.statusSep}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function registrarVenda(event) {
  event.preventDefault();
  const cliente = document.getElementById("venda-cliente").value.trim();
  const prodId = Number(document.getElementById("venda-produto").value);
  const qtd = parseInt(document.getElementById("venda-qtd").value) || 1;
  const prod = banco.produtos.find((p) => p.id === prodId);

  if (!prod || prod.estoque < qtd) {
    mostrarAviso("Quantidade indisponível em estoque!");
    return;
  }

  prod.estoque -= qtd;

  banco.pedidos.unshift({
    id: Date.now(),
    numeroPedido: String(Math.floor(1500 + Math.random() * 400)),
    numeroNota: String(Math.floor(2500 + Math.random() * 400)),
    cliente: cliente,
    codigoInterno: prod.sku,
    categoria: "Venda Direta",
    quantidade: qtd,
    localizacao: prod.local,
    entrada: "09/06/2026",
    dataPedido: "09/06/2026",
    dataEmissao: "09/06/2026",
    transportadora: "Transportadora Rápida",
    volumes: 1,
    statusSep: "Em separação",
    statusAtivo: "Ativo",
    itensNota: [{ produto: prod.nome, sku: prod.sku, quantidade: qtd, transportadora: "Transportadora Rápida" }]
  });

  banco.movimentacoes.unshift({
    dataHora: dataHoraAtual(),
    tipo: "Saída",
    produto: prod.nome,
    quantidade: `-${qtd} un.`,
    usuario: banco.usuarioLogado ? banco.usuarioLogado.nome : "Administrador"
  });

  salvarBanco();
  mostrarAviso("Venda registrada e enviada para separação!");
  renderizarVendas();
}

function renderizarExpedicao() {
  const linhas = banco.pedidos
    .map(
      (p) => `
      <tr>
        <td>#${p.numeroPedido}</td>
        <td>${p.numeroNota}</td>
        <td>${p.cliente}</td>
        <td>${p.transportadora}</td>
        <td>${p.volumes} vol.</td>
        <td><strong>${p.statusSep}</strong></td>
        <td>
          ${
            p.statusSep !== "Pronto para envio"
              ? `<button type="button" class="btn-azul" onclick="marcarProntoEnvio(${p.id})">Liberar Envio</button>`
              : `<span style="color: #66bb6a;">Liberado</span>`
          }
        </td>
      </tr>
    `
    )
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <h1 style="font-size: 22px; margin-bottom: 16px;">Expedição</h1>
    <div class="caixa">
      <div class="tabela-wrap">
        <table class="tabela">
          <thead>
            <tr>
              <th>N° Pedido</th>
              <th>Nota Fiscal</th>
              <th>Destinatário</th>
              <th>Transportadora</th>
              <th>Volumes</th>
              <th>Status</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            ${linhas}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function marcarProntoEnvio(id) {
  const pedido = banco.pedidos.find((p) => p.id === id);
  if (pedido) {
    pedido.statusSep = "Pronto para envio";
    salvarBanco();
    mostrarAviso("Pedido marcado como Pronto para envio!");
    renderizarExpedicao();
  }
}

function renderizarSuporte() {
  document.getElementById("area-dinamica").innerHTML = `
    <h1 style="font-size: 22px; margin-bottom: 16px;">Suporte Técnico</h1>

    <div class="caixa" style="margin-bottom: 20px;">
      <h2 style="font-size: 16px; margin-bottom: 12px;">Abrir Chamado de Suporte</h2>
      <form onsubmit="enviarChamadoSuporte(event)">
        <div class="campo-grupo" style="margin-bottom: 10px;">
          <label>Assunto</label>
          <input id="sup-assunto" class="campo" required placeholder="Descreva o assunto..." />
        </div>
        <div class="campo-grupo" style="margin-bottom: 12px;">
          <label>Mensagem</label>
          <textarea id="sup-msg" class="campo" rows="3" required placeholder="Explique sua dúvida ou problema..."></textarea>
        </div>
        <button type="submit" class="btn-azul">Enviar Chamado</button>
      </form>
    </div>

    <div class="caixa">
      <h2 style="font-size: 16px; margin-bottom: 12px;">Chamados Registrados</h2>
      <div class="tabela-wrap">
        <table class="tabela">
          <thead>
            <tr>
              <th>Protocolo</th>
              <th>Assunto</th>
              <th>Data</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${banco.chamadosSuporte
              .map(
                (c) => `
              <tr>
                <td>${c.protocolo}</td>
                <td>${c.assunto}</td>
                <td>${c.data}</td>
                <td>${c.status}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function enviarChamadoSuporte(event) {
  event.preventDefault();
  const assunto = document.getElementById("sup-assunto").value.trim();
  banco.chamadosSuporte.unshift({
    protocolo: "SUP-" + Math.floor(1000 + Math.random() * 9000),
    assunto: assunto,
    data: "09/06/2026",
    status: "Aberto"
  });
  salvarBanco();
  mostrarAviso("Chamado enviado para o suporte!");
  renderizarSuporte();
}

function renderizarConfiguracoes() {
  const user = banco.usuarioLogado || { nome: "Exemplo", senha: "123", cargo: "Gerente" };

  document.getElementById("area-dinamica").innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
      <h1 style="font-size: 22px;">Configurações</h1>
      <div class="tag-cargo">${user.cargo}</div>
    </div>

    <div class="caixa" style="margin-bottom: 18px;">
      <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
        <strong>Tema: (Claro/Escuro)</strong>
        <button type="button" class="${banco.tema === "claro" ? "btn-azul" : "btn-cinza"}" onclick="mudarTema('claro')">
          Claro
        </button>
        <button type="button" class="${banco.tema === "escuro" ? "btn-azul" : "btn-cinza"}" onclick="mudarTema('escuro')">
          Escuro
        </button>
      </div>
    </div>

    <div class="caixa" style="margin-bottom: 18px;">
      <h2 style="font-size: 16px; margin-bottom: 14px;">Meu perfil:</h2>

      <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--borda);">
        <div>Nome: <strong>${user.nome}</strong></div>
        <button type="button" class="btn-borda-azul" onclick="abrirModalAlterarPerfil('nome')">ALTERAR</button>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0;">
        <div>Senha: <strong>********</strong></div>
        <button type="button" class="btn-borda-azul" onclick="abrirModalAlterarPerfil('senha')">ALTERAR</button>
      </div>
    </div>

    <div class="caixa">
      <h2 style="font-size: 16px; margin-bottom: 14px;">Configurações avançadas (Apenas Gerente)</h2>

      <div style="display: flex; flex-direction: column; gap: 10px; max-width: 320px;">
        <button type="button" class="btn-cinza" style="text-align: left;" onclick="abrirTela('gerenciar-usuarios')">
          Gerenciar usuários →
        </button>
        <button type="button" class="btn-cinza" style="text-align: left;" onclick="abrirTela('historico-atividades')">
          Histórico de atividades →
        </button>
        <button type="button" class="btn-cinza" style="text-align: left;" onclick="abrirTela('gerenciar-categorias')">
          Gerenciar categorias/tags →
        </button>
      </div>
    </div>
  `;
}

function mudarTema(novoTema) {
  banco.tema = novoTema;
  salvarBanco();
  aplicarTema();
  renderizarConfiguracoes();
}

function abrirModalAlterarPerfil(campo) {
  const titulo = campo === "nome" ? "Alterar Nome" : "Alterar Senha";
  const valorAtual = campo === "nome" ? banco.usuarioLogado.nome : "";

  abrirModal(
    titulo,
    `
      <label style="display:block; margin-bottom: 6px; font-size: 13px;">Novo valor:</label>
      <input id="input-novo-perfil" type="${campo === "senha" ? "password" : "text"}" class="campo" value="${valorAtual}" placeholder="Digite aqui..." />
    `,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar</button>
      <button type="button" class="btn-azul" onclick="salvarAlteracaoPerfil('${campo}')">confirmar</button>
    `
  );
}

function salvarAlteracaoPerfil(campo) {
  const novoValor = document.getElementById("input-novo-perfil").value.trim();
  if (!novoValor) {
    mostrarAviso("Preencha o campo antes de confirmar.");
    return;
  }

  banco.usuarioLogado[campo] = novoValor;
  const idx = banco.usuarios.findIndex((u) => u.email === banco.usuarioLogado.email);
  if (idx >= 0) {
    banco.usuarios[idx][campo] = novoValor;
  }

  salvarBanco();
  fecharModal();
  mostrarAviso("Perfil atualizado com sucesso!");
  renderizarConfiguracoes();
}

function renderizarGerenciarUsuarios() {
  const linhas = banco.usuarios
    .map(
      (u) => `
      <tr style="cursor: pointer; ${usuarioSelecionadoId === u.id ? "background-color: rgba(0,123,255,0.2);" : ""}" onclick="selecionarUsuarioTabela(${u.id})">
        <td><strong>${u.nome}</strong></td>
        <td>${u.email}</td>
        <td>${u.cargo}</td>
      </tr>
    `
    )
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <button type="button" class="btn-voltar" onclick="abrirTela('configuracoes')">&lt; Voltar</button>

    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 16px;">
      <h1 style="font-size: 22px;">Gerenciar Usuários</h1>

      <div style="display: flex; gap: 10px;">
        <button type="button" class="btn-borda-vermelha" onclick="abrirModalExcluirUsuario()">EXCLUIR</button>
        <button type="button" class="btn-borda-azul" onclick="abrirTela('adicionar-usuario')">ADICIONAR</button>
      </div>
    </div>

    <div class="caixa">
      <p style="font-size: 12px; color: var(--texto-suave); margin-bottom: 10px;">
        Clique em um usuário na lista para selecioná-lo antes de excluir.
      </p>
      <div class="tabela-wrap">
        <table class="tabela">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Email</th>
              <th>Cargo</th>
            </tr>
          </thead>
          <tbody>
            ${linhas}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function selecionarUsuarioTabela(id) {
  usuarioSelecionadoId = id;
  renderizarGerenciarUsuarios();
}

function abrirModalExcluirUsuario() {
  if (!usuarioSelecionadoId) {
    mostrarAviso("Selecione um usuário na tabela primeiro.");
    return;
  }

  abrirModal(
    "Confirmação",
    `<p>Você confirma a remoção do usuário selecionado?</p>`,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar</button>
      <button type="button" class="btn-borda-vermelha" onclick="confirmarExcluirUsuario()">confirmar</button>
    `
  );
}

function confirmarExcluirUsuario() {
  banco.usuarios = banco.usuarios.filter((u) => u.id !== usuarioSelecionadoId);
  usuarioSelecionadoId = null;
  salvarBanco();
  fecharModal();
  mostrarAviso("Usuário removido com sucesso.");
  renderizarGerenciarUsuarios();
}

function renderizarAdicionarUsuario() {
  document.getElementById("area-dinamica").innerHTML = `
    <button type="button" class="btn-voltar" onclick="abrirTela('gerenciar-usuarios')">&lt; Voltar</button>
    <h1 style="font-size: 22px; margin-bottom: 16px;">Adicionar usuário</h1>

    <div class="caixa" style="max-width: 520px;">
      <form onsubmit="abrirModalConfirmarNovoUsuario(event)">
        <div class="campo-grupo" style="margin-bottom: 12px;">
          <label>Nome</label>
          <input id="novo-user-nome" class="campo" required placeholder="Digite o nome" />
        </div>

        <div class="campo-grupo" style="margin-bottom: 12px;">
          <label>E-mail</label>
          <input id="novo-user-email" type="email" class="campo" required placeholder="Digite o E-mail" />
        </div>

        <div class="campo-grupo" style="margin-bottom: 12px;">
          <label>Telefone</label>
          <input id="novo-user-tel" class="campo" placeholder="Digite o telefone" />
        </div>

        <div class="campo-grupo" style="margin-bottom: 12px;">
          <label>Cargo</label>
          <select id="novo-user-cargo" class="campo">
            <option value="Estoquista">Estoquista</option>
            <option value="Assistente">Assistente</option>
            <option value="Gerente">Gerente</option>
            <option value="Supervisor">Supervisor</option>
            <option value="Vendedor">Vendedor</option>
          </select>
        </div>

        <div class="campo-grupo" style="margin-bottom: 12px;">
          <label>Senha</label>
          <input id="novo-user-senha" type="password" class="campo" required placeholder="Digite a senha" />
        </div>

        <div class="campo-grupo" style="margin-bottom: 16px;">
          <label>Confirmar senha</label>
          <input id="novo-user-confirma" type="password" class="campo" required placeholder="Confirme a senha" />
        </div>

        <button type="submit" class="btn-borda-azul">ADICIONAR</button>
      </form>
    </div>
  `;
}

function abrirModalConfirmarNovoUsuario(event) {
  event.preventDefault();
  const nome = document.getElementById("novo-user-nome").value.trim();
  const senha = document.getElementById("novo-user-senha").value;
  const confirma = document.getElementById("novo-user-confirma").value;

  if (senha !== confirma) {
    mostrarAviso("As senhas não conferem.");
    return;
  }

  abrirModal(
    "Confirmação",
    `<p>Você deseja adicionar o usuário <strong>${nome}</strong>?</p>`,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar</button>
      <button type="button" class="btn-azul" onclick="salvarNovoUsuario()">Adicionar</button>
    `
  );
}

function salvarNovoUsuario() {
  const nome = document.getElementById("novo-user-nome").value.trim();
  const email = document.getElementById("novo-user-email").value.trim();
  const tel = document.getElementById("novo-user-tel").value.trim();
  const cargo = document.getElementById("novo-user-cargo").value;
  const senha = document.getElementById("novo-user-senha").value;

  banco.usuarios.push({
    id: Date.now(),
    nome: nome,
    email: email,
    telefone: tel,
    cargo: cargo,
    senha: senha
  });

  salvarBanco();
  fecharModal();
  mostrarAviso("Usuário adicionado com sucesso!");
  abrirTela("gerenciar-usuarios");
}

function renderizarHistoricoAtividades() {
  const linhas = banco.historicoAtividades
    .map(
      (h) => `
      <tr>
        <td><strong>${h.nome}</strong></td>
        <td>${h.cargo}</td>
        <td>${h.logou}</td>
      </tr>
    `
    )
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <button type="button" class="btn-voltar" onclick="abrirTela('configuracoes')">&lt; Voltar</button>
    <h1 style="font-size: 22px; margin-bottom: 16px;">Histórico de atividades</h1>

    <div class="caixa">
      <div class="tabela-wrap">
        <table class="tabela">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Cargo</th>
              <th>Logou</th>
            </tr>
          </thead>
          <tbody>
            ${linhas}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderizarGerenciarCategorias() {
  const itens = banco.categorias
    .map(
      (cat, idx) => `
      <label style="display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--borda); cursor: pointer;">
        <input type="checkbox" class="check-categoria" value="${idx}" style="width: 18px; height: 18px;" />
        <span style="font-size: 16px; font-weight: bold;">${cat}</span>
      </label>
    `
    )
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <button type="button" class="btn-voltar" onclick="abrirTela('configuracoes')">&lt; Voltar</button>
    <h1 style="font-size: 22px; margin-bottom: 14px;">Gerenciar categorias</h1>

    <div style="display: flex; gap: 10px; margin-bottom: 16px;">
      <button type="button" class="btn-borda-azul" onclick="abrirTela('adicionar-categoria')">ADICIONAR</button>
      <button type="button" class="btn-borda-vermelha" onclick="abrirModalExcluirCategorias()">EXCLUIR</button>
    </div>

    <div class="caixa">
      <div style="display: inline-flex; align-items: center; gap: 8px; color: #3399ff; font-weight: bold; font-size: 16px; margin-bottom: 12px;">
        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
        <span>Categorias/Tags</span>
      </div>
      <div>${itens}</div>
    </div>
  `;
}

function abrirModalExcluirCategorias() {
  const selecionadas = document.querySelectorAll(".check-categoria:checked");
  if (selecionadas.length === 0) {
    mostrarAviso("Marque pelo menos uma categoria para excluir.");
    return;
  }

  abrirModal(
    "Confirmação",
    `<p>Você confirma a remoção da categoria selecionada?</p>`,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar</button>
      <button type="button" class="btn-borda-vermelha" onclick="confirmarExcluirCategorias()">confirmar</button>
    `
  );
}

function confirmarExcluirCategorias() {
  const selecionadas = Array.from(document.querySelectorAll(".check-categoria:checked")).map((cb) => Number(cb.value));
  banco.categorias = banco.categorias.filter((_, idx) => !selecionadas.includes(idx));
  salvarBanco();
  fecharModal();
  mostrarAviso("Categoria(s) removida(s) com sucesso.");
  renderizarGerenciarCategorias();
}

function renderizarAdicionarCategoria() {
  document.getElementById("area-dinamica").innerHTML = `
    <button type="button" class="btn-voltar" onclick="abrirTela('gerenciar-categorias')">&lt; Voltar</button>
    <h1 style="font-size: 22px; margin-bottom: 16px;">Adicionar categoria</h1>

    <div class="caixa" style="max-width: 500px;">
      <div class="campo-grupo" style="margin-bottom: 14px;">
        <label>Nome da categoria</label>
        <input id="nova-cat-1" class="campo" placeholder="Digite a categoria" />
      </div>

      <div class="campo-grupo" style="margin-bottom: 14px;">
        <label>Nome da categoria</label>
        <input id="nova-cat-2" class="campo" placeholder="Digite a categoria" />
      </div>

      <div class="campo-grupo" style="margin-bottom: 18px;">
        <label>Nome da categoria</label>
        <input id="nova-cat-3" class="campo" placeholder="Digite a categoria" />
      </div>

      <button type="button" class="btn-azul" onclick="abrirModalConfirmarCategorias()">Adicionar</button>
    </div>
  `;
}

function abrirModalConfirmarCategorias() {
  const c1 = document.getElementById("nova-cat-1").value.trim();
  const c2 = document.getElementById("nova-cat-2").value.trim();
  const c3 = document.getElementById("nova-cat-3").value.trim();

  if (!c1 && !c2 && !c3) {
    mostrarAviso("Digite pelo menos uma categoria.");
    return;
  }

  abrirModal(
    "Confirmação",
    `<p>Você deseja adicionar as categorias selecionadas?</p>`,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar</button>
      <button type="button" class="btn-azul" onclick="salvarNovasCategorias()">Adicionar</button>
    `
  );
}

function salvarNovasCategorias() {
  const lista = [
    document.getElementById("nova-cat-1").value.trim(),
    document.getElementById("nova-cat-2").value.trim(),
    document.getElementById("nova-cat-3").value.trim()
  ].filter((c) => c !== "");

  banco.categorias.push(...lista);
  salvarBanco();
  fecharModal();
  mostrarAviso("Categorias adicionadas com sucesso!");
  abrirTela("gerenciar-categorias");
}

window.onload = function () {
  if (banco.usuarioLogado) {
    iniciarInterfaceLogada();
  }
};