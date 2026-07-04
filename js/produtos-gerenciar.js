let lojaGerenciar   = null;
let produtoEmEdicao = null;
let termoPesquisa   = "";

document.addEventListener("DOMContentLoaded", () => {

    inicializarStorage();

    const sessao = obterSessao();
    if (!sessao) {
        window.location.href = "login.html";
        return;
    }

    document.getElementById("btn-sair")
        ?.addEventListener("click", encerrarSessao);

    lojaGerenciar = obterLojaDoUsuario();

    if (!lojaGerenciar) {
        mostrarAvisoSemLoja();
        return;
    }

    configurarPesquisa();
    configurarModal();

    document.getElementById("btn-novo-produto")
        ?.addEventListener("click", () => abrirModal(null));

    renderizarProdutos();

});

// ── SEM LOJA VINCULADA ─────────────────────────────────────────

function mostrarAvisoSemLoja() {

    const btnNovo = document.getElementById("btn-novo-produto");
    if (btnNovo) btnNovo.hidden = true;

    const container = document.getElementById("container-produtos");
    if (!container) return;

    const p = document.createElement("p");
    p.textContent = "Você ainda não tem uma loja cadastrada. Cadastre sua loja primeiro.";
    p.classList.add("sem-produtos");
    container.appendChild(p);

    const link = document.createElement("a");
    link.href            = "cadastro.html?modo=editar";
    link.textContent     = "Cadastrar minha loja";
    link.classList.add("botao");
    link.style.display   = "inline-block";
    link.style.marginTop = "16px";
    container.appendChild(link);
}

// ── PESQUISA ──────────────────────────────────────────────────

function configurarPesquisa() {
    document.getElementById("pesquisa-produto")
        ?.addEventListener("input", (e) => {
            termoPesquisa = e.target.value.trim().toLowerCase();
            renderizarProdutos();
        });
}

// ── LISTAGEM ──────────────────────────────────────────────────

function renderizarProdutos() {

    const container = document.getElementById("container-produtos");
    if (!container || !lojaGerenciar) return;

    container.innerHTML = "";

    let produtos = obterProdutosDaLoja(lojaGerenciar.id);

    if (termoPesquisa) {
        produtos = produtos.filter(
            p => p.nome.toLowerCase().includes(termoPesquisa)
        );
    }

    if (produtos.length === 0) {
        const p = document.createElement("p");
        p.textContent = termoPesquisa
            ? `Nenhum produto encontrado para "${termoPesquisa}".`
            : "Nenhum produto cadastrado ainda.";
        p.classList.add("sem-produtos");
        container.appendChild(p);
        return;
    }

    produtos.forEach(produto => container.appendChild(criarCardProduto(produto)));
}

function criarCardProduto(produto) {

    const div = document.createElement("div");
    div.classList.add("card-produto");

    if (produto.imagem) {
        const img = document.createElement("img");
        img.src = produto.imagem;
        img.alt = produto.nome;
        div.appendChild(img);
    } else {
        const placeholder = document.createElement("div");
        placeholder.classList.add("produto-sem-imagem");
        placeholder.innerHTML = '<i class="fa-solid fa-image"></i>';
        div.appendChild(placeholder);
    }

    const body = document.createElement("div");
    body.classList.add("card-produto-body");

    const h3 = document.createElement("h3");
    h3.textContent = produto.nome;
    body.appendChild(h3);

    const preco = document.createElement("p");
    preco.classList.add("produto-preco");
    preco.textContent = "R$ " + Number(produto.preco).toFixed(2).replace(".", ",");
    body.appendChild(preco);

    const acoes = document.createElement("div");
    acoes.classList.add("card-produto-acoes");

    const btnEditar = document.createElement("button");
    btnEditar.textContent = "Editar";
    btnEditar.classList.add("btn-acao");
    btnEditar.addEventListener("click", () => abrirModal(produto));
    acoes.appendChild(btnEditar);

    const btnExcluir = document.createElement("button");
    btnExcluir.textContent = "Excluir";
    btnExcluir.classList.add("btn-acao", "btn-perigo");
    btnExcluir.addEventListener("click", () => confirmarExclusao(produto.id));
    acoes.appendChild(btnExcluir);

    body.appendChild(acoes);
    div.appendChild(body);
    return div;
}

// ── MODAL ─────────────────────────────────────────────────────

function configurarModal() {

    const overlay  = document.getElementById("modal-produto");
    const form     = document.getElementById("form-produto");
    const mensagem = document.getElementById("mensagem-produto");

    document.getElementById("modal-fechar")
        ?.addEventListener("click", fecharModal);

    document.getElementById("btn-cancelar-produto")
        ?.addEventListener("click", fecharModal);

    overlay?.addEventListener("click", (e) => {
        if (e.target === overlay) fecharModal();
    });

    document.getElementById("produto-imagem")
        ?.addEventListener("change", () => {
            atualizarPreview(
                document.getElementById("produto-imagem"),
                "preview-imagem-produto",
                (erro) => exibirMensagem(mensagem, erro, "erro")
            );
        });

    if (!form) return;

    form.addEventListener("submit", (evento) => {

        evento.preventDefault();
        ocultarMensagem(mensagem);

        const nome     = document.getElementById("produto-nome").value.trim();
        const preco    = parseFloat(document.getElementById("produto-preco").value);
        const inputImg = document.getElementById("produto-imagem");

        if (!nome) {
            exibirMensagem(mensagem, "Informe o nome do produto.", "erro");
            return;
        }

        if (isNaN(preco) || preco < 0) {
            exibirMensagem(mensagem, "Informe um preço válido.", "erro");
            return;
        }

        lerImagem(
            inputImg,
            (base64) => {
                if (produtoEmEdicao) {
                    const atual = obterProdutoPorId(produtoEmEdicao);
                    const imagemFinal = base64 || (atual ? atual.imagem : "") || "";
                    atualizarProduto(produtoEmEdicao, { nome, preco, imagem: imagemFinal });
                    exibirMensagem(mensagem, "Produto atualizado com sucesso!", "sucesso");
                } else {
                    adicionarProduto({
                        id:     Date.now().toString(),
                        lojaId: lojaGerenciar.id,
                        nome,
                        preco,
                        imagem: base64 || ""
                    });
                    exibirMensagem(mensagem, "Produto cadastrado com sucesso!", "sucesso");
                }
                renderizarProdutos();
                setTimeout(fecharModal, 1200);
            },
            (erro) => exibirMensagem(mensagem, erro, "erro")
        );
    });
}

function abrirModal(produto) {

    produtoEmEdicao = produto ? produto.id : null;

    const titulo   = document.getElementById("modal-produto-titulo");
    const form     = document.getElementById("form-produto");
    const mensagem = document.getElementById("mensagem-produto");

    form.reset();
    ocultarMensagem(mensagem);

    const preview = document.getElementById("preview-imagem-produto");

    if (produto) {
        if (titulo) titulo.textContent = "Editar produto";
        document.getElementById("produto-nome").value  = produto.nome  || "";
        document.getElementById("produto-preco").value = produto.preco || "";
        if (preview) {
            if (produto.imagem) {
                preview.src    = produto.imagem;
                preview.hidden = false;
            } else {
                preview.src    = "";
                preview.hidden = true;
            }
        }
    } else {
        if (titulo) titulo.textContent = "Cadastrar produto";
        if (preview) { preview.src = ""; preview.hidden = true; }
    }

    document.getElementById("modal-produto").hidden = false;
    document.getElementById("produto-nome").focus();
}

function fecharModal() {
    produtoEmEdicao = null;
    document.getElementById("modal-produto").hidden = true;
    document.getElementById("form-produto").reset();
    ocultarMensagem(document.getElementById("mensagem-produto"));
    const preview = document.getElementById("preview-imagem-produto");
    if (preview) { preview.src = ""; preview.hidden = true; }
}

// ── EXCLUSÃO ──────────────────────────────────────────────────

function confirmarExclusao(produtoId) {
    if (!confirm("Deseja excluir este produto?")) return;
    excluirProduto(produtoId);
    renderizarProdutos();
}
