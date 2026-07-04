document.addEventListener("DOMContentLoaded", () => {

    inicializarStorage();
    redirecionarSeAutenticado();

    const form     = document.getElementById("form-login");
    const mensagem = document.getElementById("mensagem-login");

    form.addEventListener("submit", (evento) => {

        evento.preventDefault();
        ocultarMensagem(mensagem);

        const email = document.getElementById("login-email").value.trim();
        const senha = document.getElementById("login-senha").value;

        if (autenticar(email, senha)) {
            // Vincula a loja à sessão imediatamente após o login.
            // migrarLojas() já rodou em inicializarStorage, então
            // obterLojaPorEmail encontra lojas mesmo com dados legados.
            const loja = obterLojaPorEmail(email);
            if (loja) atualizarSessaoLoja(loja.id);

            window.location.href = "index.html";
        } else {
            exibirMensagem(mensagem, "E-mail ou senha inválidos.", "erro");
        }

    });

});
