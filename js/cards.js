
// ==========================================
// MEMÓRIAS EM CÓDIGO
// CRIAÇÃO E EXIBIÇÃO DOS CARDS
// ==========================================

let mostrandoTodos = false;

const botaoVerTodos = document.querySelector(".btn-ver-todos");

function criarCards(listaProjetos) {
    const container = document.getElementById("cards-container");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    // Durante a pesquisa, mostra todos os resultados encontrados.
    const pesquisaAtiva =
        typeof termoPesquisa !== "undefined" &&
        termoPesquisa.trim() !== "";

    const projetosMostrar = pesquisaAtiva || mostrandoTodos
        ? listaProjetos
        : listaProjetos.slice(0, 4);

    // O botão só é necessário quando não estamos pesquisando.
    if (botaoVerTodos) {
        botaoVerTodos.style.display =
            pesquisaAtiva ? "none" : "";
    }

    // Mensagem para quando nenhum projeto corresponde à busca.
    if (projetosMostrar.length === 0) {
        container.innerHTML = `
            <div class="pesquisa-vazia">
                <i class="fa-solid fa-magnifying-glass"></i>
                <strong>Nenhum projeto encontrado</strong>
                Tente outro nome, curso, ano ou palavra-chave.
            </div>
        `;

        return;
    }

    projetosMostrar.forEach((projeto, index) => {
        const card = document.createElement("div");

        card.className = "card aparecer";
        card.dataset.id = projeto.id;
        card.style.animationDelay = `${index * 0.12}s`;

        card.innerHTML = `
            <div class="imagem-card">
                <img src="${projeto.imagem}" alt="${projeto.titulo}">
            </div>

            <div class="conteudo-card">
                <div class="tags">
                    <span>${projeto.curso}</span>
                    <span>${projeto.ano}</span>
                </div>

                <h3>${projeto.titulo}</h3>

                <p>${projeto.descricao}</p>

                <div class="autor">
                    <i class="fa-solid fa-user"></i>
                    ${projeto.autores}
                </div>
            </div>
        `;

        container.appendChild(card);

        card.addEventListener("click", () => {
            abrirModal(projeto.id);
        });
    });
}

// Botão para expandir ou recolher os projetos.
if (botaoVerTodos) {
    botaoVerTodos.addEventListener("click", () => {
        mostrandoTodos = !mostrandoTodos;

        if (typeof atualizarPesquisa === "function") {
            atualizarPesquisa();
        } else {
            criarCards(projetos);
        }

        botaoVerTodos.classList.toggle("aberto", mostrandoTodos);

        botaoVerTodos.innerHTML = mostrandoTodos
            ? 'Mostrar menos <i class="fa-solid fa-arrow-up"></i>'
            : 'Ver todos <i class="fa-solid fa-arrow-right"></i>';
    });
}
