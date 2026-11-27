
// ==========================================
// MEMÓRIAS EM CÓDIGO
// SISTEMA DE PESQUISA DE PROJETOS
// ==========================================

let termoPesquisa = "";

// Filtra os projetos conforme o texto digitado.
function atualizarPesquisa() {
    const campo = document.getElementById("campo-pesquisa");

    if (!campo) {
        return;
    }

    termoPesquisa = campo.value
        .trim()
        .toLocaleLowerCase("pt-BR");

    // Se o campo estiver vazio, todos os projetos voltam.
    // A função dos cards decide se mostra 4 ou todos.
    const listaFiltrada = termoPesquisa
        ? projetos.filter((projeto) => {
            const camposPesquisaveis = [
                projeto.titulo,
                projeto.descricao,
                projeto.curso,
                projeto.ano,
                projeto.autores
            ];

            return camposPesquisaveis.some((valor) =>
                String(valor ?? "")
                    .toLocaleLowerCase("pt-BR")
                    .includes(termoPesquisa)
            );
        })
        : projetos;

    // Atualiza os cards com os resultados encontrados.
    if (typeof criarCards === "function") {
        criarCards(listaFiltrada);
    }

    atualizarContador(listaFiltrada.length, projetos.length);
}

// Atualiza a quantidade de projetos exibida na barra.
function atualizarContador(quantidade, total) {
    const contador = document.getElementById("contador-projetos");

    if (!contador) {
        return;
    }

    if (termoPesquisa) {
        contador.textContent =
            `${quantidade} de ${total} projeto${total === 1 ? "" : "s"}`;
    } else {
        contador.textContent =
            `${quantidade} projeto${quantidade === 1 ? "" : "s"}`;
    }
}

// Inicia a pesquisa quando o HTML estiver disponível.
document.addEventListener("DOMContentLoaded", () => {
    const campo = document.getElementById("campo-pesquisa");

    if (!campo) {
        return;
    }

    campo.addEventListener("input", atualizarPesquisa);
});
