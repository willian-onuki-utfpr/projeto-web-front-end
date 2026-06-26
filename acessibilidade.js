document.addEventListener("DOMContentLoaded", () => {

    const body = document.body;
    const root = document.documentElement;

    const PASSO_FONTE = 0.1;
    const FONTE_MAX = 2.0;
    const FONTE_MIN = 1.0;

    let escalaFonteAtual =
        parseFloat(localStorage.getItem("escalaFonte"));

    if (isNaN(escalaFonteAtual)) {
        escalaFonteAtual = FONTE_MIN;
    }

    function getElemento(id) {
        return document.getElementById(id);
    }

    function atualizarEstadoBotao(botao, ativo) {

        if (!botao) return;

        botao.setAttribute(
            "aria-pressed",
            ativo ? "true" : "false"
        );
    }

    function atualizarTamanhoFonte(passo = 0, salvar = true) {

        escalaFonteAtual = Math.min(
            FONTE_MAX,
            Math.max(
                FONTE_MIN,
                escalaFonteAtual + passo
            )
        );

        root.style.setProperty(
            "--escala-fonte-atual",
            escalaFonteAtual
        );

        const btnAumentar =
            getElemento("fonte-aumentar");

        const btnDiminuir =
            getElemento("fonte-diminuir");

        if (btnAumentar) {
            btnAumentar.disabled =
                escalaFonteAtual >= FONTE_MAX;
        }

        if (btnDiminuir) {
            btnDiminuir.disabled =
                escalaFonteAtual <= FONTE_MIN;
        }

        if (salvar) {
            localStorage.setItem(
                "escalaFonte",
                escalaFonteAtual
            );
        }
    }

    function aplicarConfiguracoesSalvas() {

        atualizarTamanhoFonte(0, false);

        if (
            localStorage.getItem("contraste71")
            === "true"
        ) {

            body.classList.add(
                "contraste-7-1"
            );

            atualizarEstadoBotao(
                getElemento(
                    "contraste-7-1-alternar"
                ),
                true
            );
        }

        if (
            localStorage.getItem("contraste451")
            === "true"
        ) {

            body.classList.add(
                "contraste-4-5-1"
            );

            atualizarEstadoBotao(
                getElemento(
                    "contraste-4-5-1-alternar"
                ),
                true
            );
        }

        if (
            localStorage.getItem("alturaLinha")
            === "true"
        ) {

            body.classList.add(
                "altura-linha-2"
            );

            atualizarEstadoBotao(
                getElemento(
                    "altura-linha-alternar"
                ),
                true
            );
        }

        if (
            localStorage.getItem(
                "espacamentoParagrafo"
            ) === "true"
        ) {

            body.classList.add(
                "espacamento-paragrafo-2"
            );

            atualizarEstadoBotao(
                getElemento(
                    "espacamento-paragrafo-alternar"
                ),
                true
            );
        }

        if (
            localStorage.getItem(
                "espacamentoLetras"
            ) === "true"
        ) {

            body.classList.add(
                "espacamento-letras"
            );

            atualizarEstadoBotao(
                getElemento(
                    "espacamento-letras-alternar"
                ),
                true
            );
        }

        if (
            localStorage.getItem(
                "espacamentoPalavras"
            ) === "true"
        ) {

            body.classList.add(
                "espacamento-palavras"
            );

            atualizarEstadoBotao(
                getElemento(
                    "espacamento-palavras-alternar"
                ),
                true
            );
        }
    }

    function resetarAcessibilidade() {

        body.classList.remove(
            "contraste-7-1",
            "contraste-4-5-1",
            "altura-linha-2",
            "espacamento-paragrafo-2",
            "espacamento-letras",
            "espacamento-palavras"
        );

        localStorage.removeItem("contraste71");
        localStorage.removeItem("contraste451");
        localStorage.removeItem("alturaLinha");
        localStorage.removeItem(
            "espacamentoParagrafo"
        );
        localStorage.removeItem(
            "espacamentoLetras"
        );
        localStorage.removeItem(
            "espacamentoPalavras"
        );

        escalaFonteAtual = 1;

        atualizarTamanhoFonte(
            0,
            true
        );

        document
            .querySelectorAll(
                "#controles-acessibilidade button"
            )
            .forEach(botao => {

                botao.setAttribute(
                    "aria-pressed",
                    "false"
                );

            });
    }

    aplicarConfiguracoesSalvas();

    const btnFonteAumentar =
        getElemento("fonte-aumentar");

    if (btnFonteAumentar) {

        btnFonteAumentar.addEventListener(
            "click",
            () => {

                atualizarTamanhoFonte(
                    PASSO_FONTE,
                    true
                );

            }
        );

    }

    const btnFonteDiminuir =
        getElemento("fonte-diminuir");

    if (btnFonteDiminuir) {

        btnFonteDiminuir.addEventListener(
            "click",
            () => {

                atualizarTamanhoFonte(
                    -PASSO_FONTE,
                    true
                );

            }
        );

    }

    const btnLinha =
        getElemento(
            "altura-linha-alternar"
        );

    if (btnLinha) {

        btnLinha.addEventListener(
            "click",
            () => {

                const ativo =
                    body.classList.toggle(
                        "altura-linha-2"
                    );

                atualizarEstadoBotao(
                    btnLinha,
                    ativo
                );

                localStorage.setItem(
                    "alturaLinha",
                    ativo
                );

            }
        );

    }

    const btnParagrafo =
        getElemento(
            "espacamento-paragrafo-alternar"
        );

    if (btnParagrafo) {

        btnParagrafo.addEventListener(
            "click",
            () => {

                const ativo =
                    body.classList.toggle(
                        "espacamento-paragrafo-2"
                    );

                atualizarEstadoBotao(
                    btnParagrafo,
                    ativo
                );

                localStorage.setItem(
                    "espacamentoParagrafo",
                    ativo
                );

            }
        );

    }

    const btnLetras =
        getElemento(
            "espacamento-letras-alternar"
        );

    if (btnLetras) {

        btnLetras.addEventListener(
            "click",
            () => {

                const ativo =
                    body.classList.toggle(
                        "espacamento-letras"
                    );

                atualizarEstadoBotao(
                    btnLetras,
                    ativo
                );

                localStorage.setItem(
                    "espacamentoLetras",
                    ativo
                );

            }
        );

    }

    const btnPalavras =
        getElemento(
            "espacamento-palavras-alternar"
        );

    if (btnPalavras) {

        btnPalavras.addEventListener(
            "click",
            () => {

                const ativo =
                    body.classList.toggle(
                        "espacamento-palavras"
                    );

                atualizarEstadoBotao(
                    btnPalavras,
                    ativo
                );

                localStorage.setItem(
                    "espacamentoPalavras",
                    ativo
                );

            }
        );

    }

    const btnContraste71 =
        getElemento(
            "contraste-7-1-alternar"
        );

    if (btnContraste71) {

        btnContraste71.addEventListener(
            "click",
            () => {

                body.classList.remove(
                    "contraste-4-5-1"
                );

                atualizarEstadoBotao(
                    getElemento(
                        "contraste-4-5-1-alternar"
                    ),
                    false
                );

                const ativo =
                    body.classList.toggle(
                        "contraste-7-1"
                    );

                atualizarEstadoBotao(
                    btnContraste71,
                    ativo
                );

                localStorage.setItem(
                    "contraste71",
                    ativo
                );

                localStorage.removeItem(
                    "contraste451"
                );

            }
        );

    }

    const btnContraste451 =
        getElemento(
            "contraste-4-5-1-alternar"
        );

    if (btnContraste451) {

        btnContraste451.addEventListener(
            "click",
            () => {

                body.classList.remove(
                    "contraste-7-1"
                );

                atualizarEstadoBotao(
                    getElemento(
                        "contraste-7-1-alternar"
                    ),
                    false
                );

                const ativo =
                    body.classList.toggle(
                        "contraste-4-5-1"
                    );

                atualizarEstadoBotao(
                    btnContraste451,
                    ativo
                );

                localStorage.setItem(
                    "contraste451",
                    ativo
                );

                localStorage.removeItem(
                    "contraste71"
                );

            }
        );

    }

    const btnResetar =
        getElemento(
            "botao-resetar"
        );

    if (btnResetar) {

        btnResetar.addEventListener(
            "click",
            resetarAcessibilidade
        );

    }

});