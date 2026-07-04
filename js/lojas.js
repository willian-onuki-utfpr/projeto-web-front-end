function obterLojas() {
    return JSON.parse(
        localStorage.getItem(CHAVE_LOJAS)
    ) || [];
}

function obterLojaPorId(id) {
    return obterLojas().find(l => l.id === id) || null;
}

function obterLojaPorEmail(email) {
    if (!email) return null;
    return obterLojas().find(l => l.email === email) || null;
}

function adicionarLoja(loja) {
    const lojas = obterLojas();
    lojas.push(loja);
    localStorage.setItem(
        CHAVE_LOJAS,
        JSON.stringify(lojas)
    );
}

function atualizarLoja(id, dadosAtualizados) {
    const lojas = obterLojas();
    const index = lojas.findIndex(l => l.id === id);
    if (index === -1) return;
    lojas[index] = { ...lojas[index], ...dadosAtualizados };
    localStorage.setItem(
        CHAVE_LOJAS,
        JSON.stringify(lojas)
    );
}

function sanitizarUrl(url) {
    if (!url) return "#";
    const trimmed = url.trim();
    if (
        trimmed.startsWith("http://") ||
        trimmed.startsWith("https://")
    ) {
        return trimmed;
    }
    return "#";
}

function criarCardLoja(loja) {

    const article = document.createElement("article");
    article.classList.add("loja");

    if (loja.imagem) {
        const img = document.createElement("img");
        img.src = loja.imagem;
        img.alt = loja.nome;
        article.appendChild(img);
    }

    const h3 = document.createElement("h3");
    h3.textContent = loja.nome;
    article.appendChild(h3);

    const p = document.createElement("p");
    p.textContent = loja.descricao;
    article.appendChild(p);

    const href = sanitizarUrl(loja.redeSocial);
    if (href !== "#") {
        const aRede = document.createElement("a");
        aRede.href = href;
        aRede.target = "_blank";
        aRede.rel = "noopener noreferrer";
        aRede.textContent = loja.textoRedeSocial || "Rede social";
        article.appendChild(aRede);
    }

    if (loja.id) {
        const aVerLoja = document.createElement("a");
        aVerLoja.href = "loja.html?id=" + encodeURIComponent(loja.id);
        aVerLoja.textContent = "Ver loja";
        aVerLoja.classList.add("ver-loja-link");
        article.appendChild(aVerLoja);
    }

    return article;
}

function obterLojaDoUsuario() {
    const sessao = obterSessao();
    if (!sessao) return null;

    // Estratégia 1: lojaId gravado na sessão (caminho rápido)
    if (sessao.lojaId) {
        const loja = obterLojaPorId(sessao.lojaId);
        if (loja) return loja;
    }

    // Estratégia 2a: correspondência exata de e-mail
    const porEmail = obterLojaPorEmail(sessao.email);
    if (porEmail) {
        atualizarSessaoLoja(porEmail.id);
        return porEmail;
    }

    // Estratégia 2b: correspondência de e-mail sem distinção de maiúsculas/minúsculas
    const emailMin = sessao.email ? sessao.email.toLowerCase() : null;
    if (emailMin) {
        const porEmailCI = obterLojas().find(
            l => l.email && l.email.toLowerCase() === emailMin
        );
        if (porEmailCI) {
            atualizarLoja(porEmailCI.id, { email: sessao.email });
            atualizarSessaoLoja(porEmailCI.id);
            return obterLojaPorId(porEmailCI.id);
        }
    }

    // Estratégia 3: lojas de usuário sem e-mail (dados legados / múltiplos cadastros de teste).
    // Ordena por completude (mais campos preenchidos = mais provável ser a loja real)
    // e usa o id como desempate (mais antigo = registro original, não um teste rápido).
    const camposCompletude = ["responsavel", "telefone", "categoria", "descricao"];
    const orfas = obterLojas()
        .filter(l => !SEED_IDS.includes(l.id) && !l.email)
        .sort((a, b) => {
            const scoreA = camposCompletude.filter(c => a[c] && String(a[c]).trim()).length;
            const scoreB = camposCompletude.filter(c => b[c] && String(b[c]).trim()).length;
            if (scoreB !== scoreA) return scoreB - scoreA;
            return String(a.id).localeCompare(String(b.id)); // mais antiga como desempate
        });

    if (orfas.length > 0) {
        const loja = orfas[0];
        atualizarLoja(loja.id, { email: sessao.email });
        atualizarSessaoLoja(loja.id);
        return obterLojaPorId(loja.id);
    }

    return null;
}

function renderizarLojas() {

    const container = document.querySelector(
        ".container-lojas"
    );

    if (!container) return;

    container.innerHTML = "";

    const lojas = obterLojas();

    if (lojas.length === 0) {
        const p = document.createElement("p");
        p.textContent = "Nenhuma loja cadastrada ainda.";
        p.style.textAlign = "center";
        container.appendChild(p);
        return;
    }

    lojas.forEach(loja => {
        container.appendChild(criarCardLoja(loja));
    });
}
