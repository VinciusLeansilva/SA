/**
 * StockControl — Controle Inteligente de Estoque
 * Arquitetura Front-end Vanilla ES6+ com Estado Reativo Simples e Persistência em localStorage
 */
(() => {
    "use strict";

    const STORAGE_KEY = "stockcontrol_spa_v1";
    const REMEMBER_KEY = "stockcontrol_remember_email";

    /* ======================================================================
       1. DADOS INICIAIS REALISTAS (Extraídos fielmente do PDF - Páginas 3 a 25)
       ====================================================================== */
    const createInitialState = () => ({
        theme: "dark",
        baseStockOffset: 1137, // Soma com os 111 itens dos produtos iniciais = 1.248 (Página 3)
        baseLowStockCount: 23, // Página 3: 23 itens com baixo estoque
        currentUser: null,
        users: [
            { id: "u1", nome: "Felipe", email: "Estoquista@gmail.com", telefone: "(47) 99110-1001", cargo: "Estoquista", senha: "123456" },
            { id: "u2", nome: "Vitor", email: "Assistente@gmail.com", telefone: "(47) 99110-1002", cargo: "Assistente", senha: "123456" },
            { id: "u3", nome: "Gustavo", email: "Gerente@gmail.com", telefone: "(47) 99110-1003", cargo: "Gerente", senha: "123456" },
            { id: "u4", nome: "João", email: "Supervisor@gmail.com", telefone: "(47) 99110-1004", cargo: "Supervisor", senha: "123456" },
            { id: "u5", nome: "Maria", email: "Vendedor@gmail.com", telefone: "(47) 99110-1005", cargo: "Vendedor", senha: "123456" }
        ],
        activities: [
            { id: "a1", nome: "Felipe", cargo: "Estoquista", logou: "14:23" },
            { id: "a2", nome: "Vitor", cargo: "Assistente", logou: "12:45" },
            { id: "a3", nome: "Gustavo", cargo: "Gerente", logou: "10:20" },
            { id: "a4", nome: "João", cargo: "Supervisor", logou: "09:06" },
            { id: "a5", nome: "Maria", cargo: "Vendedor", logou: "08:06" }
        ],
        categories: [
            { id: "c1", nome: "Dispositivos e Wearables" },
            { id: "c2", nome: "Periféricos e Acessórios" },
            { id: "c3", nome: "Componentes e Peças" },
            { id: "c4", nome: "Casa Inteligente" },
            { id: "c5", nome: "Serviços especializados" }
        ],
        movements: [
            { id: "m1", dataHora: "20/05/2024 10:45", tipo: "entrada", produto: "Teclado Mecânico RGB", quantidade: 50, usuario: "Administrador" },
            { id: "m2", dataHora: "20/05/2024 09:30", tipo: "saida", produto: "Mouse Gamer Pro", quantidade: 15, usuario: "Administrador" },
            { id: "m3", dataHora: "20/05/2024 08:15", tipo: "entrada", produto: "Monitor 24\" Full HD", quantidade: 20, usuario: "João Silva" },
            { id: "m4", dataHora: "19/05/2024 16:50", tipo: "saida", produto: "Headset Bluetooth", quantidade: 10, usuario: "Maria Souza" },
            { id: "m5", dataHora: "19/05/2024 14:20", tipo: "entrada", produto: "Cadeira Escritório Premium", quantidade: 5, usuario: "Administrador" }
        ],
        products: [
            {
                id: "p1",
                status: "feito",
                nome: "Tampa Móvel de Vidro da Lavadora Brastemp",
                nomeCurto: "Tampa Móvel Brastemp",
                sku: "W11225557",
                preco: 287.99,
                estoque: 36,
                promoDia: "Dia",
                promoPreco: "Preço",
                codBarras: "7891129255571",
                codBarrasAlt: "7891129548480",
                fornecedor: "Whirlpool S.A.",
                plataforma: "Mercado Livre",
                localEstoque: "Matriz - A 21 Caixa 5/ Filial C22",
                imagemUrl: "img/logo.png",
                breveDescricao: "Esta tampa é do tipo móvel superior, com acabamento seguro, indicada para a reposição e manutenção de lavadoras residenciais",
                descricaoCompleta: [
                    "Marca: Brastemp / Whirlpool",
                    "Código: W11225557 (Substituído por W11393157)",
                    "Tipo: Tampa móvel superior",
                    "Material: Vidro temperado e acabamento plástico",
                    "Capacidade: 12kg / 13kg / 14kg",
                    "Cor: Borda cinza-escuro e vidro transparente",
                    "Conexão: Dispositivo de segurança mecânico para interrupção de ciclo",
                    "Modelos compatíveis:",
                    "BWK12A, BWK12ABANA, BWK12ABBNA,",
                    "BWK13A, BWK13AB,",
                    "BWK14A, BWK14ABANA, BWK14ABBNA [1, 2, 3, 4, 5, 6, 7, 8]"
                ].join("\n")
            },
            {
                id: "p2",
                status: "feito",
                nome: "Filtro Secadora Brastemp Original",
                nomeCurto: "Filtro Secadora Brastemp",
                sku: "326043145",
                preco: 64.90,
                estoque: 18,
                promoDia: "Semanal",
                promoPreco: "R$59,90",
                codBarras: "7891129043145",
                codBarrasAlt: "",
                fornecedor: "Whirlpool S.A.",
                plataforma: "Mercado Livre",
                localEstoque: "Matriz - B 04 Caixa 2/ Filial A10",
                imagemUrl: "img/logo.png",
                breveDescricao: "Filtro retentor de fiapos original para secadoras de roupas residenciais Brastemp.",
                descricaoCompleta: [
                    "Marca: Brastemp / Whirlpool",
                    "Código: 326043145",
                    "Tipo: Filtro coletor de fiapos",
                    "Material: Malha de nylon de alta resistência e estrutura ABS",
                    "Modelos compatíveis: BSI24A, BSI24B, BSR24B"
                ].join("\n")
            },
            {
                id: "p3",
                status: "feito",
                nome: "Válvula Dupla de Entrada Lavadora Brastemp",
                nomeCurto: "Válvula Lavadora Brastemp",
                sku: "W11245250",
                preco: 49.99,
                estoque: 42,
                promoDia: "Dia",
                promoPreco: "R$44,90",
                codBarras: "7891129245250",
                codBarrasAlt: "",
                fornecedor: "Whirlpool S.A.",
                plataforma: "Mercado Livre",
                localEstoque: "Matriz - C 12 Caixa 8/ Filial B05",
                imagemUrl: "img/logo.png",
                breveDescricao: "Válvula solenóide dupla para controle preciso do fluxo de entrada de água na lavadora.",
                descricaoCompleta: [
                    "Marca: Brastemp / Consul",
                    "Código: W11245250",
                    "Tensão: 127V / 220V conforme lote",
                    "Vias: 2 vias rosqueáveis padrão 3/4"
                ].join("\n")
            },
            {
                id: "p4",
                status: "feito",
                nome: "Tampa Móvel Lavadora Brastemp Bwg11",
                nomeCurto: "Tampa Brastemp Bwg11",
                sku: "W10512610",
                preco: 239.90,
                estoque: 15,
                promoDia: "Dia",
                promoPreco: "Preço",
                codBarras: "7891129051261",
                codBarrasAlt: "",
                fornecedor: "Whirlpool S.A.",
                plataforma: "Mercado Livre",
                localEstoque: "Matriz - A 22 Caixa 1/ Filial C24",
                imagemUrl: "img/logo.png",
                breveDescricao: "Tampa móvel completa com vidro temperado para lavadoras linha Ative 11kg.",
                descricaoCompleta: [
                    "Marca: Brastemp",
                    "Código: W10512610",
                    "Material: Vidro temperado com puxador ergonômico",
                    "Compatibilidade: BWG11AB, BWG11AR, BWH11AB"
                ].join("\n")
            },
            {
                id: "p5",
                status: "rascunho",
                nome: "Placa Interface Lavadora Brastemp Bwk12 (Rascunho)",
                nomeCurto: "Placa Interface Bwk12",
                sku: "W11302410",
                preco: 179.90,
                estoque: 8,
                promoDia: "Dia",
                promoPreco: "Preço",
                codBarras: "7891129302410",
                codBarrasAlt: "",
                fornecedor: "Whirlpool S.A.",
                plataforma: "Mercado Livre",
                localEstoque: "Matriz - D 03 Caixa 4",
                imagemUrl: "img/logo.png",
                breveDescricao: "Cadastro técnico em revisão aguardando conferência de lote.",
                descricaoCompleta: "Marca: Brastemp\nCódigo: W11302410\nStatus: Em validação fiscal"
            }
        ],
        orders: [
            {
                id: "o1",
                numeroPedido: "1385",
                numeroNota: "1351",
                destinatario: "Havan.SA",
                clienteCurto: "Havan",
                codigoInterno: "I0159",
                categoriaItem: "Máquina de lavar",
                localizacaoCurta: "A-01",
                dataEntrada: "25/05/2026",
                dataPedido: "29/05/2026",
                dataEmissao: "09/06/2026",
                transportadora: "Correio",
                status: "aguardando", // aguardando | separado | pronto
                volumes: 1,
                items: [
                    {
                        id: "oi1",
                        produto: "Tampa Móvel de Vidro da Lavadora Brastemp",
                        produtoCurto: "Tampa de",
                        sku: "W11225557",
                        quantidade: 10,
                        estoqueCliente: 15,
                        transportadora: "Correio"
                    }
                ]
            }
        ],
        tickets: [
            {
                id: "t1",
                setor: "Separação / Endereçamento",
                mensagem: "Conferência periódica concluída no corredor Matriz A-21.",
                autor: "Felipe (Estoquista)",
                horario: "14:30"
            }
        ]
    });

    /* ======================================================================
       2. ESTADO EM MEMÓRIA E VARIÁVEIS DE NAVEGAÇÃO
       ====================================================================== */
    let state = loadState();
    let activeView = "dashboard";
    let activeMovFilter = "todos";
    let activeCadMode = "form"; // form | feitos | rascunhos | estoque | local
    let selectedProductId = state.products[0]?.id || null;
    let activeSepFilter = "aguardando";
    let selectedOrderId = state.orders[0]?.id || null;
    let selectedOrderItemId = null;
    let pendingNewUser = null;
    let toastTimer = null;
    let utilityModalHandler = null;
    let cmdActiveIndex = 0;
    let cmdCurrentItems = [];

    /* ======================================================================
       3. FUNÇÕES UTILITÁRIAS PURAS
       ====================================================================== */
    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return createInitialState();
            const parsed = JSON.parse(raw);
            return { ...createInitialState(), ...parsed };
        } catch {
            return createInitialState();
        }
    }

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            const syncLabel = document.getElementById("sidebarSyncText");
            if (syncLabel) {
                syncLabel.textContent = "Sincronizado às " + nowTimeHHMM();
            }
        } catch {
            // Falha silenciosa se quota do navegador estiver restrita
        }
        updateSidebarBadges();
    }

    function setBadgeCount(elId, count) {
        const badge = document.getElementById(elId);
        if (!badge) return;
        badge.textContent = String(count);
        badge.hidden = !(count > 0);
    }

    function updateSidebarBadges() {
        const drafts = state.products.filter((p) => p.status === "rascunho").length;
        const waitingOrders = state.orders.filter((o) => o.status === "aguardando").length;
        const separatedOrders = state.orders.filter((o) => o.status === "separado").length;
        const openTickets = state.tickets.filter((t) => t.status !== "resolvido").length;

        setBadgeCount("badgeCadDrafts", drafts);
        setBadgeCount("badgeSepWait", waitingOrders);
        setBadgeCount("badgeExpReady", separatedOrders);
        setBadgeCount("badgeSupOpen", openTickets);
    }

    function uid(prefix = "id") {
        return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    }

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function formatBRL(num) {
        const val = Number(num) || 0;
        return "R$" + val.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function parseBRL(text) {
        const cleaned = String(text ?? "")
            .replace(/[^\d,.-]/g, "")
            .replace(/\./g, "")
            .replace(",", ".");
        const parsed = parseFloat(cleaned);
        return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    }

    function parseStockInt(text) {
        const match = String(text ?? "").match(/\d+/);
        return match ? parseInt(match[0], 10) : 0;
    }

    function formatPhoneBR(raw) {
        const digits = String(raw ?? "").replace(/\D/g, "").slice(0, 11);
        if (digits.length <= 2) return digits ? "(" + digits : "";
        if (digits.length <= 6) return "(" + digits.slice(0, 2) + ") " + digits.slice(2);
        if (digits.length <= 10) {
            return "(" + digits.slice(0, 2) + ") " + digits.slice(2, 6) + "-" + digits.slice(6);
        }
        return "(" + digits.slice(0, 2) + ") " + digits.slice(2, 7) + "-" + digits.slice(7);
    }

    function nowTimeHHMM() {
        return new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    }

    function nowDateTimeBR() {
        const d = new Date();
        return `${d.toLocaleDateString("pt-BR")} ${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
    }

    function todayBR() {
        return new Date().toLocaleDateString("pt-BR");
    }

    function isManagerRole(user = state.currentUser) {
        if (!user) return false;
        return String(user.cargo).toLowerCase() === "gerente";
    }

    function canAccessModule(moduleName, user = state.currentUser) {
        if (!user) return false;
        const role = String(user.cargo).toLowerCase();
        if (role === "gerente" || role === "supervisor") return true;
        if (moduleName === "vendas") return role === "vendedor";
        if (moduleName === "cadastros") return role === "estoquista";
        return true; // dashboard, separacao, expedicao, suporte e configuracoes pessoais
    }

    function $(selector, root = document) {
        return root.querySelector(selector);
    }

    function $$(selector, root = document) {
        return Array.from(root.querySelectorAll(selector));
    }

    /* ======================================================================
       4. FEEDBACK VISUAL (Toast Página 17 & Tema Claro/Escuro Página 18)
       ====================================================================== */
    function showToast(message) {
        const toast = $("#appToast");
        const textEl = $("#toastMessage");
        if (!toast || !textEl) return;

        textEl.textContent = message;
        toast.hidden = false;

        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.hidden = true;
        }, 3800);
    }

    function applyTheme(theme) {
        state.theme = theme === "light" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", state.theme);
        const switchBtn = $("#themeSwitchBtn");
        if (switchBtn) {
            switchBtn.setAttribute("aria-checked", state.theme === "dark" ? "true" : "false");
        }
        saveState();
    }

    /* ======================================================================
       5. AUTENTICAÇÃO E CONTROLE DE ACESSO POR CARGO (RBAC: Páginas 2, 3, 4, 18)
       ====================================================================== */
    function syncAuthUI() {
        const loginView = $("#loginView");
        const appShell = $("#appShell");

        if (!state.currentUser) {
            appShell.hidden = true;
            loginView.hidden = false;
            const savedEmail = localStorage.getItem(REMEMBER_KEY);
            if (savedEmail) {
                $("#loginEmail").value = savedEmail;
                $("#loginRemember").checked = true;
            }
            return;
        }

        loginView.hidden = true;
        appShell.hidden = false;

        // Atualiza Avatar e Cargo no topo direito (Páginas 3, 4 e 18)
        $("#headerRoleLabel").textContent = state.currentUser.cargo;
        $("#dropdownUserName").textContent = state.currentUser.nome;
        $("#dropdownUserEmail").textContent = state.currentUser.email;

        // Aplica visibilidade de módulos por cargo (mantendo Assistente fiel à Página 4)
        $$("[data-role-guard]").forEach((item) => {
            const targetMod = item.dataset.roleGuard;
            item.hidden = !canAccessModule(targetMod);
        });

        if (!canAccessModule(activeView)) {
            navigateTo("dashboard");
        } else {
            navigateTo(activeView);
        }
    }

    function handleLoginSubmit(event) {
        event.preventDefault();
        const emailRaw = $("#loginEmail").value.trim();
        const senhaRaw = $("#loginSenha").value.trim();
        const alertEl = $("#loginAlert");

        const emailBox = $("#loginEmail").closest(".login-input-box");
        const passBox = $("#loginSenha").closest(".login-input-box");
        emailBox?.classList.toggle("invalid", !emailRaw);
        passBox?.classList.toggle("invalid", !senhaRaw);

        if (!emailRaw || !senhaRaw) {
            alertEl.textContent = "Preencha seu e-mail e sua senha para entrar.";
            alertEl.hidden = false;
            return;
        }

        const matchedUser = state.users.find(
            (u) => u.email.toLowerCase() === emailRaw.toLowerCase()
        );

        // Aceita a senha cadastrada do usuário ou a senha universal de demonstração "123456"
        const validPass = matchedUser && (matchedUser.senha === senhaRaw || senhaRaw === "123456");

        if (!matchedUser || !validPass) {
            alertEl.textContent = "Credenciais inválidas. Use uma conta cadastrada (ex: Gerente@gmail.com / 123456).";
            alertEl.hidden = false;
            return;
        }

        alertEl.hidden = true;

        if ($("#loginRemember").checked) {
            localStorage.setItem(REMEMBER_KEY, matchedUser.email);
        } else {
            localStorage.removeItem(REMEMBER_KEY);
        }

        state.currentUser = {
            id: matchedUser.id,
            nome: matchedUser.nome,
            email: matchedUser.email,
            cargo: matchedUser.cargo
        };

        // Registra login real no Histórico de Atividades (Página 22)
        state.activities.unshift({
            id: uid("act"),
            nome: matchedUser.nome,
            cargo: matchedUser.cargo,
            logou: nowTimeHHMM()
        });

        saveState();
        $("#loginSenha").value = "";
        activeView = "dashboard";
        syncAuthUI();
        showToast(`Bem-vindo(a), ${matchedUser.nome} (${matchedUser.cargo})!`);
    }

    function logoutUser() {
        state.currentUser = null;
        saveState();
        $("#profileDropdown").hidden = true;
        syncAuthUI();
    }

    function toggleDemoRole() {
        if (!state.currentUser) return;
        const cycleEmails = [
            "Gerente@gmail.com",
            "Assistente@gmail.com",
            "Estoquista@gmail.com",
            "Supervisor@gmail.com",
            "Vendedor@gmail.com"
        ];
        const currIdx = cycleEmails.findIndex(
            (em) => em.toLowerCase() === String(state.currentUser.email).toLowerCase()
        );
        const targetEmail = cycleEmails[(currIdx + 1) % cycleEmails.length];
        const targetUser = state.users.find((u) => u.email.toLowerCase() === targetEmail.toLowerCase())
            || state.users[0]
            || { id: "temp_ger", nome: "Gustavo", email: "Gerente@gmail.com", cargo: "Gerente" };

        state.currentUser = {
            id: targetUser.id,
            nome: targetUser.nome,
            email: targetUser.email,
            cargo: targetUser.cargo
        };
        saveState();
        $("#profileDropdown").hidden = true;
        syncAuthUI();
        showToast(`Perfil alternado para ${targetUser.cargo}.`);
    }

    /* ======================================================================
       6. ROTEAMENTO SPA ENTRE AS SEÇÕES
       ====================================================================== */
    function navigateTo(viewName) {
        if (!canAccessModule(viewName)) {
            showToast("Seu cargo atual não possui permissão para acessar este módulo.");
            return;
        }

        activeView = viewName;

        $$(".view-section").forEach((sec) => {
            sec.hidden = sec.id !== `view-${viewName}`;
        });

        $$(".nav-link").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.nav === viewName);
        });

        $("#sidebarHamburger").classList.toggle("active", viewName === "dashboard");
        $("#sidebar").classList.remove("mobile-open");
        closeAllTransientOverlays();

        updateSidebarBadges();
        if (viewName === "dashboard") renderDashboard();
        if (viewName === "cadastros") renderCadastros();
        if (viewName === "separacao") renderSeparacao();
        if (viewName === "vendas") renderVendas();
        if (viewName === "expedicao") renderExpedicao();
        if (viewName === "suporte") renderSuporte();
        if (viewName === "configuracoes") openConfigSubView("home");
    }

    function closeAllTransientOverlays() {
        $("#profileDropdown").hidden = true;
        $("#notaItemMenu").hidden = true;
        $("#notaConfirmRemoveBox").hidden = true;
        $("#notaVolumesBox").hidden = true;
        $$(".top-confirm-popover").forEach((el) => {
            el.hidden = true;
        });
        $$(".item-menu-trigger").forEach((btn) => btn.classList.remove("active"));
    }

    /* ======================================================================
       7. MÓDULO DASHBOARD (Páginas 3 & 4)
       ====================================================================== */
    function renderDashboard(searchTerm = $("#dashboardSearch")?.value || "") {
        const activeProducts = state.products.filter((p) => p.status === "feito");
        const sumProductStock = activeProducts.reduce((acc, p) => acc + (Number(p.estoque) || 0), 0);
        const totalStockDisplay = Math.max(0, state.baseStockOffset + sumProductStock);
        const extraLow = activeProducts.filter((p) => Number(p.estoque) > 0 && Number(p.estoque) < 10).length;

        const totalPatrimonio = activeProducts.reduce(
            (acc, p) => acc + (Number(p.preco) || 0) * (Number(p.estoque) || 0),
            0
        );
        $("#kpiTotalItems").textContent = totalStockDisplay.toLocaleString("pt-BR");
        $("#kpiLowItems").textContent = (state.baseLowStockCount + extraLow).toLocaleString("pt-BR");
        const valEl = $("#kpiStockValue");
        if (valEl) {
            valEl.textContent = totalPatrimonio.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
                maximumFractionDigits: 0
            });
        }
        const ordBadge = $("#kpiOrdersBadge");
        if (ordBadge) {
            const n = state.orders.length;
            ordBadge.textContent = n === 1 ? "1 nota ativa" : n + " notas ativas";
        }

        renderDashboardChart();
        const query = searchTerm.trim().toLowerCase();
        const filteredMovs = state.movements.filter((m) => {
            if (activeMovFilter !== "todos" && m.tipo !== activeMovFilter) return false;
            if (!query) return true;
            return (
                m.produto.toLowerCase().includes(query) ||
                m.usuario.toLowerCase().includes(query) ||
                m.tipo.toLowerCase().includes(query) ||
                m.dataHora.toLowerCase().includes(query)
            );
        });

        const tbody = $("#movementsTableBody");
        if (!filteredMovs.length) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:20px;">Nenhuma movimentação encontrada para "${escapeHtml(searchTerm)}".</td></tr>`;
            return;
        }

        tbody.innerHTML = filteredMovs
            .slice(0, 12)
            .map((mov) => {
                const isIn = mov.tipo === "entrada";
                const badgeClass = isIn ? "mov-entrada" : "mov-saida";
                const badgeText = isIn ? "&darr; Entrada" : "&uarr; Saída";
                const qtyClass = isIn ? "qty-positive" : "qty-negative";
                const qtySign = isIn ? "+" : "-";
                return `
                    <tr>
                        <td>${escapeHtml(mov.dataHora)}</td>
                        <td><span class="mov-badge ${badgeClass}">${badgeText}</span></td>
                        <td>${escapeHtml(mov.produto)}</td>
                        <td class="${qtyClass}">${qtySign}${Number(mov.quantidade)} un.</td>
                        <td>${escapeHtml(mov.usuario)}</td>
                    </tr>
                `;
            })
            .join("");
    }

    function renderDashboardChart() {
        const mount = $("#analyticsSvgMount");
        const pills = $("#analyticsPillsRow");
        if (!mount || !pills) return;

        const totalIn = state.movements
            .filter((m) => m.tipo === "entrada")
            .reduce((s, m) => s + (Number(m.quantidade) || 0), 0);
        const totalOut = state.movements
            .filter((m) => m.tipo === "saida")
            .reduce((s, m) => s + (Number(m.quantidade) || 0), 0);
        const sum = Math.max(1, totalIn + totalOut);
        const inPct = Math.round((totalIn / sum) * 100);
        const outPct = 100 - inPct;

        pills.innerHTML =
            '<span class="flow-stat-pill mov-entrada">Entradas: +' + totalIn + " un. (" + inPct + "%)</span>" +
            '<span class="flow-stat-pill mov-saida">Saídas: -' + totalOut + " un. (" + outPct + "%)</span>";

        mount.innerHTML =
            '<svg viewBox="0 0 600 28" preserveAspectRatio="none" role="img" aria-label="Proporção de entradas e saídas">' +
            '<rect x="0" y="4" width="600" height="20" rx="10" fill="#eef2f6"/>' +
            '<rect x="0" y="4" width="' + Math.max(12, Math.round(6 * inPct)) + '" height="20" rx="10" fill="#1b873a"/>' +
            '<rect x="' + Math.max(12, Math.round(6 * inPct)) + '" y="4" width="' + Math.max(0, 600 - Math.round(6 * inPct)) + '" height="20" rx="10" fill="#1967d2"/>' +
            "</svg>";
    }

    function logMovement(tipo, produto, quantidade) {
        state.movements.unshift({
            id: uid("mov"),
            dataHora: nowDateTimeBR(),
            tipo,
            produto,
            quantidade: Math.abs(Number(quantidade) || 1),
            usuario: state.currentUser?.nome || "Administrador"
        });
    }

    /* ======================================================================
       8. MÓDULO CADASTROS DE PRODUTOS (Páginas 5, 6, 7, 8)
       ====================================================================== */
    function renderCadastros() {
        const subForm = $("#cadSubForm");
        const subList = $("#cadSubList");
        const subLocal = $("#cadSubLocal");

        subForm.hidden = activeCadMode !== "form";
        subList.hidden = !["feitos", "rascunhos", "estoque"].includes(activeCadMode);
        subLocal.hidden = activeCadMode !== "local";

        $$(".cad-action-link").forEach((btn) => {
            const act = btn.dataset.cadAction;
            const isActive =
                (activeCadMode === "feitos" && act === "feitos") ||
                (activeCadMode === "rascunhos" && act === "rascunhos") ||
                (activeCadMode === "estoque" && act === "estoque") ||
                (activeCadMode === "local" && act === "local") ||
                (activeCadMode === "form" && !selectedProductId && act === "novo");
            btn.classList.toggle("active", isActive);
        });

        if (activeCadMode === "form") {
            populateProductSheet();
        } else if (activeCadMode === "local") {
            renderLocatorTable($("#locatorSearchInput").value);
        } else {
            renderProductsStripList();
        }
    }

    function getSelectedProduct() {
        return state.products.find((p) => p.id === selectedProductId) || null;
    }

    function generateBarcodeSvg(rawCode) {
        const code = String(rawCode || "7890000000000").replace(/\s+/g, "").slice(0, 18) || "7890000000000";
        let x = 6;
        const bars = [];
        for (let i = 0; i < code.length; i += 1) {
            const charVal = code.charCodeAt(i);
            const w1 = (charVal % 3) + 1;
            const w2 = ((charVal >> 2) % 2) + 1;
            bars.push('<rect x="' + x + '" y="2" width="' + w1 + '" height="30" fill="#111"/>');
            x += w1 + 2;
            bars.push('<rect x="' + x + '" y="2" width="' + w2 + '" height="30" fill="#111"/>');
            x += w2 + 3;
        }
        return (
            '<svg viewBox="0 0 ' + (x + 6) + ' 34" role="img" aria-label="Código de barras ' + escapeHtml(code) + '">' +
            bars.join("") +
            "</svg>"
        );
    }

    function updateSheetBarcodePreview() {
        const wrap = $("#prodBarcodeSvgWrap");
        if (!wrap) return;
        const val = $("#prodBarcode")?.value.trim() || "7891129255571";
        wrap.innerHTML =
            "<div><small style='display:block;font-size:0.72rem;color:#64748b;'>EAN / GTIN</small><strong>" +
            escapeHtml(val) +
            "</strong></div>" +
            generateBarcodeSvg(val);
    }

    function populateCategorySelect(selectedCat = "") {
        const sel = $("#prodCategory");
        if (!sel) return;
        const cats = state.categories.length
            ? state.categories.map((c) => c.nome)
            : ["Componentes e Peças"];
        sel.innerHTML = cats
            .map((nome) => '<option value="' + escapeHtml(nome) + '">' + escapeHtml(nome) + "</option>")
            .join("");
        if (selectedCat && cats.includes(selectedCat)) {
            sel.value = selectedCat;
        }
    }

    function populateProductSheet() {
        const prod = getSelectedProduct();
        populateCategorySelect(prod?.categoria || "Componentes e Peças");
        if (!prod) {
            $("#prodNameInput").value = "";
            $("#prodSku").value = "";
            $("#prodPrice").value = "";
            $("#prodStock").value = "";
            $("#prodPromoDay").value = "Dia";
            $("#prodPromoPrice").value = "Preço";
            $("#prodBarcode").value = "";
            $("#prodSupplier").value = "";
            $("#prodPlatform").value = "Mercado Livre";
            $("#prodLocation").value = "Matriz - A 01 Caixa 1";
            $("#prodShortDesc").value = "";
            $("#prodFullDesc").value = "";
            renderSpecBullets("");
            updateSheetBarcodePreview();
            return;
        }

        $("#prodNameInput").value = prod.nome;
        $("#prodSku").value = prod.sku;
        $("#prodPrice").value = formatBRL(prod.preco);
        $("#prodStock").value = `${prod.estoque} produtos`;
        $("#prodPromoDay").value = prod.promoDia || "Dia";
        $("#prodPromoPrice").value = prod.promoPreco || "Preço";
        $("#prodBarcode").value = prod.codBarras;
        $("#prodSupplier").value = prod.fornecedor;
        $("#prodPlatform").value = prod.plataforma;
        $("#prodLocation").value = prod.localEstoque || "Matriz - A 01 Caixa 1";
        $("#prodShortDesc").value = prod.breveDescricao;
        $("#prodFullDesc").value = prod.descricaoCompleta;
        renderSpecBullets(prod.descricaoCompleta);
        updateSheetBarcodePreview();
    }

    function renderSpecBullets(rawText) {
        const listEl = $("#prodSpecsList");
        const lines = String(rawText || "")
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);

        if (!lines.length) {
            listEl.innerHTML = `<li style="color:#666;">Clique em "Editar ficha" para informar os detalhes técnicos do produto.</li>`;
            return;
        }

        listEl.innerHTML = lines
            .map((line) => {
                const colonIdx = line.indexOf(":");
                if (colonIdx > 0 && colonIdx < 28) {
                    const key = escapeHtml(line.slice(0, colonIdx + 1));
                    const rest = escapeHtml(line.slice(colonIdx + 1));
                    return `<li><strong>${key}</strong>${rest}</li>`;
                }
                return `<li>${escapeHtml(line)}</li>`;
            })
            .join("");
    }

    function saveProductFromSheet(targetStatus = "feito") {
        const nome = $("#prodNameInput").value.trim();
        const sku = $("#prodSku").value.trim();

        if (!nome || !sku) {
            showToast("Informe ao menos o Nome do produto e o SKU.");
            return;
        }

        const preco = parseBRL($("#prodPrice").value);
        const estoque = parseStockInt($("#prodStock").value);
        const existing = getSelectedProduct();

        const payload = {
            id: existing ? existing.id : uid("prod"),
            status: targetStatus,
            nome,
            nomeCurto: nome.length > 28 ? nome.slice(0, 26).trim() : nome,
            sku,
            preco,
            estoque,
            promoDia: $("#prodPromoDay").value.trim() || "Dia",
            promoPreco: $("#prodPromoPrice").value.trim() || "Preço",
            codBarras: $("#prodBarcode").value.trim() || "7890000000000",
            codBarrasAlt: existing?.codBarrasAlt || "",
            fornecedor: $("#prodSupplier").value.trim() || "Fornecedor Padrão",
            plataforma: $("#prodPlatform").value.trim() || "Mercado Livre",
            categoria: $("#prodCategory")?.value || "Componentes e Peças",
            localEstoque: $("#prodLocation")?.value.trim() || existing?.localEstoque || "Matriz - A 01 Caixa 1",
            imagemUrl: existing?.imagemUrl || "img/logo.png",
            breveDescricao: $("#prodShortDesc").value.trim(),
            descricaoCompleta: $("#prodFullDesc").value.trim()
        };

        if (existing) {
            const diff = estoque - (Number(existing.estoque) || 0);
            if (diff !== 0 && targetStatus === "feito") {
                logMovement(diff > 0 ? "entrada" : "saida", nome, Math.abs(diff));
            }
            const idx = state.products.findIndex((p) => p.id === existing.id);
            state.products[idx] = payload;
        } else {
            state.products.unshift(payload);
            if (estoque > 0 && targetStatus === "feito") {
                logMovement("entrada", nome, estoque);
            }
        }

        selectedProductId = payload.id;
        saveState();
        populateProductSheet();
        showToast(targetStatus === "rascunho" ? "Rascunho salvo com sucesso." : "Produto salvo no estoque com sucesso.");
    }

    function renderProductsStripList() {
        const heading = $("#cadListHeading");
        const container = $("#registeredProductsList");

        let items = state.products;
        if (activeCadMode === "feitos" || activeCadMode === "estoque") {
            items = state.products.filter((p) => p.status === "feito");
            heading.textContent = activeCadMode === "estoque" ? "AJUSTE RÁPIDO DE ESTOQUE" : "PRODUTOS CADASTRADOS";
        } else if (activeCadMode === "rascunhos") {
            items = state.products.filter((p) => p.status === "rascunho");
            heading.textContent = "RASCUNHOS DE PRODUTOS";
        }

        const listQuery = ($("#cadListFilterInput")?.value || "").trim().toLowerCase();
        if (listQuery) {
            items = items.filter(
                (p) =>
                    p.nome.toLowerCase().includes(listQuery) ||
                    p.sku.toLowerCase().includes(listQuery) ||
                    (p.fornecedor || "").toLowerCase().includes(listQuery)
            );
        }

        const sortMode = $("#cadListSortSelect")?.value || "padrao";
        items = [...items];
        if (sortMode === "az") items.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
        if (sortMode === "menor-estoque") items.sort((a, b) => Number(a.estoque) - Number(b.estoque));
        if (sortMode === "maior-preco") items.sort((a, b) => Number(b.preco) - Number(a.preco));

        if (!items.length) {
            container.innerHTML = '<p style="padding:18px;font-size:1.1rem;">Nenhum item encontrado com os filtros atuais.</p>';
            return;
        }

        container.innerHTML = items
            .map((prod) => {
                const isSelected = prod.id === selectedProductId;
                const thirdLabel = activeCadMode === "estoque" ? "Estoque:" : "Preço:";
                const thirdVal = activeCadMode === "estoque"
                    ? `<span>${prod.estoque} un.</span>
                       <span class="stock-quick-btns">
                           <button type="button" class="stock-step-btn minus" data-stock-delta="-1" data-prod-id="${prod.id}" title="Saída de 1 un.">-1</button>
                           <button type="button" class="stock-step-btn" data-stock-delta="1" data-prod-id="${prod.id}" title="Entrada de 1 un.">+1</button>
                           <button type="button" class="stock-step-btn" data-stock-delta="10" data-prod-id="${prod.id}" title="Entrada de 10 un.">+10</button>
                       </span>`
                    : '<span>' + formatBRL(prod.preco) + '</span><span class="stock-level-tag ' + (Number(prod.estoque) < 20 ? "low" : "ok") + '">' + prod.estoque + " un.</span>";

                return `
                    <article class="prod-strip-card ${isSelected ? "selected" : ""}" data-select-prod="${prod.id}" role="listitem" tabindex="0" title="Clique para selecionar ou clique duas vezes para abrir a ficha">
                        <div class="prod-strip-head">
                            <div class="prod-strip-cell">Produto:</div>
                            <div class="prod-strip-cell">SKU:</div>
                            <div class="prod-strip-cell">${thirdLabel}</div>
                        </div>
                        <div class="prod-strip-vals">
                            <div class="prod-strip-cell">
                                <span>${escapeHtml(prod.nomeCurto || prod.nome)}</span>
                                <button type="button" class="tiny-edit-btn" data-open-prod="${prod.id}">Abrir</button>
                            </div>
                            <div class="prod-strip-cell">${escapeHtml(prod.sku)}</div>
                            <div class="prod-strip-cell">${thirdVal}</div>
                        </div>
                    </article>
                `;
            })
            .join("");
    }

    function renderLocatorTable(queryRaw = "") {
        const q = queryRaw.trim().toLowerCase();
        const matches = state.products.filter((p) => {
            if (!q) return true;
            return (
                p.sku.toLowerCase().includes(q) ||
                p.nome.toLowerCase().includes(q) ||
                p.codBarras.toLowerCase().includes(q) ||
                (p.codBarrasAlt && p.codBarrasAlt.toLowerCase().includes(q)) ||
                p.localEstoque.toLowerCase().includes(q)
            );
        });

        const activeCorridors = new Set(
            matches
                .map((p) => {
                    const m = String(p.localEstoque).match(/Matriz\s*-\s*([A-D])/i);
                    return m ? m[1].toUpperCase() : "";
                })
                .filter(Boolean)
        );
        $$(".corridor-chip").forEach((chip) => {
            const c = chip.dataset.corridor;
            chip.classList.toggle("active", Boolean(c) && activeCorridors.has(c));
        });

        const tbody = $("#locatorTableBody");
        if (!matches.length) {
            tbody.innerHTML = `<tr><td colspan="3">Nenhum produto localizado para "${escapeHtml(queryRaw)}".</td></tr>`;
            return;
        }

        tbody.innerHTML = matches
            .map((p) => {
                // Exibe o código alternativo fiel à Página 8 quando buscando W11225557
                const barcodeShown = p.sku === "W11225557" && p.codBarrasAlt ? p.codBarrasAlt : p.codBarras;
                return `
                    <tr>
                        <td>${escapeHtml(p.nome)}</td>
                        <td>${escapeHtml(barcodeShown)}</td>
                        <td>${escapeHtml(p.localEstoque)}</td>
                    </tr>
                `;
            })
            .join("");
    }

    function handleCadBottomAction(action) {
        if (action === "feitos" || action === "rascunhos" || action === "estoque" || action === "local") {
            activeCadMode = action;
            renderCadastros();
            return;
        }

        if (action === "novo") {
            selectedProductId = null;
            activeCadMode = "form";
            renderCadastros();
            $("#prodNameInput").focus();
            return;
        }

        if (action === "clipe") {
            const prod = getSelectedProduct();
            if (!prod) {
                showToast("Selecione um produto primeiro para copiar a ficha.");
                return;
            }
            const clipText = `${prod.nome} | SKU: ${prod.sku} | ${formatBRL(prod.preco)} | Local: ${prod.localEstoque}`;
            if (navigator.clipboard?.writeText) {
                navigator.clipboard.writeText(clipText).catch(() => {});
            }
            showToast(`Ficha de ${prod.sku} copiada para a área de transferência.`);
            return;
        }

        if (action === "excluir") {
            if (!getSelectedProduct()) {
                showToast("Nenhum produto selecionado para exclusão.");
                return;
            }
            $("#deleteProductModal").hidden = false;
            return;
        }

        if (action === "ajuda") {
            const prod = getSelectedProduct();
            navigateTo("suporte");
            if (prod) {
                $("#supportMessage").value = `Solicito suporte referente ao produto SKU ${prod.sku} (${prod.nome}).`;
            }
        }
    }

    function confirmDeleteSelectedProduct() {
        const prod = getSelectedProduct();
        $("#deleteProductModal").hidden = true;
        if (!prod) return;

        if (Number(prod.estoque) > 0 && prod.status === "feito") {
            logMovement("saida", prod.nomeCurto || prod.nome, prod.estoque);
        }

        state.products = state.products.filter((p) => p.id !== prod.id);
        selectedProductId = state.products[0]?.id || null;
        saveState();
        renderCadastros();
        showToast("Produto excluído do estoque.");
    }

    /* ======================================================================
       9. MÓDULO SEPARAÇÃO E DADOS DA NOTA (Páginas 9 a 17)
       ====================================================================== */
    function renderSeparacao() {
        $("#sepSubList").hidden = false;
        $("#sepSubDetail").hidden = true;
        updateSeparacaoCounters();
        renderSeparacaoOrdersList($("#sepSearchInput").value);
    }

    function updateSeparacaoCounters() {
        const countWait = state.orders.filter((o) => o.status === "aguardando").length;
        const countSep = state.orders.filter((o) => o.status === "separado").length;
        const countReady = state.orders.filter((o) => o.status === "pronto").length;

        $("#countEmSeparacao").textContent = countWait;
        $("#countSeparado").textContent = countSep;
        $("#countProntoEnvio").textContent = countReady;

        $$(".sep-counter-tab").forEach((tab) => {
            const active = tab.dataset.sepFilter === activeSepFilter;
            tab.classList.toggle("active", active);
            tab.setAttribute("aria-selected", active ? "true" : "false");
        });
    }

    function renderSeparacaoOrdersList(searchRaw = "") {
        const query = searchRaw.trim().toLowerCase();
        const overlay = $("#sepClientOverlay");

        // Se pesquisar por destinatário/código (ex: "Havan", "I0159", "Tampa"), mostra o painel superior fiel à Página 10
        if (query.length >= 2) {
            const clientMatches = state.orders.filter(
                (o) =>
                    o.destinatario.toLowerCase().includes(query) ||
                    o.clienteCurto.toLowerCase().includes(query) ||
                    o.codigoInterno.toLowerCase().includes(query) ||
                    o.items.some((i) => i.produto.toLowerCase().includes(query) || i.sku.toLowerCase().includes(query))
            );

            if (clientMatches.length) {
                const first = clientMatches[0];
                $("#overlayClientTitle").textContent = first.clienteCurto || first.destinatario;
                $("#overlayClientBody").innerHTML = clientMatches
                    .map((ord) => {
                        const firstItem = ord.items[0] || { produtoCurto: "Item", estoqueCliente: 0 };
                        return `
                            <tr data-open-order="${ord.id}" title="Clique para abrir Dados da Nota">
                                <td>${escapeHtml(ord.codigoInterno)}</td>
                                <td>${escapeHtml(firstItem.produtoCurto || firstItem.produto)}</td>
                                <td>${escapeHtml(ord.categoriaItem)}</td>
                                <td style="text-align:right;">${Number(firstItem.estoqueCliente || firstItem.quantidade)}</td>
                                <td>${escapeHtml(ord.localizacaoCurta)}</td>
                                <td>${escapeHtml(ord.dataEntrada)}</td>
                                <td>Ativo</td>
                            </tr>
                        `;
                    })
                    .join("");
                overlay.hidden = false;
            } else {
                overlay.hidden = true;
            }
        } else {
            overlay.hidden = true;
        }

        const carrierFilter = $("#sepCarrierFilter")?.value || "";
        const filtered = state.orders.filter((o) => {
            if (carrierFilter && o.transportadora !== carrierFilter) return false;
            const matchesTab = o.status === activeSepFilter;
            if (!query) return matchesTab;
            return (
                o.numeroPedido.toLowerCase().includes(query) ||
                o.numeroNota.toLowerCase().includes(query) ||
                o.destinatario.toLowerCase().includes(query) ||
                o.transportadora.toLowerCase().includes(query)
            );
        });

        const listEl = $("#sepOrdersList");
        if (!filtered.length) {
            listEl.innerHTML = `<p style="padding:26px;text-align:center;color:var(--text-muted);">Nenhum pedido neste estágio.</p>`;
            return;
        }

        listEl.innerHTML = filtered
            .map(
                (ord) => `
                <div class="sep-order-row" data-open-order="${ord.id}" role="button" tabindex="0">
                    <div>&#9776;</div>
                    <div class="sep-order-cell">
                        <small>N&deg; Pedido</small>
                        <strong>${escapeHtml(ord.numeroPedido)}</strong>
                    </div>
                    <div class="sep-order-cell">
                        <small>Data</small>
                        <strong>${escapeHtml(ord.dataPedido)}</strong>
                    </div>
                    <div class="sep-order-cell">
                        <small>Transportadora</small>
                        <strong>${escapeHtml(ord.transportadora)}</strong>
                    </div>
                </div>
            `
            )
            .join("");
    }

    function openOrderDetail(orderId) {
        const order = state.orders.find((o) => o.id === orderId);
        if (!order) return;

        selectedOrderId = order.id;
        selectedOrderItemId = order.items[0]?.id || null;

        $("#sepSubList").hidden = true;
        $("#sepSubDetail").hidden = false;
        closeAllTransientOverlays();

        renderOrderDetail();
    }

    function renderOrderDetail() {
        const order = state.orders.find((o) => o.id === selectedOrderId);
        if (!order) {
            renderSeparacao();
            return;
        }

        const badge = $("#notaStatusBadge");
        const badgeText = $("#notaStatusText");
        badge.className = "nota-status-pill";
        if (order.status === "aguardando") {
            badge.classList.add("status-waiting");
            badgeText.textContent = "aguardando separação";
        } else if (order.status === "separado") {
            badge.classList.add("status-separated");
            badgeText.textContent = "pedido separado";
        } else {
            badge.classList.add("status-ready");
            badgeText.textContent = "pronto para envio";
        }

        $("#notaRecipient").textContent = order.destinatario;
        $("#notaNumber").textContent = order.numeroNota;
        $("#notaDate").textContent = order.dataEmissao;
        if ($("#notaObsInput")) {
            $("#notaObsInput").value = order.observacao || "";
        }

        const checkedCount = order.items.filter((it) => it.conferido).length;
        const scanProg = $("#notaScanProgress");
        if (scanProg) {
            scanProg.textContent = checkedCount + "/" + order.items.length + " conferidos";
            scanProg.classList.toggle("done", order.items.length > 0 && checkedCount === order.items.length);
        }

        const tbody = $("#notaItemsBody");
        if (!order.items.length) {
            tbody.innerHTML = `<tr><td colspan="5" style="padding:20px;">Todos os itens foram removidos desta separação.</td></tr>`;
            return;
        }

        tbody.innerHTML = order.items
            .map(
                (item) => `
                <tr>
                    <td class="col-menu-icon">
                        <button type="button" class="item-menu-trigger" data-item-menu="${item.id}" aria-label="Ações do item">&#9776;</button>
                    </td>
                    <td>${escapeHtml(item.produto)} ${item.conferido ? '<span class="scan-status-pill done" style="margin-left:6px;">&#10003; Conferido</span>' : ""}</td>
                    <td>${escapeHtml(item.sku)}</td>
                    <td>${Number(item.quantidade)} Un${order.volumes > 1 ? ` (${order.volumes} vol.)` : ""}</td>
                    <td>${escapeHtml(item.transportadora || order.transportadora)}</td>
                </tr>
            `
            )
            .join("");
    }

    function handleNotaMenuAction(action) {
        const order = state.orders.find((o) => o.id === selectedOrderId);
        if (!order) return;

        $$(".context-menu-item").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.notaAction === action);
        });

        if (action === "separar") {
            $("#notaItemMenu").hidden = true;
            $("#notaConfirmRemoveBox").hidden = true;
            $("#notaVolumesBox").hidden = true;

            if (order.status === "aguardando") {
                order.status = "separado";
                order.items.forEach((it) => {
                    const prod = state.products.find((p) => p.sku === it.sku);
                    if (prod) {
                        prod.estoque = Math.max(0, (Number(prod.estoque) || 0) - Number(it.quantidade));
                    }
                    logMovement("saida", it.produto, it.quantidade);
                });
                saveState();
            }

            renderOrderDetail();
            showToast("Pedido separado com sucesso.");
            return;
        }

        if (action === "volumes") {
            $("#notaConfirmRemoveBox").hidden = true;
            $("#notaVolumesBox").hidden = false;
            $("#notaVolumesInput").value = order.volumes || 1;
            $("#notaVolumesInput").focus();
            return;
        }

        if (action === "remover") {
            $("#notaVolumesBox").hidden = true;
            $("#notaConfirmRemoveBox").hidden = false;
        }
    }

    function confirmUpdateVolumes() {
        const order = state.orders.find((o) => o.id === selectedOrderId);
        if (!order) return;

        const vols = parseInt($("#notaVolumesInput").value, 10);
        if (!Number.isFinite(vols) || vols < 1) {
            showToast("Informe uma quantidade válida de volumes (mínimo 1).");
            return;
        }

        order.volumes = vols;
        saveState();
        closeAllTransientOverlays();
        renderOrderDetail();
        showToast(`Volumes atualizados para ${vols}.`);
    }

    function confirmRemoveItemFromSeparation() {
        const order = state.orders.find((o) => o.id === selectedOrderId);
        if (!order) return;

        order.items = order.items.filter((i) => i.id !== selectedOrderItemId);
        if (!order.items.length) {
            state.orders = state.orders.filter((o) => o.id !== order.id);
            saveState();
            closeAllTransientOverlays();
            renderSeparacao();
            showToast("Item e nota removidos da fila de separação.");
            return;
        }

        saveState();
        closeAllTransientOverlays();
        renderOrderDetail();
        showToast("Item removido da separação.");
    }

    /* ======================================================================
       10. MÓDULOS OPERACIONAIS INTEGRADOS (Vendas, Expedição e Suporte)
       ====================================================================== */
    function updateSaleTotalPreview() {
        const prodId = $("#saleProductSelect")?.value;
        const qty = Math.max(1, parseInt($("#saleQty")?.value, 10) || 1);
        const prod = state.products.find((p) => p.id === prodId);
        const el = $("#saleLiveTotal");
        if (!el) return;
        const subtotal = prod ? (Number(prod.preco) || 0) * qty : 0;
        el.innerHTML = "Subtotal estimado: <strong>" + formatBRL(subtotal) + "</strong>";
    }

    function renderVendas() {
        const select = $("#saleProductSelect");
        const available = state.products.filter((p) => p.status === "feito");
        select.innerHTML = available
            .map(
                (p) =>
                    `<option value="${p.id}">${escapeHtml(p.nomeCurto || p.nome)} (${escapeHtml(p.sku)}) — ${p.estoque} un.</option>`
            )
            .join("");

        updateSaleTotalPreview();
        const tbody = $("#salesHistoryBody");
        tbody.innerHTML = state.orders
            .map((o) => {
                const first = o.items[0] || { sku: "-", quantidade: 0 };
                return `
                    <tr>
                        <td>#${escapeHtml(o.numeroNota)}</td>
                        <td>${escapeHtml(o.destinatario)}</td>
                        <td>${escapeHtml(first.sku)}</td>
                        <td>${Number(first.quantidade)} un.</td>
                        <td>${escapeHtml(o.status)}</td>
                    </tr>
                `;
            })
            .join("");
    }

    function handleNewSaleSubmit(event) {
        event.preventDefault();
        const destinatario = $("#saleRecipient").value.trim();
        const prodId = $("#saleProductSelect").value;
        const qty = parseInt($("#saleQty").value, 10) || 1;
        const carrier = $("#saleCarrier").value;

        const prod = state.products.find((p) => p.id === prodId);
        if (!destinatario || !prod) {
            showToast("Preencha o destinatário e escolha um produto válido.");
            return;
        }
        if (qty > Number(prod.estoque)) {
            showToast("Quantidade solicitada supera o saldo disponível (" + prod.estoque + " un.).");
            return;
        }

        const nextOrderNum = String(1386 + state.orders.length);
        const nextNotaNum = String(1352 + state.orders.length);

        state.orders.unshift({
            id: uid("ord"),
            numeroPedido: nextOrderNum,
            numeroNota: nextNotaNum,
            destinatario,
            clienteCurto: destinatario.split(/[.\s]/)[0],
            codigoInterno: `I0${160 + state.orders.length}`,
            categoriaItem: "Reposição / Peças",
            localizacaoCurta: prod.localEstoque.slice(0, 12),
            dataEntrada: todayBR(),
            dataPedido: todayBR(),
            dataEmissao: todayBR(),
            transportadora: carrier,
            status: "aguardando",
            volumes: 1,
            items: [
                {
                    id: uid("item"),
                    produto: prod.nome,
                    produtoCurto: prod.nomeCurto,
                    sku: prod.sku,
                    quantidade: qty,
                    estoqueCliente: prod.estoque,
                    transportadora: carrier
                }
            ]
        });

        saveState();
        $("#saleRecipient").value = "";
        renderVendas();
        showToast(`Nota #${nextNotaNum} enviada para a fila de Separação.`);
    }

    function renderExpedicao() {
        const tbody = $("#expedicaoTableBody");
        if (!state.orders.length) {
            tbody.innerHTML = '<tr><td colspan="7">Nenhum pedido disponível para expedição.</td></tr>';
            return;
        }

        tbody.innerHTML = state.orders
            .map((ord) => {
                let stageLabel = "Aguardando separação";
                let actionBtn = `<button type="button" class="tiny-edit-btn" data-exp-open="${ord.id}">Ir p/ Separação</button>`;

                if (ord.status === "separado") {
                    stageLabel = "Separado (Conferido)";
                    actionBtn = `<button type="button" class="btn-outline-blue" style="padding:4px 10px;font-size:0.8rem;" data-exp-ready="${ord.id}">Liberar Envio</button>`;
                } else if (ord.status === "pronto") {
                    stageLabel = "Pronto para envio";
                    actionBtn = '<div style="display:flex;gap:8px;align-items:center;"><span style="color:#8ce93a;font-weight:700;">Liberada &#10003;</span><button type="button" class="tiny-edit-btn" data-exp-label="' + ord.id + '">Etiqueta</button></div>';
                }

                return `
                    <tr>
                        <td>#${escapeHtml(ord.numeroNota)}</td>
                        <td>${escapeHtml(ord.destinatario)}</td>
                        <td>${Number(ord.volumes || 1)} vol.</td>
                        <td>${escapeHtml(ord.transportadora)}</td>
                        <td><code>${escapeHtml(ord.rastreio || "Aguardando")}</code></td>
                        <td>${stageLabel}</td>
                        <td>${actionBtn}</td>
                    </tr>
                `;
            })
            .join("");
    }

    function renderSuporte() {
        const filterVal = $("#supportStatusFilter")?.value || "todos";
        const filtered = state.tickets.filter((t) => {
            const st = t.status || "aberto";
            if (filterVal === "todos") return true;
            return st === filterVal;
        });
        const list = $("#supportTicketsList");
        if (!filtered.length) {
            list.innerHTML = '<li class="ticket-item"><p>Nenhum chamado encontrado neste filtro.</p></li>';
            return;
        }
        list.innerHTML = filtered
            .map((t) => {
                const isDone = t.status === "resolvido";
                const prio = t.prioridade || "Normal";
                return (
                    '<li class="ticket-item ' + (isDone ? "resolved" : "") + '">' +
                        '<div class="ticket-head-row">' +
                            "<small>" + escapeHtml(t.setor) + " &bull; " + escapeHtml(t.autor) + " às " + escapeHtml(t.horario) + "</small>" +
                            '<span class="prio-badge ' + escapeHtml(prio) + '">' + escapeHtml(prio) + "</span>" +
                        "</div>" +
                        "<p>" + escapeHtml(t.mensagem) + "</p>" +
                        (!isDone
                            ? '<div style="margin-top:8px;"><button type="button" class="tiny-edit-btn" data-resolve-ticket="' + t.id + '">Marcar como resolvido</button></div>'
                            : '<small style="color:#8ce93a;">&#10003; Resolvido</small>') +
                    "</li>"
                );
            })
            .join("");
    }

    function handleSupportSubmit(event) {
        event.preventDefault();
        const msg = $("#supportMessage").value.trim();
        if (!msg) return;

        state.tickets.unshift({
            id: uid("tkt"),
            setor: $("#supportTopic").value,
            prioridade: $("#supportPriority")?.value || "Normal",
            status: "aberto",
            mensagem: msg,
            autor: `${state.currentUser?.nome || "Usuário"} (${state.currentUser?.cargo || "Equipe"})`,
            horario: nowTimeHHMM()
        });

        saveState();
        $("#supportMessage").value = "";
        renderSuporte();
        showToast("Chamado registrado junto à equipe de suporte.");
    }

    /* ======================================================================
       11. MÓDULO CONFIGURAÇÕES E SUB-TELAS (Páginas 18 a 25)
       ====================================================================== */
    function openConfigSubView(subName) {
        if (subName !== "home" && !isManagerRole()) {
            showToast("Apenas Gerentes podem acessar configurações avançadas.");
            return;
        }

        const subViews = {
            home: "#cfgSubHome",
            users: "#cfgSubUsers",
            userAdd: "#cfgSubUserAdd",
            history: "#cfgSubHistory",
            categories: "#cfgSubCategories",
            categoryAdd: "#cfgSubCategoryAdd"
        };

        Object.entries(subViews).forEach(([key, sel]) => {
            $(sel).hidden = key !== subName;
        });

        closeAllTransientOverlays();

        if (subName === "home") renderConfigHome();
        if (subName === "users") renderUsersAdminTable();
        if (subName === "userAdd") resetAddUserForm();
        if (subName === "history") renderActivityHistory();
        if (subName === "categories") renderCategoriesTable();
        if (subName === "categoryAdd") resetAddCategoryBatch();
    }

    function renderConfigHome() {
        const user = state.currentUser;
        $("#cfgProfileName").textContent = user?.nome || "Exemplo";
        $("#cfgProfilePassMask").textContent = "••••••••";

        const manager = isManagerRole();
        $("#cfgManagerLinks").hidden = !manager;
        $("#cfgRestrictedNotice").hidden = manager;
        if (!manager && user) {
            $("#cfgRestrictedRole").textContent = user.cargo;
        }
    }

    function renderUsersAdminTable(filterText = $("#userFilterInput")?.value || "") {
        const q = filterText.trim().toLowerCase();
        const list = state.users.filter((u) => {
            if (!q) return true;
            return (
                u.nome.toLowerCase().includes(q) ||
                u.email.toLowerCase().includes(q) ||
                u.cargo.toLowerCase().includes(q)
            );
        });
        const tbody = $("#usersAdminTableBody");
        if (!list.length) {
            tbody.innerHTML = '<tr><td colspan="4">Nenhum usuário corresponde ao filtro.</td></tr>';
            return;
        }
        tbody.innerHTML = list
            .map(
                (u) => `
                <tr>
                    <td class="col-check">
                        <label class="custom-check-box" aria-label="Selecionar ${escapeHtml(u.nome)}">
                            <input type="checkbox" class="user-row-check" value="${u.id}">
                            <span class="checkmark-visual"></span>
                        </label>
                    </td>
                    <td class="left-align">${escapeHtml(u.nome)}</td>
                    <td>${escapeHtml(u.email)}</td>
                    <td>
                        <select class="inline-role-select" data-edit-user-role="${u.id}" aria-label="Alterar cargo de ${escapeHtml(u.nome)}">
                            ${["Estoquista", "Assistente", "Gerente", "Supervisor", "Vendedor"]
                                .map((c) => '<option value="' + c + '"' + (u.cargo === c ? " selected" : "") + ">" + c + "</option>")
                                .join("")}
                        </select>
                    </td>
                </tr>
            `
            )
            .join("");
    }

    function evaluatePasswordStrength(pass) {
        const val = String(pass || "");
        if (!val) return { level: "", label: "Força da senha" };
        let score = 0;
        if (val.length >= 6) score += 1;
        if (/[A-Z]/i.test(val) && /\d/.test(val)) score += 1;
        if (val.length >= 9 || /[^A-Za-z0-9]/.test(val)) score += 1;
        if (score <= 1) return { level: "weak", label: "Fraca" };
        if (score === 2) return { level: "medium", label: "Boa" };
        return { level: "strong", label: "Forte" };
    }

    function updatePasswordMeter(val) {
        const bar = $("#passStrengthBar");
        const txt = $("#passStrengthText");
        if (!bar || !txt) return;
        const { level, label } = evaluatePasswordStrength(val);
        bar.className = "pass-strength-bar" + (level ? " " + level : "");
        txt.textContent = label;
    }

    function resetAddUserForm() {
        $("#addUserForm").reset();
        $("#addUserError").hidden = true;
        pendingNewUser = null;
        updatePasswordMeter("");
    }

    function validateAndAskAddUser() {
        const nome = $("#newUserName").value.trim();
        const email = $("#newUserEmail").value.trim();
        const telefone = $("#newUserPhone").value.trim();
        const cargo = $("#newUserRole").value;
        const senha = $("#newUserPass").value;
        const confirma = $("#newUserPassConfirm").value;
        const errEl = $("#addUserError");

        if (!nome || !email || !senha) {
            errEl.textContent = "Preencha Nome, E-mail e Senha.";
            errEl.hidden = false;
            return;
        }
        if (!email.includes("@") || !email.includes(".")) {
            errEl.textContent = "Informe um endereço de e-mail válido.";
            errEl.hidden = false;
            return;
        }
        if (senha !== confirma) {
            errEl.textContent = "A confirmação de senha não confere.";
            errEl.hidden = false;
            return;
        }
        if (state.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
            errEl.textContent = "Já existe um usuário cadastrado com este e-mail.";
            errEl.hidden = false;
            return;
        }

        errEl.hidden = true;
        pendingNewUser = { id: uid("usr"), nome, email, telefone, cargo, senha };
        $("#userAddConfirmText").textContent = `Você deseja adicionar o usuário (${nome})?`;
        $("#userAddConfirmBox").hidden = false;
    }

    function confirmAddUser() {
        if (!pendingNewUser) return;
        state.users.push(pendingNewUser);
        const addedName = pendingNewUser.nome;
        pendingNewUser = null;
        saveState();
        openConfigSubView("users");
        showToast(`Usuário ${addedName} adicionado com sucesso.`);
    }

    function askDeleteSelectedUsers() {
        const checked = $$(".user-row-check:checked").map((el) => el.value);
        if (!checked.length) {
            showToast("Marque ao menos um usuário na lista para excluir.");
            return;
        }
        if (state.currentUser && checked.includes(state.currentUser.id)) {
            showToast("Você não pode excluir a própria conta em uso.");
            return;
        }
        $("#userDeleteConfirmBox").hidden = false;
    }

    function confirmDeleteUsers() {
        const checked = new Set($$(".user-row-check:checked").map((el) => el.value));
        state.users = state.users.filter((u) => !checked.has(u.id));
        saveState();
        $("#userDeleteConfirmBox").hidden = true;
        renderUsersAdminTable();
        showToast("Usuário(s) removido(s) com sucesso.");
    }

    function renderActivityHistory(filterVal = $("#historyFilterInput")?.value || "") {
        const q = filterVal.trim().toLowerCase();
        const filtered = state.activities.filter((a) => {
            if (!q) return true;
            return a.nome.toLowerCase().includes(q) || a.cargo.toLowerCase().includes(q) || a.logou.includes(q);
        });
        const tbody = $("#activityHistoryBody");
        if (!filtered.length) {
            tbody.innerHTML = '<tr><td colspan="3">Nenhum registro encontrado.</td></tr>';
            return;
        }
        tbody.innerHTML = filtered
            .map(
                (act) => `
                <tr>
                    <td>${escapeHtml(act.nome)}</td>
                    <td>${escapeHtml(act.cargo)}</td>
                    <td>${escapeHtml(act.logou)}</td>
                </tr>
            `
            )
            .join("");
    }

    function renderCategoriesTable() {
        const tbody = $("#categoriesTableBody");
        tbody.innerHTML = state.categories
            .map(
                (cat) => `
                <tr>
                    <td class="col-check">
                        <label class="custom-check-box" aria-label="Selecionar ${escapeHtml(cat.nome)}">
                            <input type="checkbox" class="cat-row-check" value="${cat.id}">
                            <span class="checkmark-visual"></span>
                        </label>
                    </td>
                    <td class="left-align">${escapeHtml(cat.nome)}</td>
                </tr>
            `
            )
            .join("");
    }

    function askDeleteSelectedCategories() {
        const checked = $$(".cat-row-check:checked");
        if (!checked.length) {
            showToast("Marque ao menos uma categoria para remover.");
            return;
        }
        $("#catDeleteConfirmBox").hidden = false;
    }

    function confirmDeleteCategories() {
        const checked = new Set($$(".cat-row-check:checked").map((el) => el.value));
        state.categories = state.categories.filter((c) => !checked.has(c.id));
        saveState();
        $("#catDeleteConfirmBox").hidden = true;
        renderCategoriesTable();
        showToast("Categoria(s) removida(s) com sucesso.");
    }

    function resetAddCategoryBatch() {
        const inputs = $$(".batch-cat-input");
        const checks = $$(".batch-cat-check");
        inputs.forEach((inp) => {
            inp.value = "";
        });
        checks.forEach((chk, idx) => {
            chk.checked = idx === 0;
        });
        $("#catAddConfirmBox").hidden = true;
    }

    function askAddBatchCategories() {
        const selectedNames = getSelectedBatchCategoryNames();
        if (!selectedNames.length) {
            showToast("Digite o nome da categoria e marque a caixa de seleção ao lado.");
            return;
        }
        $("#catAddConfirmBox").hidden = false;
    }

    function getSelectedBatchCategoryNames() {
        const inputs = $$(".batch-cat-input");
        const checks = $$(".batch-cat-check");
        const names = [];

        inputs.forEach((inp, idx) => {
            const val = inp.value.trim();
            if (val && checks[idx]?.checked) {
                names.push(val);
            }
        });
        return names;
    }

    function confirmAddBatchCategories() {
        const names = getSelectedBatchCategoryNames();
        if (!names.length) return;

        names.forEach((nome) => {
            if (!state.categories.some((c) => c.nome.toLowerCase() === nome.toLowerCase())) {
                state.categories.push({ id: uid("cat"), nome });
            }
        });

        saveState();
        openConfigSubView("categories");
        showToast(`${names.length} categoria(s) adicionada(s) com sucesso.`);
    }

    /* ======================================================================
       12. MODAL UTILITÁRIO (Perfil / Imagens do Produto / Recuperação de Senha)
       ====================================================================== */
    function openUtilityModal(title, innerHtml, onSubmit) {
        $("#utilityModalTitle").textContent = title;
        $("#utilityModalContent").innerHTML = innerHtml;
        utilityModalHandler = onSubmit;
        $("#utilityModal").hidden = false;
        const firstInput = $("#utilityModalContent input");
        if (firstInput) firstInput.focus();
    }

    function closeUtilityModal() {
        $("#utilityModal").hidden = true;
        utilityModalHandler = null;
    }

    function buildCmdPaletteItems(queryRaw = "") {
        const q = queryRaw.trim().toLowerCase();
        const items = [];
        const screens = [
            { label: "Ir para Painel Inicial (Bem vindo!)", sub: "Módulo", run: () => navigateTo("dashboard") },
            { label: "Ir para Vendas e Pedidos", sub: "Módulo", mod: "vendas", run: () => navigateTo("vendas") },
            { label: "Ir para Cadastros de Produtos", sub: "Módulo", mod: "cadastros", run: () => navigateTo("cadastros") },
            { label: "Ir para Separação de Notas", sub: "Módulo", run: () => navigateTo("separacao") },
            { label: "Ir para Expedição e Rastreio", sub: "Módulo", run: () => navigateTo("expedicao") },
            { label: "Ir para Suporte e FAQ", sub: "Módulo", run: () => navigateTo("suporte") },
            { label: "Ir para Configurações", sub: "Sistema", run: () => navigateTo("configuracoes") },
            { label: "Alternar Tema Claro / Escuro", sub: "Preferência", run: () => applyTheme(state.theme === "dark" ? "light" : "dark") }
        ];

        screens.forEach((s) => {
            if (s.mod && !canAccessModule(s.mod)) return;
            if (!q || s.label.toLowerCase().includes(q) || s.sub.toLowerCase().includes(q)) {
                items.push(s);
            }
        });

        if (canAccessModule("cadastros")) {
            state.products.forEach((p) => {
                if (!q || p.nome.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.codBarras.includes(q)) {
                    items.push({
                        label: p.nomeCurto || p.nome,
                        sub: "SKU " + p.sku + " • " + p.estoque + " un.",
                        run: () => {
                            selectedProductId = p.id;
                            activeCadMode = "form";
                            navigateTo("cadastros");
                        }
                    });
                }
            });
        }

        state.orders.forEach((o) => {
            if (!q || o.numeroNota.includes(q) || o.numeroPedido.includes(q) || o.destinatario.toLowerCase().includes(q)) {
                items.push({
                    label: "Nota #" + o.numeroNota + " — " + o.destinatario,
                    sub: "Pedido " + o.numeroPedido + " (" + o.status + ")",
                    run: () => {
                        navigateTo("separacao");
                        openOrderDetail(o.id);
                    }
                });
            }
        });

        return items.slice(0, 10);
    }

    function renderCmdPalette(query = "") {
        cmdCurrentItems = buildCmdPaletteItems(query);
        cmdActiveIndex = 0;
        const listEl = $("#cmdPaletteList");
        if (!listEl) return;
        if (!cmdCurrentItems.length) {
            listEl.innerHTML = '<li style="padding:14px;color:var(--text-muted);text-align:center;">Nenhum resultado encontrado.</li>';
            return;
        }
        listEl.innerHTML = cmdCurrentItems
            .map(
                (it, idx) =>
                    '<li><button type="button" class="cmd-palette-item ' +
                    (idx === cmdActiveIndex ? "active" : "") +
                    '" data-cmd-idx="' + idx + '">' +
                    "<span>" + escapeHtml(it.label) + "</span>" +
                    "<small>" + escapeHtml(it.sub) + "</small>" +
                    "</button></li>"
            )
            .join("");
    }

    function openCmdPalette() {
        if (!state.currentUser) return;
        const modal = $("#cmdPaletteModal");
        if (!modal) return;
        modal.hidden = false;
        const inp = $("#cmdPaletteInput");
        inp.value = "";
        renderCmdPalette("");
        inp.focus();
    }

    function closeCmdPalette() {
        const modal = $("#cmdPaletteModal");
        if (modal) modal.hidden = true;
    }

    /* ======================================================================
       13. BINDING DE EVENTOS E DELEGAÇÃO
       ====================================================================== */
    function bindEvents() {
        // Login & Mostrar/Ocultar senha (delegado para todos os botões de olho)
        $("#loginForm").addEventListener("submit", handleLoginSubmit);
        $("#loginEmail").addEventListener("input", (e) => e.target.closest(".login-input-box")?.classList.remove("invalid"));
        $("#loginSenha").addEventListener("input", (e) => e.target.closest(".login-input-box")?.classList.remove("invalid"));

        document.addEventListener("click", (e) => {
            const togglePassBtn = e.target.closest("[data-toggle-pass]");
            if (togglePassBtn) {
                const input = document.getElementById(togglePassBtn.dataset.togglePass);
                if (input) {
                    input.type = input.type === "password" ? "text" : "password";
                }
                return;
            }

            const demoBtn = e.target.closest("[data-demo-email]");
            if (demoBtn) {
                $("#loginEmail").value = demoBtn.dataset.demoEmail;
                $("#loginSenha").value = "123456";
                $("#loginForm").requestSubmit();
                return;
            }

            const movFilterBtn = e.target.closest("[data-mov-filter]");
            if (movFilterBtn) {
                activeMovFilter = movFilterBtn.dataset.movFilter;
                $$(".mov-filter-pill").forEach((b) =>
                    b.classList.toggle("active", b.dataset.movFilter === activeMovFilter)
                );
                renderDashboard();
                return;
            }

            const navBtn = e.target.closest("[data-nav]");
            if (navBtn) {
                navigateTo(navBtn.dataset.nav);
                return;
            }

            const profileAct = e.target.closest("[data-profile-action]");
            if (profileAct) {
                const act = profileAct.dataset.profileAction;
                $("#profileDropdown").hidden = true;
                if (act === "home") navigateTo("dashboard");
                if (act === "switch-role") toggleDemoRole();
                if (act === "settings") navigateTo("configuracoes");
                if (act === "logout") logoutUser();
                return;
            }

            const corridorBtn = e.target.closest("[data-corridor]");
            if (corridorBtn) {
                const c = corridorBtn.dataset.corridor;
                $("#locatorSearchInput").value = c ? "Matriz - " + c : "";
                renderLocatorTable($("#locatorSearchInput").value);
                return;
            }

            const cadAct = e.target.closest("[data-cad-action]");
            if (cadAct) {
                handleCadBottomAction(cadAct.dataset.cadAction);
                return;
            }

            const stockStep = e.target.closest("[data-stock-delta]");
            if (stockStep) {
                e.stopPropagation();
                const prod = state.products.find((p) => p.id === stockStep.dataset.prodId);
                const delta = parseInt(stockStep.dataset.stockDelta, 10);
                if (prod && delta) {
                    prod.estoque = Math.max(0, (Number(prod.estoque) || 0) + delta);
                    logMovement(delta > 0 ? "entrada" : "saida", prod.nomeCurto || prod.nome, Math.abs(delta));
                    saveState();
                    renderProductsStripList();
                }
                return;
            }

            const openProdBtn = e.target.closest("[data-open-prod]");
            if (openProdBtn) {
                e.stopPropagation();
                selectedProductId = openProdBtn.dataset.openProd;
                activeCadMode = "form";
                renderCadastros();
                return;
            }

            const stripCard = e.target.closest("[data-select-prod]");
            if (stripCard) {
                selectedProductId = stripCard.dataset.selectProd;
                renderProductsStripList();
                return;
            }

            const sepTab = e.target.closest("[data-sep-filter]");
            if (sepTab) {
                activeSepFilter = sepTab.dataset.sepFilter;
                updateSeparacaoCounters();
                renderSeparacaoOrdersList($("#sepSearchInput").value);
                return;
            }

            const orderTrigger = e.target.closest("[data-open-order]");
            if (orderTrigger) {
                openOrderDetail(orderTrigger.dataset.openOrder);
                return;
            }

            const itemMenuBtn = e.target.closest("[data-item-menu]");
            if (itemMenuBtn) {
                e.stopPropagation();
                selectedOrderItemId = itemMenuBtn.dataset.itemMenu;
                const menu = $("#notaItemMenu");
                const opening = menu.hidden;
                closeAllTransientOverlays();
                menu.hidden = !opening;
                itemMenuBtn.classList.toggle("active", opening);
                return;
            }

            const notaActBtn = e.target.closest("[data-nota-action]");
            if (notaActBtn) {
                handleNotaMenuAction(notaActBtn.dataset.notaAction);
                return;
            }

            if (e.target.closest("[data-close-nota-dialog]")) {
                closeAllTransientOverlays();
                return;
            }

            const cfgOpen = e.target.closest("[data-cfg-open]");
            if (cfgOpen) {
                openConfigSubView(cfgOpen.dataset.cfgOpen);
                return;
            }

            const cfgBack = e.target.closest("[data-cfg-back]");
            if (cfgBack) {
                openConfigSubView(cfgBack.dataset.cfgBack);
                return;
            }

            const cmdItemBtn = e.target.closest("[data-cmd-idx]");
            if (cmdItemBtn) {
                const chosen = cmdCurrentItems[Number(cmdItemBtn.dataset.cmdIdx)];
                closeCmdPalette();
                if (chosen) chosen.run();
                return;
            }

            const closePop = e.target.closest("[data-close-popover]");
            if (closePop) {
                document.getElementById(closePop.dataset.closePopover).hidden = true;
                return;
            }

            const resolveBtn = e.target.closest("[data-resolve-ticket]");
            if (resolveBtn) {
                const tkt = state.tickets.find((t) => t.id === resolveBtn.dataset.resolveTicket);
                if (tkt) {
                    tkt.status = "resolvido";
                    saveState();
                    renderSuporte();
                    showToast("Chamado marcado como resolvido.");
                }
                return;
            }

            const expLabel = e.target.closest("[data-exp-label]");
            if (expLabel) {
                const ord = state.orders.find((o) => o.id === expLabel.dataset.expLabel);
                if (ord) {
                    $("#printSheetArea").innerHTML =
                        '<div class="print-doc-box" style="max-width:460px;">' +
                            '<div class="print-doc-header"><div><h2>ETIQUETA DE EXPEDIÇÃO</h2><small>StockControl Logística</small></div><strong>' + escapeHtml(ord.transportadora) + "</strong></div>" +
                            "<p><strong>Destinatário:</strong> " + escapeHtml(ord.destinatario) + "</p>" +
                            "<p><strong>Nota Fiscal:</strong> #" + escapeHtml(ord.numeroNota) + " &bull; <strong>Pedido:</strong> " + escapeHtml(ord.numeroPedido) + "</p>" +
                            "<p><strong>Volumes:</strong> " + Number(ord.volumes || 1) + " &bull; <strong>Rastreio:</strong> " + escapeHtml(ord.rastreio || "BR000000SC") + "</p>" +
                            '<div style="margin-top:14px;">' + generateBarcodeSvg(ord.rastreio || ord.numeroNota) + "</div>" +
                        "</div>";
                    window.print();
                }
                return;
            }

            const expOpen = e.target.closest("[data-exp-open]");
            if (expOpen) {
                navigateTo("separacao");
                openOrderDetail(expOpen.dataset.expOpen);
                return;
            }

            const expReady = e.target.closest("[data-exp-ready]");
            if (expReady) {
                const ord = state.orders.find((o) => o.id === expReady.dataset.expReady);
                if (ord) {
                    ord.status = "pronto";
                    ord.rastreio = ord.rastreio || ("BR" + String(Date.now()).slice(-7) + ord.numeroNota.slice(-2) + "SC");
                    saveState();
                    renderExpedicao();
                    showToast("Nota #" + ord.numeroNota + " liberada! Rastreio: " + ord.rastreio);
                }
                return;
            }

            // Fecha dropdowns se clicar fora
            if (!e.target.closest("#profileWidgetWrap")) {
                $("#profileDropdown").hidden = true;
            }
            if (!e.target.closest("#notaItemMenu") && !e.target.closest("[data-item-menu]")) {
                $("#notaItemMenu").hidden = true;
            }
        });

        // Duplo clique no card de produto abre a ficha completa
        $("#registeredProductsList").addEventListener("dblclick", (e) => {
            const card = e.target.closest("[data-select-prod]");
            if (card) {
                selectedProductId = card.dataset.selectProd;
                activeCadMode = "form";
                renderCadastros();
            }
        });

        // Navegação para início via Logo e botão circular ☰
        $("#brandHomeLink").addEventListener("click", (e) => {
            e.preventDefault();
            navigateTo("dashboard");
        });
        $("#sidebarHamburger").addEventListener("click", () => navigateTo("dashboard"));
        $("#mobileMenuBtn").addEventListener("click", () => {
            const open = $("#sidebar").classList.toggle("mobile-open");
            $("#mobileMenuBtn").setAttribute("aria-expanded", open ? "true" : "false");
        });

        // Menu do Avatar no canto superior direito
        $("#profileMenuBtn").addEventListener("click", (e) => {
            e.stopPropagation();
            const drop = $("#profileDropdown");
            drop.hidden = !drop.hidden;
            $("#profileMenuBtn").setAttribute("aria-expanded", drop.hidden ? "false" : "true");
        });

        // Toast
        $("#toastCloseBtn").addEventListener("click", () => {
            $("#appToast").hidden = true;
        });

        // Recuperação de senha na tela de Login
        $("#forgotPassBtn").addEventListener("click", () => {
            openUtilityModal(
                "Recuperar acesso",
                `<div class="ops-field">
                    <label for="recEmail">Informe seu e-mail corporativo</label>
                    <input type="email" id="recEmail" placeholder="Ex: Gerente@gmail.com" value="${escapeHtml($("#loginEmail").value)}" required>
                </div>
                <p style="font-size:0.85rem;color:var(--text-muted);">Dica de ambiente local: todas as contas iniciais aceitam a senha <strong>123456</strong>.</p>`,
                () => {
                    closeUtilityModal();
                    showToast("Instruções de redefinição enviadas para o e-mail informado.");
                }
            );
        });

        // Nova Movimentação Manual e Exportação CSV
        $("#btnNewManualMov").addEventListener("click", () => {
            const optionsHtml = state.products
                .filter((p) => p.status === "feito")
                .map((p) => '<option value="' + p.id + '">' + escapeHtml(p.nomeCurto || p.nome) + " (" + p.estoque + " un.)</option>")
                .join("");

            openUtilityModal(
                "Registrar Movimentação de Estoque",
                '<div class="ops-field">' +
                    '<label for="manualMovProd">Produto</label>' +
                    '<select id="manualMovProd">' + optionsHtml + "</select>" +
                "</div>" +
                '<div class="ops-row-2">' +
                    '<div class="ops-field">' +
                        '<label for="manualMovType">Tipo</label>' +
                        '<select id="manualMovType"><option value="entrada">Entrada (+)</option><option value="saida">Saída (-)</option></select>' +
                    "</div>" +
                    '<div class="ops-field">' +
                        '<label for="manualMovQty">Quantidade</label>' +
                        '<input type="number" id="manualMovQty" min="1" value="5" required>' +
                    "</div>" +
                "</div>",
                () => {
                    const p = state.products.find((it) => it.id === $("#manualMovProd").value);
                    const tipo = $("#manualMovType").value;
                    const qtd = Math.max(1, parseInt($("#manualMovQty").value, 10) || 1);
                    if (!p) return;
                    if (tipo === "saida" && qtd > Number(p.estoque)) {
                        showToast("Saldo insuficiente em estoque para esta saída.");
                        return;
                    }
                    p.estoque = tipo === "entrada" ? Number(p.estoque) + qtd : Math.max(0, Number(p.estoque) - qtd);
                    logMovement(tipo, p.nomeCurto || p.nome, qtd);
                    saveState();
                    closeUtilityModal();
                    renderDashboard();
                    showToast("Movimentação registrada com sucesso.");
                }
            );
        });

        $("#btnExportMovCsv").addEventListener("click", () => {
            const header = ["Data/Hora", "Tipo", "Produto", "Quantidade", "Usuario"];
            const rows = state.movements.map((m) => [
                m.dataHora,
                m.tipo === "entrada" ? "Entrada" : "Saida",
                '"' + String(m.produto).replace(/"/g, '""') + '"',
                (m.tipo === "entrada" ? "+" : "-") + m.quantidade,
                '"' + String(m.usuario).replace(/"/g, '""') + '"'
            ]);
            const csv = "\uFEFF" + [header.join(";"), ...rows.map((r) => r.join(";"))].join("\n");
            const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "movimentacoes-stockcontrol.csv";
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            showToast("Relatório CSV exportado.");
        });

        // Buscas em tempo real
        $("#dashboardSearch").addEventListener("input", (e) => renderDashboard(e.target.value));
        $("#cadListFilterInput").addEventListener("input", () => renderProductsStripList());
        $("#cadListSortSelect").addEventListener("change", () => renderProductsStripList());
        $("#locatorSearchInput").addEventListener("input", (e) => renderLocatorTable(e.target.value));
        $("#sepSearchInput").addEventListener("input", (e) => renderSeparacaoOrdersList(e.target.value));
        $("#sepCarrierFilter").addEventListener("change", () => renderSeparacaoOrdersList($("#sepSearchInput").value));
        $("#closeClientOverlayBtn").addEventListener("click", () => {
            $("#sepClientOverlay").hidden = true;
        });

        // Busca rápida na ficha de Cadastro (Página 5)
        $("#prodQuickSearch").addEventListener("input", (e) => {
            const q = e.target.value.trim().toLowerCase();
            if (q.length < 2) return;
            const found = state.products.find(
                (p) => p.sku.toLowerCase().includes(q) || p.nome.toLowerCase().includes(q)
            );
            if (found) {
                selectedProductId = found.id;
                populateProductSheet();
            }
        });

        // Botões da ficha de Produto (Página 5)
        $("#btnSaveProduct").addEventListener("click", () => saveProductFromSheet("feito"));
        $("#btnSaveDraft").addEventListener("click", () => saveProductFromSheet("rascunho"));
        $("#toggleEditSpecsBtn").addEventListener("click", () => {
            const textarea = $("#prodFullDesc");
            const list = $("#prodSpecsList");
            const editing = textarea.hidden;
            textarea.hidden = !editing;
            list.hidden = editing;
            $("#toggleEditSpecsBtn").textContent = editing ? "Ver tópicos" : "Editar ficha";
            if (!editing) renderSpecBullets(textarea.value);
        });
        $("#prodBarcode").addEventListener("input", updateSheetBarcodePreview);
        $("#prodFullDesc").addEventListener("input", (e) => renderSpecBullets(e.target.value));

        $("#btnProductImages").addEventListener("click", () => {
            const prod = getSelectedProduct();
            const currentImg = prod?.imagemUrl || "img/logo.png";
            openUtilityModal(
                "Imagens do Produto",
                '<img id="modalImgPreviewEl" src="' + escapeHtml(currentImg) + '" alt="Prévia do produto" class="preview-prod-img" onerror="this.src=\'img/logo.png\'">' +
                '<div class="ops-field">' +
                    '<label for="modalImgFile">Enviar imagem do computador</label>' +
                    '<input type="file" id="modalImgFile" accept="image/*">' +
                "</div>" +
                '<div class="ops-field">' +
                    '<label for="modalImgUrl">Ou informe URL / caminho</label>' +
                    '<input type="text" id="modalImgUrl" value="' + escapeHtml(currentImg) + '" placeholder="https://...">' +
                "</div>",
                () => {
                    const url = $("#modalImgUrl").value.trim() || "img/logo.png";
                    if (prod) {
                        prod.imagemUrl = url;
                        saveState();
                    }
                    closeUtilityModal();
                    showToast("Imagem do produto atualizada.");
                }
            );
            const fileInput = $("#modalImgFile");
            if (fileInput) {
                fileInput.addEventListener("change", () => {
                    const file = fileInput.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                        const dataUrl = String(reader.result || "");
                        $("#modalImgUrl").value = dataUrl;
                        $("#modalImgPreviewEl").src = dataUrl;
                    };
                    reader.readAsDataURL(file);
                });
            }
        });

        // Cards de KPI clicáveis no Dashboard
        $("#kpiCardStock").addEventListener("click", () => {
            if (isManagerRole()) {
                activeCadMode = "feitos";
                navigateTo("cadastros");
            } else {
                navigateTo("separacao");
            }
        });
        $("#kpiCardLow").addEventListener("click", () => {
            if (canAccessModule("cadastros")) {
                activeCadMode = "estoque";
                navigateTo("cadastros");
            }
        });
        $("#kpiCardValue").addEventListener("click", () => {
            navigateTo(canAccessModule("vendas") ? "vendas" : "separacao");
        });

        // Modal de Exclusão de Produto (Página 6)
        $("#confirmDeleteProductBtn").addEventListener("click", confirmDeleteSelectedProduct);
        $("#cancelDeleteProductBtn").addEventListener("click", () => {
            $("#deleteProductModal").hidden = true;
        });
        $("#closeDeleteModalX").addEventListener("click", () => {
            $("#deleteProductModal").hidden = true;
        });

        // Sub-tela Dados da Nota (Páginas 11 a 17)
        $("#btnBackFromNota").addEventListener("click", renderSeparacao);
        $("#btnPrintRomaneio").addEventListener("click", () => {
            const order = state.orders.find((o) => o.id === selectedOrderId);
            if (!order) return;
            const rowsHtml = order.items
                .map(
                    (it) =>
                        "<tr><td>" + escapeHtml(it.sku) + "</td><td>" + escapeHtml(it.produto) + "</td><td>" + Number(it.quantidade) + " Un</td><td>" + (it.conferido ? "Sim" : "Pendente") + "</td></tr>"
                )
                .join("");
            $("#printSheetArea").innerHTML =
                '<div class="print-doc-box">' +
                    '<div class="print-doc-header">' +
                        "<div><h1>StockControl — Romaneio de Separação</h1><p>Destinatário: " + escapeHtml(order.destinatario) + "</p></div>" +
                        "<div><strong>Nota #" + escapeHtml(order.numeroNota) + "</strong><p>Emissão: " + escapeHtml(order.dataEmissao) + "</p></div>" +
                    "</div>" +
                    "<p><strong>Pedido:</strong> " + escapeHtml(order.numeroPedido) + " &bull; <strong>Transportadora:</strong> " + escapeHtml(order.transportadora) + " &bull; <strong>Volumes:</strong> " + Number(order.volumes || 1) + "</p>" +
                    '<table class="print-doc-table"><thead><tr><th>SKU</th><th>Produto</th><th>Qtd.</th><th>Conferido</th></tr></thead><tbody>' + rowsHtml + "</tbody></table>" +
                    '<div style="margin-top:18px;">' + generateBarcodeSvg(order.numeroNota + order.numeroPedido) + "</div>" +
                "</div>";
            window.print();
        });
        $("#notaScanInput").addEventListener("keydown", (e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            const code = e.target.value.trim().toLowerCase();
            if (!code) return;
            const order = state.orders.find((o) => o.id === selectedOrderId);
            if (!order) return;
            const matchedItem = order.items.find((it) => {
                const prod = state.products.find((p) => p.sku === it.sku);
                return (
                    it.sku.toLowerCase() === code ||
                    (prod && prod.codBarras.toLowerCase() === code) ||
                    (prod && prod.codBarrasAlt && prod.codBarrasAlt.toLowerCase() === code)
                );
            });
            if (!matchedItem) {
                showToast("SKU ou código de barras não pertence a esta nota.");
                return;
            }
            matchedItem.conferido = true;
            e.target.value = "";
            saveState();
            renderOrderDetail();
            showToast("Item " + matchedItem.sku + " conferido na bipagem!");
        });
        $("#btnSaveNotaObs").addEventListener("click", () => {
            const order = state.orders.find((o) => o.id === selectedOrderId);
            if (!order) return;
            order.observacao = $("#notaObsInput").value.trim();
            saveState();
            showToast("Observação logística salva na nota.");
        });
        $("#confirmVolumesBtn").addEventListener("click", confirmUpdateVolumes);
        $("#notaVolumesInput").addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                confirmUpdateVolumes();
            }
        });
        $("#confirmRemoveItemBtn").addEventListener("click", confirmRemoveItemFromSeparation);

        // Formulários operacionais (Vendas & Suporte)
        $("#saleProductSelect").addEventListener("change", updateSaleTotalPreview);
        $("#saleQty").addEventListener("input", updateSaleTotalPreview);
        $("#newSaleForm").addEventListener("submit", handleNewSaleSubmit);
        $("#supportStatusFilter").addEventListener("change", renderSuporte);
        $("#supportForm").addEventListener("submit", handleSupportSubmit);

        // Configurações (Páginas 18 a 25)
        $("#themeSwitchBtn").addEventListener("click", () => {
            applyTheme(state.theme === "dark" ? "light" : "dark");
        });

        $("#btnChangeOwnName").addEventListener("click", () => {
            if (!state.currentUser) return;
            openUtilityModal(
                "Alterar meu nome",
                `<div class="ops-field">
                    <label for="editProfileName">Novo nome de exibição</label>
                    <input type="text" id="editProfileName" value="${escapeHtml(state.currentUser.nome)}" required>
                </div>`,
                () => {
                    const novoNome = $("#editProfileName").value.trim();
                    if (!novoNome) return;
                    state.currentUser.nome = novoNome;
                    const usr = state.users.find((u) => u.id === state.currentUser.id);
                    if (usr) usr.nome = novoNome;
                    saveState();
                    syncAuthUI();
                    renderConfigHome();
                    closeUtilityModal();
                    showToast("Nome atualizado com sucesso.");
                }
            );
        });

        $("#btnChangeOwnPass").addEventListener("click", () => {
            if (!state.currentUser) return;
            openUtilityModal(
                "Alterar minha senha",
                `<div class="ops-field">
                    <label for="editProfilePass">Nova senha</label>
                    <input type="password" id="editProfilePass" placeholder="Digite a nova senha" required>
                </div>`,
                () => {
                    const novaSenha = $("#editProfilePass").value.trim();
                    if (novaSenha.length < 3) {
                        showToast("A senha deve ter pelo menos 3 caracteres.");
                        return;
                    }
                    const usr = state.users.find((u) => u.id === state.currentUser.id);
                    if (usr) usr.senha = novaSenha;
                    saveState();
                    closeUtilityModal();
                    showToast("Senha atualizada com sucesso.");
                }
            );
        });

        // Gerenciar Usuários (Páginas 19 a 21)
        $("#userFilterInput").addEventListener("input", (e) => renderUsersAdminTable(e.target.value));
        $("#historyFilterInput").addEventListener("input", (e) => renderActivityHistory(e.target.value));
        $("#usersAdminTableBody").addEventListener("change", (e) => {
            const roleSel = e.target.closest("[data-edit-user-role]");
            if (!roleSel) return;
            const usr = state.users.find((u) => u.id === roleSel.dataset.editUserRole);
            if (!usr) return;
            usr.cargo = roleSel.value;
            if (state.currentUser && state.currentUser.id === usr.id) {
                state.currentUser.cargo = usr.cargo;
                syncAuthUI();
            }
            saveState();
            showToast("Cargo de " + usr.nome + " alterado para " + usr.cargo + ".");
        });
        $("#btnGoAddUser").addEventListener("click", () => openConfigSubView("userAdd"));
        $("#btnAskDeleteUser").addEventListener("click", askDeleteSelectedUsers);
        $("#confirmDeleteUsersBtn").addEventListener("click", confirmDeleteUsers);
        $("#btnTriggerAddUser").addEventListener("click", validateAndAskAddUser);
        $("#newUserPhone").addEventListener("input", (e) => {
            e.target.value = formatPhoneBR(e.target.value);
        });
        $("#newUserPass").addEventListener("input", (e) => updatePasswordMeter(e.target.value));
        $("#addUserForm").addEventListener("submit", (e) => {
            e.preventDefault();
            validateAndAskAddUser();
        });
        $("#confirmAddUserBtn").addEventListener("click", confirmAddUser);

        // Backup JSON e Restauração Padrão
        $("#btnExportBackupJson").addEventListener("click", () => {
            const payload = JSON.stringify(state, null, 2);
            const blob = new Blob([payload], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "stockcontrol-backup.json";
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            showToast("Backup JSON exportado com sucesso.");
        });

        $("#inputImportBackupJson").addEventListener("change", (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const imported = JSON.parse(String(reader.result || "{}"));
                    if (!Array.isArray(imported.products) || !Array.isArray(imported.users)) {
                        showToast("Arquivo de backup inválido.");
                        return;
                    }
                    state = { ...createInitialState(), ...imported, currentUser: state.currentUser };
                    saveState();
                    applyTheme(state.theme);
                    showToast("Backup importado com sucesso!");
                } catch {
                    showToast("Erro ao ler o arquivo JSON.");
                }
            };
            reader.readAsText(file);
            e.target.value = "";
        });

        $("#btnResetFactoryData").addEventListener("click", () => {
            const logged = state.currentUser;
            state = createInitialState();
            state.currentUser = logged;
            saveState();
            applyTheme(state.theme);
            renderConfigHome();
            showToast("Dados restaurados para o padrão inicial.");
        });

        // Gerenciar Categorias (Páginas 23 a 25)
        $("#btnGoAddCategory").addEventListener("click", () => openConfigSubView("categoryAdd"));
        $("#btnAskDeleteCategory").addEventListener("click", askDeleteSelectedCategories);
        $("#confirmDeleteCatsBtn").addEventListener("click", confirmDeleteCategories);
        $("#btnTriggerAddCategories").addEventListener("click", askAddBatchCategories);
        $("#confirmAddCatsBtn").addEventListener("click", confirmAddBatchCategories);

        // Marca automaticamente o checkbox quando o usuário digita uma categoria nova (Página 25)
        $$(".batch-cat-input").forEach((inp, idx) => {
            inp.addEventListener("input", () => {
                const chk = $$(".batch-cat-check")[idx];
                if (chk && inp.value.trim()) chk.checked = true;
            });
            inp.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    askAddBatchCategories();
                }
            });
        });

        // Modal utilitário
        $("#openCmdPaletteBtn").addEventListener("click", openCmdPalette);
        $("#closeCmdPaletteBtn").addEventListener("click", closeCmdPalette);
        $("#cmdPaletteInput").addEventListener("input", (e) => renderCmdPalette(e.target.value));
        $("#cmdPaletteInput").addEventListener("keydown", (e) => {
            if (!cmdCurrentItems.length) return;
            if (e.key === "ArrowDown") {
                e.preventDefault();
                cmdActiveIndex = (cmdActiveIndex + 1) % cmdCurrentItems.length;
                $$("#cmdPaletteList .cmd-palette-item").forEach((b, i) => b.classList.toggle("active", i === cmdActiveIndex));
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                cmdActiveIndex = (cmdActiveIndex - 1 + cmdCurrentItems.length) % cmdCurrentItems.length;
                $$("#cmdPaletteList .cmd-palette-item").forEach((b, i) => b.classList.toggle("active", i === cmdActiveIndex));
            } else if (e.key === "Enter") {
                e.preventDefault();
                const chosen = cmdCurrentItems[cmdActiveIndex];
                closeCmdPalette();
                if (chosen) chosen.run();
            }
        });
        $("#closeUtilityModalBtn").addEventListener("click", closeUtilityModal);
        $("#utilityModalForm").addEventListener("submit", (e) => {
            e.preventDefault();
            if (typeof utilityModalHandler === "function") utilityModalHandler();
        });

        // Suporte a navegação por teclado Enter/Espaço nos cards interativos
        document.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                const ordRow = e.target.closest?.("[data-open-order]");
                if (ordRow && e.target === ordRow) {
                    e.preventDefault();
                    openOrderDetail(ordRow.dataset.openOrder);
                    return;
                }
                const prodCard = e.target.closest?.("[data-select-prod]");
                if (prodCard && e.target === prodCard) {
                    e.preventDefault();
                    selectedProductId = prodCard.dataset.selectProd;
                    activeCadMode = "form";
                    renderCadastros();
                    return;
                }
            }
        });

        // Atalhos globais (Ctrl+K, Alt+1..6 e ESC)
        document.addEventListener("keydown", (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                if ($("#cmdPaletteModal")?.hidden) openCmdPalette();
                else closeCmdPalette();
                return;
            }
            if (e.altKey && state.currentUser) {
                const map = { "1": "dashboard", "2": "vendas", "3": "cadastros", "4": "separacao", "5": "expedicao", "6": "configuracoes" };
                if (map[e.key]) {
                    e.preventDefault();
                    navigateTo(map[e.key]);
                    return;
                }
            }
            if (e.key === "Escape") {
                closeAllTransientOverlays();
                $("#deleteProductModal").hidden = true;
                closeUtilityModal();
                closeCmdPalette();
                $("#sidebar").classList.remove("mobile-open");
            }
        });
    }

    /* ======================================================================
       14. INICIALIZAÇÃO DO SISTEMA
       ====================================================================== */
    function bindVisualScrollRails() {
        $$(".with-rail").forEach((box) => {
            const scrollArea = $(".cfg-table-scroll", box);
            const thumb = $(".visual-scroll-thumb", box);
            const rail = $(".visual-scroll-rail", box);
            if (!scrollArea || !thumb || !rail) return;
            scrollArea.addEventListener("scroll", () => {
                const maxScroll = Math.max(1, scrollArea.scrollHeight - scrollArea.clientHeight);
                const maxTravel = Math.max(0, rail.clientHeight - thumb.clientHeight);
                const ratio = Math.min(1, Math.max(0, scrollArea.scrollTop / maxScroll));
                thumb.style.transform = "translateY(" + Math.round(ratio * maxTravel) + "px)";
            });
        });
    }

    function init() {
        applyTheme(state.theme);
        bindVisualScrollRails();
        bindEvents();
        syncAuthUI();

        // Splash suave de boas-vindas (Página 1)
        const splash = $("#splashScreen");
        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        setTimeout(() => {
            splash.classList.add("fade-out");
            setTimeout(() => {
                splash.hidden = true;
            }, 460);
        }, prefersReduced ? 60 : 520);
    }

    document.addEventListener("DOMContentLoaded", init);
})();
