// Funções simples de apoio do projeto

function formatarMoeda(valor) {
    let numero = Number(valor) || 0;
    return 'R$ ' + numero.toFixed(2).replace('.', ',');
}

function validarEmail(email) {
    let texto = String(email).trim();
    return texto.includes('@') && texto.includes('.') && texto.length >= 5;
}

function obterDataHoraAtual() {
    let agora = new Date();
    let data = agora.toLocaleDateString('pt-BR');
    let hora = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return data + ' ' + hora;
}

function converterDataBR(dataIso) {
    if (!dataIso || !dataIso.includes('-')) {
        return dataIso || '';
    }
    let partes = dataIso.split('-');
    return partes[2] + '/' + partes[1] + '/' + partes[0];
}

function gerarId(prefixo) {
    return prefixo + '_' + Date.now();
}
