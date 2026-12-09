// ===== CONFIGURAÇÕES E DADOS PADRÃO =====
const CHAVE_STORAGE = "stockcontrol_dados", CHAVE_SESSAO = "stockcontrol_sessao", VERSAO_DADOS = 3, LIMITE_BAIXO_ESTOQUE = 10;
const CARGOS_VALIDOS = ["Gerente", "Vendedor", "Assistente"];
const PERMISSOES = {
  Gerente: { vendas: true, cadastros: true, avancadoGerente: true },
  Vendedor: { vendas: true, cadastros: true, avancadoGerente: false },
  Assistente: { vendas: false, cadastros: true, avancadoGerente: false }
};
const TELAS_SO_GERENTE = ["gerenciar-usuarios", "adicionar-usuario", "historico-atividades", "gerenciar-categorias", "adicionar-categoria"];
const MENU_PAI = { "dados-nota": "separacao", "gerenciar-usuarios": "configuracoes", "adicionar-usuario": "configuracoes", "historico-atividades": "configuracoes", "gerenciar-categorias": "configuracoes", "adicionar-categoria": "configuracoes" };
const IMG_SEM_FOTO = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><rect width="100%" height="100%" fill="#2a2a2a"/><text x="50%" y="50%" fill="#888888" font-family="Arial, sans-serif" font-size="16" text-anchor="middle" dominant-baseline="middle">Sem imagem</text></svg>');
const ICONE_USUARIO = '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
const ICONE_CAIXA = '<div class="icone-quadrado-azul"><svg width="24" height="24" fill="none" stroke="#1a73e8" stroke-width="2" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg></div>';
const dadosPadrao = {
  versaoDados: VERSAO_DADOS, tema: "escuro", usuarioLogado: null, lembrar: false,
  produtos: [], movimentacoes: [], pedidos: [], historicoAtividades: [], chamadosSuporte: [],
  usuarios: [
    { id: 1, nome: "Gustavo", email: "gerente@gmail.com", telefone: "(11) 98888-3333", cargo: "Gerente", senha: "123" },
    { id: 2, nome: "Vitor", email: "assistente@gmail.com", telefone: "(11) 98888-2222", cargo: "Assistente", senha: "123" }
  ],
  categorias: ["Dispositivos e Wearables", "Periféricos e Acessórios", "Componentes e Peças", "Casa Inteligente", "Serviços especializados"]
};

// ===== VALIDAÇÃO DE E-MAIL =====
const AgenteValidadorEmail = {
  normalizar: (valor) => String(valor ?? "").trim().toLowerCase(),

  // Regras: um único @, tamanhos máximos, caracteres permitidos e domínio com TLD de letras
  validarFormato(valor) {
    const email = this.normalizar(valor);
    if (!email || email.length > 254 || /\s/.test(email)) return false;
    const partes = email.split("@");
    if (partes.length !== 2) return false;
    const [local, dominio] = partes;
    if (!local || local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
    if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) return false;
    if (!dominio || dominio.length > 253 || dominio.includes("..")) return false;
    const labels = dominio.split(".");
    if (labels.length < 2 || !/^[a-z]{2,24}$/.test(labels[labels.length - 1])) return false;
    return labels.every((l) => l.length <= 63 && /^[a-z0-9-]+$/.test(l) && !l.startsWith("-") && !l.endsWith("-"));
  },

  buscarUsuarioCadastrado(valor, lista) {
    const email = this.normalizar(valor);
    return (email && (lista || banco.usuarios).find((u) => u && this.normalizar(u.email) === email)) || null;
  },

  // Login e recuperação de senha: formato válido e e-mail precisa estar cadastrado
  validarAcessoCadastrado(valor) {
    const email = this.normalizar(valor), usuario = this.buscarUsuarioCadastrado(email);
    const erro = !email ? "Informe seu endereço de e-mail."
      : !this.validarFormato(email) ? "Formato de e-mail inválido. Use o padrão nome@dominio.com."
      : !usuario ? "Acesso negado: apenas e-mails cadastrados podem acessar o sistema." : "";
    return { valido: !erro, email, usuario: erro ? null : usuario, erro };
  },

  // Novo usuário: formato válido e e-mail ainda não cadastrado
  validarNovoCadastro(valor) {
    const email = this.normalizar(valor);
    const erro = !email ? "Informe o e-mail do usuário."
      : !this.validarFormato(email) ? "Digite um e-mail válido (ex: usuario@dominio.com)."
      : this.buscarUsuarioCadastrado(email) ? "Já existe um usuário cadastrado com este e-mail." : "";
    return { valido: !erro, email, erro };
  }
};

// ===== ESTADO DA TELA =====
let banco = null; // carregado logo abaixo, depois das funções auxiliares
let telaAtual = "dashboard", subTelaCadastros = "novo-produto", filtroStatusSep = "", filtroApenasBaixoEstoque = false;
let produtoEmEdicaoId = null, imagemProdutoTemp = "", pedidoSelecionadoId = null, usuarioSelecionadoId = null, acaoModal = null;

// ===== FUNÇÕES AUXILIARES =====
const $ = (id) => document.getElementById(id);
const minusculo = (v) => String(v ?? "").toLowerCase();
const igual = (a, b) => minusculo(a) === minusculo(b);
const obterPermissoesCargo = (cargo) => PERMISSOES[cargo] || { vendas: false, cadastros: false, avancadoGerente: false };
const usuarioPublico = (u) => ({ id: u.id, nome: u.nome, email: u.email, cargo: u.cargo });
const formatarMoeda = (valor) => Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const pedidoPorId = (id) => banco.pedidos.find((p) => p.id === id);
const produtoPorId = (id) => banco.produtos.find((p) => p.id === id);
const itensDoPedido = (pedido) => (Array.isArray(pedido.itensNota) ? pedido.itensNota : []);
const quantidadeTotalPedido = (pedido) => itensDoPedido(pedido).reduce((acc, i) => acc + Number(i.quantidade || 0), 0);
const dataAtual = () => new Date().toLocaleDateString("pt-BR");
const dataHoraAtual = () => `${dataAtual()} ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
const mostrarNaArea = (html) => ($("area-dinamica").innerHTML = html);
const lerCampo = (id) => ($(id) ? $(id).value.trim() : "");
const recusar = (msg) => (mostrarAviso(msg, "erro"), false);
const esc = (valor) => String(valor ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Copia um <template> do index.html trocando {{campo}} (texto protegido) e {{{campo}}} (HTML pronto)
function modelo(id, dados) {
  const d = Object.assign({ semFoto: IMG_SEM_FOTO }, dados);
  return $(id).innerHTML.replace(/\{\{(\{?)(\w+)\}?\}\}/g, (_, cru, chave) => (cru ? d[chave] ?? "" : esc(d[chave])));
}

const botaoUsuarioHtml = (u) => (!u ? "" : `<button type="button" class="tag-cargo" onclick="abrirMenuUsuario()" title="Abrir minha conta" aria-label="Conta de ${esc(u.nome)} (${esc(u.cargo)})">${ICONE_USUARIO}<span>${esc(u.nome)} - ${esc(u.cargo)}</span></button>`);
const atualizarBotaoUsuarioTopo = () => ($("mobile-cargo").textContent = `${banco.usuarioLogado.nome} (${banco.usuarioLogado.cargo})`);
const cabecalho = (titulo) => `<div class="barra-titulo"><h1>${titulo}</h1>${botaoUsuarioHtml(banco.usuarioLogado)}</div>`;
const caixa = (html) => `<div class="caixa">${html}</div>`;
const botaoVoltar = (tela) => `<button type="button" class="btn-voltar" onclick="abrirTela('${tela}')">&lt; Voltar</button>`;

function badgeStatus(status) {
  const classes = { "Em separação": "st-separando", "Separado": "st-separado", "Pronto para envio": "st-pronto" };
  return `<span class="badge-status ${classes[status] || ""}">${esc(status)}</span>`;
}

function mostrarAviso(texto, tipo) {
  const el = $("aviso-sistema");
  el.textContent = texto;
  el.className = tipo || "";
  clearTimeout(window.tempoAviso);
  window.tempoAviso = setTimeout(() => el.classList.add("oculto"), tipo === "erro" ? 5000 : 3500);
}

// Monta uma tabela padrão; "vazio" é a mensagem quando não há linhas
function tabela(id, colunas, linhas, vazio) {
  return `<div class="tabela-wrap"><table class="tabela" ${id ? `id="${id}"` : ""}>
    <thead><tr>${colunas.map((c) => `<th>${c}</th>`).join("")}</tr></thead>
    <tbody>${linhas || `<tr><td colspan="${colunas.length}">${vazio}</td></tr>`}</tbody></table></div>`;
}

// ===== DADOS: carregar/salvar o banco local =====
function carregarBanco() {
  try {
    return normalizarBanco(JSON.parse(localStorage.getItem(CHAVE_STORAGE)));
  } catch (e) {
    return normalizarBanco(null);
  }
}

function normalizarBanco(dados) {
  const padrao = JSON.parse(JSON.stringify(dadosPadrao));
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) dados = {};
  const r = Object.assign({}, padrao, dados);
  ["produtos", "movimentacoes", "pedidos", "usuarios", "historicoAtividades", "categorias", "chamadosSuporte"].forEach((k) => { if (!Array.isArray(r[k])) r[k] = padrao[k]; });

  // Versão antiga dos dados: limpa os registros de movimento e mantém os usuários
  if (dados.versaoDados !== VERSAO_DADOS) {
    ["produtos", "movimentacoes", "pedidos", "historicoAtividades", "chamadosSuporte"].forEach((k) => (r[k] = []));
    if (r.usuarios.length === 0) r.usuarios = padrao.usuarios;
  }
  r.versaoDados = VERSAO_DADOS;

  // Usuários: só e-mails válidos e sem repetição
  const vistos = new Set();
  r.usuarios = r.usuarios
    .filter((u) => {
      const email = u && AgenteValidadorEmail.normalizar(u.email);
      if (!u || !AgenteValidadorEmail.validarFormato(email) || vistos.has(email)) return false;
      return vistos.add(email) && true;
    })
    .map((u, idx) => {
      const email = AgenteValidadorEmail.normalizar(u.email);
      return { id: u.id || idx + 1, nome: String(u.nome || email.split("@")[0]).trim(), email, telefone: String(u.telefone || "").trim(), cargo: CARGOS_VALIDOS.includes(u.cargo) ? u.cargo : "Assistente", senha: String(u.senha || "123") };
    });

  // Garante que sempre exista um Gerente
  if (!r.usuarios.some((u) => u.cargo === "Gerente")) {
    const existente = r.usuarios.find((u) => u.email === padrao.usuarios[0].email);
    if (existente) existente.cargo = "Gerente";
    else r.usuarios.unshift(Object.assign({}, padrao.usuarios[0]));
  }
  r.produtos = r.produtos.filter((p) => p && typeof p === "object" && p.nome && p.sku);

  // Restaura a sessão (só se o e-mail ainda estiver cadastrado)
  let emailSessao = r.lembrar && r.usuarioLogado ? r.usuarioLogado.email : "";
  try { emailSessao = sessionStorage.getItem(CHAVE_SESSAO) || emailSessao; } catch (e) {}
  const logado = AgenteValidadorEmail.buscarUsuarioCadastrado(emailSessao, r.usuarios);
  r.usuarioLogado = logado ? usuarioPublico(logado) : null;
  return r;
}

function salvarBanco() {
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(Object.assign({}, banco, banco.lembrar ? {} : { usuarioLogado: null })));
  } catch (e) {
    setTimeout(() => mostrarAviso("Não foi possível salvar no navegador (armazenamento cheio ou bloqueado). Os dados podem ser perdidos ao recarregar.", "erro"), 0);
  }
}

banco = carregarBanco();

// Fecha a ação de uma janela: grava, fecha o modal, avisa e segue para a próxima tela
function concluir(mensagem, proxima) {
  salvarBanco();
  fecharModal();
  mostrarAviso(mensagem, "sucesso");
  proxima();
}

// ===== REGRAS DE ESTOQUE E PEDIDOS =====
function registrarMovimentacao(tipo, produto, quantidade, produtoId) {
  const usuario = banco.usuarioLogado ? banco.usuarioLogado.nome : "Sistema";
  banco.movimentacoes.unshift({ dataHora: dataHoraAtual(), tipo, produtoId: produtoId || null, produto, quantidade: (tipo === "Entrada" ? "+" : "-") + quantidade + " un.", usuario });
  banco.movimentacoes = banco.movimentacoes.slice(0, 500);
}

// O item do pedido guarda o id do produto; se não achar, tenta pelo SKU
function buscarProdutoDoItem(item) {
  return (item.produtoId != null && produtoPorId(item.produtoId)) || (item.sku && banco.produtos.find((p) => igual(p.sku, item.sku))) || null;
}

// Dados do item sempre refletem o produto atual (nome, preço, categoria...)
function dadosAtuaisItemPedido(item) {
  const p = buscarProdutoDoItem(item);
  return {
    produto: p ? p.nome : item.produto || "-",
    sku: p ? p.sku : item.sku || "-",
    precoUnitario: Number(p ? p.preco : item.precoUnitario) || 0,
    categoria: (p ? p.categoria : item.categoria) || "Sem categoria",
    localizacao: (p ? p.local : item.localizacao) || "-",
    quantidade: Number(item.quantidade || 0),
    transportadora: item.transportadora || "-"
  };
}

// Junta categoria ou localização de todos os itens do pedido, sem repetir
const resumoItens = (pedido, campo, separador) => [...new Set(itensDoPedido(pedido).map((i) => dadosAtuaisItemPedido(i)[campo]))].join(separador) || "-";

function textoItens(pedido, comQuantidade) {
  const texto = itensDoPedido(pedido).map(dadosAtuaisItemPedido).map((i) => `${esc(i.produto)} [SKU: ${esc(i.sku)}]${comQuantidade ? ` (x${esc(i.quantidade)})` : ""}`).join(", ");
  return texto || "-";
}

const proximoNumero = (campo, base) => String(banco.pedidos.reduce((m, p) => Math.max(m, parseInt(p[campo], 10) || 0), base) + 1);

// Unidades reservadas por pedidos "Em separação" que ainda não baixaram o estoque
const quantidadeReservada = (prod) => banco.pedidos
  .filter((p) => p.statusSep === "Em separação" && !p.estoqueBaixado)
  .reduce((acc, p) => acc + itensDoPedido(p).filter((i) => buscarProdutoDoItem(i) === prod).reduce((a, i) => a + Number(i.quantidade || 0), 0), 0);
const quantidadeDisponivel = (prod) => Math.max(0, Number(prod.estoque || 0) - quantidadeReservada(prod));

function criarPedido(cliente, prod, qtd, transportadora) {
  const hoje = dataAtual(), transp = transportadora || "Transportadora Rápida", categoria = prod.categoria || "Sem categoria", localizacao = prod.local || "-";
  prod.estoque = Math.max(0, Number(prod.estoque || 0) - Number(qtd || 0));
  registrarMovimentacao("Saída", prod.nome, qtd, prod.id);
  const pedido = {
    id: Date.now(), numeroPedido: proximoNumero("numeroPedido", 1000), numeroNota: proximoNumero("numeroNota", 5000), codigoInterno: proximoNumero("codigoInterno", 10000),
    cliente, categoria, quantidade: qtd, localizacao, entrada: hoje, dataPedido: hoje, dataEmissao: hoje, transportadora: transp, volumes: 1,
    statusSep: "Em separação", statusAtivo: "Ativo", estoqueBaixado: true, enviadoExpedicao: false,
    itensNota: [{ produtoId: prod.id, produto: prod.nome, sku: prod.sku, precoUnitario: Number(prod.preco || 0), categoria, localizacao, quantidade: qtd, transportadora: transp }]
  };
  banco.pedidos.unshift(pedido);
  return pedido;
}

function estornarEstoqueItensPedido(pedido, itens) {
  if (!pedido || !pedido.estoqueBaixado || pedido.statusSep === "Pronto para envio") return;
  itens.forEach((item) => {
    const prod = buscarProdutoDoItem(item), qtd = Number(item.quantidade || 0);
    if (!prod || qtd <= 0) return;
    prod.estoque = Number(prod.estoque || 0) + qtd;
    registrarMovimentacao("Entrada", prod.nome, qtd, prod.id);
  });
}

// ===== MODAL E FILTROS =====
function filtrarLinhas(seletor, termo, idMensagem) {
  const busca = String(termo || "").trim().toLowerCase();
  let visiveis = 0;
  document.querySelectorAll(seletor).forEach((el) => {
    const mostrar = el.textContent.toLowerCase().includes(busca);
    el.style.display = mostrar ? "" : "none";
    if (mostrar) visiveis++;
  });
  if ($(idMensagem)) $(idMensagem).classList.toggle("oculto", visiveis > 0 || !busca);
}

function abrirModal(titulo, corpoHtml, botoesHtml) {
  $("modal-conteudo").innerHTML = `
    <div class="modal-topo"><strong>${titulo}</strong><button type="button" class="modal-fechar" onclick="fecharModal()" aria-label="Fechar">X</button></div>
    <div>${corpoHtml}</div><div class="modal-botoes">${botoesHtml}</div>`;
  $("modal-fundo").classList.remove("oculto");
  const primeiroCampo = $("modal-conteudo").querySelector("input, select, textarea");
  if (primeiroCampo) primeiroCampo.focus();
}

// Modal padrão: cancelar + confirmar. "acao" é a função executada ao confirmar
function confirmar(titulo, corpoHtml, rotuloOk, acao, classeOk, rotuloCancelar) {
  acaoModal = acao;
  abrirModal(titulo, corpoHtml, `<button type="button" class="btn-cinza" onclick="fecharModal()">${rotuloCancelar || "cancelar"}</button>
    <button type="button" class="${classeOk || "btn-azul"}" onclick="acaoModal()">${rotuloOk}</button>`);
}

const fecharModal = () => $("modal-fundo").classList.add("oculto");
const fecharModalSeClicarFora = (event) => event.target.id === "modal-fundo" && fecharModal();

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") return fecharModal();
  const alvo = e.target;
  if (!alvo || !alvo.matches) return;
  // Enter dentro do modal aciona o último botão (confirmar)
  const botoes = document.querySelectorAll("#modal-conteudo .modal-botoes button");
  if (e.key === "Enter" && alvo.matches("#modal-conteudo input, #modal-conteudo select") && botoes.length) {
    e.preventDefault();
    botoes[botoes.length - 1].click();
  } else if ((e.key === "Enter" || e.key === " ") && alvo.matches(".item-menu, #logo-sidebar, .card-status-sep, .linha-clicavel")) {
    e.preventDefault();
    alvo.click();
  }
});

// ===== LOGIN: entrada, logout e recuperação de senha =====
const limparErroLogin = () => $("login-erro") && $("login-erro").classList.add("oculto");

function mostrarErroLogin(texto) {
  $("login-erro").textContent = texto;
  $("login-erro").classList.remove("oculto");
}

function mostrarOcultarSenha(botao) {
  const mostrar = $("input-senha").type === "password";
  $("input-senha").type = mostrar ? "text" : "password";
  if (botao) botao.textContent = mostrar ? "Ocultar" : "Mostrar";
}

function abrirModalEsqueceuSenha() {
  confirmar("Recuperar Senha", modelo("tpl-m-esqueceu", { email: lerCampo("input-email") }), "enviar código", () => {
    const validacao = AgenteValidadorEmail.validarAcessoCadastrado(lerCampo("email-recuperacao"));
    if (!validacao.valido) return mostrarAviso(validacao.erro, "erro");
    const dados = { email: validacao.email, codigo: String(Math.floor(100000 + Math.random() * 900000)) };
    mostrarAviso("Simulação: código " + dados.codigo + " enviado para " + dados.email);
    confirmar("Redefinir Senha", modelo("tpl-m-redefinir", dados), "redefinir senha", () => redefinirSenha(dados));
  });
}

function redefinirSenha(dados) {
  const novaSenha = lerCampo("nova-senha-recuperacao");
  const erro = lerCampo("codigo-recuperacao") !== dados.codigo ? "Código de verificação incorreto."
    : !novaSenha ? "Digite a nova senha."
    : novaSenha !== lerCampo("confirma-senha-recuperacao") ? "As senhas não conferem." : "";
  if (erro) return mostrarAviso(erro, "erro");
  const validacao = AgenteValidadorEmail.validarAcessoCadastrado(dados.email);
  if (!validacao.valido) return mostrarAviso(validacao.erro, "erro");
  validacao.usuario.senha = novaSenha;
  salvarBanco();
  fecharModal();
  limparErroLogin();
  $("input-email").value = validacao.email;
  $("input-senha").value = "";
  $("input-senha").focus();
  mostrarAviso("Senha redefinida com sucesso! Faça login com a nova senha.", "sucesso");
}

function fazerLogin(event) {
  event.preventDefault();
  limparErroLogin();
  const validacao = AgenteValidadorEmail.validarAcessoCadastrado($("input-email").value), campoSenha = $("input-senha");
  if (!validacao.valido) {
    mostrarErroLogin(validacao.erro);
    return $("input-email").focus();
  }
  const usuario = validacao.usuario;
  if (usuario.senha !== campoSenha.value.trim()) {
    mostrarErroLogin("Senha incorreta.");
    campoSenha.focus();
    return campoSenha.select();
  }
  banco.usuarioLogado = usuarioPublico(usuario);
  banco.lembrar = $("check-lembrar").checked;
  banco.historicoAtividades = [{ nome: usuario.nome, cargo: usuario.cargo, logou: dataHoraAtual() }, ...banco.historicoAtividades].slice(0, 200);
  salvarBanco();
  try { sessionStorage.setItem(CHAVE_SESSAO, usuario.email); } catch (e) {}
  campoSenha.value = "";
  iniciarInterfaceLogada();
}

function fazerLogout() {
  banco.usuarioLogado = null;
  produtoEmEdicaoId = pedidoSelecionadoId = usuarioSelecionadoId = null;
  imagemProdutoTemp = filtroStatusSep = "";
  subTelaCadastros = "novo-produto";
  filtroApenasBaixoEstoque = false;
  fecharModal();
  salvarBanco();
  try { sessionStorage.removeItem(CHAVE_SESSAO); } catch (e) {}
  $("sidebar").classList.remove("aberta-mobile");
  $("sistema-wrapper").classList.add("oculto");
  $("tela-login").classList.remove("oculto");
  $("input-senha").value = "";
  $("input-senha").type = "password";
  $("botao-mostrar-senha").textContent = "Mostrar";
  limparErroLogin();
  $("input-email").focus();
}

function iniciarInterfaceLogada() {
  $("tela-login").classList.add("oculto");
  $("sistema-wrapper").classList.remove("oculto");
  aplicarTema();
  atualizarBotaoUsuarioTopo();
  // Esconde do menu o que o cargo não pode acessar
  const perms = obterPermissoesCargo(banco.usuarioLogado.cargo);
  document.querySelectorAll(".perm-vendas").forEach((el) => el.classList.toggle("oculto", !perms.vendas));
  document.querySelectorAll(".perm-cadastros").forEach((el) => el.classList.toggle("oculto", !perms.cadastros));
  abrirTela("dashboard");
}

const aplicarTema = () => document.body.classList.toggle("tema-claro", banco.tema === "claro");
const recolherSidebar = () => $("sidebar").classList.toggle("recolhida");
const alternarMenuMobile = () => $("sidebar").classList.toggle("aberta-mobile");

// ===== NAVEGAÇÃO: troca de telas e controle de permissões =====
function abrirTela(nomeTela) {
  if (!banco.usuarioLogado) return;
  const cargo = banco.usuarioLogado.cargo, perms = obterPermissoesCargo(cargo);
  if ((nomeTela === "vendas" && !perms.vendas) || (nomeTela === "cadastros" && !perms.cadastros)) return mostrarAviso("Acesso restrito para o cargo " + cargo + ".", "erro");
  if (TELAS_SO_GERENTE.includes(nomeTela) && !perms.avancadoGerente) return mostrarAviso("Acesso restrito ao Gerente.", "erro");

  if (nomeTela === "cadastros" && telaAtual !== "cadastros") { produtoEmEdicaoId = null; imagemProdutoTemp = ""; }
  if (nomeTela === "gerenciar-usuarios") usuarioSelecionadoId = null;
  telaAtual = nomeTela;

  $("sidebar").classList.remove("aberta-mobile");
  document.querySelectorAll(".item-menu").forEach((item) => item.classList.remove("ativo"));
  const itemAtivo = $("nav-" + (MENU_PAI[nomeTela] || nomeTela));
  if (itemAtivo) itemAtivo.classList.add("ativo");

  const telas = {
    dashboard: renderizarDashboard, cadastros: renderizarCadastros, separacao: renderizarSeparacao, "dados-nota": renderizarDadosNota,
    vendas: renderizarVendas, expedicao: renderizarExpedicao, suporte: renderizarSuporte, configuracoes: renderizarConfiguracoes,
    "gerenciar-usuarios": renderizarGerenciarUsuarios, "historico-atividades": renderizarHistoricoAtividades, "gerenciar-categorias": renderizarGerenciarCategorias,
    "adicionar-usuario": () => mostrarNaArea(modelo("tpl-adicionar-usuario")), "adicionar-categoria": () => mostrarNaArea(modelo("tpl-adicionar-categoria"))
  };
  if (telas[nomeTela]) telas[nomeTela]();
  window.scrollTo(0, 0);
}

function abrirEstoquePeloDashboard(apenasBaixo) {
  if (!banco.usuarioLogado || !obterPermissoesCargo(banco.usuarioLogado.cargo).cadastros) return;
  subTelaCadastros = "estoque";
  filtroApenasBaixoEstoque = Boolean(apenasBaixo);
  abrirTela("cadastros");
}

// ===== PÁGINA: Início (dashboard) =====
function renderizarDashboard() {
  const total = banco.produtos.length;
  const baixos = banco.produtos.filter((p) => Number(p.estoque || 0) <= LIMITE_BAIXO_ESTOQUE);
  const soma = (lista) => lista.reduce((acc, p) => acc + Math.max(0, Number(p.estoque || 0)), 0);
  const plural = (n, um, varios) => (n === 1 ? um : varios);
  const textoEstoque = total === 0 ? "Nenhum produto cadastrado ainda" : `Saldo real somado de ${total} ${plural(total, "produto cadastrado", "produtos cadastrados")}`;
  const textoBaixo = total === 0 ? `Nenhum produto cadastrado (limite: até ${LIMITE_BAIXO_ESTOQUE} un.)`
    : baixos.length === 0 ? `Nenhum item com estoque até ${LIMITE_BAIXO_ESTOQUE} un.`
    : `${baixos.length} ${plural(baixos.length, "produto", "produtos")} (${soma(baixos).toLocaleString("pt-BR")} un. somadas até ${LIMITE_BAIXO_ESTOQUE} un.)`;

  const linhas = banco.movimentacoes.map((m) => {
    const prodAtual = m.produtoId != null ? produtoPorId(m.produtoId) : null;
    return `<tr class="linha-filtravel"><td>${esc(m.dataHora)}</td><td style="color: ${m.tipo === "Entrada" ? "#2e7d32" : "#d32f2f"}; font-weight: bold;">${esc(m.tipo)}</td>
      <td>${esc(prodAtual ? prodAtual.nome : m.produto)}</td><td>${esc(m.quantidade)}</td><td>${esc(m.usuario)}</td></tr>`;
  }).join("");

  const card = (baixo, icone, titulo, classeNumero, numero, texto) => modelo("tpl-card-dash", { dica: "Clique para ver " + (baixo ? "itens com baixo estoque" : "os produtos em estoque"), baixo, icone, titulo, classeNumero, numero: numero.toLocaleString("pt-BR"), texto });
  mostrarNaArea(modelo("tpl-dashboard", {
    nome: banco.usuarioLogado.nome,
    botaoUsuario: botaoUsuarioHtml(banco.usuarioLogado),
    cards: card(false, ICONE_CAIXA, "Produtos em estoque", "numero-grande-azul", soma(banco.produtos), textoEstoque) +
      card(true, '<div class="icone-quadrado-vermelho">!</div>', "Itens com baixo estoque", "numero-grande-vermelho", baixos.length, textoBaixo),
    tabela: tabela("tabela-movimentacoes", ["Data/Hora", "Tipo", "Produto", "Quantidade", "Usuário"], linhas, "Nenhuma movimentação registrada.")
  }));
}

const filtrarTabelaDashboard = () => filtrarLinhas("#tabela-movimentacoes tbody tr.linha-filtravel", $("busca-dash").value, "dash-sem-resultado");

// ===== PÁGINA: Cadastros (produtos e estoque) =====
function renderizarCadastros() {
  const noEstoque = subTelaCadastros === "estoque";
  mostrarNaArea(modelo("tpl-cadastros", {
    abaNovo: noEstoque ? "" : "ativo-sub", abaEstoque: noEstoque ? "ativo-sub" : "", qtd: banco.produtos.length,
    placeholder: noEstoque ? "Pesquisar produto..." : "Pesquisar no estoque (Enter)...",
    botaoUsuario: botaoUsuarioHtml(banco.usuarioLogado),
    conteudo: noEstoque ? montarListaProdutosCadastrados() : montarFormularioProduto()
  }));
}

function mudarSubCadastros(sub) {
  subTelaCadastros = sub;
  filtroApenasBaixoEstoque = false;
  if (sub === "novo-produto") { produtoEmEdicaoId = null; imagemProdutoTemp = ""; }
  renderizarCadastros();
}

function filtrarNoCadastros(event) {
  // Fora do estoque, só pesquisa ao apertar Enter (e leva para a lista)
  if (subTelaCadastros !== "estoque") {
    const termo = $("busca-cadastros").value;
    if (!event || event.key !== "Enter" || !termo.trim()) return;
    mudarSubCadastros("estoque");
    $("busca-cadastros").value = termo;
    $("busca-cadastros").focus();
  }
  filtrarLinhas(".item-filtravel-cad", $("busca-cadastros").value, "cad-sem-resultado");
}

function montarFormularioProduto() {
  const prod = produtoEmEdicaoId ? produtoPorId(produtoEmEdicaoId) : null, p = prod || {};
  const categorias = banco.categorias.includes(p.categoria) || !p.categoria ? banco.categorias : [...banco.categorias, p.categoria];
  const opcoes = categorias.map((c) => `<option value="${esc(c)}" ${c === p.categoria ? "selected" : ""}>${esc(c)}</option>`).join("");
  return modelo("tpl-form-produto", {
    titulo: prod ? "EDITAR PRODUTO" : "CADASTRO DE PRODUTOS",
    botaoExcluir: prod ? `<button type="button" class="btn-borda-vermelha" onclick="abrirModalExcluirProduto(${prod.id})">Excluir Produto</button>` : "",
    botaoCancelar: prod ? `<button type="button" class="btn-cinza" onclick="mudarSubCadastros('estoque')">Cancelar</button>` : "",
    nome: p.nome, sku: p.sku, preco: p.preco, estoque: p.estoque, local: p.local, fornecedor: p.fornecedor, breve: p.breveDescricao, completa: p.descricaoCompleta,
    imagem: imagemProdutoTemp || p.imagem || IMG_SEM_FOTO,
    selectCategoria: `<select id="prod-categoria" class="campo"><option value="">Sem categoria</option>${opcoes}</select>`
  });
}

// Lê a imagem, reduz para no máximo 600px e guarda como JPEG
function carregarFotoProduto(event) {
  const arquivo = event.target.files[0];
  if (!arquivo) return;
  if (!arquivo.type || arquivo.type.indexOf("image/") !== 0) return mostrarAviso("Selecione um arquivo de imagem.", "erro");
  const leitor = new FileReader(), imagem = new Image();
  leitor.onerror = () => mostrarAviso("Não foi possível ler o arquivo selecionado.", "erro");
  imagem.onerror = () => mostrarAviso("Não foi possível ler essa imagem.", "erro");
  leitor.onload = (e) => (imagem.src = e.target.result);
  imagem.onload = () => {
    if (!$("img-preview-prod")) return;
    const escala = Math.min(1, 600 / Math.max(imagem.width, imagem.height)), canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(imagem.width * escala));
    canvas.height = Math.max(1, Math.round(imagem.height * escala));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imagem, 0, 0, canvas.width, canvas.height);
    imagemProdutoTemp = canvas.toDataURL("image/jpeg", 0.8);
    $("img-preview-prod").src = imagemProdutoTemp;
  };
  leitor.readAsDataURL(arquivo);
}

function salvarProdutoFormulario(event) {
  event.preventDefault();
  const nome = lerCampo("prod-nome"), sku = lerCampo("prod-sku"), preco = parseFloat($("prod-preco").value), estoque = parseInt($("prod-estoque").value, 10);
  const idx = produtoEmEdicaoId ? banco.produtos.findIndex((p) => p.id === produtoEmEdicaoId) : -1, anterior = banco.produtos[idx];
  const erro = !nome || !sku ? "Preencha pelo menos o Nome e o SKU do produto."
    : isNaN(preco) || preco < 0 ? "Informe um preço válido (zero ou maior)."
    : isNaN(estoque) || estoque < 0 ? "Informe um estoque válido (zero ou maior)."
    : banco.produtos.some((p) => p !== anterior && igual(p.sku, sku)) ? "Já existe um produto com o SKU " + sku + "." : "";
  if (erro) return mostrarAviso(erro, "erro");

  const produto = {
    id: anterior ? anterior.id : Date.now(), nome, sku, preco, estoque, fornecedor: lerCampo("prod-fornecedor"), categoria: lerCampo("prod-categoria"),
    local: lerCampo("prod-local") || "Matriz - A 01", breveDescricao: lerCampo("prod-breve"), descricaoCompleta: lerCampo("prod-completa"),
    imagem: imagemProdutoTemp || (anterior ? anterior.imagem : "")
  };
  // Mudança de estoque gera uma movimentação de entrada ou saída
  const diferenca = estoque - (anterior ? Number(anterior.estoque || 0) : 0);
  if (diferenca !== 0) registrarMovimentacao(diferenca > 0 ? "Entrada" : "Saída", nome, Math.abs(diferenca), produto.id);
  if (anterior) banco.produtos[idx] = produto;
  else banco.produtos.unshift(produto);
  salvarBanco();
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
  const lista = filtroApenasBaixoEstoque ? banco.produtos.filter((p) => Number(p.estoque || 0) <= LIMITE_BAIXO_ESTOQUE) : banco.produtos;
  const cards = lista.map((p) => modelo("tpl-card-produto", {
    id: p.id, imagem: p.imagem || IMG_SEM_FOTO, nome: p.nome, sku: p.sku, preco: formatarMoeda(p.preco), estoque: p.estoque,
    badge: Number(p.estoque || 0) <= LIMITE_BAIXO_ESTOQUE ? '<span class="badge-baixo">Baixo estoque</span>' : "",
    detalhes: `Local: <strong>${esc(p.local || "Matriz - A 01")}</strong>` + (p.categoria ? ` | Categoria: <strong>${esc(p.categoria)}</strong>` : "") + (p.fornecedor ? ` | Fornecedor: <strong>${esc(p.fornecedor)}</strong>` : "")
  })).join("");
  const vazio = filtroApenasBaixoEstoque ? "Nenhum produto está com baixo estoque no momento." : 'Nenhum produto cadastrado. Clique em "+ Novo Produto" para cadastrar itens reais.';
  return modelo("tpl-lista-produtos", {
    classeFiltro: filtroApenasBaixoEstoque ? "btn-azul" : "btn-borda-azul",
    textoFiltro: filtroApenasBaixoEstoque ? "Mostrando baixo estoque (limpar)" : `Filtrar baixo estoque (até ${LIMITE_BAIXO_ESTOQUE} un.)`,
    lista: cards ? `<div class="grid-produtos-lista">${cards}</div>` : `<p class="msg-vazia">${vazio}</p>`
  });
}

function abrirModalExcluirProduto(id) {
  const prod = produtoPorId(id);
  if (!prod) return;
  // Produto com pedido em andamento não pode ser excluído
  const vinculados = banco.pedidos.filter((p) => p.statusSep !== "Pronto para envio" && itensDoPedido(p).some((i) => buscarProdutoDoItem(i) === prod)).length;
  if (vinculados > 0) return mostrarAviso(`Não é possível excluir "${prod.nome}" enquanto houver ${vinculados} pedido(s) em andamento vinculado(s) a ele.`, "erro");
  confirmar("StockControl - Excluir Produto",
    `<p style="font-weight: bold; margin-bottom: 8px;">Tem certeza de que deseja excluir "${esc(prod.nome)}" do estoque?</p>
     <p style="font-size: 13px; color: #cccccc;">Obs: após clicar em "Sim" o produto será removido permanentemente do estoque.</p>`,
    "Sim", () => {
      if (Number(prod.estoque || 0) > 0) registrarMovimentacao("Saída", prod.nome, Number(prod.estoque), prod.id);
      banco.produtos = banco.produtos.filter((p) => p.id !== id);
      concluir("Produto excluído do estoque.", () => mudarSubCadastros("estoque"));
    }, "btn-borda-vermelha", "Não");
}

// ===== EXCLUSÃO DE PEDIDOS (usada por Vendas, Separação e Expedição) =====
const botaoExcluirPedido = (id, tela) => `<button type="button" class="btn-borda-vermelha" onclick="event.stopPropagation(); abrirModalExcluirPedido(${id}, '${tela}')">Excluir</button>`;

function abrirModalExcluirPedido(id, telaOrigem) {
  const pedido = pedidoPorId(id);
  if (!pedido) return;
  const nomes = { vendas: ["Excluir Venda", "esta venda", "Venda excluída e estoque atualizado."], separacao: ["Excluir Separação", "este pedido da separação", "Pedido removido da separação e estoque atualizado."], expedicao: ["Excluir Expedição", "este registro da expedição", "Registro de expedição excluído."] };
  const [titulo, item, mensagem] = nomes[telaOrigem] || ["Excluir Registro", "este registro", "Registro excluído com sucesso."];
  const jaEnviado = pedido.statusSep === "Pronto para envio";
  confirmar(`StockControl - ${titulo}`,
    `<p style="font-weight: bold; margin-bottom: 8px;">Tem certeza de que deseja excluir ${item} (#${esc(pedido.numeroPedido)})?</p>
     <p style="font-size: 13px; color: ${jaEnviado ? "#ef9a9a" : "#a5d6a7"}; margin-bottom: 8px;">${jaEnviado ? "Este pedido já foi liberado para envio na Expedição; o estoque já despachado não será estornado." : "As quantidades deste pedido serão devolvidas automaticamente ao saldo real do estoque."}</p>
     <p style="font-size: 13px; color: #cccccc;">Obs: o registro será removido permanentemente do sistema.</p>`,
    "Sim", () => {
      estornarEstoqueItensPedido(pedido, itensDoPedido(pedido));
      banco.pedidos = banco.pedidos.filter((p) => p.id !== id);
      concluir(mensagem, () => abrirTela(telaOrigem));
    }, "btn-borda-vermelha", "Não");
}

// ===== PÁGINA: Separação de pedidos =====
function renderizarSeparacao() {
  const visiveis = filtroStatusSep ? banco.pedidos.filter((p) => p.statusSep === filtroStatusSep) : banco.pedidos;
  const linhas = visiveis.map((p) => `
    <tr class="linha-filtravel linha-clicavel" tabindex="0" style="cursor: pointer;" title="Clique no pedido para abrir detalhes e enviar à expedição" onclick="abrirDadosNota(${p.id})">
      <td>#${esc(p.numeroPedido)}</td><td><strong>${esc(p.cliente)}</strong></td><td>${textoItens(p, false)}</td><td>${esc(resumoItens(p, "categoria", ", "))}</td>
      <td>${quantidadeTotalPedido(p)}</td><td>${esc(resumoItens(p, "localizacao", " / "))}</td><td>${esc(p.entrada)}</td><td>${badgeStatus(p.statusSep)}</td><td>${botaoExcluirPedido(p.id, "separacao")}</td>
    </tr>`).join("");

  // Cartões de status que funcionam como filtro
  const cartao = (status, cor) => modelo("tpl-cartao-status", {
    status, cor, classe: filtroStatusSep === status ? "card-ativo" : "", ativo: filtroStatusSep === status,
    filtroAtivo: filtroStatusSep === status ? '<span style="font-size: 11px; color: var(--azul-claro); font-weight: 600;">Filtro ativo</span>' : "",
    qtd: banco.pedidos.filter((p) => p.statusSep === status).length
  });
  const dica = filtroStatusSep
    ? `<p style="font-size: 13px; color: var(--texto-suave); margin-bottom: 12px;">Mostrando aba: <strong>${esc(filtroStatusSep)}</strong> | <button type="button" class="link-azul" onclick="filtrarPorStatusSep('')">mostrar todos (${banco.pedidos.length})</button></p>`
    : `<p class="rotulo-pequeno" style="margin-bottom: 12px;">Clique nas abas acima para filtrar por etapa ou clique em um pedido na tabela para enviá-lo à expedição.</p>`;

  mostrarNaArea(modelo("tpl-separacao", {
    botaoUsuario: botaoUsuarioHtml(banco.usuarioLogado), dica,
    cartoes: cartao("Em separação", "#3399ff") + cartao("Separado", "#66bb6a") + cartao("Pronto para envio", "#8e5bd6"),
    tabela: tabela("tabela-separacao", ["N° Pedido", "Cliente", "Itens", "Categoria", "Quantidade", "Localização", "Entrada", "Status", "Ações"], linhas,
      filtroStatusSep ? "Nenhum pedido com este status." : "Nenhum pedido na separação. Confirme uma venda na aba Vendas para iniciar.")
  }));
}

function filtrarPorStatusSep(status) {
  filtroStatusSep = filtroStatusSep === status ? "" : status;
  renderizarSeparacao();
}

const filtrarTabelaSeparacao = () => filtrarLinhas("#tabela-separacao tbody tr.linha-filtravel", $("busca-sep").value, "sep-sem-resultado");
const abrirDadosNota = (id) => { pedidoSelecionadoId = id; abrirTela("dados-nota"); };

// ===== PÁGINA: Dados da nota (detalhe do pedido) =====
function renderizarDadosNota() {
  const pedido = pedidoPorId(pedidoSelecionadoId) || banco.pedidos[0];
  if (!pedido) return abrirTela("separacao");
  pedidoSelecionadoId = pedido.id;
  const emSeparacao = pedido.statusSep === "Em separação", jaPronto = pedido.statusSep === "Pronto para envio";

  const linhas = itensDoPedido(pedido).map((item, index) => {
    const i = dadosAtuaisItemPedido(item);
    const acao = emSeparacao ? `<button type="button" class="btn-borda-vermelha" onclick="abrirModalRemoverItemNota(${index})">Remover da separação</button>` : '<span class="texto-suave-pequeno">-</span>';
    return `<tr><td>${esc(i.produto)}</td><td>${esc(i.sku)}</td><td>${esc(i.quantidade)} Un</td><td>${esc(i.transportadora)}</td><td>${acao}</td></tr>`;
  }).join("");

  const botaoExpedir = `<button type="button" class="btn-azul" onclick="enviarParaExpedicao(${pedido.id})">Enviar para Expedição</button>`;
  let acoes = jaPronto ? "" : `<button type="button" class="btn-borda-azul" onclick="abrirModalAtualizarVolumes()">Atualizar volumes</button>`;
  if (emSeparacao) acoes += `<button type="button" class="btn-borda-azul" onclick="separarPedido(${pedido.id})">Marcar como Separado</button>${botaoExpedir}`;
  else if (!pedido.enviadoExpedicao && !jaPronto) acoes += botaoExpedir;
  else acoes += `<span class="texto-ok">Enviado para a Expedição</span><button type="button" class="btn-azul" onclick="abrirTela('expedicao')">Ver na Expedição</button>`;

  mostrarNaArea(modelo("tpl-dados-nota", { ...pedido, status: badgeStatus(pedido.statusSep), acoes, tabela: tabela("", ["Produto", "Cód. (SKU)", "Quantidade", "Transportadora", "Ação"], linhas, "Nenhum item na nota.") }));
}

function abrirModalRemoverItemNota(indexItem) {
  const item = itensDoPedido(pedidoPorId(pedidoSelecionadoId) || {})[indexItem];
  if (!item) return;
  confirmar("Confirmação", `<p>Você confirma a remoção de <strong>${esc(dadosAtuaisItemPedido(item).produto)}</strong> da separação? A quantidade será estornada ao estoque.</p>`, "confirmar", () => {
    const pedido = pedidoPorId(pedidoSelecionadoId);
    fecharModal();
    if (!pedido || pedido.statusSep !== "Em separação") { mostrarAviso("Só é possível remover itens de pedidos em separação.", "erro"); return renderizarDadosNota(); }
    estornarEstoqueItensPedido(pedido, pedido.itensNota.splice(indexItem, 1));
    // Sem itens restantes: o pedido inteiro é cancelado
    if (itensDoPedido(pedido).length > 0) return concluir("Item removido da separação e devolvido ao estoque.", renderizarDadosNota);
    banco.pedidos = banco.pedidos.filter((p) => p.id !== pedido.id);
    concluir("Último item removido: pedido cancelado e estoque estornado.", () => abrirTela("separacao"));
  }, "btn-borda-vermelha", "cancelar (ESC)");
}

function abrirModalAtualizarVolumes() {
  const pedido = pedidoPorId(pedidoSelecionadoId);
  confirmar("Número de volumes", modelo("tpl-m-volumes", { volumes: pedido ? pedido.volumes : 1 }), "confirmar", () => {
    const volumes = parseInt($("input-volumes-nota").value, 10);
    if (isNaN(volumes) || volumes < 1) return mostrarAviso("Informe pelo menos 1 volume.", "erro");
    if (pedido) pedido.volumes = volumes;
    concluir("Volumes atualizados para " + volumes, renderizarDadosNota);
  }, "btn-azul", "cancelar (ESC)");
}

// Confere o estoque de todos os itens e, se estiver tudo certo, dá baixa
function validarEBaixarEstoqueSeNecessario(pedido) {
  const itens = itensDoPedido(pedido), necessario = new Map();
  if (itens.length === 0) return recusar("O pedido não tem itens para separar.");
  if (pedido.estoqueBaixado) return true;
  for (const item of itens) {
    const prod = buscarProdutoDoItem(item);
    if (!prod) return recusar(`O produto de SKU ${item.sku} não está mais cadastrado no estoque.`);
    necessario.set(prod, (necessario.get(prod) || 0) + Number(item.quantidade || 0));
  }
  for (const [prod, qtd] of necessario) {
    if (Number(prod.estoque || 0) < qtd) return recusar(`Estoque insuficiente para "${prod.nome}": ${prod.estoque} un. em estoque, ${qtd} necessárias.`);
  }
  itens.forEach((item) => {
    const prod = buscarProdutoDoItem(item);
    prod.estoque = Number(prod.estoque || 0) - Number(item.quantidade || 0);
    registrarMovimentacao("Saída", prod.nome, item.quantidade, prod.id);
  });
  pedido.estoqueBaixado = true;
  return true;
}

function separarPedido(id) {
  const pedido = pedidoPorId(id);
  if (!pedido) return;
  if (pedido.statusSep !== "Em separação") { mostrarAviso("Este pedido já foi separado.", "erro"); return renderizarDadosNota(); }
  if (!validarEBaixarEstoqueSeNecessario(pedido)) return;
  pedido.statusSep = "Separado";
  salvarBanco();
  mostrarAviso("Pedido marcado como Separado! Clique em 'Enviar para Expedição' para despachar.", "sucesso");
  renderizarDadosNota();
}

function enviarParaExpedicao(id) {
  const pedido = pedidoPorId(id);
  if (!pedido) return;
  if (itensDoPedido(pedido).length === 0) return mostrarAviso("O pedido não possui itens para enviar à expedição.", "erro");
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
  const temProdutos = banco.produtos.length > 0, temEstoque = banco.produtos.some((p) => quantidadeDisponivel(p) > 0);
  const opcoes = temProdutos ? banco.produtos.map((p) => {
    const disp = quantidadeDisponivel(p);
    return `<option value="${p.id}" ${disp < 1 ? "disabled" : ""}>${esc(p.nome)} [SKU: ${esc(p.sku)}] (${disp} un. em estoque - ${formatarMoeda(p.preco)})${disp < 1 ? " - esgotado" : ""}</option>`;
  }).join("") : '<option value="">Cadastre um produto na aba Cadastros</option>';

  const linhas = banco.pedidos.map((p) => {
    const total = itensDoPedido(p).map(dadosAtuaisItemPedido).reduce((acc, i) => acc + i.precoUnitario * i.quantidade, 0);
    return `<tr><td>#${esc(p.numeroPedido)}</td><td>${esc(p.cliente)}</td><td>${textoItens(p, true)}</td><td>${formatarMoeda(total)}</td>
      <td>${esc(p.dataPedido)}</td><td>${esc(p.transportadora)}</td><td>${badgeStatus(p.statusSep)}</td><td>${botaoExcluirPedido(p.id, "vendas")}</td></tr>`;
  }).join("");

  const aviso = (texto) => `<p class="msg-vazia" style="padding: 0 0 12px 0; text-align: left;">${texto}</p>`;
  mostrarNaArea(modelo("tpl-vendas", {
    botaoUsuario: botaoUsuarioHtml(banco.usuarioLogado), selectProduto: `<select id="venda-produto" class="campo">${opcoes}</select>`,
    aviso: !temProdutos ? aviso("Nenhum item cadastrado ainda. Cadastre produtos reais na aba <strong>Cadastros</strong> para liberar vendas.")
      : !temEstoque ? aviso("Todos os produtos cadastrados estão com estoque zerado. Atualize o saldo na aba <strong>Cadastros</strong>.") : "",
    tabela: tabela("", ["N° Pedido", "Cliente", "Itens", "Total", "Data", "Transportadora", "Status", "Ação"], linhas, "Nenhuma venda registrada.")
  }));
  // Sem estoque disponível: só o campo do cliente continua livre
  document.querySelectorAll("#form-venda select, #form-venda input:not(#venda-cliente), #form-venda button").forEach((el) => (el.disabled = !temEstoque));
}

function registrarVenda(event) {
  event.preventDefault();
  const cliente = lerCampo("venda-cliente"), prod = produtoPorId(Number($("venda-produto").value)), qtd = parseInt($("venda-qtd").value, 10);
  const disponivel = prod ? quantidadeDisponivel(prod) : 0;
  const erro = !cliente ? "Informe o nome do cliente."
    : !prod ? "Selecione um produto cadastrado."
    : isNaN(qtd) || qtd < 1 ? "A quantidade deve ser de pelo menos 1."
    : qtd > disponivel ? `Quantidade indisponível: só há ${disponivel} un. de "${prod.nome}" em estoque.` : "";
  if (erro) return mostrarAviso(erro, "erro");
  const pedido = criarPedido(cliente, prod, qtd, lerCampo("venda-transp"));
  filtroStatusSep = "Em separação";
  salvarBanco();
  mostrarAviso(`Venda #${pedido.numeroPedido} confirmada e adicionada automaticamente em Separação!`, "sucesso");
  renderizarVendas();
}

// ===== PÁGINA: Expedição =====
function renderizarExpedicao() {
  const linhas = banco.pedidos.filter((p) => p.enviadoExpedicao || p.statusSep === "Pronto para envio").map((p) => {
    const acao = p.statusSep === "Pronto para envio" ? `<span class="texto-ok">Liberado para envio</span>`
      : `<button type="button" class="btn-azul" style="width: 100%; padding: 7px 10px;" onclick="marcarProntoEnvio(${p.id})">Liberar Envio</button>`;
    return `<tr><td>#${esc(p.numeroPedido)}</td><td>${esc(p.numeroNota)}</td><td>${esc(p.cliente)}</td><td>${textoItens(p, true)}</td>
      <td>${esc(p.transportadora)}</td><td>${esc(p.volumes)} vol.</td><td>${badgeStatus(p.statusSep)}</td>
      <td><div style="display: flex; gap: 8px; align-items: center; flex-wrap: nowrap;"><div style="width: 150px; flex-shrink: 0;">${acao}</div>${botaoExcluirPedido(p.id, "expedicao")}</div></td></tr>`;
  }).join("");
  mostrarNaArea(cabecalho("Expedição") + caixa(tabela("", ["N° Pedido", "Nota Fiscal", "Destinatário", "Itens", "Transportadora", "Volumes", "Status", "Ações"], linhas, "Nenhum pedido enviado para a expedição ainda.")));
}

function marcarProntoEnvio(id) {
  const pedido = pedidoPorId(id);
  if (!pedido) return;
  if (pedido.statusSep !== "Separado") { mostrarAviso("Separe o pedido antes de liberar o envio.", "erro"); return renderizarExpedicao(); }
  pedido.statusSep = "Pronto para envio";
  salvarBanco();
  mostrarAviso("Pedido marcado como Pronto para envio!", "sucesso");
  renderizarExpedicao();
}

// ===== PÁGINA: Suporte =====
function renderizarSuporte() {
  const linhas = banco.chamadosSuporte.map((c) => `<tr><td>${esc(c.protocolo)}</td>
    <td>${esc(c.assunto)}${c.mensagem ? `<div class="texto-suave-pequeno" style="white-space: pre-wrap;">${esc(c.mensagem)}</div>` : ""}</td><td>${esc(c.data)}</td><td>${esc(c.status)}</td></tr>`).join("");
  mostrarNaArea(modelo("tpl-suporte", { botaoUsuario: botaoUsuarioHtml(banco.usuarioLogado), tabela: tabela("", ["Protocolo", "Assunto", "Data", "Status"], linhas, "Nenhum chamado registrado.") }));
}

function enviarChamadoSuporte(event) {
  event.preventDefault();
  const assunto = lerCampo("sup-assunto"), mensagem = lerCampo("sup-msg");
  if (!assunto || !mensagem) return mostrarAviso("Preencha o assunto e a mensagem do chamado.", "erro");
  const maior = banco.chamadosSuporte.reduce((m, c) => Math.max(m, parseInt(String(c.protocolo).replace(/\D/g, ""), 10) || 0), 1000);
  banco.chamadosSuporte.unshift({ protocolo: "SUP-" + (maior + 1), assunto, mensagem, usuario: banco.usuarioLogado.nome, data: dataAtual(), status: "Aberto" });
  concluir("Chamado enviado para o suporte!", renderizarSuporte);
}

// ===== PÁGINA: Configurações (perfil e tema) =====
function renderizarConfiguracoes() {
  const user = banco.usuarioLogado;
  mostrarNaArea(modelo("tpl-configuracoes", {
    botaoUsuario: botaoUsuarioHtml(user), email: user.email, nome: user.nome,
    classeClaro: banco.tema === "claro" ? "btn-azul" : "btn-cinza", classeEscuro: banco.tema === "escuro" ? "btn-azul" : "btn-cinza",
    blocoGerente: user.cargo === "Gerente" ? modelo("tpl-bloco-gerente") : ""
  }));
}

function mudarTema(novoTema) {
  banco.tema = novoTema;
  salvarBanco();
  aplicarTema();
  renderizarConfiguracoes();
}

function abrirModalAlterarPerfil(campoPerfil) {
  const ehNome = campoPerfil === "nome";
  confirmar(ehNome ? "Alterar Nome" : "Alterar Senha", ehNome ? modelo("tpl-m-nome", { nome: banco.usuarioLogado.nome }) : modelo("tpl-m-senha"), "confirmar", () => {
    const usuario = banco.usuarios.find((u) => u.id === banco.usuarioLogado.id);
    if (!usuario) return mostrarAviso("Usuário não encontrado. Faça login novamente.", "erro");
    const nova = lerCampo(ehNome ? "input-novo-nome" : "senha-nova");
    const erro = ehNome ? (nova ? "" : "Preencha o campo antes de confirmar.")
      : lerCampo("senha-atual") !== usuario.senha ? "A senha atual está incorreta."
      : !nova ? "Digite a nova senha."
      : nova !== lerCampo("senha-confirma") ? "As senhas não conferem." : "";
    if (erro) return mostrarAviso(erro, "erro");
    if (ehNome) { usuario.nome = banco.usuarioLogado.nome = nova; atualizarBotaoUsuarioTopo(); }
    else usuario.senha = nova;
    concluir("Perfil atualizado com sucesso!", () => abrirTela(telaAtual || "configuracoes"));
  });
}

// Menu da conta (botão com nome e cargo no topo das páginas)
function abrirMenuUsuario() {
  const user = banco.usuarioLogado;
  if (!user) return;
  const item = (classe, tela, texto) => `<button type="button" class="${classe}" style="text-align: left;" onclick="fecharModal(); abrirTela('${tela}')">${texto}</button>`;
  const itensGerente = user.cargo !== "Gerente" ? "" : item("btn-cinza", "gerenciar-usuarios", `Gerenciar Usuários Cadastrados (${banco.usuarios.length})`) + item("btn-borda-azul", "adicionar-usuario", "+ Cadastrar Novo Usuário");
  abrirModal("Conta do Usuário", modelo("tpl-m-conta", { ...user, icone: ICONE_USUARIO.replace('width="16" height="16"', 'width="20" height="20"'), itensGerente }),
    `<button type="button" class="btn-cinza" onclick="fecharModal()">Fechar</button><button type="button" class="btn-borda-vermelha" onclick="fazerLogout()">Sair da Conta</button>`);
}

// ===== PÁGINA: Gerenciar usuários =====
function renderizarGerenciarUsuarios() {
  const linhas = banco.usuarios.map((u) => {
    const ehLogado = u.id === banco.usuarioLogado.id, fundo = usuarioSelecionadoId === u.id ? "background-color: rgba(0,123,255,0.2);" : "";
    return `<tr class="linha-clicavel" tabindex="0" style="cursor: pointer; ${fundo}" onclick="selecionarUsuarioTabela(${u.id})">
      <td><strong>${esc(u.nome)}</strong> ${ehLogado ? '<span class="texto-suave-pequeno">(você)</span>' : ""}</td><td>${esc(u.email)}</td><td>${esc(u.telefone || "-")}</td><td>${esc(u.cargo)}</td>
      <td><button type="button" class="btn-borda-vermelha" onclick="event.stopPropagation(); selecionarEExcluirUsuario(${u.id})" ${ehLogado ? "disabled title='Não é possível excluir o usuário logado'" : ""}>Excluir</button></td></tr>`;
  }).join("");
  mostrarNaArea(modelo("tpl-gerenciar-usuarios", { tabela: tabela("", ["Nome", "Email", "Telefone", "Cargo", "Ação"], linhas, "Nenhum usuário cadastrado.") }));
  $("btn-excluir-usuario").disabled = !usuarioSelecionadoId;
}

const selecionarEExcluirUsuario = (id) => { usuarioSelecionadoId = id; abrirModalExcluirUsuario(); };
const selecionarUsuarioTabela = (id) => { usuarioSelecionadoId = usuarioSelecionadoId === id ? null : id; renderizarGerenciarUsuarios(); };

function abrirModalExcluirUsuario() {
  const usuario = banco.usuarios.find((u) => u.id === usuarioSelecionadoId);
  if (!usuario) return mostrarAviso("Selecione um usuário na tabela primeiro.", "erro");
  if (usuario.id === banco.usuarioLogado.id) return mostrarAviso("Você não pode excluir o usuário com o qual está logado.", "erro");
  confirmar("Confirmação", `<p>Você confirma a remoção do usuário <strong>${esc(usuario.nome)}</strong> (${esc(usuario.email)})?</p>`, "confirmar", () => {
    banco.usuarios = banco.usuarios.filter((u) => u.id !== usuarioSelecionadoId);
    usuarioSelecionadoId = null;
    concluir("Usuário removido com sucesso.", renderizarGerenciarUsuarios);
  }, "btn-borda-vermelha");
}

// ===== PÁGINA: Adicionar usuário =====
function abrirModalConfirmarNovoUsuario(event) {
  event.preventDefault();
  const nome = lerCampo("novo-user-nome"), validacao = AgenteValidadorEmail.validarNovoCadastro(lerCampo("novo-user-email")), cargo = $("novo-user-cargo").value, senha = lerCampo("novo-user-senha");
  const erro = !nome ? "Digite o nome do usuário."
    : !validacao.valido ? validacao.erro
    : !CARGOS_VALIDOS.includes(cargo) ? "Selecione um cargo válido."
    : !senha ? "Digite a senha do usuário."
    : senha !== lerCampo("novo-user-confirma") ? "As senhas não conferem." : "";
  if (erro) return mostrarAviso(erro, "erro");
  const novo = { id: Date.now(), nome, email: validacao.email, telefone: lerCampo("novo-user-tel"), cargo, senha };
  confirmar("Confirmação", `<p>Você deseja cadastrar o usuário <strong>${esc(nome)}</strong> (${esc(novo.email)}) com o cargo <strong>${esc(cargo)}</strong>?</p>`, "Adicionar", () => {
    const revalidacao = AgenteValidadorEmail.validarNovoCadastro(novo.email);
    if (!revalidacao.valido) { fecharModal(); return mostrarAviso(revalidacao.erro, "erro"); }
    banco.usuarios.push(novo);
    concluir("Usuário cadastrado com sucesso! O e-mail já está liberado para login.", () => abrirTela("gerenciar-usuarios"));
  });
}

// ===== PÁGINA: Histórico de atividades =====
function renderizarHistoricoAtividades() {
  const linhas = banco.historicoAtividades.map((h) => `<tr><td><strong>${esc(h.nome)}</strong></td><td>${esc(h.cargo)}</td><td>${esc(h.logou)}</td></tr>`).join("");
  mostrarNaArea(botaoVoltar("configuracoes") + `<h1 class="titulo-pagina">Histórico de atividades</h1>` + caixa(tabela("", ["Nome", "Cargo", "Logou"], linhas, "Nenhuma atividade registrada.")));
}

// ===== PÁGINA: Gerenciar categorias =====
function renderizarGerenciarCategorias() {
  const itens = banco.categorias.map((cat, idx) => `<label class="linha-categoria"><input type="checkbox" class="check-categoria" value="${idx}" style="width: 18px; height: 18px;" />
    <span style="font-size: 16px; font-weight: bold;">${esc(cat)}</span></label>`).join("");
  mostrarNaArea(modelo("tpl-gerenciar-categorias", { itens: itens || '<p class="msg-vazia">Nenhuma categoria cadastrada.</p>' }));
}

function abrirModalExcluirCategorias() {
  const marcadas = Array.from(document.querySelectorAll(".check-categoria:checked")).map((cb) => Number(cb.value)), nomes = marcadas.map((idx) => banco.categorias[idx]);
  if (nomes.length === 0) return mostrarAviso("Marque pelo menos uma categoria para excluir.", "erro");
  const emUso = banco.produtos.filter((p) => nomes.includes(p.categoria)).length;
  confirmar("Confirmação",
    `<p>Você confirma a remoção ${nomes.length === 1 ? "da categoria" : "das " + nomes.length + " categorias"} <strong>${nomes.map(esc).join(", ")}</strong>?</p>
     ${emUso > 0 ? `<p style="font-size: 13px; color: #ef9a9a; margin-top: 8px;">${emUso} produto(s) usam essa seleção e continuarão com o nome da categoria até serem editados.</p>` : ""}`,
    "confirmar", () => {
      banco.categorias = banco.categorias.filter((_, idx) => !marcadas.includes(idx));
      concluir("Categoria(s) removida(s) com sucesso.", renderizarGerenciarCategorias);
    }, "btn-borda-vermelha");
}

// ===== PÁGINA: Adicionar categoria =====
function abrirModalConfirmarCategorias(event) {
  event.preventDefault();
  // Categorias digitadas que ainda não existem (sem repetir nem ignorar maiúsculas)
  const digitadas = ["nova-cat-1", "nova-cat-2", "nova-cat-3"].map(lerCampo).filter(Boolean), novas = [];
  digitadas.forEach((nome) => { if (![...banco.categorias, ...novas].some((c) => igual(c, nome))) novas.push(nome); });
  if (novas.length === 0) return mostrarAviso(digitadas.length ? "Essas categorias já existem." : "Digite pelo menos uma categoria.", "erro");
  confirmar("Confirmação", `<p>Você deseja adicionar ${novas.length === 1 ? "a categoria" : "as categorias"} <strong>${novas.map(esc).join(", ")}</strong>?</p>`, "Adicionar", () => {
    banco.categorias.push(...novas);
    concluir("Categorias adicionadas com sucesso!", () => abrirTela("gerenciar-categorias"));
  });
}

// ===== INÍCIO DO SISTEMA =====
window.onload = function () {
  document.querySelectorAll(".item-menu, #logo-sidebar").forEach((el) => {
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    const texto = el.querySelector(".texto-ocultavel");
    if (texto) el.setAttribute("aria-label", texto.textContent.trim());
  });
  if (banco.usuarioLogado) iniciarInterfaceLogada();
  else $("input-email").focus();
};
