
// ==========================================
// MEMÓRIAS EM CÓDIGO
// CARREGADOR DE PROJETOS
// ==========================================

let projetos = [];

async function carregarProjetos() {
    try {
        const resposta = await fetch("json/projetos.json");

        if (!resposta.ok) {
            throw new Error(
                `Não foi possível carregar os projetos. Status: ${resposta.status}`
            );
        }

        projetos = await resposta.json();

        // Atualiza a pesquisa e os cards depois do carregamento.
        if (typeof atualizarPesquisa === "function") {
            atualizarPesquisa();
        } else if (typeof criarCards === "function") {
            criarCards(projetos);
        }

    } catch (erro) {
        console.error("Erro ao carregar os projetos:", erro);
    }
}

carregarProjetos();

// ==========================================
