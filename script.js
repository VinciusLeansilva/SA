const CHAVE_STORAGE = "stockcontrol_dados";
const CHAVE_SESSAO = "stockcontrol_sessao";
const VERSAO_DADOS = 3;
const LIMITE_BAIXO_ESTOQUE = 10;

const CARGOS_VALIDOS = ["Gerente", "Vendedor", "Assistente"];

const AgenteValidadorEmail = {
  normalizar(valor) {
    return String(valor === undefined || valor === null ? "" : valor).trim().toLowerCase();
  },

  validarFormato(valor) {
    const email = this.normalizar(valor);
    if (!email || email.length > 254 || /\s/.test(email)) return false;

    const partes = email.split("@");
    if (partes.length !== 2) return false;

    const local = partes[0];
    const dominio = partes[1];

    if (!local || local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
      return false;
    }
    if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) return false;

    if (!dominio || dominio.length > 253 || dominio.includes("..")) return false;
    const labels = dominio.split(".");
    if (labels.length < 2) return false;

    const tld = labels[labels.length - 1];
    if (!/^[a-z]{2,24}$/.test(tld)) return false;

    return labels.every(
      (label) =>
        label.length >= 1 &&
        label.length <= 63 &&
        /^[a-z0-9-]+$/.test(label) &&
        !label.startsWith("-") &&
        !label.endsWith("-")
    );
  },

  buscarUsuarioCadastrado(valor, listaUsuarios) {
    const email = this.normalizar(valor);
    if (!email) return null;
    const lista = Array.isArray(listaUsuarios)
      ? listaUsuarios
      : typeof banco !== "undefined" && banco && Array.isArray(banco.usuarios)
        ? banco.usuarios
        : [];
    return lista.find((u) => u && this.normalizar(u.email) === email) || null;
  },

  validarAcessoCadastrado(valor) {
    const email = this.normalizar(valor);
    if (!email) {
      return { valido: false, email: "", usuario: null, erro: "Informe seu endereço de e-mail." };
    }
    if (!this.validarFormato(email)) {
      return { valido: false, email: email, usuario: null, erro: "Formato de e-mail inválido. Use o padrão nome@dominio.com." };
    }
    const usuario = this.buscarUsuarioCadastrado(email);
    if (!usuario) {
      return { valido: false, email: email, usuario: null, erro: "Acesso negado: apenas e-mails cadastrados podem acessar o sistema." };
    }
    return { valido: true, email: email, usuario: usuario, erro: "" };
  },

  validarNovoCadastro(valor) {
    const email = this.normalizar(valor);
    if (!email) {
      return { valido: false, email: "", erro: "Informe o e-mail do usuário." };
    }
    if (!this.validarFormato(email)) {
      return { valido: false, email: email, erro: "Digite um e-mail válido (ex: usuario@dominio.com)." };
    }
    if (this.buscarUsuarioCadastrado(email)) {
      return { valido: false, email: email, erro: "Já existe um usuário cadastrado com este e-mail." };
    }
    return { valido: true, email: email, erro: "" };
  }
};

const dadosPadrao = {
  versaoDados: VERSAO_DADOS,
  tema: "escuro",
  usuarioLogado: null,
  lembrar: false,

  produtos: [],
  movimentacoes: [],
  pedidos: [],

  usuarios: [
    { id: 1, nome: "Gustavo", email: "gerente@gmail.com", telefone: "(11) 98888-3333", cargo: "Gerente", senha: "123" },
    { id: 2, nome: "Vitor", email: "assistente@gmail.com", telefone: "(11) 98888-2222", cargo: "Assistente", senha: "123" }
  ],

  historicoAtividades: [],

  categorias: [
    "Dispositivos e Wearables",
    "Periféricos e Acessórios",
    "Componentes e Peças",
    "Casa Inteligente",
    "Serviços especializados"
  ],

  chamadosSuporte: []
};

let banco = carregarBanco();
let telaAtual = "dashboard";
let subTelaCadastros = "novo-produto";
let produtoEmEdicaoId = null;
let imagemProdutoTemp = "";
let pedidoSelecionadoId = null;
let usuarioSelecionadoId = null;
let filtroStatusSep = "";
let filtroApenasBaixoEstoque = false;
let dadosRecuperacaoTemp = null;
let novoUsuarioTemp = null;

const IMG_SEM_FOTO = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><rect width="100%" height="100%" fill="#2a2a2a"/><text x="50%" y="50%" fill="#888888" font-family="Arial, sans-serif" font-size="16" text-anchor="middle" dominant-baseline="middle">Sem imagem</text></svg>'
);

function esc(valor) {
  return String(valor === undefined || valor === null ? "" : valor)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function lerCampo(id) {
  const campo = document.getElementById(id);
  return campo ? campo.value.trim() : "";
}

function usuarioPublico(u) {
  return { id: u.id, nome: u.nome, email: u.email, cargo: u.cargo };
}

function botaoUsuarioHtml(usuario) {
  if (!usuario) return "";
  return `
    <button type="button" class="tag-cargo" onclick="abrirMenuUsuario()" title="Abrir minha conta" aria-label="Conta de ${esc(usuario.nome)} (${esc(usuario.cargo)})">
      <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
      <span>${esc(usuario.nome)} - ${esc(usuario.cargo)}</span>
    </button>
  `;
}

function atualizarBotaoUsuarioTopo() {
  const btnMobile = document.getElementById("mobile-cargo");
  if (!btnMobile || !banco.usuarioLogado) return;
  btnMobile.textContent = `${banco.usuarioLogado.nome} (${banco.usuarioLogado.cargo})`;
}

function obterPermissoesCargo(cargo) {
  if (cargo === "Gerente") {
    return { vendas: true, cadastros: true, avancadoGerente: true };
  }
  if (cargo === "Vendedor") {
    return { vendas: true, cadastros: true, avancadoGerente: false };
  }
  if (cargo === "Assistente") {
    return { vendas: false, cadastros: true, avancadoGerente: false };
  }
  return { vendas: false, cadastros: false, avancadoGerente: false };
}

// ===== DADOS: carregar/salvar o banco local =====
function carregarBanco() {
  let dados = null;
  try {
    const salvo = localStorage.getItem(CHAVE_STORAGE);
    if (salvo) {
      dados = JSON.parse(salvo);
    }
  } catch (e) {
    dados = null;
  }
  return normalizarBanco(dados);
}

function normalizarBanco(dados) {
  const padrao = JSON.parse(JSON.stringify(dadosPadrao));
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) dados = {};

  const resultado = Object.assign({}, padrao, dados);

  ["produtos", "movimentacoes", "pedidos", "usuarios", "historicoAtividades", "categorias", "chamadosSuporte"].forEach((chave) => {
    if (!Array.isArray(resultado[chave])) resultado[chave] = padrao[chave];
  });

  if (dados.versaoDados !== VERSAO_DADOS) {
    resultado.produtos = [];
    resultado.movimentacoes = [];
    resultado.pedidos = [];
    resultado.historicoAtividades = [];
    resultado.chamadosSuporte = [];
    if (!Array.isArray(resultado.usuarios) || resultado.usuarios.length === 0) {
      resultado.usuarios = padrao.usuarios;
    }
  }
  resultado.versaoDados = VERSAO_DADOS;

  const emailsVistos = new Set();
  resultado.usuarios = resultado.usuarios
    .filter((u) => {
      if (!u || !AgenteValidadorEmail.validarFormato(u.email)) return false;
      const emailNorm = AgenteValidadorEmail.normalizar(u.email);
      if (emailsVistos.has(emailNorm)) return false;
      emailsVistos.add(emailNorm);
      return true;
    })
    .map((u, idx) => {
      const email = AgenteValidadorEmail.normalizar(u.email);
      const cargo = CARGOS_VALIDOS.includes(u.cargo) ? u.cargo : "Assistente";
      return {
        id: u.id || idx + 1,
        nome: String(u.nome || email.split("@")[0]).trim(),
        email: email,
        telefone: String(u.telefone || "").trim(),
        cargo: cargo,
        senha: String(u.senha || "123")
      };
    });

  if (!resultado.usuarios.some((u) => u.cargo === "Gerente")) {
    const gerentePadrao = padrao.usuarios[0];
    const existente = resultado.usuarios.find((u) => u.email === gerentePadrao.email);
    if (existente) {
      existente.cargo = "Gerente";
    } else {
      resultado.usuarios.unshift(Object.assign({}, gerentePadrao));
    }
  }

  resultado.produtos = resultado.produtos
    .filter((p) => p && typeof p === "object" && p.nome && p.sku)
    .map((p) => {
      const limpo = Object.assign({}, p);
      delete limpo.promocao;
      delete limpo.codBarras;
      delete limpo.plataforma;
      return limpo;
    });

  resultado.pedidos.forEach((p) => {
    if (!Array.isArray(p.itensNota)) p.itensNota = [];
    if (p.statusSep === "Pronto para envio") p.enviadoExpedicao = true;
    if (typeof p.enviadoExpedicao !== "boolean") p.enviadoExpedicao = false;
  });

  let emailSessao = resultado.lembrar && resultado.usuarioLogado ? resultado.usuarioLogado.email : "";
  try {
    emailSessao = sessionStorage.getItem(CHAVE_SESSAO) || emailSessao;
  } catch (e) {}
  const logado = AgenteValidadorEmail.buscarUsuarioCadastrado(emailSessao, resultado.usuarios);
  resultado.usuarioLogado = logado ? usuarioPublico(logado) : null;

  return resultado;
}

function salvarBanco() {
  try {
    const copia = Object.assign({}, banco);
    if (!banco.lembrar) copia.usuarioLogado = null;
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(copia));
    return true;
  } catch (e) {
    setTimeout(() => {
      mostrarAviso("Não foi possível salvar no navegador (armazenamento cheio ou bloqueado). Os dados podem ser perdidos ao recarregar.", "erro");
    }, 0);
    return false;
  }
}

function mostrarAviso(texto, tipo) {
  const el = document.getElementById("aviso-sistema");
  el.textContent = texto;
  el.className = tipo || "";
  clearTimeout(window.tempoAviso);
  window.tempoAviso = setTimeout(() => {
    el.classList.add("oculto");
  }, tipo === "erro" ? 5000 : 3500);
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dataAtual() {
  const agora = new Date();
  const dia = String(agora.getDate()).padStart(2, "0");
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  return `${dia}/${mes}/${agora.getFullYear()}`;
}

function horaAtual() {
  const agora = new Date();
  return String(agora.getHours()).padStart(2, "0") + ":" + String(agora.getMinutes()).padStart(2, "0");
}

function dataHoraAtual() {
  return `${dataAtual()} ${horaAtual()}`;
}

function nomeUsuarioAtual() {
  return banco.usuarioLogado ? banco.usuarioLogado.nome : "Sistema";
}

function registrarMovimentacao(tipo, produto, quantidade, produtoId) {
  banco.movimentacoes.unshift({
    dataHora: dataHoraAtual(),
    tipo: tipo,
    produtoId: produtoId || null,
    produto: produto,
    quantidade: (tipo === "Entrada" ? "+" : "-") + quantidade + " un.",
    usuario: nomeUsuarioAtual()
  });
  banco.movimentacoes = banco.movimentacoes.slice(0, 500);
}

function buscarProdutoDoItem(item) {
  if (!item) return null;
  if (item.produtoId !== undefined && item.produtoId !== null) {
    const porId = banco.produtos.find((p) => p.id === item.produtoId);
    if (porId) return porId;
  }
  if (item.sku) {
    return banco.produtos.find((p) => String(p.sku).toLowerCase() === String(item.sku).toLowerCase()) || null;
  }
  return null;
}

function dadosAtuaisItemPedido(item) {
  const prod = buscarProdutoDoItem(item);
  return {
    produtoId: prod ? prod.id : item.produtoId || null,
    produto: prod ? prod.nome : item.produto || "-",
    sku: prod ? prod.sku : item.sku || "-",
    precoUnitario: prod ? Number(prod.preco || 0) : Number(item.precoUnitario || 0),
    categoria: prod ? prod.categoria || "Sem categoria" : item.categoria || "Sem categoria",
    localizacao: prod ? prod.local || "-" : item.localizacao || "-",
    quantidade: Number(item.quantidade || 0),
    transportadora: item.transportadora || "-"
  };
}

function categoriaAtualDoPedido(pedido) {
  const itens = itensDoPedido(pedido).map(dadosAtuaisItemPedido);
  if (itens.length === 0) return pedido.categoria || "Sem categoria";
  const categorias = Array.from(new Set(itens.map((i) => i.categoria).filter(Boolean)));
  return categorias.join(", ") || "Sem categoria";
}

function localizacaoAtualDoPedido(pedido) {
  const itens = itensDoPedido(pedido).map(dadosAtuaisItemPedido);
  if (itens.length === 0) return pedido.localizacao || "-";
  const locais = Array.from(new Set(itens.map((i) => i.localizacao).filter(Boolean)));
  return locais.join(" / ") || "-";
}

function sincronizarProdutoEmTodasAsGuias(dadosProduto, skuAnterior, nomeAnterior) {
  banco.pedidos.forEach((p) => {
    let alterouPedido = false;
    itensDoPedido(p).forEach((item) => {
      const temId = item.produtoId !== undefined && item.produtoId !== null;
      const correspondeId = temId && item.produtoId === dadosProduto.id;
      const correspondeSku = !temId && skuAnterior && String(item.sku).toLowerCase() === String(skuAnterior).toLowerCase();
      if (correspondeId || correspondeSku) {
        item.produtoId = dadosProduto.id;
        item.produto = dadosProduto.nome;
        item.sku = dadosProduto.sku;
        item.precoUnitario = dadosProduto.preco;
        item.categoria = dadosProduto.categoria || "Sem categoria";
        item.localizacao = dadosProduto.local || "-";
        alterouPedido = true;
      }
    });
    if (alterouPedido) {
      p.categoria = categoriaAtualDoPedido(p);
      p.localizacao = localizacaoAtualDoPedido(p);
      p.quantidade = quantidadeTotalPedido(p);
    }
  });

  banco.movimentacoes.forEach((m) => {
    const temId = m.produtoId !== undefined && m.produtoId !== null;
    const mesmoId = temId && m.produtoId === dadosProduto.id;
    const mesmoNome = !temId && nomeAnterior && m.produto === nomeAnterior;
    if (mesmoId || mesmoNome) {
      m.produtoId = dadosProduto.id;
      m.produto = dadosProduto.nome;
    }
  });
}

function proximoNumero(campo, base) {
  const maior = banco.pedidos.reduce((m, p) => Math.max(m, parseInt(p[campo], 10) || 0), base);
  return String(maior + 1);
}

function itensDoPedido(pedido) {
  return Array.isArray(pedido.itensNota) ? pedido.itensNota : [];
}

function quantidadeTotalPedido(pedido) {
  return itensDoPedido(pedido).reduce((acc, i) => acc + Number(i.quantidade || 0), 0);
}

function quantidadeReservada(sku) {
  return banco.pedidos
    .filter((p) => p.statusSep === "Em separação" && !p.estoqueBaixado)
    .reduce(
      (acc, p) =>
        acc +
        itensDoPedido(p)
          .filter((i) => String(i.sku).toLowerCase() === String(sku).toLowerCase())
          .reduce((a, i) => a + Number(i.quantidade || 0), 0),
      0
    );
}

function quantidadeDisponivel(prod) {
  return Math.max(0, Number(prod.estoque || 0) - quantidadeReservada(prod.sku));
}

function badgeStatus(status) {
  const classes = {
    "Em separação": "st-separando",
    "Separado": "st-separado",
    "Pronto para envio": "st-pronto"
  };
  return `<span class="badge-status ${classes[status] || ""}">${esc(status)}</span>`;
}

function filtrarLinhas(seletor, termo, idMensagem) {
  const busca = String(termo || "").trim().toLowerCase();
  let visiveis = 0;
  document.querySelectorAll(seletor).forEach((el) => {
    const mostrar = el.textContent.toLowerCase().includes(busca);
    el.style.display = mostrar ? "" : "none";
    if (mostrar) visiveis++;
  });
  const msg = document.getElementById(idMensagem);
  if (msg) msg.classList.toggle("oculto", visiveis > 0 || !busca);
}

function abrirModal(titulo, corpoHtml, botoesHtml) {
  const fundo = document.getElementById("modal-fundo");
  const conteudo = document.getElementById("modal-conteudo");
  conteudo.innerHTML = `
    <div class="modal-topo">
      <strong>${titulo}</strong>
      <button type="button" class="modal-fechar" onclick="fecharModal()" aria-label="Fechar">X</button>
    </div>
    <div>${corpoHtml}</div>
    <div class="modal-botoes">${botoesHtml}</div>
  `;
  fundo.classList.remove("oculto");
  const primeiroCampo = conteudo.querySelector("input, select, textarea");
  if (primeiroCampo) primeiroCampo.focus();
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
    return;
  }

  const alvo = e.target;
  if (!alvo || !alvo.matches) return;

  if (e.key === "Enter" && alvo.matches("#modal-conteudo input, #modal-conteudo select")) {
    const botoes = document.querySelectorAll("#modal-conteudo .modal-botoes button");
    if (botoes.length) {
      e.preventDefault();
      botoes[botoes.length - 1].click();
    }
    return;
  }

  if ((e.key === "Enter" || e.key === " ") && alvo.matches(".item-menu, #logo-sidebar, .card-status-sep, .linha-clicavel")) {
    e.preventDefault();
    alvo.click();
  }
});

function mostrarErroLogin(texto) {
  const el = document.getElementById("login-erro");
  el.textContent = texto;
  el.classList.remove("oculto");
}

function limparErroLogin() {
  const el = document.getElementById("login-erro");
  if (el) el.classList.add("oculto");
}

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

function abrirModalEsqueceuSenha() {
  const campoEmail = document.getElementById("input-email");
  const emailAtual = campoEmail ? campoEmail.value.trim() : "";

  abrirModal(
    "Recuperar Senha",
    `
      <p style="margin-bottom: 10px; font-size: 13px; color: #cccccc;">
        Informe seu e-mail para receber o código de redefinição de senha:
      </p>
      <input id="email-recuperacao" type="email" class="campo" placeholder="Digite seu email" value="${esc(emailAtual)}" />
    `,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar</button>
      <button type="button" class="btn-azul" onclick="enviarRecuperacaoSenha()">enviar código</button>
    `
  );
}

function enviarRecuperacaoSenha() {
  const validacao = AgenteValidadorEmail.validarAcessoCadastrado(lerCampo("email-recuperacao"));

  if (!validacao.valido) {
    mostrarAviso(validacao.erro, "erro");
    return;
  }

  const email = validacao.email;
  const codigoGerado = String(Math.floor(100000 + Math.random() * 900000));
  dadosRecuperacaoTemp = { email: email, codigo: codigoGerado };

  mostrarAviso("Simulação: código " + codigoGerado + " enviado para " + email);
  abrirPopupRedefinirSenha();
}

function abrirPopupRedefinirSenha() {
  if (!dadosRecuperacaoTemp) return;

  abrirModal(
    "Redefinir Senha",
    `
      <div class="aviso-simulacao-senha">
        <div>Simulação de e-mail enviado para <strong>${esc(dadosRecuperacaoTemp.email)}</strong></div>
        <div style="margin-top: 4px;">Seu código de recuperação: <strong style="color: #64b5f6; letter-spacing: 2px;">${esc(dadosRecuperacaoTemp.codigo)}</strong></div>
      </div>

      <div style="display: grid; gap: 10px;">
        <div>
          <label class="rotulo-modal" for="codigo-recuperacao">Código de verificação</label>
          <input id="codigo-recuperacao" type="text" maxlength="6" inputmode="numeric" class="campo" placeholder="Digite o código de 6 dígitos" />
        </div>

        <div>
          <label class="rotulo-modal" for="nova-senha-recuperacao">Nova senha</label>
          <input id="nova-senha-recuperacao" type="password" class="campo" placeholder="Digite a nova senha" />
        </div>

        <div>
          <label class="rotulo-modal" for="confirma-senha-recuperacao">Confirmar nova senha</label>
          <input id="confirma-senha-recuperacao" type="password" class="campo" placeholder="Confirme a nova senha" />
        </div>
      </div>
    `,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar</button>
      <button type="button" class="btn-azul" onclick="confirmarRedefinicaoSenha()">redefinir senha</button>
    `
  );
}

function confirmarRedefinicaoSenha() {
  if (!dadosRecuperacaoTemp) return;

  const codigo = lerCampo("codigo-recuperacao");
  const novaSenha = lerCampo("nova-senha-recuperacao");
  const confirmaSenha = lerCampo("confirma-senha-recuperacao");

  if (codigo !== dadosRecuperacaoTemp.codigo) {
    mostrarAviso("Código de verificação incorreto.", "erro");
    return;
  }

  if (!novaSenha) {
    mostrarAviso("Digite a nova senha.", "erro");
    return;
  }

  if (novaSenha !== confirmaSenha) {
    mostrarAviso("As senhas não conferem.", "erro");
    return;
  }

  const validacao = AgenteValidadorEmail.validarAcessoCadastrado(dadosRecuperacaoTemp.email);
  if (!validacao.valido || !validacao.usuario) {
    mostrarAviso(validacao.erro || "Usuário não cadastrado.", "erro");
    return;
  }
  const email = validacao.email;
  const usuario = validacao.usuario;

  usuario.senha = novaSenha;
  salvarBanco();
  dadosRecuperacaoTemp = null;
  fecharModal();

  limparErroLogin();
  document.getElementById("input-email").value = email;
  const campoSenha = document.getElementById("input-senha");
  campoSenha.value = "";
  campoSenha.focus();
  mostrarAviso("Senha redefinida com sucesso! Faça login com a nova senha.", "sucesso");
}

// ===== LOGIN: entrada, logout e recuperação de senha =====
function fazerLogin(event) {
  event.preventDefault();
  limparErroLogin();

  const campoEmail = document.getElementById("input-email");
  const campoSenha = document.getElementById("input-senha");
  const validacao = AgenteValidadorEmail.validarAcessoCadastrado(campoEmail.value);
  const senha = campoSenha.value.trim();

  if (!validacao.valido) {
    mostrarErroLogin(validacao.erro);
    campoEmail.focus();
    return;
  }

  const usuario = validacao.usuario;

  if (usuario.senha !== senha) {
    mostrarErroLogin("Senha incorreta.");
    campoSenha.focus();
    campoSenha.select();
    return;
  }

  banco.usuarioLogado = usuarioPublico(usuario);
  banco.lembrar = document.getElementById("check-lembrar").checked;
  banco.historicoAtividades.unshift({
    nome: usuario.nome,
    cargo: usuario.cargo,
    logou: dataHoraAtual()
  });
  banco.historicoAtividades = banco.historicoAtividades.slice(0, 200);
  salvarBanco();

  try {
    sessionStorage.setItem(CHAVE_SESSAO, usuario.email);
  } catch (e) {}

  campoSenha.value = "";
  iniciarInterfaceLogada();
}

function fazerLogout() {
  banco.usuarioLogado = null;
  produtoEmEdicaoId = null;
  imagemProdutoTemp = "";
  pedidoSelecionadoId = null;
  subTelaCadastros = "novo-produto";
  usuarioSelecionadoId = null;
  novoUsuarioTemp = null;
  filtroStatusSep = "";
  filtroApenasBaixoEstoque = false;
  fecharModal();
  salvarBanco();

  try {
    sessionStorage.removeItem(CHAVE_SESSAO);
  } catch (e) {}

  document.getElementById("sidebar").classList.remove("aberta-mobile");
  document.getElementById("sistema-wrapper").classList.add("oculto");
  document.getElementById("tela-login").classList.remove("oculto");

  const campoSenha = document.getElementById("input-senha");
  campoSenha.value = "";
  campoSenha.type = "password";
  document.getElementById("botao-mostrar-senha").textContent = "Mostrar";
  limparErroLogin();
  document.getElementById("input-email").focus();
}

function iniciarInterfaceLogada() {
  document.getElementById("tela-login").classList.add("oculto");
  document.getElementById("sistema-wrapper").classList.remove("oculto");

  aplicarTema();

  const cargoAtual = banco.usuarioLogado.cargo;
  const perms = obterPermissoesCargo(cargoAtual);
  atualizarBotaoUsuarioTopo();

  document.querySelectorAll(".perm-vendas").forEach((el) => {
    el.classList.toggle("oculto", !perms.vendas);
  });

  document.querySelectorAll(".perm-cadastros").forEach((el) => {
    el.classList.toggle("oculto", !perms.cadastros);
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

// ===== NAVEGAÇÃO: troca de telas e controle de permissões =====
function abrirTela(nomeTela) {
  if (!banco.usuarioLogado) return;

  const cargoAtual = banco.usuarioLogado.cargo;
  const perms = obterPermissoesCargo(cargoAtual);

  const telasRestritasGerente = [
    "gerenciar-usuarios",
    "adicionar-usuario",
    "historico-atividades",
    "gerenciar-categorias",
    "adicionar-categoria"
  ];

  if (nomeTela === "vendas" && !perms.vendas) {
    mostrarAviso("Acesso restrito para o cargo " + cargoAtual + ".", "erro");
    return;
  }

  if (nomeTela === "cadastros" && !perms.cadastros) {
    mostrarAviso("Acesso restrito para o cargo " + cargoAtual + ".", "erro");
    return;
  }

  if (telasRestritasGerente.includes(nomeTela) && !perms.avancadoGerente) {
    mostrarAviso("Acesso restrito ao Gerente.", "erro");
    return;
  }

  if (nomeTela === "cadastros" && telaAtual !== "cadastros") {
    produtoEmEdicaoId = null;
    imagemProdutoTemp = "";
  }

  if (nomeTela === "gerenciar-usuarios") {
    usuarioSelecionadoId = null;
  }

  telaAtual = nomeTela;

  document.getElementById("sidebar").classList.remove("aberta-mobile");

  const menuPai = {
    "dados-nota": "separacao",
    "gerenciar-usuarios": "configuracoes",
    "adicionar-usuario": "configuracoes",
    "historico-atividades": "configuracoes",
    "gerenciar-categorias": "configuracoes",
    "adicionar-categoria": "configuracoes"
  };

  document.querySelectorAll(".item-menu").forEach((item) => item.classList.remove("ativo"));
  const itemAtivo = document.getElementById("nav-" + (menuPai[nomeTela] || nomeTela));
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

  window.scrollTo(0, 0);
}

function abrirEstoquePeloDashboard(apenasBaixo) {
  const cargoAtual = banco.usuarioLogado ? banco.usuarioLogado.cargo : "";
  const perms = obterPermissoesCargo(cargoAtual);
  if (!perms.cadastros) return;
  subTelaCadastros = "estoque";
  filtroApenasBaixoEstoque = Boolean(apenasBaixo);
  abrirTela("cadastros");
}

// ===== PÁGINA: Início (dashboard) =====
function renderizarDashboard() {
  const totalProdutos = banco.produtos.length;
  const totalEstoque = banco.produtos.reduce((acc, p) => acc + Math.max(0, Number(p.estoque || 0)), 0);
  const listaBaixoEstoque = banco.produtos.filter((p) => Number(p.estoque || 0) <= LIMITE_BAIXO_ESTOQUE);
  const qtdProdutosBaixo = listaBaixoEstoque.length;
  const unidadesBaixoEstoque = listaBaixoEstoque.reduce((acc, p) => acc + Math.max(0, Number(p.estoque || 0)), 0);
  const usuario = banco.usuarioLogado;
  const podeAbrirEstoque = obterPermissoesCargo(usuario.cargo).cadastros;

  const resumoEstoqueTexto =
    totalProdutos === 0
      ? "Nenhum produto cadastrado ainda"
      : `Saldo real somado de ${totalProdutos} ${totalProdutos === 1 ? "produto cadastrado" : "produtos cadastrados"}`;

  const resumoBaixoTexto =
    totalProdutos === 0
      ? `Nenhum produto cadastrado (limite: até ${LIMITE_BAIXO_ESTOQUE} un.)`
      : qtdProdutosBaixo === 0
        ? `Nenhum item com estoque até ${LIMITE_BAIXO_ESTOQUE} un.`
        : `${qtdProdutosBaixo} ${qtdProdutosBaixo === 1 ? "produto" : "produtos"} (${unidadesBaixoEstoque.toLocaleString("pt-BR")} un. somadas até ${LIMITE_BAIXO_ESTOQUE} un.)`;

  const linhasTabela = banco.movimentacoes
    .map((m) => {
      const ehEntrada = m.tipo === "Entrada";
      const corTipo = ehEntrada ? "#2e7d32" : "#d32f2f";
      const prodAtual =
        m.produtoId !== undefined && m.produtoId !== null
          ? banco.produtos.find((p) => p.id === m.produtoId)
          : null;
      const nomeProd = prodAtual ? prodAtual.nome : m.produto;
      return `
        <tr class="linha-filtravel">
          <td>${esc(m.dataHora)}</td>
          <td style="color: ${corTipo}; font-weight: bold;">${esc(m.tipo)}</td>
          <td>${esc(nomeProd)}</td>
          <td>${esc(m.quantidade)}</td>
          <td>${esc(m.usuario)}</td>
        </tr>
      `;
    })
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <div class="dash-topo">
      <h1 style="font-size: 24px;">Bem-vindo, ${esc(usuario.nome)}!</h1>

      <div class="dash-busca-perfil">
        <input id="busca-dash" type="text" class="campo" style="width: 240px;" placeholder="Pesquisar movimentações..." oninput="filtrarTabelaDashboard()" />
        ${botaoUsuarioHtml(usuario)}
      </div>
    </div>

    <div class="grid-cards-dash">
      <div class="card-branco-dash ${podeAbrirEstoque ? "card-dash-clicavel linha-clicavel" : ""}" ${podeAbrirEstoque ? 'tabindex="0" role="button" title="Clique para ver os produtos em estoque" onclick="abrirEstoquePeloDashboard(false)"' : ""}>
        <div class="card-branco-topo" style="margin-bottom: 0;">
          <div class="icone-quadrado-azul">
            <svg width="24" height="24" fill="none" stroke="#1a73e8" stroke-width="2" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
          </div>
          <div>
            <div style="font-size: 14px; font-weight: bold;">Produtos em estoque</div>
            <div class="numero-grande-azul">${totalEstoque.toLocaleString("pt-BR")}</div>
            <div style="font-size: 13px; color: #666666;">${esc(resumoEstoqueTexto)}</div>
          </div>
        </div>
      </div>

      <div class="card-branco-dash ${podeAbrirEstoque ? "card-dash-clicavel linha-clicavel" : ""}" ${podeAbrirEstoque ? 'tabindex="0" role="button" title="Clique para ver itens com baixo estoque" onclick="abrirEstoquePeloDashboard(true)"' : ""}>
        <div class="card-branco-topo" style="margin-bottom: 0;">
          <div class="icone-quadrado-vermelho">!</div>
          <div>
            <div style="font-size: 14px; font-weight: bold;">Itens com baixo estoque</div>
            <div class="numero-grande-vermelho">${qtdProdutosBaixo.toLocaleString("pt-BR")}</div>
            <div style="font-size: 13px; color: #666666;">${esc(resumoBaixoTexto)}</div>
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
            ${linhasTabela || '<tr><td colspan="5">Nenhuma movimentação registrada.</td></tr>'}
          </tbody>
        </table>
      </div>
      <p id="dash-sem-resultado" class="msg-vazia oculto">Nenhuma movimentação encontrada para a busca.</p>
    </div>
  `;
}

function filtrarTabelaDashboard() {
  filtrarLinhas("#tabela-movimentacoes tbody tr.linha-filtravel", document.getElementById("busca-dash").value, "dash-sem-resultado");
}

// ===== PÁGINA: Cadastros (produtos e estoque) =====
function renderizarCadastros() {
  let conteudoSub = "";

  if (subTelaCadastros === "novo-produto") {
    conteudoSub = montarFormularioProduto();
  } else if (subTelaCadastros === "estoque") {
    conteudoSub = montarListaProdutosCadastrados();
  }

  const placeholderBusca = subTelaCadastros === "estoque"
    ? "Pesquisar produto..."
    : "Pesquisar no estoque (Enter)...";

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

      <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
        <input id="busca-cadastros" type="text" class="campo" style="width: 240px;" placeholder="${placeholderBusca}" oninput="filtrarNoCadastros(event)" onkeydown="if (event.key === 'Enter') filtrarNoCadastros(event)" />
        ${botaoUsuarioHtml(banco.usuarioLogado)}
      </div>
    </div>

    <div>
      ${conteudoSub}
    </div>
  `;
}

function mudarSubCadastros(sub) {
  subTelaCadastros = sub;
  filtroApenasBaixoEstoque = false;
  if (sub === "novo-produto") {
    produtoEmEdicaoId = null;
    imagemProdutoTemp = "";
  }
  renderizarCadastros();
}

function filtrarNoCadastros(event) {
  const campo = document.getElementById("busca-cadastros");

  if (subTelaCadastros !== "estoque") {
    if (!event || event.key !== "Enter" || !campo.value.trim()) return;
    const termo = campo.value;
    subTelaCadastros = "estoque";
    produtoEmEdicaoId = null;
    imagemProdutoTemp = "";
    renderizarCadastros();
    const novoCampo = document.getElementById("busca-cadastros");
    novoCampo.value = termo;
    novoCampo.focus();
  }

  filtrarLinhas(".item-filtravel-cad", document.getElementById("busca-cadastros").value, "cad-sem-resultado");
}

function montarFormularioProduto() {
  const prod = produtoEmEdicaoId
    ? banco.produtos.find((p) => p.id === produtoEmEdicaoId)
    : null;

  const nome = prod ? prod.nome : "";
  const sku = prod ? prod.sku : "";
  const preco = prod ? prod.preco : "";
  const estoque = prod ? prod.estoque : "";
  const fornecedor = prod ? prod.fornecedor : "";
  const local = prod ? prod.local : "";
  const breve = prod ? prod.breveDescricao : "";
  const completa = prod ? prod.descricaoCompleta : "";
  const img = imagemProdutoTemp || (prod && prod.imagem ? prod.imagem : IMG_SEM_FOTO);

  const categoriaAtual = prod && prod.categoria ? prod.categoria : "";
  const listaCategorias = banco.categorias.slice();
  if (categoriaAtual && !listaCategorias.includes(categoriaAtual)) listaCategorias.push(categoriaAtual);
  const opcoesCategoria = ['<option value="">Sem categoria</option>']
    .concat(
      listaCategorias.map(
        (c) => `<option value="${esc(c)}" ${c === categoriaAtual ? "selected" : ""}>${esc(c)}</option>`
      )
    )
    .join("");

  return `
    <div class="caixa">
      <div class="cad-cabecalho">
        <h2 style="font-size: 18px;">${prod ? "EDITAR PRODUTO" : "CADASTRO DE PRODUTOS"}</h2>
        ${prod ? `<button type="button" class="btn-borda-vermelha" onclick="abrirModalExcluirProduto(${prod.id})">Excluir Produto</button>` : ""}
      </div>

      <form onsubmit="salvarProdutoFormulario(event)">
        <div class="campo-grupo" style="margin-bottom: 18px;">
          <label for="prod-nome">Nome do Produto</label>
          <input id="prod-nome" type="text" class="campo" required placeholder="Ex: Tampa Móvel de Vidro" value="${esc(nome)}" />
        </div>

        <div class="grid-form-produto">
          <div class="caixa-imagem-produto">
            <strong style="font-size: 13px;">Imagens</strong>
            <div class="preview-foto">
              <img id="img-preview-prod" src="${esc(img)}" alt="Imagem do produto" onerror="this.onerror=null; this.src='${IMG_SEM_FOTO}'" style="max-width: 100%; max-height: 155px; object-fit: cover;" />
            </div>
            <input type="file" id="input-foto-prod" accept="image/*" class="oculto" onchange="carregarFotoProduto(event)" />
            <button type="button" class="btn-cinza" style="width: 100%; font-size: 12px;" onclick="document.getElementById('input-foto-prod').click()">
              Selecionar Imagem
            </button>
          </div>

          <div>
            <div class="grid-campos-3">
              <div class="campo-grupo">
                <label for="prod-sku">SKU:</label>
                <input id="prod-sku" type="text" class="campo" required placeholder="Código SKU" value="${esc(sku)}" />
              </div>
              <div class="campo-grupo">
                <label for="prod-preco">Preço (R$):</label>
                <input id="prod-preco" type="number" step="0.01" min="0" class="campo" required placeholder="0,00" value="${esc(preco)}" />
              </div>
              <div class="campo-grupo">
                <label for="prod-estoque">Estoque (un.):</label>
                <input id="prod-estoque" type="number" step="1" min="0" class="campo" required placeholder="0" value="${esc(estoque)}" />
              </div>
            </div>

            <div class="grid-campos-3" style="margin-top: 14px;">
              <div class="campo-grupo">
                <label for="prod-local">Local no Estoque:</label>
                <input id="prod-local" type="text" class="campo" placeholder="Ex: Matriz - A 01" value="${esc(local)}" />
              </div>
              <div class="campo-grupo">
                <label for="prod-fornecedor">Fornecedor:</label>
                <input id="prod-fornecedor" type="text" class="campo" placeholder="Nome do fornecedor" value="${esc(fornecedor)}" />
              </div>
              <div class="campo-grupo">
                <label for="prod-categoria">Categoria:</label>
                <select id="prod-categoria" class="campo">${opcoesCategoria}</select>
              </div>
            </div>
          </div>
        </div>

        <div class="grid-campos-2">
          <div class="campo-grupo">
            <label for="prod-breve">Breve descrição:</label>
            <textarea id="prod-breve" class="campo" rows="6" placeholder="Resumo curto do produto...">${esc(breve)}</textarea>
          </div>

          <div class="campo-grupo">
            <label for="prod-completa">Descrição do Produto:</label>
            <textarea id="prod-completa" class="campo" rows="6" placeholder="Especificações técnicas e detalhes...">${esc(completa)}</textarea>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
          ${prod ? `<button type="button" class="btn-cinza" onclick="mudarSubCadastros('estoque')">Cancelar</button>` : ""}
          <button type="submit" class="btn-azul">Salvar Produto</button>
        </div>
      </form>
    </div>
  `;
}

function carregarFotoProduto(event) {
  const arquivo = event.target.files[0];
  if (!arquivo) return;

  if (!arquivo.type || arquivo.type.indexOf("image/") !== 0) {
    mostrarAviso("Selecione um arquivo de imagem.", "erro");
    return;
  }

  const leitor = new FileReader();
  leitor.onload = function (e) {
    const imagem = new Image();
    imagem.onload = function () {
      const maximo = 600;
      const escala = Math.min(1, maximo / Math.max(imagem.width, imagem.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(imagem.width * escala));
      canvas.height = Math.max(1, Math.round(imagem.height * escala));
      const preview = document.getElementById("img-preview-prod");
      if (!preview) return;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(imagem, 0, 0, canvas.width, canvas.height);
      imagemProdutoTemp = canvas.toDataURL("image/jpeg", 0.8);
      preview.src = imagemProdutoTemp;
    };
    imagem.onerror = function () {
      mostrarAviso("Não foi possível ler essa imagem.", "erro");
    };
    imagem.src = e.target.result;
  };
  leitor.onerror = function () {
    mostrarAviso("Não foi possível ler o arquivo selecionado.", "erro");
  };
  leitor.readAsDataURL(arquivo);
}

function salvarProdutoFormulario(event) {
  if (event) event.preventDefault();

  const nome = lerCampo("prod-nome");
  const sku = lerCampo("prod-sku");
  const preco = parseFloat(document.getElementById("prod-preco").value);
  const estoque = parseInt(document.getElementById("prod-estoque").value, 10);

  if (!nome || !sku) {
    mostrarAviso("Preencha pelo menos o Nome e o SKU do produto.", "erro");
    return;
  }

  if (isNaN(preco) || preco < 0) {
    mostrarAviso("Informe um preço válido (zero ou maior).", "erro");
    return;
  }

  if (isNaN(estoque) || estoque < 0) {
    mostrarAviso("Informe um estoque válido (zero ou maior).", "erro");
    return;
  }

  const idx = produtoEmEdicaoId ? banco.produtos.findIndex((p) => p.id === produtoEmEdicaoId) : -1;
  const anterior = idx >= 0 ? banco.produtos[idx] : null;

  const skuDuplicado = banco.produtos.some(
    (p) => (!anterior || p.id !== anterior.id) && String(p.sku).toLowerCase() === sku.toLowerCase()
  );
  if (skuDuplicado) {
    mostrarAviso("Já existe um produto com o SKU " + sku + ".", "erro");
    return;
  }

  const dadosProduto = {
    id: anterior ? anterior.id : Date.now(),
    nome: nome,
    sku: sku,
    preco: preco,
    estoque: estoque,
    fornecedor: lerCampo("prod-fornecedor"),
    categoria: lerCampo("prod-categoria"),
    local: lerCampo("prod-local") || "Matriz - A 01",
    breveDescricao: lerCampo("prod-breve"),
    descricaoCompleta: lerCampo("prod-completa"),
    imagem: imagemProdutoTemp || (anterior ? anterior.imagem : "")
  };

  const diferenca = anterior ? estoque - Number(anterior.estoque || 0) : estoque;
  if (diferenca !== 0) {
    registrarMovimentacao(diferenca > 0 ? "Entrada" : "Saída", nome, Math.abs(diferenca), dadosProduto.id);
  }

  if (anterior) {
    banco.produtos[idx] = dadosProduto;
    sincronizarProdutoEmTodasAsGuias(dadosProduto, anterior.sku, anterior.nome);
  } else {
    banco.produtos.unshift(dadosProduto);
  }

  salvarBanco();
  produtoEmEdicaoId = null;
  imagemProdutoTemp = "";
  mostrarAviso(anterior ? "Produto atualizado com sucesso!" : "Produto cadastrado com sucesso!", "sucesso");
  mudarSubCadastros("estoque");
}

function editarProduto(id) {
  produtoEmEdicaoId = id;
  imagemProdutoTemp = "";
  subTelaCadastros = "novo-produto";
  renderizarCadastros();
  window.scrollTo(0, 0);
}

function alternarFiltroBaixoEstoque() {
  filtroApenasBaixoEstoque = !filtroApenasBaixoEstoque;
  renderizarCadastros();
}

function montarListaProdutosCadastrados() {
  const listaExibida = filtroApenasBaixoEstoque
    ? banco.produtos.filter((p) => Number(p.estoque || 0) <= LIMITE_BAIXO_ESTOQUE)
    : banco.produtos;

  const cards = listaExibida
    .map((p) => {
      const baixo = Number(p.estoque || 0) <= LIMITE_BAIXO_ESTOQUE;
      return `
      <div class="card-produto-item item-filtravel-cad">
        <div style="display: flex; gap: 14px; align-items: center; margin-bottom: 12px;">
          <img src="${esc(p.imagem || IMG_SEM_FOTO)}" alt="${esc(p.nome)}" onerror="this.onerror=null; this.src='${IMG_SEM_FOTO}'" style="width: 64px; height: 64px; object-fit: cover; border-radius: 4px; border: 1px solid var(--borda); flex-shrink: 0;" />
          <div class="card-produto-dados" style="flex: 1; margin-bottom: 0;">
            <div>
              <div style="font-size: 12px; color: var(--texto-suave);">Produto:</div>
              <div style="font-weight: 600;">${esc(p.nome)}</div>
            </div>
            <div>
              <div style="font-size: 12px; color: var(--texto-suave);">SKU:</div>
              <div>${esc(p.sku)}</div>
            </div>
            <div>
              <div style="font-size: 12px; color: var(--texto-suave);">Preço:</div>
              <div style="font-weight: 600; color: var(--azul-claro);">${formatarMoeda(p.preco)}</div>
            </div>
          </div>
        </div>
        <div style="font-size: 12px; color: var(--texto-suave); margin-bottom: 10px;">
          Local: <strong>${esc(p.local || "Matriz - A 01")}</strong>
          ${p.categoria ? ` | Categoria: <strong>${esc(p.categoria)}</strong>` : ""}
          ${p.fornecedor ? ` | Fornecedor: <strong>${esc(p.fornecedor)}</strong>` : ""}
        </div>
        <div class="card-produto-rodape">
          <span>Estoque real: <strong>${esc(p.estoque)} un.</strong> ${baixo ? '<span class="badge-baixo">Baixo estoque</span>' : ""}</span>
          <div style="display: flex; gap: 8px;">
            <button type="button" class="btn-borda-azul" onclick="editarProduto(${p.id})">Editar</button>
            <button type="button" class="btn-borda-vermelha" onclick="abrirModalExcluirProduto(${p.id})">Excluir</button>
          </div>
        </div>
      </div>
    `;
    })
    .join("");

  return `
    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 16px;">
      <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
        <h2 style="font-size: 18px;">ESTOQUE DE PRODUTOS</h2>
        <button type="button" class="${filtroApenasBaixoEstoque ? "btn-azul" : "btn-borda-azul"}" onclick="alternarFiltroBaixoEstoque()">
          ${filtroApenasBaixoEstoque ? "Mostrando baixo estoque (limpar)" : `Filtrar baixo estoque (até ${LIMITE_BAIXO_ESTOQUE} un.)`}
        </button>
      </div>
      <button type="button" class="btn-azul" onclick="mudarSubCadastros('novo-produto')">+ Novo Produto</button>
    </div>
    ${
      cards
        ? `<div class="grid-produtos-lista">${cards}</div>`
        : `<p class="msg-vazia">${filtroApenasBaixoEstoque ? "Nenhum produto está com baixo estoque no momento." : 'Nenhum produto cadastrado. Clique em "+ Novo Produto" para cadastrar itens reais.'}</p>`
    }
    <p id="cad-sem-resultado" class="msg-vazia oculto">Nenhum produto encontrado para a busca.</p>
  `;
}

function abrirModalExcluirProduto(id) {
  const prod = banco.produtos.find((p) => p.id === id);
  if (!prod) return;

  const pedidosVinculados = banco.pedidos.filter(
    (p) =>
      p.statusSep !== "Pronto para envio" &&
      itensDoPedido(p).some((i) => i.produtoId === prod.id || String(i.sku).toLowerCase() === String(prod.sku).toLowerCase())
  ).length;

  if (pedidosVinculados > 0) {
    mostrarAviso(
      `Não é possível excluir "${prod.nome}" enquanto houver ${pedidosVinculados} pedido(s) em andamento vinculado(s) a ele.`,
      "erro"
    );
    return;
  }

  abrirModal(
    "StockControl - Excluir Produto",
    `
      <p style="font-weight: bold; margin-bottom: 8px;">
        Tem certeza de que deseja excluir "${esc(prod.nome)}" do estoque?
      </p>
      <p style="font-size: 13px; color: #cccccc;">
        Obs: após clicar em "Sim" o produto será removido permanentemente do estoque.
      </p>
    `,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">Não</button>
      <button type="button" class="btn-borda-vermelha" onclick="confirmarExclusaoProduto(${id})">Sim</button>
    `
  );
}

function confirmarExclusaoProduto(id) {
  const prod = banco.produtos.find((p) => p.id === id);
  if (prod && Number(prod.estoque || 0) > 0) {
    registrarMovimentacao("Saída", prod.nome, Number(prod.estoque), prod.id);
  }
  banco.produtos = banco.produtos.filter((p) => p.id !== id);
  salvarBanco();
  fecharModal();
  produtoEmEdicaoId = null;
  mostrarAviso("Produto excluído do estoque.", "sucesso");
  mudarSubCadastros("estoque");
}

function criarPedido(cliente, prod, qtd, transportadora, numeroPedido) {
  const hoje = dataAtual();
  const transp = transportadora || "Transportadora Rápida";

  prod.estoque = Math.max(0, Number(prod.estoque || 0) - Number(qtd || 0));
  registrarMovimentacao("Saída", prod.nome, qtd, prod.id);

  const pedido = {
    id: Date.now(),
    numeroPedido: numeroPedido || proximoNumero("numeroPedido", 1000),
    numeroNota: proximoNumero("numeroNota", 5000),
    cliente: cliente,
    codigoInterno: proximoNumero("codigoInterno", 10000),
    categoria: prod.categoria || "Sem categoria",
    quantidade: qtd,
    localizacao: prod.local || "-",
    entrada: hoje,
    dataPedido: hoje,
    dataEmissao: hoje,
    transportadora: transp,
    volumes: 1,
    statusSep: "Em separação",
    statusAtivo: "Ativo",
    estoqueBaixado: true,
    enviadoExpedicao: false,
    itensNota: [
      {
        produtoId: prod.id,
        produto: prod.nome,
        sku: prod.sku,
        precoUnitario: Number(prod.preco || 0),
        categoria: prod.categoria || "Sem categoria",
        localizacao: prod.local || "-",
        quantidade: qtd,
        transportadora: transp
      }
    ]
  };
  banco.pedidos.unshift(pedido);
  return pedido;
}

function estornarEstoqueItensPedido(pedido, itens) {
  if (!pedido || !pedido.estoqueBaixado || pedido.statusSep === "Pronto para envio") return;
  itens.forEach((item) => {
    const prod = buscarProdutoDoItem(item);
    const qtd = Number(item.quantidade || 0);
    if (prod && qtd > 0) {
      prod.estoque = Number(prod.estoque || 0) + qtd;
      registrarMovimentacao("Entrada", prod.nome, qtd, prod.id);
    }
  });
}

function abrirModalExcluirPedido(id, telaOrigem) {
  const pedido = banco.pedidos.find((p) => p.id === id);
  if (!pedido) return;

  const nomesPorTela = {
    vendas: { titulo: "Excluir Venda", item: "esta venda" },
    separacao: { titulo: "Excluir Separação", item: "este pedido da separação" },
    expedicao: { titulo: "Excluir Expedição", item: "este registro da expedição" }
  };

  const info = nomesPorTela[telaOrigem] || { titulo: "Excluir Registro", item: "este registro" };
  const jaEnviado = pedido.statusSep === "Pronto para envio";

  abrirModal(
    `StockControl - ${info.titulo}`,
    `
      <p style="font-weight: bold; margin-bottom: 8px;">
        Tem certeza de que deseja excluir ${info.item} (#${esc(pedido.numeroPedido)})?
      </p>
      <p style="font-size: 13px; color: ${jaEnviado ? "#ef9a9a" : "#a5d6a7"}; margin-bottom: 8px;">
        ${
          jaEnviado
            ? "Este pedido já foi liberado para envio na Expedição; o estoque já despachado não será estornado."
            : "As quantidades deste pedido serão devolvidas automaticamente ao saldo real do estoque."
        }
      </p>
      <p style="font-size: 13px; color: #cccccc;">
        Obs: o registro será removido permanentemente do sistema.
      </p>
    `,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">Não</button>
      <button type="button" class="btn-borda-vermelha" onclick="confirmarExclusaoPedido(${id}, '${telaOrigem}')">Sim</button>
    `
  );
}

function confirmarExclusaoPedido(id, telaOrigem) {
  const pedido = banco.pedidos.find((p) => p.id === id);
  if (pedido) {
    estornarEstoqueItensPedido(pedido, itensDoPedido(pedido));
  }
  banco.pedidos = banco.pedidos.filter((p) => p.id !== id);
  salvarBanco();
  fecharModal();

  const mensagens = {
    vendas: "Venda excluída e estoque atualizado.",
    separacao: "Pedido removido da separação e estoque atualizado.",
    expedicao: "Registro de expedição excluído."
  };

  mostrarAviso(mensagens[telaOrigem] || "Registro excluído com sucesso.", "sucesso");
  abrirTela(telaOrigem);
}

// ===== PÁGINA: Separação de pedidos =====
function renderizarSeparacao() {
  const contar = (status) => banco.pedidos.filter((p) => p.statusSep === status).length;
  const emSep = contar("Em separação");
  const separado = contar("Separado");
  const pronto = contar("Pronto para envio");

  const pedidosVisiveis = filtroStatusSep
    ? banco.pedidos.filter((p) => p.statusSep === filtroStatusSep)
    : banco.pedidos;

  const linhas = pedidosVisiveis
    .map((p) => {
      const itensTexto = itensDoPedido(p)
        .map(dadosAtuaisItemPedido)
        .map((i) => `${esc(i.produto)} [SKU: ${esc(i.sku)}]`)
        .join(", ");
      return `
      <tr class="linha-filtravel linha-clicavel" tabindex="0" style="cursor: pointer;" title="Clique no pedido para abrir detalhes e enviar à expedição" onclick="abrirDadosNota(${p.id})">
        <td>#${esc(p.numeroPedido)}</td>
        <td><strong>${esc(p.cliente)}</strong></td>
        <td>${itensTexto || "-"}</td>
        <td>${esc(categoriaAtualDoPedido(p))}</td>
        <td>${quantidadeTotalPedido(p)}</td>
        <td>${esc(localizacaoAtualDoPedido(p))}</td>
        <td>${esc(p.entrada)}</td>
        <td>${badgeStatus(p.statusSep)}</td>
        <td>
          <button type="button" class="btn-borda-vermelha" onclick="event.stopPropagation(); abrirModalExcluirPedido(${p.id}, 'separacao')">Excluir</button>
        </td>
      </tr>
    `;
    })
    .join("");

  const cartaoStatus = (status, quantidade, cor) => {
    const ativo = filtroStatusSep === status;
    return `
      <div class="card-status-sep ${ativo ? "card-ativo" : ""}" tabindex="0" role="button" aria-pressed="${ativo}" title="Clique para filtrar pedidos com status: ${status}" onclick="filtrarPorStatusSep('${status}')">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 13px; color: var(--texto-suave); font-weight: 600;">${status}</span>
          ${ativo ? '<span style="font-size: 11px; color: var(--azul-claro); font-weight: 600;">Filtro ativo</span>' : ""}
        </div>
        <div style="font-size: 26px; font-weight: bold; ${cor ? `color: ${cor};` : ""}">${quantidade}</div>
      </div>
    `;
  };

  document.getElementById("area-dinamica").innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
      <h1 style="font-size: 22px;">Separação de Pedidos</h1>
      <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
        <input id="busca-sep" type="text" class="campo" style="width: 240px;" placeholder="Pesquisar pedido ou item..." oninput="filtrarTabelaSeparacao()" />
        ${botaoUsuarioHtml(banco.usuarioLogado)}
      </div>
    </div>

    <div class="grid-status-sep">
      ${cartaoStatus("Em separação", emSep, "#3399ff")}
      ${cartaoStatus("Separado", separado, "#66bb6a")}
      ${cartaoStatus("Pronto para envio", pronto, "#8e5bd6")}
    </div>

    ${
      filtroStatusSep
        ? `<p style="font-size: 13px; color: var(--texto-suave); margin-bottom: 12px;">Mostrando aba: <strong>${esc(filtroStatusSep)}</strong> | <button type="button" class="link-azul" onclick="filtrarPorStatusSep('')">mostrar todos (${banco.pedidos.length})</button></p>`
        : `<p style="font-size: 12px; color: var(--texto-suave); margin-bottom: 12px;">Clique nas abas acima para filtrar por etapa ou clique em um pedido na tabela para enviá-lo à expedição.</p>`
    }

    <div class="caixa">
      <div class="tabela-wrap">
        <table class="tabela" id="tabela-separacao">
          <thead>
            <tr>
              <th>N° Pedido</th>
              <th>Cliente</th>
              <th>Itens</th>
              <th>Categoria</th>
              <th>Quantidade</th>
              <th>Localização</th>
              <th>Entrada</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            ${linhas || `<tr><td colspan="9">${filtroStatusSep ? "Nenhum pedido com este status." : "Nenhum pedido na separação. Confirme uma venda na aba Vendas para iniciar."}</td></tr>`}
          </tbody>
        </table>
      </div>
      <p id="sep-sem-resultado" class="msg-vazia oculto">Nenhum pedido encontrado para a busca.</p>
    </div>
  `;
}

function filtrarPorStatusSep(status) {
  filtroStatusSep = filtroStatusSep === status ? "" : status;
  renderizarSeparacao();
}

function filtrarTabelaSeparacao() {
  filtrarLinhas("#tabela-separacao tbody tr.linha-filtravel", document.getElementById("busca-sep").value, "sep-sem-resultado");
}

function abrirDadosNota(id) {
  pedidoSelecionadoId = id;
  abrirTela("dados-nota");
}

// ===== PÁGINA: Dados da nota (detalhe do pedido) =====
function renderizarDadosNota() {
  const pedido = banco.pedidos.find((p) => p.id === pedidoSelecionadoId) || banco.pedidos[0];

  if (!pedido) {
    abrirTela("separacao");
    return;
  }

  pedidoSelecionadoId = pedido.id;
  const emSeparacao = pedido.statusSep === "Em separação";

  const linhasItens = itensDoPedido(pedido)
    .map((item, index) => {
      const info = dadosAtuaisItemPedido(item);
      return `
      <tr>
        <td>${esc(info.produto)}</td>
        <td>${esc(info.sku)}</td>
        <td>${esc(info.quantidade)} Un</td>
        <td>${esc(info.transportadora)}</td>
        <td>
          ${
            emSeparacao
              ? `<button type="button" class="btn-borda-vermelha" onclick="abrirModalRemoverItemNota(${index})">Remover da separação</button>`
              : '<span class="texto-suave-pequeno">-</span>'
          }
        </td>
      </tr>
    `;
    })
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <button type="button" class="btn-voltar" onclick="abrirTela('separacao')">&lt; Voltar</button>

    <div class="caixa" style="margin-bottom: 16px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <h2 style="font-size: 18px;">Dados da nota</h2>
        ${badgeStatus(pedido.statusSep)}
      </div>

      <div class="grid-dados-nota">
        <div>
          <div style="font-size: 12px; color: var(--texto-suave);">Destinatário</div>
          <strong>${esc(pedido.cliente)}</strong>
        </div>
        <div>
          <div style="font-size: 12px; color: var(--texto-suave);">N° Pedido</div>
          <strong>#${esc(pedido.numeroPedido)}</strong>
        </div>
        <div>
          <div style="font-size: 12px; color: var(--texto-suave);">Número da nota</div>
          <strong>${esc(pedido.numeroNota)}</strong>
        </div>
        <div>
          <div style="font-size: 12px; color: var(--texto-suave);">Data de emissão</div>
          <strong>${esc(pedido.dataEmissao)}</strong>
        </div>
        <div>
          <div style="font-size: 12px; color: var(--texto-suave);">Transportadora</div>
          <strong>${esc(pedido.transportadora)}</strong>
        </div>
        <div>
          <div style="font-size: 12px; color: var(--texto-suave);">Volumes</div>
          <strong>${esc(pedido.volumes)}</strong>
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

      <div style="display: flex; justify-content: flex-end; align-items: center; gap: 10px; flex-wrap: wrap;">
        ${
          pedido.statusSep !== "Pronto para envio"
            ? `<button type="button" class="btn-borda-azul" onclick="abrirModalAtualizarVolumes()">Atualizar volumes</button>`
            : ""
        }
        ${
          emSeparacao
            ? `
              <button type="button" class="btn-borda-azul" onclick="separarPedido(${pedido.id})">Marcar como Separado</button>
              <button type="button" class="btn-azul" onclick="enviarParaExpedicao(${pedido.id})">Enviar para Expedição</button>
            `
            : !pedido.enviadoExpedicao && pedido.statusSep !== "Pronto para envio"
              ? `<button type="button" class="btn-azul" onclick="enviarParaExpedicao(${pedido.id})">Enviar para Expedição</button>`
              : `
                <span class="texto-ok">Enviado para a Expedição</span>
                <button type="button" class="btn-azul" onclick="abrirTela('expedicao')">Ver na Expedição</button>
              `
        }
      </div>
    </div>
  `;
}

function abrirModalRemoverItemNota(indexItem) {
  const pedido = banco.pedidos.find((p) => p.id === pedidoSelecionadoId);
  const item = pedido ? itensDoPedido(pedido)[indexItem] : null;
  if (!item) return;
  const info = dadosAtuaisItemPedido(item);

  abrirModal(
    "Confirmação",
    `<p>Você confirma a remoção de <strong>${esc(info.produto)}</strong> da separação? A quantidade será estornada ao estoque.</p>`,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar (ESC)</button>
      <button type="button" class="btn-borda-vermelha" onclick="confirmarRemoverItemNota(${indexItem})">confirmar</button>
    `
  );
}

function confirmarRemoverItemNota(indexItem) {
  const pedido = banco.pedidos.find((p) => p.id === pedidoSelecionadoId);
  fecharModal();

  if (!pedido || pedido.statusSep !== "Em separação") {
    mostrarAviso("Só é possível remover itens de pedidos em separação.", "erro");
    renderizarDadosNota();
    return;
  }

  const removidos = pedido.itensNota.splice(indexItem, 1);
  estornarEstoqueItensPedido(pedido, removidos);

  if (itensDoPedido(pedido).length === 0) {
    banco.pedidos = banco.pedidos.filter((p) => p.id !== pedido.id);
    salvarBanco();
    mostrarAviso("Último item removido: pedido cancelado e estoque estornado.", "sucesso");
    abrirTela("separacao");
    return;
  }

  pedido.quantidade = quantidadeTotalPedido(pedido);
  pedido.categoria = categoriaAtualDoPedido(pedido);
  pedido.localizacao = localizacaoAtualDoPedido(pedido);
  salvarBanco();
  mostrarAviso("Item removido da separação e devolvido ao estoque.", "sucesso");
  renderizarDadosNota();
}

function abrirModalAtualizarVolumes() {
  const pedido = banco.pedidos.find((p) => p.id === pedidoSelecionadoId);
  abrirModal(
    "Número de volumes",
    `
      <label class="rotulo-modal" for="input-volumes-nota" style="font-size: 13px; margin-bottom: 6px;">Número de volumes</label>
      <input id="input-volumes-nota" type="number" min="1" step="1" class="campo" placeholder="Informar volumes..." value="${pedido ? esc(pedido.volumes) : 1}" />
    `,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar (ESC)</button>
      <button type="button" class="btn-azul" onclick="salvarVolumesNota()">confirmar</button>
    `
  );
}

function salvarVolumesNota() {
  const qtdVolumes = parseInt(document.getElementById("input-volumes-nota").value, 10);
  const pedido = banco.pedidos.find((p) => p.id === pedidoSelecionadoId);

  if (isNaN(qtdVolumes) || qtdVolumes < 1) {
    mostrarAviso("Informe pelo menos 1 volume.", "erro");
    return;
  }

  if (pedido) {
    pedido.volumes = qtdVolumes;
    salvarBanco();
  }
  fecharModal();
  mostrarAviso("Volumes atualizados para " + qtdVolumes, "sucesso");
  renderizarDadosNota();
}

function validarEBaixarEstoqueSeNecessario(pedido) {
  const itens = itensDoPedido(pedido);
  if (itens.length === 0) {
    mostrarAviso("O pedido não tem itens para separar.", "erro");
    return false;
  }

  if (pedido.estoqueBaixado) {
    return true;
  }

  const necessario = {};
  itens.forEach((item) => {
    const chave = String(item.sku || "").toLowerCase();
    necessario[chave] = (necessario[chave] || 0) + Number(item.quantidade || 0);
  });

  for (const chaveSku of Object.keys(necessario)) {
    const prod = banco.produtos.find((p) => String(p.sku).toLowerCase() === chaveSku);
    if (!prod) {
      mostrarAviso(`O produto de SKU ${chaveSku} não está mais cadastrado no estoque.`, "erro");
      return false;
    }
    if (Number(prod.estoque || 0) < necessario[chaveSku]) {
      mostrarAviso(`Estoque insuficiente para "${prod.nome}": ${prod.estoque} un. em estoque, ${necessario[chaveSku]} necessárias.`, "erro");
      return false;
    }
  }

  itens.forEach((item) => {
    const prod = buscarProdutoDoItem(item);
    if (prod) {
      prod.estoque = Number(prod.estoque || 0) - Number(item.quantidade || 0);
      registrarMovimentacao("Saída", prod.nome, item.quantidade, prod.id);
    }
  });
  pedido.estoqueBaixado = true;
  return true;
}

function separarPedido(id) {
  const pedido = banco.pedidos.find((p) => p.id === id);
  if (!pedido) return;

  if (pedido.statusSep !== "Em separação") {
    mostrarAviso("Este pedido já foi separado.", "erro");
    renderizarDadosNota();
    return;
  }

  if (!validarEBaixarEstoqueSeNecessario(pedido)) return;

  pedido.statusSep = "Separado";
  salvarBanco();
  mostrarAviso("Pedido marcado como Separado! Clique em 'Enviar para Expedição' para despachar.", "sucesso");
  renderizarDadosNota();
}

function enviarParaExpedicao(id) {
  const pedido = banco.pedidos.find((p) => p.id === id);
  if (!pedido) return;

  if (itensDoPedido(pedido).length === 0) {
    mostrarAviso("O pedido não possui itens para enviar à expedição.", "erro");
    return;
  }

  if (pedido.statusSep === "Em separação") {
    if (!validarEBaixarEstoqueSeNecessario(pedido)) return;
    pedido.statusSep = "Separado";
  }

  pedido.enviadoExpedicao = true;
  salvarBanco();
  mostrarAviso(`Pedido #${pedido.numeroPedido} enviado para a Expedição!`, "sucesso");
  abrirTela("expedicao");
}

// ===== PÁGINA: Vendas =====
function renderizarVendas() {
  const temProdutos = banco.produtos.length > 0;
  const temEstoque = banco.produtos.some((p) => quantidadeDisponivel(p) > 0);

  const opcoesProdutos = temProdutos
    ? banco.produtos
        .map((p) => {
          const disponivel = quantidadeDisponivel(p);
          return `<option value="${p.id}" ${disponivel < 1 ? "disabled" : ""}>${esc(p.nome)} [SKU: ${esc(p.sku)}] (${disponivel} un. em estoque - ${formatarMoeda(p.preco)})${disponivel < 1 ? " - esgotado" : ""}</option>`;
        })
        .join("")
    : '<option value="">Cadastre um produto na aba Cadastros</option>';

  const linhas = banco.pedidos
    .map((p) => {
      const itensResolvidos = itensDoPedido(p).map(dadosAtuaisItemPedido);
      const itensTexto = itensResolvidos
        .map((i) => `${esc(i.produto)} [SKU: ${esc(i.sku)}] (x${esc(i.quantidade)})`)
        .join(", ");
      const totalPedido = itensResolvidos.reduce((acc, i) => acc + i.precoUnitario * i.quantidade, 0);
      return `
      <tr>
        <td>#${esc(p.numeroPedido)}</td>
        <td>${esc(p.cliente)}</td>
        <td>${itensTexto || "-"}</td>
        <td>${formatarMoeda(totalPedido)}</td>
        <td>${esc(p.dataPedido)}</td>
        <td>${esc(p.transportadora)}</td>
        <td>${badgeStatus(p.statusSep)}</td>
        <td>
          <button type="button" class="btn-borda-vermelha" onclick="abrirModalExcluirPedido(${p.id}, 'vendas')">Excluir</button>
        </td>
      </tr>
    `;
    })
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 16px;">
      <h1 style="font-size: 22px;">Vendas</h1>
      ${botaoUsuarioHtml(banco.usuarioLogado)}
    </div>

    <div class="caixa" style="margin-bottom: 20px;">
      <h2 style="font-size: 16px; margin-bottom: 12px;">Registrar Nova Venda</h2>
      ${
        !temProdutos
          ? '<p class="msg-vazia" style="padding: 0 0 12px 0; text-align: left;">Nenhum item cadastrado ainda. Cadastre produtos reais na aba <strong>Cadastros</strong> para liberar vendas.</p>'
          : !temEstoque
            ? '<p class="msg-vazia" style="padding: 0 0 12px 0; text-align: left;">Todos os produtos cadastrados estão com estoque zerado. Atualize o saldo na aba <strong>Cadastros</strong>.</p>'
            : ""
      }
      <form onsubmit="registrarVenda(event)" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 12px; align-items: end;">
        <div class="campo-grupo">
          <label for="venda-cliente">Cliente</label>
          <input id="venda-cliente" class="campo" required placeholder="Nome do cliente" />
        </div>
        <div class="campo-grupo">
          <label for="venda-produto">Produto cadastrado</label>
          <select id="venda-produto" class="campo" ${temEstoque ? "" : "disabled"}>${opcoesProdutos}</select>
        </div>
        <div class="campo-grupo">
          <label for="venda-qtd">Quantidade</label>
          <input id="venda-qtd" type="number" min="1" step="1" class="campo" value="1" required ${temEstoque ? "" : "disabled"} />
        </div>
        <div class="campo-grupo">
          <label for="venda-transp">Transportadora</label>
          <input id="venda-transp" class="campo" placeholder="Ex: Transportadora Rápida" ${temEstoque ? "" : "disabled"} />
        </div>
        <button type="submit" class="btn-azul" ${temEstoque ? "" : "disabled"}>Confirmar Venda</button>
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
              <th>Itens</th>
              <th>Total</th>
              <th>Data</th>
              <th>Transportadora</th>
              <th>Status</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            ${linhas || '<tr><td colspan="8">Nenhuma venda registrada.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function registrarVenda(event) {
  event.preventDefault();
  const cliente = lerCampo("venda-cliente");
  const prodId = Number(document.getElementById("venda-produto").value);
  const qtd = parseInt(document.getElementById("venda-qtd").value, 10);
  const transportadora = lerCampo("venda-transp") || "Transportadora Rápida";
  const prod = banco.produtos.find((p) => p.id === prodId);

  if (!cliente) {
    mostrarAviso("Informe o nome do cliente.", "erro");
    return;
  }

  if (!prod) {
    mostrarAviso("Selecione um produto cadastrado.", "erro");
    return;
  }

  if (isNaN(qtd) || qtd < 1) {
    mostrarAviso("A quantidade deve ser de pelo menos 1.", "erro");
    return;
  }

  const disponivel = quantidadeDisponivel(prod);
  if (qtd > disponivel) {
    mostrarAviso(`Quantidade indisponível: só há ${disponivel} un. de "${prod.nome}" em estoque.`, "erro");
    return;
  }

  const pedido = criarPedido(cliente, prod, qtd, transportadora);
  filtroStatusSep = "Em separação";

  salvarBanco();
  mostrarAviso(`Venda #${pedido.numeroPedido} confirmada e adicionada automaticamente em Separação!`, "sucesso");
  renderizarVendas();
}

// ===== PÁGINA: Expedição =====
function renderizarExpedicao() {
  const pedidosExpedicao = banco.pedidos.filter((p) => p.enviadoExpedicao || p.statusSep === "Pronto para envio");

  const linhas = pedidosExpedicao
    .map((p) => {
      const itensTexto = itensDoPedido(p)
        .map(dadosAtuaisItemPedido)
        .map((i) => `${esc(i.produto)} [SKU: ${esc(i.sku)}] (x${esc(i.quantidade)})`)
        .join(", ");

      let acao;
      if (p.statusSep === "Pronto para envio") {
        acao = `<span class="texto-ok">Liberado para envio</span>`;
      } else {
        acao = `<button type="button" class="btn-azul" style="width: 100%; padding: 7px 10px;" onclick="marcarProntoEnvio(${p.id})">Liberar Envio</button>`;
      }

      return `
      <tr>
        <td>#${esc(p.numeroPedido)}</td>
        <td>${esc(p.numeroNota)}</td>
        <td>${esc(p.cliente)}</td>
        <td>${itensTexto || "-"}</td>
        <td>${esc(p.transportadora)}</td>
        <td>${esc(p.volumes)} vol.</td>
        <td>${badgeStatus(p.statusSep)}</td>
        <td>
          <div style="display: flex; gap: 8px; align-items: center; flex-wrap: nowrap;">
            <div style="width: 150px; flex-shrink: 0;">${acao}</div>
            <button type="button" class="btn-borda-vermelha" onclick="abrirModalExcluirPedido(${p.id}, 'expedicao')">Excluir</button>
          </div>
        </td>
      </tr>
    `;
    })
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 16px;">
      <h1 style="font-size: 22px;">Expedição</h1>
      ${botaoUsuarioHtml(banco.usuarioLogado)}
    </div>
    <div class="caixa">
      <div class="tabela-wrap">
        <table class="tabela">
          <thead>
            <tr>
              <th>N° Pedido</th>
              <th>Nota Fiscal</th>
              <th>Destinatário</th>
              <th>Itens</th>
              <th>Transportadora</th>
              <th>Volumes</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            ${linhas || '<tr><td colspan="8">Nenhum pedido enviado para a expedição ainda.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function marcarProntoEnvio(id) {
  const pedido = banco.pedidos.find((p) => p.id === id);
  if (!pedido) return;

  if (pedido.statusSep !== "Separado") {
    mostrarAviso("Separe o pedido antes de liberar o envio.", "erro");
    renderizarExpedicao();
    return;
  }

  pedido.statusSep = "Pronto para envio";
  salvarBanco();
  mostrarAviso("Pedido marcado como Pronto para envio!", "sucesso");
  renderizarExpedicao();
}

// ===== PÁGINA: Suporte =====
function renderizarSuporte() {
  const linhas = banco.chamadosSuporte
    .map(
      (c) => `
      <tr>
        <td>${esc(c.protocolo)}</td>
        <td>
          ${esc(c.assunto)}
          ${c.mensagem ? `<div class="texto-suave-pequeno" style="white-space: pre-wrap;">${esc(c.mensagem)}</div>` : ""}
        </td>
        <td>${esc(c.data)}</td>
        <td>${esc(c.status)}</td>
      </tr>
    `
    )
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 16px;">
      <h1 style="font-size: 22px;">Suporte Técnico</h1>
      ${botaoUsuarioHtml(banco.usuarioLogado)}
    </div>

    <div class="caixa" style="margin-bottom: 20px;">
      <h2 style="font-size: 16px; margin-bottom: 12px;">Abrir Chamado de Suporte</h2>
      <form onsubmit="enviarChamadoSuporte(event)">
        <div class="campo-grupo" style="margin-bottom: 10px;">
          <label for="sup-assunto">Assunto</label>
          <input id="sup-assunto" class="campo" required placeholder="Descreva o assunto..." />
        </div>
        <div class="campo-grupo" style="margin-bottom: 12px;">
          <label for="sup-msg">Mensagem</label>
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
            ${linhas || '<tr><td colspan="4">Nenhum chamado registrado.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function enviarChamadoSuporte(event) {
  event.preventDefault();
  const assunto = lerCampo("sup-assunto");
  const mensagem = lerCampo("sup-msg");

  if (!assunto || !mensagem) {
    mostrarAviso("Preencha o assunto e a mensagem do chamado.", "erro");
    return;
  }

  const maior = banco.chamadosSuporte.reduce(
    (m, c) => Math.max(m, parseInt(String(c.protocolo).replace(/\D/g, ""), 10) || 0),
    1000
  );

  banco.chamadosSuporte.unshift({
    protocolo: "SUP-" + (maior + 1),
    assunto: assunto,
    mensagem: mensagem,
    usuario: nomeUsuarioAtual(),
    data: dataAtual(),
    status: "Aberto"
  });
  salvarBanco();
  mostrarAviso("Chamado enviado para o suporte!", "sucesso");
  renderizarSuporte();
}

// ===== PÁGINA: Configurações (perfil e tema) =====
function renderizarConfiguracoes() {
  const user = banco.usuarioLogado;
  const ehGerente = user.cargo === "Gerente";

  const blocoGerenteHtml = ehGerente
    ? `
    <div class="caixa">
      <h2 style="font-size: 16px; margin-bottom: 14px;">Configurações avançadas (Apenas Gerente)</h2>

      <div style="display: flex; flex-direction: column; gap: 10px; max-width: 320px;">
        <button type="button" class="btn-cinza" style="text-align: left;" onclick="abrirTela('gerenciar-usuarios')">
          Gerenciar usuários
        </button>
        <button type="button" class="btn-cinza" style="text-align: left;" onclick="abrirTela('historico-atividades')">
          Histórico de atividades
        </button>
        <button type="button" class="btn-cinza" style="text-align: left;" onclick="abrirTela('gerenciar-categorias')">
          Gerenciar categorias/tags
        </button>
      </div>
    </div>
  `
    : "";

  document.getElementById("area-dinamica").innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
      <h1 style="font-size: 22px;">Configurações</h1>
      ${botaoUsuarioHtml(user)}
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
        <div>E-mail: <strong>${esc(user.email)}</strong></div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--borda);">
        <div>Nome: <strong>${esc(user.nome)}</strong></div>
        <button type="button" class="btn-borda-azul" onclick="abrirModalAlterarPerfil('nome')">ALTERAR</button>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0;">
        <div>Senha: <strong>********</strong></div>
        <button type="button" class="btn-borda-azul" onclick="abrirModalAlterarPerfil('senha')">ALTERAR</button>
      </div>
    </div>

    ${blocoGerenteHtml}
  `;
}

function mudarTema(novoTema) {
  banco.tema = novoTema;
  salvarBanco();
  aplicarTema();
  renderizarConfiguracoes();
}

function abrirModalAlterarPerfil(campo) {
  if (campo === "nome") {
    abrirModal(
      "Alterar Nome",
      `
        <label class="rotulo-modal" for="input-novo-nome" style="font-size: 13px; margin-bottom: 6px;">Novo nome:</label>
        <input id="input-novo-nome" type="text" class="campo" value="${esc(banco.usuarioLogado.nome)}" placeholder="Digite seu nome" />
      `,
      `
        <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar</button>
        <button type="button" class="btn-azul" onclick="salvarAlteracaoPerfil('nome')">confirmar</button>
      `
    );
    return;
  }

  abrirModal(
    "Alterar Senha",
    `
      <div style="display: grid; gap: 10px;">
        <div>
          <label class="rotulo-modal" for="senha-atual">Senha atual</label>
          <input id="senha-atual" type="password" class="campo" placeholder="Digite a senha atual" />
        </div>
        <div>
          <label class="rotulo-modal" for="senha-nova">Nova senha</label>
          <input id="senha-nova" type="password" class="campo" placeholder="Digite a nova senha" />
        </div>
        <div>
          <label class="rotulo-modal" for="senha-confirma">Confirmar nova senha</label>
          <input id="senha-confirma" type="password" class="campo" placeholder="Confirme a nova senha" />
        </div>
      </div>
    `,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar</button>
      <button type="button" class="btn-azul" onclick="salvarAlteracaoPerfil('senha')">confirmar</button>
    `
  );
}

function salvarAlteracaoPerfil(campo) {
  const usuario = banco.usuarios.find((u) => u.id === banco.usuarioLogado.id);
  if (!usuario) {
    mostrarAviso("Usuário não encontrado. Faça login novamente.", "erro");
    return;
  }

  if (campo === "nome") {
    const novoNome = lerCampo("input-novo-nome");
    if (!novoNome) {
      mostrarAviso("Preencha o campo antes de confirmar.", "erro");
      return;
    }
    usuario.nome = novoNome;
    banco.usuarioLogado.nome = novoNome;
    atualizarBotaoUsuarioTopo();
  } else {
    const atual = lerCampo("senha-atual");
    const nova = lerCampo("senha-nova");
    const confirma = lerCampo("senha-confirma");

    if (atual !== usuario.senha) {
      mostrarAviso("A senha atual está incorreta.", "erro");
      return;
    }
    if (!nova) {
      mostrarAviso("Digite a nova senha.", "erro");
      return;
    }
    if (nova !== confirma) {
      mostrarAviso("As senhas não conferem.", "erro");
      return;
    }
    usuario.senha = nova;
  }

  salvarBanco();
  fecharModal();
  mostrarAviso("Perfil atualizado com sucesso!", "sucesso");
  abrirTela(telaAtual || "configuracoes");
}

function abrirMenuUsuario() {
  const user = banco.usuarioLogado;
  if (!user) return;

  const ehGerente = user.cargo === "Gerente";
  abrirModal(
    "Conta do Usuário",
    `
      <div style="display: flex; align-items: center; gap: 12px; padding: 12px; border: 1px solid #444444; border-radius: 6px; background-color: #242424; margin-bottom: 14px;">
        <div style="width: 42px; height: 42px; border-radius: 50%; background-color: rgba(26, 115, 232, 0.2); color: #64b5f6; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </div>
        <div style="min-width: 0;">
          <div style="font-weight: 700; font-size: 15px;">${esc(user.nome)}</div>
          <div style="font-size: 12px; color: #bbbbbb; word-break: break-all;">${esc(user.email)}</div>
          <div style="font-size: 12px; color: #64b5f6; font-weight: 600; margin-top: 2px;">Cargo: ${esc(user.cargo)}</div>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 8px;">
        <button type="button" class="btn-cinza" style="text-align: left;" onclick="fecharModal(); abrirTela('configuracoes')">
          Meu Perfil e Configurações
        </button>
        <button type="button" class="btn-cinza" style="text-align: left;" onclick="abrirModalAlterarPerfil('nome')">
          Alterar Meu Nome
        </button>
        <button type="button" class="btn-cinza" style="text-align: left;" onclick="abrirModalAlterarPerfil('senha')">
          Alterar Minha Senha
        </button>
        ${
          ehGerente
            ? `
          <button type="button" class="btn-cinza" style="text-align: left;" onclick="fecharModal(); abrirTela('gerenciar-usuarios')">
            Gerenciar Usuários Cadastrados (${banco.usuarios.length})
          </button>
          <button type="button" class="btn-borda-azul" style="text-align: left;" onclick="fecharModal(); abrirTela('adicionar-usuario')">
            + Cadastrar Novo Usuário
          </button>
        `
            : ""
        }
      </div>
    `,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">Fechar</button>
      <button type="button" class="btn-borda-vermelha" onclick="fazerLogout()">Sair da Conta</button>
    `
  );
}

// ===== PÁGINA: Gerenciar usuários =====
function renderizarGerenciarUsuarios() {
  const linhas = banco.usuarios
    .map((u) => {
      const ehLogado = banco.usuarioLogado && u.id === banco.usuarioLogado.id;
      return `
      <tr class="linha-clicavel" tabindex="0" style="cursor: pointer; ${usuarioSelecionadoId === u.id ? "background-color: rgba(0,123,255,0.2);" : ""}" onclick="selecionarUsuarioTabela(${u.id})">
        <td><strong>${esc(u.nome)}</strong> ${ehLogado ? '<span class="texto-suave-pequeno">(você)</span>' : ""}</td>
        <td>${esc(u.email)}</td>
        <td>${esc(u.telefone || "-")}</td>
        <td>${esc(u.cargo)}</td>
        <td>
          <button type="button" class="btn-borda-vermelha" onclick="event.stopPropagation(); selecionarEExcluirUsuario(${u.id})" ${ehLogado ? "disabled title='Não é possível excluir o usuário logado'" : ""}>Excluir</button>
        </td>
      </tr>
    `;
    })
    .join("");

  document.getElementById("area-dinamica").innerHTML = `
    <button type="button" class="btn-voltar" onclick="abrirTela('configuracoes')">&lt; Voltar</button>

    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 16px;">
      <h1 style="font-size: 22px;">Gerenciar Usuários</h1>

      <div style="display: flex; gap: 10px;">
        <button type="button" class="btn-borda-vermelha" onclick="abrirModalExcluirUsuario()" ${usuarioSelecionadoId ? "" : "disabled"}>EXCLUIR SELECIONADO</button>
        <button type="button" class="btn-azul" onclick="abrirTela('adicionar-usuario')">+ ADICIONAR USUÁRIO</button>
      </div>
    </div>

    <div class="caixa">
      <p style="font-size: 12px; color: var(--texto-suave); margin-bottom: 10px;">
        Apenas os e-mails cadastrados nesta lista possuem permissão para entrar no sistema.
      </p>
      <div class="tabela-wrap">
        <table class="tabela">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Email</th>
              <th>Telefone</th>
              <th>Cargo</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            ${linhas || '<tr><td colspan="5">Nenhum usuário cadastrado.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function selecionarEExcluirUsuario(id) {
  usuarioSelecionadoId = id;
  abrirModalExcluirUsuario();
}

function selecionarUsuarioTabela(id) {
  usuarioSelecionadoId = usuarioSelecionadoId === id ? null : id;
  renderizarGerenciarUsuarios();
}

function abrirModalExcluirUsuario() {
  const usuario = banco.usuarios.find((u) => u.id === usuarioSelecionadoId);
  if (!usuario) {
    mostrarAviso("Selecione um usuário na tabela primeiro.", "erro");
    return;
  }

  if (banco.usuarioLogado && usuario.id === banco.usuarioLogado.id) {
    mostrarAviso("Você não pode excluir o usuário com o qual está logado.", "erro");
    return;
  }

  abrirModal(
    "Confirmação",
    `<p>Você confirma a remoção do usuário <strong>${esc(usuario.nome)}</strong> (${esc(usuario.email)})?</p>`,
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
  mostrarAviso("Usuário removido com sucesso.", "sucesso");
  renderizarGerenciarUsuarios();
}

// ===== PÁGINA: Adicionar usuário =====
function renderizarAdicionarUsuario() {
  document.getElementById("area-dinamica").innerHTML = `
    <button type="button" class="btn-voltar" onclick="abrirTela('gerenciar-usuarios')">&lt; Voltar</button>
    <h1 style="font-size: 22px; margin-bottom: 16px;">Adicionar usuário</h1>

    <div class="caixa" style="max-width: 520px;">
      <form onsubmit="abrirModalConfirmarNovoUsuario(event)">
        <div class="campo-grupo" style="margin-bottom: 12px;">
          <label for="novo-user-nome">Nome</label>
          <input id="novo-user-nome" class="campo" required placeholder="Digite o nome" />
        </div>

        <div class="campo-grupo" style="margin-bottom: 12px;">
          <label for="novo-user-email">E-mail</label>
          <input id="novo-user-email" type="email" class="campo" required placeholder="Digite o E-mail" />
        </div>

        <div class="campo-grupo" style="margin-bottom: 12px;">
          <label for="novo-user-tel">Telefone</label>
          <input id="novo-user-tel" class="campo" placeholder="Digite o telefone" />
        </div>

        <div class="campo-grupo" style="margin-bottom: 12px;">
          <label for="novo-user-cargo">Cargo</label>
          <select id="novo-user-cargo" class="campo">
            <option value="Assistente">Assistente</option>
            <option value="Vendedor">Vendedor</option>
            <option value="Gerente">Gerente</option>
          </select>
        </div>

        <div class="campo-grupo" style="margin-bottom: 12px;">
          <label for="novo-user-senha">Senha</label>
          <input id="novo-user-senha" type="password" class="campo" required placeholder="Digite a senha" />
        </div>

        <div class="campo-grupo" style="margin-bottom: 16px;">
          <label for="novo-user-confirma">Confirmar senha</label>
          <input id="novo-user-confirma" type="password" class="campo" required placeholder="Confirme a senha" />
        </div>

        <button type="submit" class="btn-borda-azul">ADICIONAR</button>
      </form>
    </div>
  `;
}

function abrirModalConfirmarNovoUsuario(event) {
  event.preventDefault();
  const nome = lerCampo("novo-user-nome");
  const validacaoEmail = AgenteValidadorEmail.validarNovoCadastro(lerCampo("novo-user-email"));
  const telefone = lerCampo("novo-user-tel");
  const cargo = document.getElementById("novo-user-cargo").value;
  const senha = lerCampo("novo-user-senha");
  const confirma = lerCampo("novo-user-confirma");

  if (!nome) {
    mostrarAviso("Digite o nome do usuário.", "erro");
    return;
  }

  if (!validacaoEmail.valido) {
    mostrarAviso(validacaoEmail.erro, "erro");
    return;
  }

  if (!CARGOS_VALIDOS.includes(cargo)) {
    mostrarAviso("Selecione um cargo válido.", "erro");
    return;
  }

  if (!senha) {
    mostrarAviso("Digite a senha do usuário.", "erro");
    return;
  }

  if (senha !== confirma) {
    mostrarAviso("As senhas não conferem.", "erro");
    return;
  }

  novoUsuarioTemp = {
    nome: nome,
    email: validacaoEmail.email,
    telefone: telefone,
    cargo: cargo,
    senha: senha
  };

  abrirModal(
    "Confirmação",
    `<p>Você deseja cadastrar o usuário <strong>${esc(nome)}</strong> (${esc(validacaoEmail.email)}) com o cargo <strong>${esc(cargo)}</strong>?</p>`,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar</button>
      <button type="button" class="btn-azul" onclick="salvarNovoUsuario()">Adicionar</button>
    `
  );
}

function salvarNovoUsuario() {
  if (!novoUsuarioTemp) {
    fecharModal();
    return;
  }

  const validacaoEmail = AgenteValidadorEmail.validarNovoCadastro(novoUsuarioTemp.email);
  if (!validacaoEmail.valido) {
    mostrarAviso(validacaoEmail.erro, "erro");
    fecharModal();
    return;
  }

  banco.usuarios.push({
    id: Date.now(),
    nome: novoUsuarioTemp.nome,
    email: validacaoEmail.email,
    telefone: novoUsuarioTemp.telefone,
    cargo: CARGOS_VALIDOS.includes(novoUsuarioTemp.cargo) ? novoUsuarioTemp.cargo : "Assistente",
    senha: novoUsuarioTemp.senha
  });

  novoUsuarioTemp = null;
  salvarBanco();
  fecharModal();
  mostrarAviso("Usuário cadastrado com sucesso! O e-mail já está liberado para login.", "sucesso");
  abrirTela("gerenciar-usuarios");
}

// ===== PÁGINA: Histórico de atividades =====
function renderizarHistoricoAtividades() {
  const linhas = banco.historicoAtividades
    .map(
      (h) => `
      <tr>
        <td><strong>${esc(h.nome)}</strong></td>
        <td>${esc(h.cargo)}</td>
        <td>${esc(h.logou)}</td>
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
            ${linhas || '<tr><td colspan="3">Nenhuma atividade registrada.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ===== PÁGINA: Gerenciar categorias =====
function renderizarGerenciarCategorias() {
  const itens = banco.categorias
    .map(
      (cat, idx) => `
      <label style="display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--borda); cursor: pointer;">
        <input type="checkbox" class="check-categoria" value="${idx}" style="width: 18px; height: 18px;" />
        <span style="font-size: 16px; font-weight: bold;">${esc(cat)}</span>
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
      <p style="font-size: 12px; color: var(--texto-suave); margin-bottom: 8px;">Marque as categorias que deseja excluir. As categorias aparecem no cadastro de produtos.</p>
      <div>${itens || '<p class="msg-vazia">Nenhuma categoria cadastrada.</p>'}</div>
    </div>
  `;
}

function abrirModalExcluirCategorias() {
  const nomes = Array.from(document.querySelectorAll(".check-categoria:checked")).map(
    (cb) => banco.categorias[Number(cb.value)]
  );

  if (nomes.length === 0) {
    mostrarAviso("Marque pelo menos uma categoria para excluir.", "erro");
    return;
  }

  const emUso = banco.produtos.filter((p) => nomes.includes(p.categoria)).length;

  abrirModal(
    "Confirmação",
    `
      <p>Você confirma a remoção ${nomes.length === 1 ? "da categoria" : "das " + nomes.length + " categorias"} <strong>${nomes.map(esc).join(", ")}</strong>?</p>
      ${emUso > 0 ? `<p style="font-size: 13px; color: #ef9a9a; margin-top: 8px;">${emUso} produto(s) usam essa seleção e continuarão com o nome da categoria até serem editados.</p>` : ""}
    `,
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
  mostrarAviso("Categoria(s) removida(s) com sucesso.", "sucesso");
  renderizarGerenciarCategorias();
}

// ===== PÁGINA: Adicionar categoria =====
function renderizarAdicionarCategoria() {
  document.getElementById("area-dinamica").innerHTML = `
    <button type="button" class="btn-voltar" onclick="abrirTela('gerenciar-categorias')">&lt; Voltar</button>
    <h1 style="font-size: 22px; margin-bottom: 16px;">Adicionar categoria</h1>

    <div class="caixa" style="max-width: 500px;">
      <form onsubmit="abrirModalConfirmarCategorias(event)">
        <p style="font-size: 12px; color: var(--texto-suave); margin-bottom: 14px;">Preencha ao menos um campo. Deixe em branco os que não precisar.</p>

        <div class="campo-grupo" style="margin-bottom: 14px;">
          <label for="nova-cat-1">Categoria 1</label>
          <input id="nova-cat-1" class="campo" placeholder="Digite a categoria" />
        </div>

        <div class="campo-grupo" style="margin-bottom: 14px;">
          <label for="nova-cat-2">Categoria 2</label>
          <input id="nova-cat-2" class="campo" placeholder="Digite a categoria" />
        </div>

        <div class="campo-grupo" style="margin-bottom: 18px;">
          <label for="nova-cat-3">Categoria 3</label>
          <input id="nova-cat-3" class="campo" placeholder="Digite a categoria" />
        </div>

        <button type="submit" class="btn-azul">Adicionar</button>
      </form>
    </div>
  `;
}

function categoriasNovasDoFormulario() {
  const novas = [];
  ["nova-cat-1", "nova-cat-2", "nova-cat-3"].forEach((id) => {
    const nome = lerCampo(id);
    const jaExiste = banco.categorias.concat(novas).some((c) => c.toLowerCase() === nome.toLowerCase());
    if (nome && !jaExiste) novas.push(nome);
  });
  return novas;
}

function abrirModalConfirmarCategorias(event) {
  event.preventDefault();
  const novas = categoriasNovasDoFormulario();

  if (novas.length === 0) {
    const digitou = ["nova-cat-1", "nova-cat-2", "nova-cat-3"].some((id) => lerCampo(id));
    mostrarAviso(digitou ? "Essas categorias já existem." : "Digite pelo menos uma categoria.", "erro");
    return;
  }

  abrirModal(
    "Confirmação",
    `<p>Você deseja adicionar ${novas.length === 1 ? "a categoria" : "as categorias"} <strong>${novas.map(esc).join(", ")}</strong>?</p>`,
    `
      <button type="button" class="btn-cinza" onclick="fecharModal()">cancelar</button>
      <button type="button" class="btn-azul" onclick="salvarNovasCategorias()">Adicionar</button>
    `
  );
}

function salvarNovasCategorias() {
  banco.categorias.push(...categoriasNovasDoFormulario());
  salvarBanco();
  fecharModal();
  mostrarAviso("Categorias adicionadas com sucesso!", "sucesso");
  abrirTela("gerenciar-categorias");
}

function prepararAcessibilidadeMenu() {
  document.querySelectorAll(".item-menu, #logo-sidebar").forEach((el) => {
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    const texto = el.querySelector(".texto-ocultavel");
    if (texto) el.setAttribute("aria-label", texto.textContent.trim());
  });
}

window.onload = function () {
  prepararAcessibilidadeMenu();
  if (banco.usuarioLogado) {
    iniciarInterfaceLogada();
  } else {
    document.getElementById("input-email").focus();
  }
};
