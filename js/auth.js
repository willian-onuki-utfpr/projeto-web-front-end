function obterUsuarios() {
    return JSON.parse(
        localStorage.getItem(CHAVE_USUARIOS)
    ) || [];
}

function buscarUsuario(email) {
    return obterUsuarios().find(
        u => u.email === email
    ) || null;
}

function salvarUsuario(nome, email, senha) {
    const usuarios = obterUsuarios();
    usuarios.push({ nome, email, senha });
    localStorage.setItem(
        CHAVE_USUARIOS,
        JSON.stringify(usuarios)
    );
}

function autenticar(email, senha) {
    const usuario = buscarUsuario(email);
    if (!usuario || usuario.senha !== senha) {
        return false;
    }
    localStorage.setItem(
        CHAVE_SESSAO,
        JSON.stringify({
            nome: usuario.nome,
            email: usuario.email
        })
    );
    return true;
}

function encerrarSessao() {
    localStorage.removeItem(CHAVE_SESSAO);
    window.location.href = "login.html";
}

function obterSessao() {
    const sessao = localStorage.getItem(CHAVE_SESSAO);
    return sessao ? JSON.parse(sessao) : null;
}

function redirecionarSeAutenticado() {
    if (obterSessao()) {
        window.location.href = "index.html";
    }
}

function atualizarSessaoLoja(lojaId) {
    const sessao = obterSessao();
    if (!sessao) return;
    sessao.lojaId = lojaId;
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
}
