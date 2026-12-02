function formatarMoeda(valor) {
    return 'R$ ' + (Number(valor) || 0).toFixed(2).replace('.', ',');
}

function validarEmail(email) {
    let t = String(email).trim();
    return t.includes('@') && t.includes('.') && t.length >= 5;
}

function obterDataHoraAtual() {
    let d = new Date();
    return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function converterDataBR(dataIso) {
    return dataIso && dataIso.includes('-') ? dataIso.split('-').reverse().join('/') : (dataIso || '');
}

function gerarId(prefixo) {
    return prefixo + '_' + Date.now();
}
