// ==========================================
// MEMÓRIAS EM CÓDIGO
// MODAL DOS PROJETOS
// ==========================================

const overlay = document.querySelector(".modal-overlay");
const modalBox = document.querySelector(".modal-box");

const modalImagem = document.getElementById("modal-imagem");
const modalCurso = document.getElementById("modal-curso");
const modalAno = document.getElementById("modal-ano");
const modalTitulo = document.getElementById("modal-titulo");
const modalDescricao = document.getElementById("modal-descricao");
const modalAutores = document.getElementById("modal-autores");
const modalLink = document.getElementById("modal-link");
const fechar = document.querySelector(".fechar-modal");


// ==========================================
// ABRIR MODAL
// ==========================================

function abrirModal(id) {
    if (typeof projetos === "undefined" || !Array.isArray(projetos)) {
        return;
    }

    const projeto = projetos.find(p => p.id == id);

    if (!projeto || !overlay) return;

    // Preenche os dados do projeto.
    modalImagem.src = projeto.imagem || "";
    modalImagem.alt = projeto.titulo || "Imagem do projeto";

    modalCurso.textContent = projeto.curso || "";
    modalAno.textContent = projeto.ano || "";

    modalTitulo.textContent = projeto.titulo || "Projeto sem título";
    modalDescricao.textContent =
        projeto.descricaoCompleta ||
        projeto.descricao ||
        "Descrição não disponível.";

    modalAutores.textContent =
        projeto.autores || "Autores não informados";

    // Configura o link externo.
    if (projeto.link) {
        modalLink.href = projeto.link;
        modalLink.style.display = "";
        modalLink.target = "_blank";
        modalLink.rel = "noopener noreferrer";
    } else {
        modalLink.removeAttribute("href");
        modalLink.style.display = "none";
    }

    // Aplica o tema de acordo com o curso.
    if (modalBox) {
        modalBox.classList.remove("modal-ds", "modal-info");

        const curso = String(projeto.curso || "")
            .trim()
            .toUpperCase();

        if (curso === "DS") {
            modalBox.classList.add("modal-ds");
        }

        if (curso === "INFO") {
            modalBox.classList.add("modal-info");
        }
    }

    overlay.classList.add("ativo");
}


// ==========================================
// FECHAR MODAL
// ==========================================

function fecharModal() {
    if (!overlay) return;

    overlay.classList.remove("ativo");
}


// ==========================================
// EVENTOS DE FECHAMENTO
// ==========================================

if (fechar) {
    fechar.addEventListener("click", fecharModal);
}

if (overlay) {
    overlay.addEventListener("click", evento => {
        if (evento.target === overlay) {
            fecharModal();
        }
    });
}

document.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
        fecharModal();
    }
});