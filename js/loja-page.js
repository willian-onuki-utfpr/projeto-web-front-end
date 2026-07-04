let lojaAtual      = null;
let eProprietario  = false;
let produtoEmEdicao = null;

document.addEventListener("DOMContentLoaded", () => {

    inicializarStorage();

    const params  = new URLSearchParams(window.location.search);
    const lojaId  = params.get("id");

    if (!lojaId) {
        window.location.href = "index.html";
        return;
    }

    lojaAtual = obterLojaPorId(lojaId);

    if (!lojaAtual) {
        window.location.href = "index.html";
        return;
    }

    const sessao  = obterSessao();
    eProprietario = !!(
        sessao &&
        sessao.email &&
        sessao.email === lojaAtual.email
    );

    document.title = lojaAtual.nome + " - Comércio Local";

    renderizarDetalhesLoja();
    renderizarProdutos();
    configurarFormularioProduto();

    if (eProprietario) {
        const btn = document.getElementById("btn-novo-produto");
        if (btn) {
            btn.hidden = false;
            btn.addEventListener("click", () => abrirFormulario(null));
        }
    }

});

// ── DETALHES DA LOJA ──────────────────────────────────────────

function renderizarDetalhesLoja() {

    const secao = document.getElementById("loja-detalhes");
    if (!secao || !lojaAtual) return;

    if (lojaAtual.imagem) {
        const img = document.createElement("img");
        img.src = lojaAtual.imagem;
        img.alt = lojaAtual.nome;
        img.classList.add("loja-detalhe-imagem");
        secao.appendChild(img);
    }

    const info = document.createElement("div");
    info.classList.add("loja-detalhe-info");

    const h1 = document.createElement("h1");
    h1.textContent = lojaAtual.nome;
    info.appendChild(h1);

    if (lojaAtual.categoria) {
        const cat = document.createElement("p");
        cat.classList.add("loja-detalhe-categoria");
        cat.textContent = lojaAtual.categoria;
        info.appendChild(cat);
    }

    if (lojaAtual.descricao) {
        const desc = document.createElement("p");
        desc.textContent = lojaAtual.descricao;
        info.appendChild(desc);
    }

    if (lojaAtual.telefone) {
        const tel = document.createElement("p");
        tel.textContent = "Telefone: " + lojaAtual.telefone;
        info.appendChild(tel);
    }

    if (eProprietario) {
        const linkEditar = document.createElement("a");
        linkEditar.href = "cadastro.html?modo=editar";
        linkEditar.textContent = "Editar informações da loja";
        linkEditar.classList.add("btn-acao");
        linkEditar.style.display = "inline-block";
        linkEditar.style.marginTop = "12px";
        info.appendChild(linkEditar);
    }

    const href = sanitizarUrl(lojaAtual.redeSocial);
    if (href !== "#") {
        const aRede = document.createElement("a");
        aRede.href = href;
        aRede.target = "_blank";
        aRede.rel = "noopener noreferrer";
        aRede.textContent = lojaAtual.textoRedeSocial || "Rede social";
        aRede.classList.add("botao");
        aRede.style.display = "inline-block";
        aRede.style.marginTop = "12px";
        info.appendChild(aRede);
    }

    secao.appendChild(info);
}

// ── PRODUTOS ──────────────────────────────────────────────────

function renderizarProdutos() {

    const container = document.getElementById("container-produtos");
    if (!container) return;

    container.innerHTML = "";

    const produtos = obterProdutosDaLoja(lojaAtual.id);

    if (produtos.length === 0) {
        const p = document.createElement("p");
        p.textContent = "Nenhum produto cadastrado ainda.";
        p.classList.add("sem-produtos");
        container.appendChild(p);
        return;
    }

    produtos.forEach(produto => {
        container.appendChild(criarCardProduto(produto));
    });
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

    if (produto.descricao) {
        const desc = document.createElement("p");
        desc.textContent = produto.descricao;
        body.appendChild(desc);
    }

    const preco = document.createElement("p");
    preco.classList.add("produto-preco");
    preco.textContent = "R$ " + Number(produto.preco)
        .toFixed(2)
        .replace(".", ",");
    body.appendChild(preco);

    if (eProprietario) {
        const acoes = document.createElement("div");
        acoes.classList.add("card-produto-acoes");

        const btnEditar = document.createElement("button");
        btnEditar.textContent = "Editar";
        btnEditar.classList.add("btn-acao");
        btnEditar.addEventListener("click", () => abrirFormulario(produto));
        acoes.appendChild(btnEditar);

        const btnExcluir = document.createElement("button");
        btnExcluir.textContent = "Excluir";
        btnExcluir.classList.add("btn-acao", "btn-perigo");
        btnExcluir.addEventListener("click", () => confirmarExclusao(produto.id));
        acoes.appendChild(btnExcluir);

        body.appendChild(acoes);
    }

    div.appendChild(body);
    return div;
}

// ── FORMULÁRIO DE PRODUTO ─────────────────────────────────────

function configurarFormularioProduto() {

    const form      = document.getElementById("form-produto");
    const mensagem  = document.getElementById("mensagem-produto");
    const inputImg  = document.getElementById("produto-imagem");
    const btnCancel = document.getElementById("btn-cancelar-produto");

    if (inputImg) {
        inputImg.addEventListener("change", () => {
            atualizarPreview(
                inputImg,
                "preview-produto",
                (erro) => exibirMensagem(mensagem, erro, "erro")
            );
        });
    }

    if (btnCancel) {
        btnCancel.addEventListener("click", fecharFormulario);
    }

    if (!form) return;

    form.addEventListener("submit", (evento) => {

        evento.preventDefault();
        ocultarMensagem(mensagem);

        const nome     = document.getElementById("produto-nome").value.trim();
        const descricao = document.getElementById("produto-descricao").value.trim();
        const precoStr = document.getElementById("produto-preco").value;
        const preco    = parseFloat(precoStr);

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

                    const existente = obterProdutoPorId(produtoEmEdicao);
                    const imagemFinal = base64 || (existente ? existente.imagem : "");
                    atualizarProduto(produtoEmEdicao, {
                        nome, descricao, preco, imagem: imagemFinal
                    });
                    exibirMensagem(mensagem, "Produto atualizado com sucesso!", "sucesso");

                } else {

                    adicionarProduto({
                        id:       Date.now().toString(),
                        lojaId:   lojaAtual.id,
                        nome,
                        descricao,
                        preco,
                        imagem:   base64 || ""
                    });
                    exibirMensagem(mensagem, "Produto cadastrado com sucesso!", "sucesso");

                }

                renderizarProdutos();

                setTimeout(() => {
                    fecharFormulario();
                }, 1200);

            },
            (erro) => exibirMensagem(mensagem, erro, "erro")
        );

    });
}

function abrirFormulario(produto) {

    produtoEmEdicao = produto ? produto.id : null;

    const titulo = document.getElementById("form-produto-titulo");
    const form   = document.getElementById("form-produto");
    const preview = document.getElementById("preview-produto");

    form.reset();
    if (preview) preview.hidden = true;

    if (produto) {
        if (titulo) titulo.textContent = "Editar produto";
        document.getElementById("produto-nome").value      = produto.nome      || "";
        document.getElementById("produto-descricao").value = produto.descricao || "";
        document.getElementById("produto-preco").value     = produto.preco     || "";
        if (produto.imagem && preview) {
            preview.src    = produto.imagem;
            preview.hidden = false;
        }
    } else {
        if (titulo) titulo.textContent = "Cadastrar produto";
    }

    const wrapper = document.getElementById("form-produto-wrapper");
    if (wrapper) {
        wrapper.hidden = false;
        wrapper.scrollIntoView({ behavior: "smooth", block: "start" });
    }
}

function fecharFormulario() {
    produtoEmEdicao = null;
    const wrapper = document.getElementById("form-produto-wrapper");
    if (wrapper) wrapper.hidden = true;
    const form = document.getElementById("form-produto");
    if (form) form.reset();
    const preview = document.getElementById("preview-produto");
    if (preview) preview.hidden = true;
    ocultarMensagem(document.getElementById("mensagem-produto"));
}

function confirmarExclusao(produtoId) {
    if (!confirm("Deseja excluir este produto?")) return;
    excluirProduto(produtoId);
    renderizarProdutos();
}
