const usuariosTeste = [
    { nome: 'Vinicius Leandro', email: 'gerente@gmail.com', senha: '123456', cargo: 'Gerente' },
    { nome: 'Felipe', email: 'usuario@gmail.com', senha: '123456', cargo: 'Usuário' }
];

const categoriasIniciais = [
    'Notebooks e PCs',
    'Hardware e Peças',
    'Periféricos Gamer',
    'Monitores e Vídeo',
    'Redes e Conectividade'
];

const produtosIniciais = [
    { id: 'prod_1', nome: 'Notebook Dell Inspiron 15 i7 16GB', sku: 'NB-DELL-I7', preco: 4299.90, estoque: 14, estoqueMinimo: 5, fornecedor: 'Dell Brasil', localizacao: 'Rack A - Nível 01', categoria: 'Notebooks e PCs', descricao: 'Intel Core i7, 16GB RAM, SSD 512GB NVMe.', status: 'publicado' },
    { id: 'prod_2', nome: 'Placa de Vídeo RTX 4060 8GB', sku: 'GPU-RTX-4060', preco: 2199.00, estoque: 4, estoqueMinimo: 6, fornecedor: 'NVIDIA Partner', localizacao: 'Cofre B - Prateleira 02', categoria: 'Hardware e Peças', descricao: 'GDDR6 8GB Dual Fan Ray Tracing.', status: 'publicado' },
    { id: 'prod_3', nome: 'SSD NVMe M.2 1TB Kingston', sku: 'SSD-KIN-1TB', preco: 389.90, estoque: 42, estoqueMinimo: 10, fornecedor: 'Kingston Tech', localizacao: 'Gaveta C - Caixa 04', categoria: 'Hardware e Peças', descricao: 'Leitura 3500MB/s PCIe 4.0.', status: 'publicado' },
    { id: 'prod_4', nome: 'Monitor Gamer LG UltraGear 24" 144Hz', sku: 'MON-LG-144', preco: 899.90, estoque: 18, estoqueMinimo: 5, fornecedor: 'LG Electronics', localizacao: 'Corredor D - Base 01', categoria: 'Monitores e Vídeo', descricao: 'Painel IPS Full HD 1ms FreeSync.', status: 'publicado' },
    { id: 'prod_5', nome: 'Teclado Mecânico RGB Switch Blue', sku: 'TEC-RGB-01', preco: 329.90, estoque: 35, estoqueMinimo: 10, fornecedor: 'Redragon', localizacao: 'Rack E - Prateleira 03', categoria: 'Periféricos Gamer', descricao: 'ABNT2 com iluminação RGB.', status: 'publicado' },
    { id: 'prod_6', nome: 'Mouse Gamer Sem Fio Logitech G305', sku: 'MOU-LOG-305', preco: 249.90, estoque: 3, estoqueMinimo: 8, fornecedor: 'Logitech', localizacao: 'Rack E - Prateleira 04', categoria: 'Periféricos Gamer', descricao: 'Sensor HERO 12.000 DPI Lightspeed.', status: 'publicado' },
    { id: 'prod_7', nome: 'Memória RAM 16GB DDR5 5200MHz', sku: 'RAM-COR-16', preco: 419.00, estoque: 22, estoqueMinimo: 8, fornecedor: 'Corsair', localizacao: 'Gaveta C - Caixa 01', categoria: 'Hardware e Peças', descricao: 'Vengeance DDR5 alta performance.', status: 'publicado' },
    { id: 'prod_8', nome: 'Roteador Wi-Fi 6 TP-Link AX1800', sku: 'ROT-TPL-W6', preco: 359.90, estoque: 2, estoqueMinimo: 5, fornecedor: 'TP-Link', localizacao: 'Rack F - Prateleira 01', categoria: 'Redes e Conectividade', descricao: 'Dual Band Gigabit 4 antenas.', status: 'rascunho' }
];

const movimentacoesIniciais = [
    { dataHora: '01/12/2026 19:20', tipo: 'entrada', produto: 'SSD NVMe M.2 1TB Kingston', quantidade: 30, usuario: 'Vinicius Leandro' },
    { dataHora: '01/12/2026 18:05', tipo: 'saida', produto: 'Placa de Vídeo RTX 4060 8GB', quantidade: 3, usuario: 'Felipe' },
    { dataHora: '01/12/2026 16:40', tipo: 'entrada', produto: 'Notebook Dell Inspiron 15 i7 16GB', quantidade: 10, usuario: 'Vinicius Leandro' },
    { dataHora: '30/11/2026 14:15', tipo: 'saida', produto: 'Mouse Gamer Sem Fio Logitech G305', quantidade: 5, usuario: 'Felipe' }
];

const pedidosIniciais = [
    { id: 'ped_1', numero: '2041', destinatario: 'KaBuM! Tech', transportadora: 'Jadlog', dataEmissao: '2026-12-01', produtoId: 'prod_3', produtoNome: 'SSD NVMe M.2 1TB Kingston', quantidade: 10, volumes: '-', status: 'em_separacao' },
    { id: 'ped_2', numero: '2042', destinatario: 'Pichau Info', transportadora: 'Correios Sedex', dataEmissao: '2026-12-01', produtoId: 'prod_4', produtoNome: 'Monitor Gamer LG UltraGear 24" 144Hz', quantidade: 4, volumes: '-', status: 'em_separacao' }
];

function el(id) { return document.getElementById(id); }
function ler(chave, padrao) { return JSON.parse(localStorage.getItem(chave)) || padrao; }
function salvar(chave, valor) { localStorage.setItem(chave, JSON.stringify(valor)); }
function limpo(t) { return String(t || '').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function mostrarAviso(box, texto, tipo) {
    if (!box) return;
    box.textContent = texto;
    box.className = 'alerta-msg ' + (tipo === 'erro' ? 'alerta-erro' : 'alerta-sucesso');
}

function registrarMov(produto, tipo, quantidade) {
    let user = ler('sc_usuario_ativo', { nome: 'Vinicius Leandro' });
    let lista = ler('sc_v2_movs', []);
    lista.unshift({ dataHora: obterDataHoraAtual(), tipo: tipo, produto: produto, quantidade: quantidade, usuario: user.nome });
    salvar('sc_v2_movs', lista.slice(0, 20));
}

function ehGerente() {
    let u = ler('sc_usuario_ativo', null);
    return u && u.cargo === 'Gerente';
}

function iniciarBase() {
    if (!localStorage.getItem('sc_v2_categorias')) salvar('sc_v2_categorias', categoriasIniciais);
    if (!localStorage.getItem('sc_v2_produtos')) salvar('sc_v2_produtos', produtosIniciais);
    if (!localStorage.getItem('sc_v2_movs')) salvar('sc_v2_movs', movimentacoesIniciais);
    if (!localStorage.getItem('sc_v2_pedidos')) salvar('sc_v2_pedidos', pedidosIniciais);

    document.documentElement.setAttribute('data-theme', localStorage.getItem('sc_tema') || 'dark');

    if (el('formLogin')) return true;

    let u = ler('sc_usuario_ativo', null);
    if (!u) {
        location.href = 'login.html';
        return false;
    }

    if (el('btnMenu') && el('sidebar')) {
        el('btnMenu').onclick = function () { el('sidebar').classList.toggle('aberta'); };
    }

    document.querySelectorAll('a[href="login.html"]').forEach(function (link) {
        link.onclick = function () { localStorage.removeItem('sc_usuario_ativo'); };
    });

    if (!ehGerente()) {
        document.querySelectorAll('a[href="configuracoes.html"]').forEach(function (link) {
            link.classList.add('oculto');
        });
    }

    if (el('perfilNome')) el('perfilNome').textContent = u.nome;
    if (el('perfilCargo')) el('perfilCargo').textContent = u.cargo;
    if (el('perfilInicial')) el('perfilInicial').textContent = u.nome.charAt(0).toUpperCase();
    if (el('tituloBoasVindas')) el('tituloBoasVindas').textContent = 'Bem-vindo, ' + u.nome + '!';
    return true;
}

function iniciarPainel() {
    if (!el('painelTotalUnidades')) return;
    let produtos = ler('sc_v2_produtos', []);
    let movs = ler('sc_v2_movs', []);
    let total = 0, valorTotal = 0, baixo = 0;

    for (let p of produtos) {
        total += Number(p.estoque);
        valorTotal += Number(p.estoque) * Number(p.preco);
        if (p.estoque <= p.estoqueMinimo) baixo++;
    }

    el('painelTotalUnidades').textContent = total;
    el('painelTotalCadastros').textContent = produtos.length + ' itens cadastrados';
    if (el('painelValorTotal')) el('painelValorTotal').textContent = formatarMoeda(valorTotal);
    el('painelBaixoEstoque').textContent = baixo;

    let html = '';
    for (let m of movs.slice(0, 6)) {
        let ent = m.tipo === 'entrada';
        html += `<tr>
            <td>${limpo(m.dataHora)}</td>
            <td><span class="selo ${ent ? 'selo-verde' : 'selo-azul'}">${ent ? 'Entrada' : 'Saída'}</span></td>
            <td>${limpo(m.produto)}</td>
            <td><span class="${ent ? 'txt-verde' : 'txt-vermelho'}">${ent ? '+' : '-'}${m.quantidade} un.</span></td>
            <td>${limpo(m.usuario)}</td>
        </tr>`;
    }
    el('corpoMovimentacoes').innerHTML = html || '<tr><td colspan="5">Sem movimentações.</td></tr>';
}

function iniciarProdutos() {
    let lista = el('listaProdutosContainer');
    if (!lista) return;

    let aba = 'feitos', statusEnvio = 'publicado';
    let form = el('formProduto'), secaoForm = el('secaoFormularioProduto'), aviso = el('avisoProdutos');
    let busca = el('campoBuscaProdutos'), filtroCat = el('filtroCategoriaLista'), selCat = el('prodCategoria');

    let params = new URLSearchParams(location.search);
    if (params.get('filtro') === 'baixo') aba = 'baixo';
    if (params.get('q')) busca.value = params.get('q');

    function carregarCats() {
        let cats = ler('sc_v2_categorias', categoriasIniciais);
        selCat.innerHTML = '';
        filtroCat.innerHTML = '<option value="">Todas as categorias</option>';
        for (let c of cats) {
            selCat.innerHTML += `<option value="${limpo(c)}">${limpo(c)}</option>`;
            filtroCat.innerHTML += `<option value="${limpo(c)}">${limpo(c)}</option>`;
        }
    }

    function desenhar() {
        let produtos = ler('sc_v2_produtos', []);
        let q = busca.value.trim().toLowerCase();
        let cat = filtroCat.value;

        document.querySelectorAll('[data-aba-prod]').forEach(function (b) {
            b.classList.toggle('ativo', b.dataset.abaProd === aba);
        });

        let filtrados = produtos.filter(function (p) {
            if (aba === 'baixo' && p.estoque > p.estoqueMinimo) return false;
            if (aba === 'rascunho' && p.status !== 'rascunho') return false;
            if (aba === 'feitos' && p.status === 'rascunho') return false;
            if (cat && p.categoria !== cat) return false;
            return !q || (p.nome + ' ' + p.sku + ' ' + (p.localizacao || '')).toLowerCase().includes(q);
        });

        if (aba === 'local') {
            lista.classList.add('oculto');
            el('tabelaLocalContainer').classList.remove('oculto');
            let linhas = filtrados.map(function (p) {
                return `<tr><td>${limpo(p.nome)}</td><td><span class="selo selo-azul">${limpo(p.sku)}</span></td><td>${limpo(p.categoria)}</td><td>${p.estoque} un.</td><td><strong>${limpo(p.localizacao || '-')}</strong></td></tr>`;
            }).join('');
            el('corpoTabelaLocal').innerHTML = linhas || '<tr><td colspan="5">Nenhum produto.</td></tr>';
            return;
        }

        el('tabelaLocalContainer').classList.add('oculto');
        lista.classList.remove('oculto');

        let gerente = ehGerente();
        if (!gerente && el('btnAbrirNovoProduto')) el('btnAbrirNovoProduto').classList.add('oculto');

        lista.innerHTML = filtrados.map(function (p) {
            let botoesGerente = gerente
                ? `<button type="button" class="btn btn-azul btn-pequeno" data-acao="editar" data-id="${p.id}">Editar</button>
                   <button type="button" class="btn btn-vermelho btn-pequeno" data-acao="excluir" data-id="${p.id}">Excluir</button>`
                : '';
            return `<article class="linha-produto">
                <div><span>${limpo(p.categoria)}</span><strong>${limpo(p.nome)}</strong></div>
                <div><span>SKU</span><span class="selo selo-azul">${limpo(p.sku)}</span></div>
                <div><span>Preço</span><strong>${formatarMoeda(p.preco)}</strong></div>
                <div><span>Estoque</span><strong class="${p.estoque <= p.estoqueMinimo ? 'txt-vermelho' : 'txt-verde'}">${p.estoque} un.</strong></div>
                <div class="acoes-item">
                    <button type="button" class="btn btn-verde btn-pequeno" data-acao="entrada" data-id="${p.id}">+1</button>
                    <button type="button" class="btn btn-cinza btn-pequeno" data-acao="saida" data-id="${p.id}">-1</button>
                    ${botoesGerente}
                </div>
            </article>`;
        }).join('') || '<p>Nenhum produto encontrado.</p>';
    }

    document.querySelectorAll('[data-aba-prod]').forEach(function (b) {
        b.onclick = function () { aba = b.dataset.abaProd; desenhar(); };
    });

    el('btnAbrirNovoProduto').onclick = function () {
        aviso.className = 'alerta-msg oculto';
        form.reset();
        el('prodId').value = '';
        el('tituloFormProd').textContent = 'Novo produto de tecnologia';
        secaoForm.classList.remove('oculto');
    };

    el('btnFecharFormProd').onclick = function () { secaoForm.classList.add('oculto'); };

    form.querySelectorAll('button[type="submit"]').forEach(function (b) {
        b.onclick = function () { statusEnvio = b.dataset.status || 'publicado'; };
    });

    form.onsubmit = function (e) {
        e.preventDefault();
        let id = el('prodId').value;
        let dados = {
            id: id || gerarId('prod'),
            nome: el('prodNome').value.trim(),
            sku: el('prodSku').value.trim().toUpperCase(),
            preco: Number(el('prodPreco').value),
            estoque: Number(el('prodEstoque').value),
            estoqueMinimo: Number(el('prodMinimo').value),
            categoria: selCat.value,
            fornecedor: el('prodFornecedor').value.trim(),
            localizacao: el('prodLocalizacao').value.trim(),
            descricao: el('prodDescricao').value.trim(),
            status: statusEnvio
        };

        if (!dados.nome || !dados.sku || dados.preco < 0 || dados.estoque < 0) {
            return mostrarAviso(aviso, 'Preencha os campos corretamente!', 'erro');
        }

        let produtos = ler('sc_v2_produtos', []);
        if (id) {
            produtos = produtos.map(function (p) { return p.id === id ? dados : p; });
            mostrarAviso(aviso, 'Produto atualizado!', 'sucesso');
        } else {
            produtos.unshift(dados);
            if (dados.estoque > 0) registrarMov(dados.nome, 'entrada', dados.estoque);
            mostrarAviso(aviso, 'Produto salvo!', 'sucesso');
        }

        salvar('sc_v2_produtos', produtos);
        secaoForm.classList.add('oculto');
        aba = statusEnvio === 'rascunho' ? 'rascunho' : 'feitos';
        desenhar();
    };

    lista.onclick = function (e) {
        let acao = e.target.dataset.acao, id = e.target.dataset.id;
        if (!acao || !id) return;
        let produtos = ler('sc_v2_produtos', []);
        let item = produtos.find(function (p) { return p.id === id; });
        if (!item) return;

        if (acao === 'entrada' || acao === 'saida') {
            if (acao === 'saida' && item.estoque <= 0) return mostrarAviso(aviso, 'Estoque zerado!', 'erro');
            item.estoque += acao === 'entrada' ? 1 : -1;
            salvar('sc_v2_produtos', produtos);
            registrarMov(item.nome, acao, 1);
            desenhar();
        } else if (acao === 'editar') {
            el('prodId').value = item.id;
            el('prodNome').value = item.nome;
            el('prodSku').value = item.sku;
            el('prodPreco').value = item.preco;
            el('prodEstoque').value = item.estoque;
            el('prodMinimo').value = item.estoqueMinimo;
            selCat.value = item.categoria;
            el('prodFornecedor').value = item.fornecedor || '';
            el('prodLocalizacao').value = item.localizacao || '';
            el('prodDescricao').value = item.descricao || '';
            el('tituloFormProd').textContent = 'Editar produto';
            secaoForm.classList.remove('oculto');
        } else if (acao === 'excluir' && confirm('Excluir "' + item.nome + '"?')) {
            salvar('sc_v2_produtos', produtos.filter(function (p) { return p.id !== id; }));
            desenhar();
        }
    };

    busca.oninput = desenhar;
    filtroCat.onchange = desenhar;
    carregarCats();
    desenhar();
}

function iniciarPedidos() {
    let corpo = el('corpoTabelaPedidos');
    if (!corpo) return;

    let etapa = 'em_separacao', aviso = el('avisoPedidos'), selProd = el('pedProduto'), busca = el('campoBuscaPedidos');
    let rotulos = { em_separacao: 'Em separação', separado: 'Separado', pronto_envio: 'Pronto p/ envio', enviado: 'Enviado' };
    el('pedData').value = new Date().toISOString().slice(0, 10);

    function carregarProdutos() {
        let prods = ler('sc_v2_produtos', []).filter(function (p) { return p.status !== 'rascunho'; });
        selProd.innerHTML = prods.map(function (p) {
            return `<option value="${p.id}">${limpo(p.nome)} (${p.estoque} un.)</option>`;
        }).join('');
    }

    function desenhar() {
        let pedidos = ler('sc_v2_pedidos', []);
        let q = busca.value.trim().toLowerCase();

        el('contEmSeparacao').textContent = pedidos.filter(function (p) { return p.status === 'em_separacao'; }).length;
        el('contSeparado').textContent = pedidos.filter(function (p) { return p.status === 'separado'; }).length;
        el('contProntoEnvio').textContent = pedidos.filter(function (p) { return p.status === 'pronto_envio'; }).length;
        el('contEnviado').textContent = pedidos.filter(function (p) { return p.status === 'enviado'; }).length;

        document.querySelectorAll('[data-aba-pedido]').forEach(function (b) {
            b.classList.toggle('ativo', b.dataset.abaPedido === etapa);
        });

        let filtrados = pedidos.filter(function (p) {
            return p.status === etapa && (!q || p.numero.toLowerCase().includes(q) || p.destinatario.toLowerCase().includes(q));
        });

        let gerente = ehGerente();
        corpo.innerHTML = filtrados.map(function (p) {
            let btn = '';
            if (p.status === 'em_separacao') btn = `<button type="button" class="btn btn-azul btn-pequeno" data-acao="separar" data-id="${p.id}">Separar</button>`;
            if (p.status === 'separado') btn = `<button type="button" class="btn btn-azul btn-pequeno" data-acao="volumes" data-id="${p.id}">Volumes</button>`;
            if (p.status === 'pronto_envio') btn = `<button type="button" class="btn btn-verde btn-pequeno" data-acao="enviar" data-id="${p.id}">Enviar</button>`;
            let btnRemover = gerente ? `<button type="button" class="btn btn-vermelho btn-pequeno" data-acao="remover" data-id="${p.id}">Remover</button>` : '';
            return `<tr>
                <td>${limpo(p.numero)} (${converterDataBR(p.dataEmissao)})</td>
                <td>${limpo(p.destinatario)}</td>
                <td>${limpo(p.produtoNome)} (${p.quantidade} un.)</td>
                <td>${limpo(p.transportadora)}</td>
                <td>${limpo(p.volumes)}</td>
                <td><span class="selo selo-azul">${rotulos[p.status]}</span></td>
                <td class="acoes-item">${btn}${btnRemover}</td>
            </tr>`;
        }).join('') || '<tr><td colspan="7">Nenhum pedido nesta etapa.</td></tr>';
    }

    el('formNovoPedido').onsubmit = function (e) {
        e.preventDefault();
        let num = el('pedNumero').value.trim(), dest = el('pedDestinatario').value.trim();
        let transp = el('pedTransportadora').value.trim(), qtd = Number(el('pedQuantidade').value);
        if (!num || !dest || !transp || qtd < 1) return mostrarAviso(aviso, 'Preencha todos os campos!', 'erro');

        let prod = ler('sc_v2_produtos', []).find(function (p) { return p.id === selProd.value; });
        let pedidos = ler('sc_v2_pedidos', []);
        pedidos.unshift({
            id: gerarId('ped'), numero: num, destinatario: dest, transportadora: transp,
            dataEmissao: el('pedData').value, produtoId: selProd.value,
            produtoNome: prod ? prod.nome : 'Produto', quantidade: qtd, volumes: '-', status: 'em_separacao'
        });
        salvar('sc_v2_pedidos', pedidos);
        el('pedNumero').value = '';
        el('pedDestinatario').value = '';
        etapa = 'em_separacao';
        desenhar();
        mostrarAviso(aviso, 'Pedido criado!', 'sucesso');
    };

    corpo.onclick = function (e) {
        let acao = e.target.dataset.acao, id = e.target.dataset.id;
        if (!acao || !id) return;
        let pedidos = ler('sc_v2_pedidos', []);
        let ped = pedidos.find(function (p) { return p.id === id; });
        if (!ped) return;

        if (acao === 'separar') {
            let prods = ler('sc_v2_produtos', []);
            let prod = prods.find(function (p) { return p.id === ped.produtoId; });
            if (!prod || prod.estoque < ped.quantidade) return mostrarAviso(aviso, 'Estoque insuficiente!', 'erro');
            prod.estoque -= ped.quantidade;
            ped.status = 'separado';
            salvar('sc_v2_produtos', prods);
            salvar('sc_v2_pedidos', pedidos);
            registrarMov(prod.nome, 'saida', ped.quantidade);
            carregarProdutos();
            etapa = 'separado';
        } else if (acao === 'volumes') {
            let v = prompt('Quantidade de volumes:', '1');
            if (!v || Number(v) < 1) return;
            ped.volumes = Number(v);
            ped.status = 'pronto_envio';
            salvar('sc_v2_pedidos', pedidos);
            etapa = 'pronto_envio';
        } else if (acao === 'enviar' && confirm('Confirmar envio?')) {
            ped.status = 'enviado';
            salvar('sc_v2_pedidos', pedidos);
            etapa = 'enviado';
        } else if (acao === 'remover' && confirm('Remover pedido?')) {
            salvar('sc_v2_pedidos', pedidos.filter(function (p) { return p.id !== id; }));
        }
        desenhar();
    };

    document.querySelectorAll('[data-aba-pedido]').forEach(function (b) {
        b.onclick = function () { etapa = b.dataset.abaPedido; desenhar(); };
    });
    busca.oninput = desenhar;
    carregarProdutos();
    desenhar();
}

function iniciarExtras() {
    if (el('formSuporte')) {
        el('formSuporte').onsubmit = function (e) {
            e.preventDefault();
            if (!el('supNome').value.trim() || !validarEmail(el('supEmail').value) || !el('supMensagem').value.trim()) {
                return mostrarAviso(el('avisoSuporte'), 'Preencha todos os campos corretamente!', 'erro');
            }
            el('formSuporte').reset();
            mostrarAviso(el('avisoSuporte'), 'Mensagem enviada!', 'sucesso');
        };
    }

    if (el('trocarTema')) {
        if (!ehGerente()) { location.href = 'index.html'; return; }
        el('trocarTema').checked = document.documentElement.getAttribute('data-theme') !== 'light';
        el('trocarTema').onchange = function () {
            let t = el('trocarTema').checked ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', t);
            localStorage.setItem('sc_tema', t);
        };

        let u = ler('sc_usuario_ativo', usuariosTeste[0]);
        el('cfgNome').value = u.nome;
        el('cfgCargo').value = u.cargo;

        el('formPerfil').onsubmit = function (e) {
            e.preventDefault();
            salvar('sc_usuario_ativo', { nome: el('cfgNome').value.trim() || u.nome, email: u.email, cargo: el('cfgCargo').value });
            iniciarBase();
            mostrarAviso(el('avisoConfig'), 'Perfil salvo!', 'sucesso');
        };

        function desenharCats() {
            let cats = ler('sc_v2_categorias', categoriasIniciais);
            el('listaCategoriasConfig').innerHTML = cats.map(function (c, i) {
                return `<button type="button" class="btn btn-cinza btn-pequeno" data-idx="${i}">${limpo(c)} x</button>`;
            }).join('');
        }

        el('listaCategoriasConfig').onclick = function (e) {
            if (e.target.dataset.idx === undefined) return;
            let cats = ler('sc_v2_categorias', categoriasIniciais);
            cats.splice(Number(e.target.dataset.idx), 1);
            salvar('sc_v2_categorias', cats);
            desenharCats();
        };

        el('formNovaCategoria').onsubmit = function (e) {
            e.preventDefault();
            let nova = el('novaCategoriaNome').value.trim();
            if (!nova) return;
            let cats = ler('sc_v2_categorias', categoriasIniciais);
            cats.push(nova);
            salvar('sc_v2_categorias', cats);
            el('novaCategoriaNome').value = '';
            desenharCats();
        };

        el('btnRestaurarPadrao').onclick = function () {
            if (confirm('Restaurar dados iniciais de tecnologia?')) {
                salvar('sc_v2_categorias', categoriasIniciais);
                salvar('sc_v2_produtos', produtosIniciais);
                salvar('sc_v2_movs', movimentacoesIniciais);
                salvar('sc_v2_pedidos', pedidosIniciais);
                desenharCats();
                mostrarAviso(el('avisoConfig'), 'Dados restaurados!', 'sucesso');
            }
        };
        desenharCats();
    }

    if (el('formLogin')) {
        let salvo = localStorage.getItem('sc_lembrar_email');
        if (salvo) { el('loginEmail').value = salvo; el('lembrarEmail').checked = true; }

        el('btnVerSenha').onclick = function () {
            let s = el('loginSenha');
            s.type = s.type === 'password' ? 'text' : 'password';
            el('btnVerSenha').textContent = s.type === 'password' ? 'Mostrar' : 'Ocultar';
        };

        document.querySelectorAll('[data-fill]').forEach(function (btn) {
            btn.onclick = function () {
                el('loginEmail').value = btn.dataset.fill;
                el('loginSenha').value = '123456';
            };
        });

        el('formLogin').onsubmit = function (e) {
            e.preventDefault();
            let email = el('loginEmail').value.trim().toLowerCase(), senha = el('loginSenha').value;
            if (!validarEmail(email) || senha.length < 4) return mostrarAviso(el('erroLogin'), 'E-mail ou senha inválidos!', 'erro');

            let u = usuariosTeste.find(function (x) { return x.email === email && x.senha === senha; });
            if (!u) return mostrarAviso(el('erroLogin'), 'E-mail ou senha incorretos!', 'erro');

            salvar('sc_usuario_ativo', { nome: u.nome, email: u.email, cargo: u.cargo });
            if (el('lembrarEmail').checked) localStorage.setItem('sc_lembrar_email', email);
            else localStorage.removeItem('sc_lembrar_email');
            location.href = 'index.html';
        };
    }
}

if (iniciarBase()) {
    iniciarPainel();
    iniciarProdutos();
    iniciarPedidos();
    iniciarExtras();
}
