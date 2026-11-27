
// =====================================================
// MEMÓRIAS EM CÓDIGO
// INFORMÁTICA PARA INTERNET
// Filtros, indicadores e galeria
// =====================================================

let iiAnoSelecionado = "Todos";
let iiCategoriaSelecionada = "Todas";
let iiTermoBusca = "";
let iiMostrarTodos = false;

const II_LIMITE_CARDS = 6;

let iiProjetos = [];
let iiInicializado = false;


// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

// Evita que textos dos projetos quebrem o HTML dos cards.
function iiEscaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => {
        const entidades = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entidades[caractere];
    });
}


// Facilita pesquisas que contenham ou não acentos.
function iiNormalizarTexto(valor) {
    return String(valor ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}


// Evita repetir registros com o mesmo ID.
function iiRemoverDuplicados(lista) {
    const idsEncontrados = new Set();

    return lista.filter(projeto => {
        const identificador = projeto.id != null
            ? `id-${projeto.id}`
            : [
                projeto.titulo,
                projeto.ano,
                projeto.curso
            ].join("-");

        if (idsEncontrados.has(identificador)) {
            return false;
        }

        idsEncontrados.add(identificador);
        return true;
    });
}


// =====================================================
// CATEGORIAS
// =====================================================

// Usa a categoria do JSON quando ela existir.
// Caso contrário, tenta identificar o tipo pelo conteúdo.
function iiIdentificarCategoria(projeto) {
    const categoriaInformada =
        projeto.categoria ||
        projeto.categoriaProjeto ||
        projeto.categoria_projeto ||
        projeto.tipo;

    if (categoriaInformada) {
        return String(categoriaInformada).trim();
    }

    const texto = iiNormalizarTexto(
        `${projeto.titulo || ""} ${projeto.descricao || ""} ${projeto.descricaoCompleta || ""}`
    );

    if (/mercado|supermercado|comercio|loja|venda/.test(texto)) {
        return "Comércio e mercado";
    }

    if (/quiz|pergunta|trivia|personagem|jogo/.test(texto)) {
        return "Quiz e jogos";
    }

    if (/carro|carros|automovel|veiculo|automotivo/.test(texto)) {
        return "Catálogo de veículos";
    }

    if (/campeonato|paulista|futebol|esporte|time de futebol/.test(texto)) {
        return "Esportes";
    }

    if (/filme|cinema|serie|entretenimento/.test(texto)) {
        return "Filmes e entretenimento";
    }

    if (/aplicativo|aplicacao mobile|app mobile/.test(texto)) {
        return "Aplicativos";
    }

    if (/site|website|pagina web|landing page|pagina inicial/.test(texto)) {
        return "Sites e páginas";
    }

    if (/sistema|cadastro|gerenciamento|gestao|dashboard/.test(texto)) {
        return "Sistemas";
    }

    return "Outros projetos";
}


// Acrescenta uma categoria calculada sem modificar o JSON original.
function iiPrepararProjeto(projeto) {
    return {
        ...projeto,
        ano: String(projeto.ano ?? "Ano não informado"),
        categoriaDS: iiIdentificarCategoria(projeto)
    };
}


// =====================================================
// INDICADORES
// =====================================================

function iiAtualizarEstatisticas() {
    const totalProjetos = iiProjetos.length;

    const anos = [
        ...new Set(
            iiProjetos
                .map(projeto => projeto.ano)
                .filter(ano => ano && ano !== "Ano não informado")
        )
    ];

    const categorias = [
        ...new Set(iiProjetos.map(projeto => projeto.categoriaDS))
    ];

    document.querySelector("#ii #dsTotalProjetos").textContent =
        totalProjetos;

    document.querySelector("#ii #dsTotalAnos").textContent =
        anos.length;

    document.querySelector("#ii #dsTotalCategorias").textContent =
        categorias.length;

    document.querySelector("#ii #contadorDS").textContent =
        totalProjetos;
}


// =====================================================
// CRIAÇÃO DOS FILTROS DE ANO
// =====================================================

function iiCriarFiltrosAnos() {
    const container = document.querySelector("#ii #dsFiltroAnos");

    if (!container) return;

    const anos = [
        ...new Set(
            iiProjetos
                .map(projeto => projeto.ano)
                .filter(ano => ano && ano !== "Ano não informado")
        )
    ].sort((a, b) => b.localeCompare(a, undefined, {
        numeric: true
    }));

    container.innerHTML = "";

    const opcoes = ["Todos", ...anos];

    opcoes.forEach(ano => {
        const quantidade = ano === "Todos"
            ? iiProjetos.length
            : iiProjetos.filter(projeto => projeto.ano === ano).length;

        const botao = document.createElement("button");

        botao.type = "button";
        botao.className = "ds-ano-btn";
        botao.dataset.ano = ano;

        botao.innerHTML = `
            <span>${iiEscaparHTML(
                ano === "Todos" ? "Todos os anos" : ano
            )}</span>

            <span class="ds-ano-contagem">
                ${quantidade}
            </span>
        `;

        botao.classList.toggle("ativo", ano === iiAnoSelecionado);

        botao.setAttribute(
            "aria-pressed",
            ano === iiAnoSelecionado ? "true" : "false"
        );

        botao.addEventListener("click", () => {
            iiAnoSelecionado = ano;
            iiMostrarTodos = false;

            iiAtualizarEstadoBotoesAno();
            iiAplicarFiltros();
        });

        container.appendChild(botao);
    });
}


function iiAtualizarEstadoBotoesAno() {
    document.querySelectorAll("#ii #dsFiltroAnos .ds-ano-btn")
        .forEach(botao => {
            const ativo = botao.dataset.ano === iiAnoSelecionado;

            botao.classList.toggle("ativo", ativo);

            botao.setAttribute(
                "aria-pressed",
                ativo ? "true" : "false"
            );
        });
}


// =====================================================
// CRIAÇÃO DO FILTRO DE CATEGORIA
// =====================================================

function iiCriarFiltroCategorias() {
    const select = document.querySelector("#ii #dsFiltroCategoria");

    if (!select) return;

    const categorias = [
        ...new Set(iiProjetos.map(projeto => projeto.categoriaDS))
    ].sort((a, b) => a.localeCompare(b, "pt-BR"));

    select.innerHTML = `
        <option value="Todas">Todas as categorias</option>
    `;

    categorias.forEach(categoria => {
        const option = document.createElement("option");

        option.value = categoria;
        option.textContent = categoria;

        select.appendChild(option);
    });

    select.value = iiCategoriaSelecionada;
}


// =====================================================
// FILTRAGEM DOS PROJETOS
// =====================================================

function iiObterProjetosFiltrados() {
    return iiProjetos.filter(projeto => {
        const correspondeAno =
            iiAnoSelecionado === "Todos" ||
            projeto.ano === iiAnoSelecionado;

        const correspondeCategoria =
            iiCategoriaSelecionada === "Todas" ||
            projeto.categoriaDS === iiCategoriaSelecionada;

        const textoProjeto = iiNormalizarTexto([
            projeto.titulo,
            projeto.descricao,
            projeto.descricaoCompleta,
            projeto.autores,
            projeto.ano,
            projeto.categoriaDS
        ].join(" "));

        const correspondeBusca =
            !iiTermoBusca ||
            textoProjeto.includes(iiNormalizarTexto(iiTermoBusca));

        return correspondeAno &&
            correspondeCategoria &&
            correspondeBusca;
    });
}


function iiAplicarFiltros() {
    const filtrados = iiObterProjetosFiltrados();

    criarCardsII(filtrados);
    iiAtualizarTextoResultados(filtrados.length);
    iiAtualizarFiltroAtual();
}


// =====================================================
// INFORMAÇÕES DOS RESULTADOS
// =====================================================

function iiAtualizarTextoResultados(total) {
    const texto = document.querySelector("#ii #dsTextoResultados");

    if (!texto) return;

    const palavra = total === 1
        ? "projeto encontrado"
        : "projetos encontrados";

    texto.innerHTML = `
        <strong>${total}</strong> ${palavra}
    `;
}


function iiAtualizarFiltroAtual() {
    const indicador = document.querySelector("#ii #dsFiltroAtual");

    if (!indicador) return;

    const filtros = [];

    filtros.push(
        iiAnoSelecionado === "Todos"
            ? "Todos os anos"
            : `Ano ${iiAnoSelecionado}`
    );

    if (iiCategoriaSelecionada !== "Todas") {
        filtros.push(iiCategoriaSelecionada);
    }

    if (iiTermoBusca.trim()) {
        filtros.push(`Busca: ${iiTermoBusca.trim()}`);
    }

    indicador.textContent = filtros.join(" · ");
}


// =====================================================
// GALERIA DE CARDS
// =====================================================

function criarCardsII(listaProjetos) {
    const container = document.querySelector("#ii #cards-ds");

    if (!container) return;

    container.innerHTML = "";

    const projetosMostrar = iiMostrarTodos
        ? listaProjetos
        : listaProjetos.slice(0, II_LIMITE_CARDS);

    // Estado vazio
    if (listaProjetos.length === 0) {
        container.innerHTML = `
            <div class="ds-vazio">
                <div class="ds-vazio-icone">
                    <i class="fa-solid fa-magnifying-glass"></i>
                </div>

                <h4>Nenhum projeto encontrado</h4>

                <p>
                    Não encontramos projetos com esses filtros.
                    Experimente escolher outro ano, categoria ou termo.
                </p>
            </div>
        `;

        iiAtualizarBotaoVerTodos(0);
        return;
    }

    projetosMostrar.forEach((projeto, index) => {
        const card = document.createElement("article");

        card.className = "card aparecer";
        card.dataset.id = projeto.id ?? "";
        card.style.animationDelay = `${index * 0.09}s`;
        card.tabIndex = 0;
        card.setAttribute("role", "button");

        card.setAttribute(
            "aria-label",
            `Ver detalhes do projeto ${projeto.titulo || "sem título"}`
        );

        const imagem = iiEscaparHTML(projeto.imagem || "");
        const titulo = iiEscaparHTML(projeto.titulo || "Projeto sem título");

        const descricao = iiEscaparHTML(
            projeto.descricao ||
            "Conheça este projeto desenvolvido pelos alunos."
        );

        const autores = iiEscaparHTML(
            projeto.autores || "Autores não informados"
        );

        const ano = iiEscaparHTML(projeto.ano);
        const categoria = iiEscaparHTML(projeto.categoriaDS);

        card.innerHTML = `
            <div class="imagem-card">
                <img
                    src="${imagem}"
                    alt="${titulo}"
                    loading="lazy"
                >
            </div>

            <div class="conteudo-card">

                <div class="tags">
                    <span>II</span>
                    <span>${ano}</span>
                    <span>${categoria}</span>
                </div>

                <h3>${titulo}</h3>

                <p>${descricao}</p>

                <div class="autor">
                    <i class="fa-solid fa-user"></i>
                    ${autores}
                </div>

            </div>
        `;

        function abrirDetalhes() {
            if (typeof abrirModal === "function") {
                abrirModal(projeto.id);
            }
        }

        card.addEventListener("click", abrirDetalhes);

        card.addEventListener("keydown", evento => {
            if (evento.key === "Enter" || evento.key === " ") {
                evento.preventDefault();
                abrirDetalhes();
            }
        });

        container.appendChild(card);
    });

    iiAtualizarBotaoVerTodos(listaProjetos.length);
}


// =====================================================
// BOTÃO VER TODOS
// =====================================================

function iiAtualizarBotaoVerTodos(total) {
    const botao = document.querySelector("#ii #dsVerTodos");

    if (!botao) return;

    const precisaExpandir = total > II_LIMITE_CARDS;

    botao.style.display = precisaExpandir ? "inline-flex" : "none";
    botao.classList.toggle("aberto", iiMostrarTodos);

    botao.innerHTML = iiMostrarTodos
        ? 'Mostrar menos <i class="fa-solid fa-arrow-up"></i>'
        : 'Ver todos os projetos <i class="fa-solid fa-arrow-down"></i>';
}


// =====================================================
// LIMPAR FILTROS
// =====================================================

function iiLimparFiltros() {
    iiAnoSelecionado = "Todos";
    iiCategoriaSelecionada = "Todas";
    iiTermoBusca = "";
    iiMostrarTodos = false;

    const busca = document.querySelector("#ii #dsBuscaProjeto");
    const categoria = document.querySelector("#ii #dsFiltroCategoria");

    if (busca) busca.value = "";
    if (categoria) categoria.value = "Todas";

    iiAtualizarEstadoBotoesAno();
    iiAplicarFiltros();
}


// =====================================================
// EVENTOS
// =====================================================

function iiConfigurarEventos() {
    const busca = document.querySelector("#ii #dsBuscaProjeto");
    const categoria = document.querySelector("#ii #dsFiltroCategoria");
    const limpar = document.querySelector("#ii #dsLimparFiltros");
    const verTodos = document.querySelector("#ii #dsVerTodos");

    if (busca) {
        busca.addEventListener("input", () => {
            iiTermoBusca = busca.value;
            iiMostrarTodos = false;
            iiAplicarFiltros();
        });
    }

    if (categoria) {
        categoria.addEventListener("change", () => {
            iiCategoriaSelecionada = categoria.value;
            iiMostrarTodos = false;
            iiAplicarFiltros();
        });
    }

    if (limpar) {
        limpar.addEventListener("click", iiLimparFiltros);
    }

    if (verTodos) {
        verTodos.addEventListener("click", () => {
            iiMostrarTodos = !iiMostrarTodos;
            iiAplicarFiltros();

            const galeria = document.querySelector("#ii #cards-ds");

            if (!iiMostrarTodos && galeria) {
                galeria.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    }
}


// =====================================================
// INICIALIZAÇÃO
// =====================================================

function inicializarII() {
    if (iiInicializado) return;

    if (typeof projetos === "undefined" || !Array.isArray(projetos)) {
        return;
    }

    // Mantém apenas os projetos do curso II.
    const projetosOriginais = projetos.filter(projeto =>
        String(projeto.curso || "").trim().toUpperCase() === "INFO"
    );

    iiProjetos = iiRemoverDuplicados(projetosOriginais)
        .map(iiPrepararProjeto);

    iiInicializado = true;

    iiAtualizarEstatisticas();
    iiCriarFiltrosAnos();
    iiCriarFiltroCategorias();
    iiConfigurarEventos();
    iiAplicarFiltros();
}


// O JSON pode ser carregado de forma assíncrona.
// Tentamos inicializar quando os dados estiverem disponíveis.
document.addEventListener("DOMContentLoaded", () => {
    let tentativas = 0;

    const intervalo = window.setInterval(() => {
        tentativas++;

        if (
            typeof projetos !== "undefined" &&
            Array.isArray(projetos) &&
            projetos.length > 0
        ) {
            window.clearInterval(intervalo);
            inicializarII();
            return;
        }

        if (tentativas >= 100) {
            window.clearInterval(intervalo);

            if (
                typeof projetos !== "undefined" &&
                Array.isArray(projetos)
            ) {
                inicializarII();
            }
        }
    }, 100);
});
