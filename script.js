// ==========================================
// DADOS INICIAIS DO SISTEMA (StockControl)
// ==========================================

const usuariosTeste = [
    { nome: 'Vinicius', email: 'gerente@gmail.com', senha: '123456', cargo: 'Gerente' },
    { nome: 'Felipe', email: 'estoquista@gmail.com', senha: '123456', cargo: 'Estoquista' },
    { nome: 'Vitor', email: 'assistente@gmail.com', senha: '123456', cargo: 'Assistente' },
    { nome: 'Arthur', email: 'supervisor@gmail.com', senha: '123456', cargo: 'Supervisor' }
];

const categoriasIniciais = [
    'Máquina de lavar',
    'Componentes e Peças',
    'Periféricos e Acessórios',
    'Dispositivos e Wearables',
    'Casa Inteligente'
];

const produtosIniciais = [
    {
        id: 'prod_1',
        nome: 'Tampa Móvel de Vidro da Lavadora Brastemp',
        sku: 'W11225557',
        preco: 287.99,
        estoque: 36,
        estoqueMinimo: 5,
        fornecedor: 'Whirlpool S.A.',
        localizacao: 'Matriz - A 21 Caixa 5',
        categoria: 'Máquina de lavar',
        descricao: 'Tampa superior com vidro temperado.',
        status: 'publicado'
    },
    {
        id: 'prod_2',
        nome: 'Filtro Secadora Brastemp',
        sku: '326043145',
        preco: 64.90,
        estoque: 12,
        estoqueMinimo: 5,
        fornecedor: 'Whirlpool S.A.',
        localizacao: 'Matriz - B 03 Caixa 2',
        categoria: 'Componentes e Peças',
        descricao: 'Filtro coletor de fiapos.',
        status: 'publicado'
    },
    {
        id: 'prod_3',
        nome: 'Válvula Lavadora Brastemp',
        sku: 'W11245250',
        preco: 49.99,
        estoque: 3,
        estoqueMinimo: 5,
        fornecedor: 'Whirlpool S.A.',
        localizacao: 'Matriz - B 07 Caixa 1',
        categoria: 'Máquina de lavar',
        descricao: 'Válvula de entrada de água.',
        status: 'publicado'
    },
    {
        id: 'prod_4',
        nome: 'Teclado Mecânico RGB',
        sku: 'TEC-RGB-01',
        preco: 349.90,
        estoque: 50,
        estoqueMinimo: 10,
        fornecedor: 'TechParts Ltda',
        localizacao: 'Matriz - D 01',
        categoria: 'Periféricos e Acessórios',
        descricao: 'Teclado mecânico ABNT2.',
        status: 'publicado'
    },
    {
        id: 'prod_5',
        nome: 'Mouse Gamer Pro',
        sku: 'MOU-PRO-01',
        preco: 159.90,
        estoque: 4,
        estoqueMinimo: 10,
        fornecedor: 'TechParts Ltda',
        localizacao: 'Matriz - D 02',
        categoria: 'Periféricos e Acessórios',
        descricao: 'Mouse óptico.',
        status: 'publicado'
    },
    {
        id: 'prod_6',
        nome: 'Headset Bluetooth',
        sku: 'HEA-BT-01',
        preco: 219.90,
        estoque: 2,
        estoqueMinimo: 5,
        fornecedor: 'TechParts Ltda',
        localizacao: 'Matriz - D 03',
        categoria: 'Dispositivos e Wearables',
        descricao: 'Fone sem fio com microfone.',
        status: 'rascunho'
    }
];

const movimentacoesIniciais = [
    { dataHora: '27/11/2026 19:15', tipo: 'entrada', produto: 'Teclado Mecânico RGB', quantidade: 50, usuario: 'Vinicius' },
    { dataHora: '27/11/2026 18:10', tipo: 'saida', produto: 'Mouse Gamer Pro', quantidade: 15, usuario: 'Felipe' },
    { dataHora: '27/11/2026 16:40', tipo: 'entrada', produto: 'Tampa Móvel de Vidro da Lavadora Brastemp', quantidade: 20, usuario: 'Arthur' },
    { dataHora: '26/11/2026 15:20', tipo: 'saida', produto: 'Headset Bluetooth', quantidade: 10, usuario: 'Vitor' }
];

const pedidosIniciais = [
    {
        id: 'ped_1',
        numero: '1385',
        destinatario: 'Havan.SA',
        transportadora: 'Correio',
        dataEmissao: '2026-11-25',
        produtoId: 'prod_1',
        produtoNome: 'Tampa Móvel de Vidro da Lavadora Brastemp',
        quantidade: 15,
        volumes: '-',
        status: 'em_separacao'
    },
    {
        id: 'ped_2',
        numero: '1351',
        destinatario: 'Havan.SA',
        transportadora: 'Correio',
        dataEmissao: '2026-11-26',
        produtoId: 'prod_2',
        produtoNome: 'Filtro Secadora Brastemp',
        quantidade: 4,
        volumes: '-',
        status: 'em_separacao'
    }
];

// ==========================================
// FUNÇÕES DE LOCALSTORAGE E AVISOS
// ==========================================

function lerDados(chave, padrao) {
    let salvo = localStorage.getItem(chave);
    if (!salvo) {
        return padrao;
    }
    return JSON.parse(salvo);
}

function salvarDados(chave, valor) {
    localStorage.setItem(chave, JSON.stringify(valor));
}

function escaparTexto(texto) {
    let div = document.createElement('div');
    div.textContent = texto || '';
    return div.innerHTML;
}

function iniciarBancoLocal() {
    if (!localStorage.getItem('sc_categorias')) {
        salvarDados('sc_categorias', categoriasIniciais);
    }
    if (!localStorage.getItem('sc_produtos')) {
        salvarDados('sc_produtos', produtosIniciais);
    }
    if (!localStorage.getItem('sc_movimentacoes')) {
        salvarDados('sc_movimentacoes', movimentacoesIniciais);
    }
    if (!localStorage.getItem('sc_pedidos')) {
        salvarDados('sc_pedidos', pedidosIniciais);
    }
    if (!localStorage.getItem('sc_usuario_ativo')) {
        salvarDados('sc_usuario_ativo', { nome: 'Vinicius', email: 'gerente@gmail.com', cargo: 'Gerente' });
    }
}

function registrarMovimentacao(nomeProduto, tipo, quantidade) {
    let usuario = lerDados('sc_usuario_ativo', { nome: 'Vinicius' });
    let lista = lerDados('sc_movimentacoes', []);

    lista.unshift({
        dataHora: obterDataHoraAtual(),
        tipo: tipo,
        produto: nomeProduto,
        quantidade: quantidade,
        usuario: usuario.nome
    });

    salvarDados('sc_movimentacoes', lista.slice(0, 20));
}

function mostrarAviso(elemento, texto, tipo) {
    if (!elemento) return;
    elemento.textContent = texto;
    elemento.className = 'alerta-msg ' + (tipo === 'erro' ? 'alerta-erro' : 'alerta-sucesso');
}

function esconderAviso(elemento) {
    if (!elemento) return;
    elemento.className = 'alerta-msg oculto';
}

// ==========================================
// TEMA E MENU LATERAL (COMUM A TODAS TELAS)
// ==========================================

function carregarTemaEMenu() {
    let tema = localStorage.getItem('sc_tema') || 'dark';
    document.documentElement.setAttribute('data-theme', tema);

    let btnMenu = document.getElementById('btnMenu');
    let sidebar = document.getElementById('sidebar');
    if (btnMenu && sidebar) {
        btnMenu.onclick = function () {
            sidebar.classList.toggle('aberta');
        };
    }

    let usuario = lerDados('sc_usuario_ativo', { nome: 'Vinicius', cargo: 'Gerente' });
    let elNome = document.getElementById('perfilNome');
    let elCargo = document.getElementById('perfilCargo');
    let elInicial = document.getElementById('perfilInicial');
    let elBoasVindas = document.getElementById('tituloBoasVindas');

    if (elNome) elNome.textContent = usuario.nome;
    if (elCargo) elCargo.textContent = usuario.cargo;
    if (elInicial) elInicial.textContent = usuario.nome.charAt(0).toUpperCase();
    if (elBoasVindas) elBoasVindas.textContent = 'Bem-vindo, ' + usuario.nome + '!';
}

// ==========================================
// 1. PÁGINA INICIAL (PAINEL)
// ==========================================

function iniciarPainel() {
    let elTotalUnidades = document.getElementById('painelTotalUnidades');
    let corpoMovs = document.getElementById('corpoMovimentacoes');
    if (!elTotalUnidades || !corpoMovs) return;

    let produtos = lerDados('sc_produtos', []);
    let movs = lerDados('sc_movimentacoes', []);

    let somaUnidades = 0;
    let baixoEstoque = 0;

    for (let i = 0; i < produtos.length; i++) {
        somaUnidades += Number(produtos[i].estoque);
        if (produtos[i].estoque <= produtos[i].estoqueMinimo) {
            baixoEstoque++;
        }
    }

    elTotalUnidades.textContent = somaUnidades;
    document.getElementById('painelTotalCadastros').textContent = produtos.length + ' produtos cadastrados';
    document.getElementById('painelBaixoEstoque').textContent = baixoEstoque;

    if (movs.length === 0) {
        corpoMovs.innerHTML = '<tr><td colspan="5">Nenhuma movimentação registrada.</td></tr>';
        return;
    }

    let html = '';
    let limite = Math.min(movs.length, 6);

    for (let i = 0; i < limite; i++) {
        let m = movs[i];
        let ehEntrada = m.tipo === 'entrada';
        let classeSelo = ehEntrada ? 'selo selo-verde' : 'selo selo-azul';
        let textoTipo = ehEntrada ? 'Entrada' : 'Saída';
        let classeQtd = ehEntrada ? 'txt-verde' : 'txt-vermelho';
        let sinal = ehEntrada ? '+' : '-';

        html += `
            <tr>
                <td>${escaparTexto(m.dataHora)}</td>
                <td><span class="${classeSelo}">${textoTipo}</span></td>
                <td>${escaparTexto(m.produto)}</td>
                <td><span class="${classeQtd}">${sinal}${m.quantidade} un.</span></td>
                <td>${escaparTexto(m.usuario)}</td>
            </tr>
        `;
    }

    corpoMovs.innerHTML = html;
}

// ==========================================
// 2. PÁGINA DE PRODUTOS (CADASTROS)
// ==========================================

let abaProdutoAtual = 'feitos';
let statusBotaoProduto = 'publicado';

function iniciarProdutos() {
    let listaContainer = document.getElementById('listaProdutosContainer');
    if (!listaContainer) return;

    let aviso = document.getElementById('avisoProdutos');
    let secaoForm = document.getElementById('secaoFormularioProduto');
    let formProduto = document.getElementById('formProduto');
    let campoBusca = document.getElementById('campoBuscaProdutos');
    let filtroCat = document.getElementById('filtroCategoriaLista');
    let selectCatForm = document.getElementById('prodCategoria');
    let tabelaLocalBox = document.getElementById('tabelaLocalContainer');
    let corpoLocal = document.getElementById('corpoTabelaLocal');

    // Lê parâmetros simples da URL (ex.: vindo da pesquisa da Home)
    let params = new URLSearchParams(window.location.search);
    if (params.get('filtro') === 'baixo') abaProdutoAtual = 'baixo';
    if (params.get('q')) campoBusca.value = params.get('q');

    function carregarCategorias() {
        let categorias = lerDados('sc_categorias', categoriasIniciais);
        selectCatForm.innerHTML = '';
        filtroCat.innerHTML = '<option value="">Todas as categorias</option>';

        for (let i = 0; i < categorias.length; i++) {
            let cat = escaparTexto(categorias[i]);
            selectCatForm.innerHTML += `<option value="${cat}">${cat}</option>`;
            filtroCat.innerHTML += `<option value="${cat}">${cat}</option>`;
        }
    }

    function mostrarProdutosNaTela() {
        let produtos = lerDados('sc_produtos', []);
        let busca = campoBusca.value.trim().toLowerCase();
        let categoriaFiltro = filtroCat.value;

        // Atualiza botão ativo das abas
        let botoes = document.querySelectorAll('[data-aba-prod]');
        for (let i = 0; i < botoes.length; i++) {
            botoes[i].classList.toggle('ativo', botoes[i].dataset.abaProd === abaProdutoAtual);
        }

        // Filtra a lista com um laço simples
        let filtrados = [];
        for (let i = 0; i < produtos.length; i++) {
            let p = produtos[i];

            if (abaProdutoAtual === 'baixo' && p.estoque > p.estoqueMinimo) continue;
            if (abaProdutoAtual === 'rascunho' && p.status !== 'rascunho') continue;
            if (abaProdutoAtual === 'feitos' && p.status === 'rascunho') continue;
            if (categoriaFiltro && p.categoria !== categoriaFiltro) continue;

            if (busca) {
                let textoItem = (p.nome + ' ' + p.sku + ' ' + (p.localizacao || '')).toLowerCase();
                if (!textoItem.includes(busca)) continue;
            }

            filtrados.push(p);
        }

        // Aba "Local Produto" mostra uma tabela simples
        if (abaProdutoAtual === 'local') {
            listaContainer.classList.add('oculto');
            tabelaLocalBox.classList.remove('oculto');

            if (filtrados.length === 0) {
                corpoLocal.innerHTML = '<tr><td colspan="5">Nenhum produto encontrado.</td></tr>';
                return;
            }

            let linhas = '';
            for (let i = 0; i < filtrados.length; i++) {
                let p = filtrados[i];
                linhas += `
                    <tr>
                        <td>${escaparTexto(p.nome)}</td>
                        <td>${escaparTexto(p.sku)}</td>
                        <td>${escaparTexto(p.categoria)}</td>
                        <td>${p.estoque} un.</td>
                        <td><strong>${escaparTexto(p.localizacao || 'Não informado')}</strong></td>
                    </tr>
                `;
            }
            corpoLocal.innerHTML = linhas;
            return;
        }

        // Outras abas mostram os cartões de produtos
        tabelaLocalBox.classList.add('oculto');
        listaContainer.classList.remove('oculto');

        if (filtrados.length === 0) {
            listaContainer.innerHTML = '<p>Nenhum produto encontrado.</p>';
            return;
        }

        let html = '';
        for (let i = 0; i < filtrados.length; i++) {
            let p = filtrados[i];
            let classeEstoque = p.estoque <= p.estoqueMinimo ? 'txt-vermelho' : '';

            html += `
                <article class="linha-produto">
                    <div><span>Produto:</span> <strong>${escaparTexto(p.nome)}</strong></div>
                    <div><span>SKU:</span> <strong>${escaparTexto(p.sku)}</strong></div>
                    <div><span>Preço:</span> <strong>${formatarMoeda(p.preco)}</strong></div>
                    <div><span>Estoque:</span> <strong class="${classeEstoque}">${p.estoque} un.</strong></div>
                    <div>
                        <div class="acoes-item">
                            <button type="button" class="btn btn-verde btn-pequeno" data-acao="entrada" data-id="${p.id}">+1</button>
                            <button type="button" class="btn btn-cinza btn-pequeno" data-acao="saida" data-id="${p.id}">-1</button>
                            <button type="button" class="btn btn-azul btn-pequeno" data-acao="editar" data-id="${p.id}">Editar</button>
                            <button type="button" class="btn btn-vermelho btn-pequeno" data-acao="excluir" data-id="${p.id}">Excluir</button>
                        </div>
                    </div>
                </article>
            `;
        }
        listaContainer.innerHTML = html;
    }

    // Cliques nas abas
    let botoesAba = document.querySelectorAll('[data-aba-prod]');
    for (let i = 0; i < botoesAba.length; i++) {
        botoesAba[i].onclick = function () {
            abaProdutoAtual = this.dataset.abaProd;
            mostrarProdutosNaTela();
        };
    }

    // Abrir e fechar formulário
    document.getElementById('btnAbrirNovoProduto').onclick = function () {
        esconderAviso(aviso);
        formProduto.reset();
        document.getElementById('prodId').value = '';
        document.getElementById('tituloFormProd').textContent = 'Novo produto';
        secaoForm.classList.remove('oculto');
    };

    document.getElementById('btnFecharFormProd').onclick = function () {
        secaoForm.classList.add('oculto');
    };

    // Define se vai salvar normal ou como rascunho
    let botoesSubmit = formProduto.querySelectorAll('button[type="submit"]');
    for (let i = 0; i < botoesSubmit.length; i++) {
        botoesSubmit[i].onclick = function () {
            statusBotaoProduto = this.dataset.status || 'publicado';
        };
    }

    // Salvar produto (novo ou edição)
    formProduto.onsubmit = function (event) {
        event.preventDefault();

        let id = document.getElementById('prodId').value;
        let nome = document.getElementById('prodNome').value.trim();
        let sku = document.getElementById('prodSku').value.trim().toUpperCase();
        let preco = Number(document.getElementById('prodPreco').value);
        let estoque = Number(document.getElementById('prodEstoque').value);
        let minimo = Number(document.getElementById('prodMinimo').value);
        let categoria = selectCatForm.value;
        let fornecedor = document.getElementById('prodFornecedor').value.trim();
        let localizacao = document.getElementById('prodLocalizacao').value.trim();
        let descricao = document.getElementById('prodDescricao').value.trim();

        if (!nome || !sku) {
            mostrarAviso(aviso, 'Preencha o nome e o código SKU!', 'erro');
            return;
        }

        if (preco < 0 || estoque < 0 || minimo < 0 || isNaN(preco)) {
            mostrarAviso(aviso, 'Digite valores válidos para preço e estoque.', 'erro');
            return;
        }

        let produtos = lerDados('sc_produtos', []);

        if (id) {
            // Editando produto existente
            for (let i = 0; i < produtos.length; i++) {
                if (produtos[i].id === id) {
                    produtos[i].nome = nome;
                    produtos[i].sku = sku;
                    produtos[i].preco = preco;
                    produtos[i].estoque = estoque;
                    produtos[i].estoqueMinimo = minimo;
                    produtos[i].categoria = categoria;
                    produtos[i].fornecedor = fornecedor;
                    produtos[i].localizacao = localizacao;
                    produtos[i].descricao = descricao;
                    produtos[i].status = statusBotaoProduto;
                }
            }
            mostrarAviso(aviso, 'Produto atualizado com sucesso!', 'sucesso');
        } else {
            // Criando novo produto
            let novo = {
                id: gerarId('prod'),
                nome: nome,
                sku: sku,
                preco: preco,
                estoque: estoque,
                estoqueMinimo: minimo,
                categoria: categoria,
                fornecedor: fornecedor,
                localizacao: localizacao,
                descricao: descricao,
                status: statusBotaoProduto
            };
            produtos.unshift(novo);
            if (estoque > 0) {
                registrarMovimentacao(nome, 'entrada', estoque);
            }
            mostrarAviso(aviso, 'Produto salvo com sucesso!', 'sucesso');
        }

        salvarDados('sc_produtos', produtos);
        secaoForm.classList.add('oculto');
        abaProdutoAtual = statusBotaoProduto === 'rascunho' ? 'rascunho' : 'feitos';
        mostrarProdutosNaTela();
    };

    // Botões de +1, -1, Editar e Excluir da lista
    listaContainer.onclick = function (event) {
        let acao = event.target.dataset.acao;
        let id = event.target.dataset.id;
        if (!acao || !id) return;

        let produtos = lerDados('sc_produtos', []);
        let item = produtos.find(function (p) { return p.id === id; });
        if (!item) return;

        if (acao === 'entrada') {
            item.estoque++;
            salvarDados('sc_produtos', produtos);
            registrarMovimentacao(item.nome, 'entrada', 1);
            mostrarProdutosNaTela();
        } else if (acao === 'saida') {
            if (item.estoque <= 0) {
                mostrarAviso(aviso, 'Estoque já está zerado!', 'erro');
                return;
            }
            item.estoque--;
            salvarDados('sc_produtos', produtos);
            registrarMovimentacao(item.nome, 'saida', 1);
            mostrarProdutosNaTela();
        } else if (acao === 'editar') {
            document.getElementById('prodId').value = item.id;
            document.getElementById('prodNome').value = item.nome;
            document.getElementById('prodSku').value = item.sku;
            document.getElementById('prodPreco').value = item.preco;
            document.getElementById('prodEstoque').value = item.estoque;
            document.getElementById('prodMinimo').value = item.estoqueMinimo;
            selectCatForm.value = item.categoria;
            document.getElementById('prodFornecedor').value = item.fornecedor || '';
            document.getElementById('prodLocalizacao').value = item.localizacao || '';
            document.getElementById('prodDescricao').value = item.descricao || '';
            document.getElementById('tituloFormProd').textContent = 'Editar produto';
            secaoForm.classList.remove('oculto');
        } else if (acao === 'excluir') {
            if (confirm('Deseja realmente excluir o produto "' + item.nome + '"?')) {
                let novaLista = produtos.filter(function (p) { return p.id !== id; });
                salvarDados('sc_produtos', novaLista);
                mostrarAviso(aviso, 'Produto excluído.', 'sucesso');
                mostrarProdutosNaTela();
            }
        }
    };

    campoBusca.oninput = mostrarProdutosNaTela;
    filtroCat.onchange = mostrarProdutosNaTela;

    carregarCategorias();
    mostrarProdutosNaTela();
}

// ==========================================
// 3. PÁGINA DE PEDIDOS
// ==========================================

let etapaPedidoAtual = 'em_separacao';

const nomesStatus = {
    em_separacao: 'Em separação',
    separado: 'Separado',
    pronto_envio: 'Pronto p/ envio',
    enviado: 'Enviado'
};

function iniciarPedidos() {
    let corpoPedidos = document.getElementById('corpoTabelaPedidos');
    if (!corpoPedidos) return;

    let aviso = document.getElementById('avisoPedidos');
    let selectProd = document.getElementById('pedProduto');
    let campoBusca = document.getElementById('campoBuscaPedidos');
    let pedData = document.getElementById('pedData');
    pedData.value = new Date().toISOString().slice(0, 10);

    function carregarSelectProdutos() {
        let produtos = lerDados('sc_produtos', []);
        selectProd.innerHTML = '';
        for (let i = 0; i < produtos.length; i++) {
            let p = produtos[i];
            if (p.status !== 'rascunho') {
                selectProd.innerHTML += `<option value="${p.id}">${escaparTexto(p.nome)} (${p.estoque} un.)</option>`;
            }
        }
    }

    function mostrarPedidos() {
        let pedidos = lerDados('sc_pedidos', []);
        let busca = campoBusca.value.trim().toLowerCase();

        // Contadores das abas
        document.getElementById('contEmSeparacao').textContent = pedidos.filter(function (p) { return p.status === 'em_separacao'; }).length;
        document.getElementById('contSeparado').textContent = pedidos.filter(function (p) { return p.status === 'separado'; }).length;
        document.getElementById('contProntoEnvio').textContent = pedidos.filter(function (p) { return p.status === 'pronto_envio'; }).length;
        document.getElementById('contEnviado').textContent = pedidos.filter(function (p) { return p.status === 'enviado'; }).length;

        let botoes = document.querySelectorAll('[data-aba-pedido]');
        for (let i = 0; i < botoes.length; i++) {
            botoes[i].classList.toggle('ativo', botoes[i].dataset.abaPedido === etapaPedidoAtual);
        }

        let filtrados = pedidos.filter(function (p) {
            if (p.status !== etapaPedidoAtual) return false;
            if (!busca) return true;
            return p.numero.toLowerCase().includes(busca) || p.destinatario.toLowerCase().includes(busca);
        });

        if (filtrados.length === 0) {
            corpoPedidos.innerHTML = '<tr><td colspan="7">Nenhum pedido nesta etapa.</td></tr>';
            return;
        }

        let html = '';
        for (let i = 0; i < filtrados.length; i++) {
            let p = filtrados[i];
            let botaoEtapa = '';

            if (p.status === 'em_separacao') {
                botaoEtapa = `<button type="button" class="btn btn-azul btn-pequeno" data-acao="separar" data-id="${p.id}">Separar</button>`;
            } else if (p.status === 'separado') {
                botaoEtapa = `<button type="button" class="btn btn-azul btn-pequeno" data-acao="volumes" data-id="${p.id}">Informar volumes</button>`;
            } else if (p.status === 'pronto_envio') {
                botaoEtapa = `<button type="button" class="btn btn-verde btn-pequeno" data-acao="enviar" data-id="${p.id}">Enviar</button>`;
            }

            html += `
                <tr>
                    <td>${escaparTexto(p.numero)} (${converterDataBR(p.dataEmissao)})</td>
                    <td>${escaparTexto(p.destinatario)}</td>
                    <td>${escaparTexto(p.produtoNome)} (${p.quantidade} un.)</td>
                    <td>${escaparTexto(p.transportadora)}</td>
                    <td>${escaparTexto(String(p.volumes || '-'))}</td>
                    <td><span class="selo selo-azul">${nomesStatus[p.status]}</span></td>
                    <td>
                        <div class="acoes-item">
                            ${botaoEtapa}
                            <button type="button" class="btn btn-vermelho btn-pequeno" data-acao="remover" data-id="${p.id}">Remover</button>
                        </div>
                    </td>
                </tr>
            `;
        }
        corpoPedidos.innerHTML = html;
    }

    // Criar novo pedido
    document.getElementById('formNovoPedido').onsubmit = function (event) {
        event.preventDefault();

        let numero = document.getElementById('pedNumero').value.trim();
        let destinatario = document.getElementById('pedDestinatario').value.trim();
        let transportadora = document.getElementById('pedTransportadora').value.trim();
        let produtoId = selectProd.value;
        let quantidade = Number(document.getElementById('pedQuantidade').value);
        let dataEmissao = pedData.value;

        if (!numero || !destinatario || !transportadora || quantidade < 1) {
            mostrarAviso(aviso, 'Preencha todos os campos corretamente!', 'erro');
            return;
        }

        let produtos = lerDados('sc_produtos', []);
        let prodEscolhido = produtos.find(function (p) { return p.id === produtoId; });

        let pedidos = lerDados('sc_pedidos', []);
        pedidos.unshift({
            id: gerarId('ped'),
            numero: numero,
            destinatario: destinatario,
            transportadora: transportadora,
            dataEmissao: dataEmissao,
            produtoId: produtoId,
            produtoNome: prodEscolhido ? prodEscolhido.nome : 'Produto',
            quantidade: quantidade,
            volumes: '-',
            status: 'em_separacao'
        });

        salvarDados('sc_pedidos', pedidos);
        document.getElementById('pedNumero').value = '';
        document.getElementById('pedDestinatario').value = '';
        etapaPedidoAtual = 'em_separacao';
        mostrarPedidos();
        mostrarAviso(aviso, 'Pedido cadastrado!', 'sucesso');
    };

    // Ações dos pedidos usando confirm() e prompt() simples do navegador
    corpoPedidos.onclick = function (event) {
        let acao = event.target.dataset.acao;
        let id = event.target.dataset.id;
        if (!acao || !id) return;

        let pedidos = lerDados('sc_pedidos', []);
        let pedido = pedidos.find(function (p) { return p.id === id; });
        if (!pedido) return;

        if (acao === 'separar') {
            let produtos = lerDados('sc_produtos', []);
            let prod = produtos.find(function (p) { return p.id === pedido.produtoId; });

            if (!prod || prod.estoque < pedido.quantidade) {
                mostrarAviso(aviso, 'Estoque insuficiente para separar este pedido!', 'erro');
                return;
            }

            prod.estoque -= pedido.quantidade;
            pedido.status = 'separado';
            salvarDados('sc_produtos', produtos);
            salvarDados('sc_pedidos', pedidos);
            registrarMovimentacao(prod.nome, 'saida', pedido.quantidade);

            carregarSelectProdutos();
            etapaPedidoAtual = 'separado';
            mostrarPedidos();
            mostrarAviso(aviso, 'Pedido separado e estoque atualizado!', 'sucesso');
        } else if (acao === 'volumes') {
            let qtdVolumes = prompt('Quantas caixas/volumes tem este pedido?', '1');
            if (qtdVolumes && Number(qtdVolumes) > 0) {
                pedido.volumes = Number(qtdVolumes);
                pedido.status = 'pronto_envio';
                salvarDados('sc_pedidos', pedidos);
                etapaPedidoAtual = 'pronto_envio';
                mostrarPedidos();
                mostrarAviso(aviso, 'Volumes salvos! Pedido pronto para envio.', 'sucesso');
            }
        } else if (acao === 'enviar') {
            if (confirm('Confirmar envio do pedido ' + pedido.numero + '?')) {
                pedido.status = 'enviado';
                salvarDados('sc_pedidos', pedidos);
                etapaPedidoAtual = 'enviado';
                mostrarPedidos();
                mostrarAviso(aviso, 'Pedido enviado com sucesso!', 'sucesso');
            }
        } else if (acao === 'remover') {
            if (confirm('Deseja remover este pedido?')) {
                let restantes = pedidos.filter(function (p) { return p.id !== id; });
                salvarDados('sc_pedidos', restantes);
                mostrarPedidos();
            }
        }
    };

    let botoesAba = document.querySelectorAll('[data-aba-pedido]');
    for (let i = 0; i < botoesAba.length; i++) {
        botoesAba[i].onclick = function () {
            etapaPedidoAtual = this.dataset.abaPedido;
            mostrarPedidos();
        };
    }

    campoBusca.oninput = mostrarPedidos;
    carregarSelectProdutos();
    mostrarPedidos();
}

// ==========================================
// 4. SUPORTE, CONFIGURAÇÕES E LOGIN
// ==========================================

function iniciarSobre() {
    let formSuporte = document.getElementById('formSuporte');
    if (!formSuporte) return;

    let aviso = document.getElementById('avisoSuporte');
    formSuporte.onsubmit = function (event) {
        event.preventDefault();
        let nome = document.getElementById('supNome').value.trim();
        let email = document.getElementById('supEmail').value.trim();
        let msg = document.getElementById('supMensagem').value.trim();

        if (!nome || !validarEmail(email) || !msg) {
            mostrarAviso(aviso, 'Preencha nome, e-mail válido e sua mensagem!', 'erro');
            return;
        }

        formSuporte.reset();
        mostrarAviso(aviso, 'Mensagem enviada com sucesso!', 'sucesso');
    };
}

function iniciarConfiguracoes() {
    let chaveTema = document.getElementById('trocarTema');
    if (!chaveTema) return;

    let aviso = document.getElementById('avisoConfig');
    let listaCat = document.getElementById('listaCategoriasConfig');

    chaveTema.checked = document.documentElement.getAttribute('data-theme') !== 'light';
    chaveTema.onchange = function () {
        let novoTema = chaveTema.checked ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', novoTema);
        localStorage.setItem('sc_tema', novoTema);
    };

    let usuario = lerDados('sc_usuario_ativo', { nome: 'Vinicius', cargo: 'Gerente' });
    document.getElementById('cfgNome').value = usuario.nome;
    document.getElementById('cfgCargo').value = usuario.cargo;

    document.getElementById('formPerfil').onsubmit = function (event) {
        event.preventDefault();
        let nome = document.getElementById('cfgNome').value.trim();
        let cargo = document.getElementById('cfgCargo').value;
        if (!nome) return;

        salvarDados('sc_usuario_ativo', { nome: nome, cargo: cargo });
        carregarTemaEMenu();
        mostrarAviso(aviso, 'Perfil salvo!', 'sucesso');
    };

    function desenharCategorias() {
        let categorias = lerDados('sc_categorias', categoriasIniciais);
        listaCat.innerHTML = '';

        for (let i = 0; i < categorias.length; i++) {
            let btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-cinza btn-pequeno';
            btn.textContent = categorias[i] + ' x';
            btn.onclick = function () {
                categorias.splice(i, 1);
                salvarDados('sc_categorias', categorias);
                desenharCategorias();
            };
            listaCat.appendChild(btn);
        }
    }

    document.getElementById('formNovaCategoria').onsubmit = function (event) {
        event.preventDefault();
        let campo = document.getElementById('novaCategoriaNome');
        let nova = campo.value.trim();
        if (!nova) return;

        let categorias = lerDados('sc_categorias', categoriasIniciais);
        categorias.push(nova);
        salvarDados('sc_categorias', categorias);
        campo.value = '';
        desenharCategorias();
    };

    document.getElementById('btnRestaurarPadrao').onclick = function () {
        if (confirm('Restaurar os dados originais de teste?')) {
            localStorage.clear();
            iniciarBancoLocal();
            desenharCategorias();
            mostrarAviso(aviso, 'Dados restaurados!', 'sucesso');
        }
    };

    desenharCategorias();
}

function iniciarLogin() {
    let formLogin = document.getElementById('formLogin');
    if (!formLogin) return;

    let campoEmail = document.getElementById('loginEmail');
    let campoSenha = document.getElementById('loginSenha');
    let btnVerSenha = document.getElementById('btnVerSenha');
    let checkLembrar = document.getElementById('lembrarEmail');
    let erroLogin = document.getElementById('erroLogin');

    let salvo = localStorage.getItem('sc_lembrar_email');
    if (salvo) {
        campoEmail.value = salvo;
        checkLembrar.checked = true;
    }

    btnVerSenha.onclick = function () {
        if (campoSenha.type === 'password') {
            campoSenha.type = 'text';
            btnVerSenha.textContent = 'Ocultar';
        } else {
            campoSenha.type = 'password';
            btnVerSenha.textContent = 'Mostrar';
        }
    };

    formLogin.onsubmit = function (event) {
        event.preventDefault();
        let email = campoEmail.value.trim().toLowerCase();
        let senha = campoSenha.value;

        if (!validarEmail(email) || senha.length < 4) {
            mostrarAviso(erroLogin, 'Digite um e-mail válido e a senha!', 'erro');
            return;
        }

        let encontrado = usuariosTeste.find(function (u) { return u.email === email; });
        if (encontrado && encontrado.senha !== senha) {
            mostrarAviso(erroLogin, 'Senha incorreta!', 'erro');
            return;
        }

        let usuarioLogado = encontrado || { nome: email.split('@')[0], email: email, cargo: 'Estoquista' };
        salvarDados('sc_usuario_ativo', usuarioLogado);

        if (checkLembrar.checked) {
            localStorage.setItem('sc_lembrar_email', email);
        } else {
            localStorage.removeItem('sc_lembrar_email');
        }

        window.location.href = 'index.html';
    };
}

// ==========================================
// INICIALIZAÇÃO GERAL
// ==========================================

iniciarBancoLocal();
carregarTemaEMenu();
iniciarPainel();
iniciarProdutos();
iniciarPedidos();
iniciarSobre();
iniciarConfiguracoes();
iniciarLogin();
