function exibirMensagem(elemento, texto, tipo) {
    if (!elemento) return;
    elemento.textContent = texto;
    elemento.className = "mensagem " + tipo;
}

function ocultarMensagem(elemento) {
    if (!elemento) return;
    elemento.textContent = "";
    elemento.className = "mensagem";
}

function lerImagem(input, aoCarregar, aoErro) {
    if (!input || !input.files || !input.files[0]) {
        aoCarregar(null);
        return;
    }
    const arquivo = input.files[0];
    if (arquivo.size > 2 * 1024 * 1024) {
        if (aoErro) aoErro("A imagem deve ter no máximo 2MB.");
        return;
    }
    const reader = new FileReader();
    reader.onload = (e) => aoCarregar(e.target.result);
    reader.readAsDataURL(arquivo);
}

function atualizarPreview(input, previewId, aoErro) {
    lerImagem(
        input,
        (base64) => {
            const preview = document.getElementById(previewId);
            if (!preview) return;
            if (base64) {
                preview.src = base64;
                preview.hidden = false;
            }
        },
        aoErro
    );
}
