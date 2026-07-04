function obterProdutos() {
    return JSON.parse(
        localStorage.getItem(CHAVE_PRODUTOS)
    ) || [];
}

function obterProdutosDaLoja(lojaId) {
    return obterProdutos().filter(
        p => p.lojaId === lojaId
    );
}

function obterProdutoPorId(id) {
    return obterProdutos().find(p => p.id === id) || null;
}

function adicionarProduto(produto) {
    const produtos = obterProdutos();
    produtos.push(produto);
    localStorage.setItem(
        CHAVE_PRODUTOS,
        JSON.stringify(produtos)
    );
}

function atualizarProduto(id, dadosAtualizados) {
    const produtos = obterProdutos();
    const index = produtos.findIndex(p => p.id === id);
    if (index === -1) return;
    produtos[index] = { ...produtos[index], ...dadosAtualizados };
    localStorage.setItem(
        CHAVE_PRODUTOS,
        JSON.stringify(produtos)
    );
}

function excluirProduto(id) {
    const produtos = obterProdutos().filter(p => p.id !== id);
    localStorage.setItem(
        CHAVE_PRODUTOS,
        JSON.stringify(produtos)
    );
}
