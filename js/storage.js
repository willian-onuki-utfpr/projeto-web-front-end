const CHAVE_LOJAS    = "lojas";
const CHAVE_USUARIOS = "usuarios";
const CHAVE_SESSAO   = "sessao";
const CHAVE_PRODUTOS = "produtos";

const SEED_IDS = ["loja-grillo", "loja-otica-kimura", "loja-lupo"];

const LOJAS_INICIAIS = [
    {
        id: "loja-grillo",
        email: null,
        nome: "Grillo",
        responsavel: "",
        telefone: "",
        categoria: "Presentes",
        descricao: "Revendedora oficial da Imaginarium.",
        imagem: "imagens/loja1.jpg",
        redeSocial: "https://instagram.com",
        textoRedeSocial: "Instagram da Loja"
    },
    {
        id: "loja-otica-kimura",
        email: null,
        nome: "Ótica Kimura",
        responsavel: "",
        telefone: "",
        categoria: "Saúde e Beleza",
        descricao: "Unimos estilo, conforto e qualidade para cuidar da sua visão com excelência.",
        imagem: "imagens/loja2.jpg",
        redeSocial: "https://facebook.com",
        textoRedeSocial: "Facebook da Loja"
    },
    {
        id: "loja-lupo",
        email: null,
        nome: "Lupo",
        responsavel: "",
        telefone: "",
        categoria: "Moda",
        descricao: "Uma das maiores fabricantes brasileiras de moda íntima, meias e moda esportiva.",
        imagem: "imagens/loja3.jpg",
        redeSocial: "https://wa.me",
        textoRedeSocial: "WhatsApp da Loja"
    }
];

function inicializarStorage() {

    if (!localStorage.getItem(CHAVE_LOJAS)) {
        localStorage.setItem(
            CHAVE_LOJAS,
            JSON.stringify(LOJAS_INICIAIS)
        );
    } else {
        migrarLojas();
    }

    if (!localStorage.getItem(CHAVE_USUARIOS)) {
        localStorage.setItem(
            CHAVE_USUARIOS,
            JSON.stringify([])
        );
    }

    if (!localStorage.getItem(CHAVE_PRODUTOS)) {
        localStorage.setItem(
            CHAVE_PRODUTOS,
            JSON.stringify([])
        );
    }
}

function migrarLojas() {
    const lojas    = JSON.parse(localStorage.getItem(CHAVE_LOJAS))    || [];
    const usuarios = JSON.parse(localStorage.getItem(CHAVE_USUARIOS)) || [];
    let alterou = false;

    // Garante que toda loja tenha um id único
    lojas.forEach((loja, idx) => {
        if (!loja.id) {
            loja.id = "loja-migrada-" + idx + "-" + Date.now();
            alterou = true;
        }
    });

    // Vincula lojas de usuário (não-seed) sem email ao respectivo usuário,
    // quando há exatamente 1 loja órfã e 1 usuário sem loja vinculada
    const emailsVinculados  = new Set(lojas.filter(l => l.email).map(l => l.email));
    const lojasOrfas        = lojas.filter(l => !l.email && !SEED_IDS.includes(l.id));
    const usuariosSemLoja   = usuarios.filter(u => !emailsVinculados.has(u.email));

    if (lojasOrfas.length === 1 && usuariosSemLoja.length === 1) {
        const idx = lojas.findIndex(l => l.id === lojasOrfas[0].id);
        if (idx !== -1) {
            lojas[idx].email = usuariosSemLoja[0].email;
            alterou = true;
        }
    }

    if (alterou) {
        localStorage.setItem(CHAVE_LOJAS, JSON.stringify(lojas));
    }
}
