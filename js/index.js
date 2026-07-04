document.addEventListener("DOMContentLoaded", () => {

    inicializarStorage();
    sincronizarLojaComSessao();
    renderizarCarrossel();
    atualizarNavAutenticacao();
    atualizarBotaoBanner();

});

// Garante que a sessão tenha o lojaId após login (importante para dados legados)
function sincronizarLojaComSessao() {
    const sessao = obterSessao();
    if (!sessao || sessao.lojaId) return;
    const loja = obterLojaPorEmail(sessao.email);
    if (loja) atualizarSessaoLoja(loja.id);
}

function atualizarNavAutenticacao() {

    const nav = document.querySelector("nav ul");
    if (!nav) return;

    const sessao = obterSessao();

    if (sessao) {

        const liProdutos = document.createElement("li");
        const aProdutos  = document.createElement("a");
        aProdutos.href        = "produtos-gerenciar.html";
        aProdutos.textContent = "Produtos";
        liProdutos.appendChild(aProdutos);
        nav.appendChild(liProdutos);

        nav.appendChild(criarDropdownConta());

    } else {

        const liCadastro = document.createElement("li");
        const aCadastro  = document.createElement("a");
        aCadastro.href        = "cadastro.html";
        aCadastro.textContent = "Cadastro";
        liCadastro.appendChild(aCadastro);
        nav.appendChild(liCadastro);

        const liLogin = document.createElement("li");
        const aLogin  = document.createElement("a");
        aLogin.href        = "login.html";
        aLogin.textContent = "Login";
        liLogin.appendChild(aLogin);
        nav.appendChild(liLogin);

    }
}

function criarDropdownConta() {

    const li = document.createElement("li");
    li.classList.add("nav-dropdown");

    const btnToggle = document.createElement("button");
    btnToggle.textContent = "Minha conta ▾";
    btnToggle.classList.add("nav-dropdown-toggle");
    btnToggle.setAttribute("aria-expanded", "false");
    btnToggle.setAttribute("aria-haspopup", "true");

    const ul = document.createElement("ul");
    ul.classList.add("nav-dropdown-menu");
    ul.setAttribute("role", "menu");

    const liEditar = document.createElement("li");
    liEditar.setAttribute("role", "menuitem");
    const aEditar = document.createElement("a");
    aEditar.href        = "cadastro.html?modo=editar";
    aEditar.textContent = "Editar minha loja";
    liEditar.appendChild(aEditar);
    ul.appendChild(liEditar);

    const liSair = document.createElement("li");
    liSair.setAttribute("role", "menuitem");
    const btnSair = document.createElement("button");
    btnSair.textContent = "Sair";
    btnSair.classList.add("dropdown-btn-sair");
    btnSair.addEventListener("click", encerrarSessao);
    liSair.appendChild(btnSair);
    ul.appendChild(liSair);

    btnToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        const aberto = ul.classList.toggle("aberto");
        btnToggle.setAttribute("aria-expanded", String(aberto));
    });

    document.addEventListener("click", () => {
        ul.classList.remove("aberto");
        btnToggle.setAttribute("aria-expanded", "false");
    });

    li.appendChild(btnToggle);
    li.appendChild(ul);
    return li;
}

function renderizarCarrossel() {

    const trilha  = document.getElementById("carrossel-trilha");
    const btnPrev = document.querySelector(".carrossel-prev");
    const btnNext = document.querySelector(".carrossel-next");

    if (!trilha) return;

    trilha.innerHTML = "";

    const sessao = obterSessao();
    const lojas  = obterLojas().filter(loja => {
        if (!sessao) return true;
        if (sessao.lojaId && loja.id === sessao.lojaId) return false;
        if (sessao.email  && loja.email === sessao.email) return false;
        return true;
    });

    if (lojas.length === 0) {
        const p = document.createElement("p");
        p.textContent = "Nenhuma loja disponível no momento.";
        p.style.padding = "20px 0";
        trilha.appendChild(p);
        if (btnNext) btnNext.hidden = true;
        return;
    }

    lojas.forEach(loja => {
        const card = criarCardLoja(loja);
        card.setAttribute("role", "listitem");
        trilha.appendChild(card);
    });

    function atualizarBotoes() {
        const { scrollLeft, scrollWidth, clientWidth } = trilha;
        if (btnPrev) btnPrev.hidden = scrollLeft <= 0;
        if (btnNext) btnNext.hidden = scrollLeft + clientWidth >= scrollWidth - 1;
    }

    trilha.addEventListener("scroll", atualizarBotoes, { passive: true });

    btnPrev?.addEventListener("click", () => { trilha.scrollLeft -= trilha.clientWidth; });
    btnNext?.addEventListener("click", () => { trilha.scrollLeft += trilha.clientWidth; });

    atualizarBotoes();
}

function atualizarBotaoBanner() {
    const btn = document.getElementById("btn-banner-acao");
    if (!btn) return;
    if (obterSessao()) {
        btn.hidden = true;
    }
}
