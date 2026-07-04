document.addEventListener("DOMContentLoaded", () => {

    inicializarStorage();

    const params     = new URLSearchParams(window.location.search);
    const modoEditar = params.get("modo") === "editar";

    const inputImagem = document.getElementById("imagem-arquivo");
    const mensagem    = document.getElementById("mensagem-cadastro");

    if (inputImagem) {
        inputImagem.addEventListener("change", () => {
            atualizarPreview(
                inputImagem,
                "preview-imagem-loja",
                (erro) => exibirMensagem(mensagem, erro, "erro")
            );
        });
    }

    if (modoEditar) {
        configurarModoEdicao();
    } else {
        configurarModoCadastro();
    }

});

// ── MODO CADASTRO ──────────────────────────────────────────────

function configurarModoCadastro() {

    const form     = document.getElementById("form-cadastro");
    const mensagem = document.getElementById("mensagem-cadastro");

    form.addEventListener("submit", (evento) => {

        evento.preventDefault();
        ocultarMensagem(mensagem);

        const dados = coletarDadosFormulario();

        if (dados.senha.length < 6) {
            exibirMensagem(mensagem, "A senha deve ter pelo menos 6 caracteres.", "erro");
            return;
        }

        if (dados.senha !== dados.confirmarSenha) {
            exibirMensagem(mensagem, "As senhas não coincidem.", "erro");
            return;
        }

        if (buscarUsuario(dados.email)) {
            exibirMensagem(mensagem, "Este e-mail já está cadastrado. Faça login.", "erro");
            return;
        }

        const inputImagem = document.getElementById("imagem-arquivo");

        lerImagem(
            inputImagem,
            (base64) => {
                const loja = {
                    id: Date.now().toString(),
                    ...construirObjLoja(dados, base64 || "")
                };
                adicionarLoja(loja);
                salvarUsuario(dados.responsavel, dados.email, dados.senha);

                exibirMensagem(
                    mensagem,
                    `Loja "${dados.nome}" cadastrada com sucesso! Acesse o login para entrar.`,
                    "sucesso"
                );

                form.reset();
                const preview = document.getElementById("preview-imagem-loja");
                if (preview) preview.hidden = true;
            },
            (erro) => exibirMensagem(mensagem, erro, "erro")
        );

    });
}

// ── MODO EDIÇÃO ────────────────────────────────────────────────

function configurarModoEdicao() {

    const sessao = obterSessao();
    if (!sessao) {
        window.location.href = "login.html";
        return;
    }

    // Oculta o link "Já tem conta? Fazer login" — irrelevante em modo edição
    document.querySelectorAll(".login-link").forEach(el => { el.hidden = true; });

    // Adiciona link de saída no topo do formulário
    const mainEl = document.querySelector(".formulario");
    if (mainEl) {
        const pVoltar = document.createElement("p");
        pVoltar.classList.add("login-link");
        pVoltar.style.marginBottom = "16px";
        pVoltar.innerHTML = '<a href="index.html">← Voltar para o início</a>';
        mainEl.insertBefore(pVoltar, mainEl.firstChild);
    }

    const campoEmail = document.getElementById("email");
    if (campoEmail) {
        campoEmail.value    = sessao.email;
        campoEmail.readOnly = true;
    }

    const camposSenha = document.getElementById("campos-senha");
    if (camposSenha) {
        camposSenha.hidden = true;
        camposSenha.querySelectorAll("input").forEach(input => {
            input.required = false;
        });
    }

    const loja      = obterLojaDoUsuario();
    const form      = document.getElementById("form-cadastro");
    const mensagem  = document.getElementById("mensagem-cadastro");
    const titulo    = document.querySelector(".formulario h1");
    const btnSubmit = document.querySelector("#form-cadastro button[type='submit']");
    const inputImg  = document.getElementById("imagem-arquivo");

    if (loja) {

        // ── Loja encontrada: modo edição ───────────────────────
        document.title = "Editar loja - Comércio Local";
        if (titulo)    titulo.textContent    = "Editar loja";
        if (btnSubmit) btnSubmit.textContent = "Salvar alterações";

        preencherFormulario(loja);

        form.addEventListener("submit", (evento) => {

            evento.preventDefault();
            ocultarMensagem(mensagem);

            const dados = coletarDadosFormulario();

            lerImagem(
                inputImg,
                (base64) => {
                    const imagemFinal = base64 || loja.imagem || "";
                    atualizarLoja(loja.id, construirObjLoja(dados, imagemFinal));
                    atualizarSessaoLoja(loja.id);
                    exibirMensagem(mensagem, "Loja atualizada com sucesso!", "sucesso");
                    if (base64) {
                        const preview = document.getElementById("preview-imagem-loja");
                        if (preview) {
                            preview.src    = base64;
                            preview.hidden = false;
                        }
                    }
                },
                (erro) => exibirMensagem(mensagem, erro, "erro")
            );

        });

    } else {

        // ── Sem loja vinculada: criar sem exigir nova conta ────
        document.title = "Cadastrar loja - Comércio Local";
        if (titulo)    titulo.textContent    = "Cadastrar minha loja";
        if (btnSubmit) btnSubmit.textContent = "Cadastrar Loja";

        form.addEventListener("submit", (evento) => {

            evento.preventDefault();
            ocultarMensagem(mensagem);

            const dados = coletarDadosFormulario();

            lerImagem(
                inputImg,
                (base64) => {
                    const novaLoja = {
                        id: Date.now().toString(),
                        ...construirObjLoja(dados, base64 || "")
                    };
                    adicionarLoja(novaLoja);
                    atualizarSessaoLoja(novaLoja.id);

                    exibirMensagem(
                        mensagem,
                        `Loja "${dados.nome}" cadastrada com sucesso!`,
                        "sucesso"
                    );

                    form.reset();
                    if (campoEmail) campoEmail.value = sessao.email;
                    const preview = document.getElementById("preview-imagem-loja");
                    if (preview) preview.hidden = true;
                },
                (erro) => exibirMensagem(mensagem, erro, "erro")
            );

        });
    }
}

// ── FUNÇÕES AUXILIARES ─────────────────────────────────────────

function coletarDadosFormulario() {
    const val = (id) => {
        const el = document.getElementById(id);
        return el ? el.value.trim() : "";
    };
    return {
        nome:           val("nome"),
        responsavel:    val("responsavel"),
        email:          val("email"),
        telefone:       val("telefone"),
        categoria:      val("categoria"),
        descricao:      val("descricao"),
        linkContato:    val("link-contato"),
        textoLink:      val("texto-link"),
        senha:          (document.getElementById("senha")           || {}).value || "",
        confirmarSenha: (document.getElementById("confirmar-senha") || {}).value || ""
    };
}

function construirObjLoja(dados, imagem) {
    return {
        nome:            dados.nome,
        responsavel:     dados.responsavel,
        email:           dados.email,
        telefone:        dados.telefone,
        categoria:       dados.categoria,
        descricao:       dados.descricao,
        imagem,
        redeSocial:      dados.linkContato || "#",
        textoRedeSocial: dados.textoLink   || "Ver loja"
    };
}

function preencherFormulario(loja) {
    const set = (id, valor) => {
        const el = document.getElementById(id);
        if (el) el.value = valor || "";
    };
    set("nome",         loja.nome);
    set("responsavel",  loja.responsavel);
    set("email",        loja.email);
    set("telefone",     loja.telefone);
    set("categoria",    loja.categoria);
    set("descricao",    loja.descricao);
    set("link-contato", loja.redeSocial !== "#" ? loja.redeSocial : "");
    set("texto-link",   loja.textoRedeSocial !== "Ver loja" ? loja.textoRedeSocial : "");

    if (loja.imagem) {
        const preview = document.getElementById("preview-imagem-loja");
        if (preview) {
            preview.src    = loja.imagem;
            preview.hidden = false;
        }
    }
}
