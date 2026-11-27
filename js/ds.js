// =====================================================
// MEMÓRIAS EM CÓDIGO
// DESENVOLVIMENTO DE SISTEMAS
// Filtros, indicadores e galeria
// =====================================================

let dsAnoSelecionado = "Todos";
let dsCategoriaSelecionada = "Todas";
let dsTermoBusca = "";
let dsMostrarTodos = false;

const DS_LIMITE_CARDS = 6;

let dsProjetos = [];
let dsInicializado = false;


// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

// Evita que textos dos projetos quebrem o HTML dos cards.
function dsEscaparHTML(valor) {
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
function dsNormalizarTexto(valor) {
    return String(valor ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}


// Evita repetir registros com o mesmo ID.
function dsRemoverDuplicados(lista) {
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
function dsIdentificarCategoria(projeto) {
    const categoriaInformada =
        projeto.categoria ||
        projeto.categoriaProjeto ||
        projeto.categoria_projeto ||
        projeto.tipo;

    if (categoriaInformada) {
        return String(categoriaInformada).trim();
    }

    const texto = dsNormalizarTexto(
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
function dsPrepararProjeto(projeto) {
    return {
        ...projeto,
        ano: String(projeto.ano ?? "Ano não informado"),
        categoriaDS: dsIdentificarCategoria(projeto)
    };
}


// =====================================================
// INDICADORES
// =====================================================

function dsAtualizarEstatisticas() {
    const totalProjetos = dsProjetos.length;

    const anos = [
        ...new Set(
            dsProjetos
                .map(projeto => projeto.ano)
                .filter(ano => ano && ano !== "Ano não informado")
        )
    ];

    const categorias = [
        ...new Set(dsProjetos.map(projeto => projeto.categoriaDS))
    ];

    document.getElementById("dsTotalProjetos").textContent =
        totalProjetos;

    document.getElementById("dsTotalAnos").textContent =
        anos.length;

    document.getElementById("dsTotalCategorias").textContent =
        categorias.length;

    document.getElementById("contadorDS").textContent =
        totalProjetos;
}


// =====================================================
// CRIAÇÃO DOS FILTROS DE ANO
// =====================================================

function dsCriarFiltrosAnos() {
    const container = document.getElementById("dsFiltroAnos");

    if (!container) return;

    const anos = [
        ...new Set(
            dsProjetos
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
            ? dsProjetos.length
            : dsProjetos.filter(projeto => projeto.ano === ano).length;

        const botao = document.createElement("button");

        botao.type = "button";
        botao.className = "ds-ano-btn";
        botao.dataset.ano = ano;

        botao.innerHTML = `
            <span>${dsEscaparHTML(
                ano === "Todos" ? "Todos os anos" : ano
            )}</span>

            <span class="ds-ano-contagem">
                ${quantidade}
            </span>
        `;

        botao.classList.toggle("ativo", ano === dsAnoSelecionado);

        botao.setAttribute(
            "aria-pressed",
            ano === dsAnoSelecionado ? "true" : "false"
        );

        botao.addEventListener("click", () => {
            dsAnoSelecionado = ano;
            dsMostrarTodos = false;

            dsAtualizarEstadoBotoesAno();
            dsAplicarFiltros();
        });

        container.appendChild(botao);
    });
}


function dsAtualizarEstadoBotoesAno() {
    document.querySelectorAll("#dsFiltroAnos .ds-ano-btn")
        .forEach(botao => {
            const ativo = botao.dataset.ano === dsAnoSelecionado;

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

function dsCriarFiltroCategorias() {
    const select = document.getElementById("dsFiltroCategoria");

    if (!select) return;

    const categorias = [
        ...new Set(dsProjetos.map(projeto => projeto.categoriaDS))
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

    select.value = dsCategoriaSelecionada;
}


// =====================================================
// FILTRAGEM DOS PROJETOS
// =====================================================

function dsObterProjetosFiltrados() {
    return dsProjetos.filter(projeto => {
        const correspondeAno =
            dsAnoSelecionado === "Todos" ||
            projeto.ano === dsAnoSelecionado;

        const correspondeCategoria =
            dsCategoriaSelecionada === "Todas" ||
            projeto.categoriaDS === dsCategoriaSelecionada;

        const textoProjeto = dsNormalizarTexto([
            projeto.titulo,
            projeto.descricao,
            projeto.descricaoCompleta,
            projeto.autores,
            projeto.ano,
            projeto.categoriaDS
        ].join(" "));

        const correspondeBusca =
            !dsTermoBusca ||
            textoProjeto.includes(dsNormalizarTexto(dsTermoBusca));

        return correspondeAno &&
            correspondeCategoria &&
            correspondeBusca;
    });
}


function dsAplicarFiltros() {
    const filtrados = dsObterProjetosFiltrados();

    criarCardsCurso(filtrados);
    dsAtualizarTextoResultados(filtrados.length);
    dsAtualizarFiltroAtual();
}


// =====================================================
// INFORMAÇÕES DOS RESULTADOS
// =====================================================

function dsAtualizarTextoResultados(total) {
    const texto = document.getElementById("dsTextoResultados");

    if (!texto) return;

    const palavra = total === 1 ? "projeto encontrado" : "projetos encontrados";

    texto.innerHTML = `
        <strong>${total}</strong> ${palavra}
    `;
}


function dsAtualizarFiltroAtual() {
    const indicador = document.getElementById("dsFiltroAtual");

    if (!indicador) return;

    const filtros = [];

    filtros.push(
        dsAnoSelecionado === "Todos"
            ? "Todos os anos"
            : `Ano ${dsAnoSelecionado}`
    );

    if (dsCategoriaSelecionada !== "Todas") {
        filtros.push(dsCategoriaSelecionada);
    }

    if (dsTermoBusca.trim()) {
        filtros.push(`Busca: ${dsTermoBusca.trim()}`);
    }

    indicador.textContent = filtros.join(" · ");
}


// =====================================================
// GALERIA DE CARDS
// =====================================================

function criarCardsCurso(listaProjetos) {
    const container = document.getElementById("cards-ds");

    if (!container) return;

    container.innerHTML = "";

    const projetosMostrar = dsMostrarTodos
        ? listaProjetos
        : listaProjetos.slice(0, DS_LIMITE_CARDS);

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

        dsAtualizarBotaoVerTodos(0);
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

        const imagem = dsEscaparHTML(projeto.imagem || "");
        const titulo = dsEscaparHTML(projeto.titulo || "Projeto sem título");
        const descricao = dsEscaparHTML(
            projeto.descricao || "Conheça este projeto desenvolvido pelos alunos."
        );
        const autores = dsEscaparHTML(projeto.autores || "Autores não informados");
        const ano = dsEscaparHTML(projeto.ano);
        const categoria = dsEscaparHTML(projeto.categoriaDS);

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
                    <span>DS</span>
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

    dsAtualizarBotaoVerTodos(listaProjetos.length);
}


// =====================================================
// BOTÃO VER TODOS
// =====================================================

function dsAtualizarBotaoVerTodos(total) {
    const botao = document.getElementById("dsVerTodos");

    if (!botao) return;

    const precisaExpandir = total > DS_LIMITE_CARDS;

    botao.style.display = precisaExpandir ? "inline-flex" : "none";
    botao.classList.toggle("aberto", dsMostrarTodos);

    botao.innerHTML = dsMostrarTodos
        ? 'Mostrar menos <i class="fa-solid fa-arrow-up"></i>'
        : 'Ver todos os projetos <i class="fa-solid fa-arrow-down"></i>';
}


// =====================================================
// LIMPAR FILTROS
// =====================================================

function dsLimparFiltros() {
    dsAnoSelecionado = "Todos";
    dsCategoriaSelecionada = "Todas";
    dsTermoBusca = "";
    dsMostrarTodos = false;

    const busca = document.getElementById("dsBuscaProjeto");
    const categoria = document.getElementById("dsFiltroCategoria");

    if (busca) busca.value = "";
    if (categoria) categoria.value = "Todas";

    dsAtualizarEstadoBotoesAno();
    dsAplicarFiltros();
}


// =====================================================
// EVENTOS
// =====================================================

function dsConfigurarEventos() {
    const busca = document.getElementById("dsBuscaProjeto");
    const categoria = document.getElementById("dsFiltroCategoria");
    const limpar = document.getElementById("dsLimparFiltros");
    const verTodos = document.getElementById("dsVerTodos");

    if (busca) {
        busca.addEventListener("input", () => {
            dsTermoBusca = busca.value;
            dsMostrarTodos = false;
            dsAplicarFiltros();
        });
    }

    if (categoria) {
        categoria.addEventListener("change", () => {
            dsCategoriaSelecionada = categoria.value;
            dsMostrarTodos = false;
            dsAplicarFiltros();
        });
    }

    if (limpar) {
        limpar.addEventListener("click", dsLimparFiltros);
    }

    if (verTodos) {
        verTodos.addEventListener("click", () => {
            dsMostrarTodos = !dsMostrarTodos;
            dsAplicarFiltros();

            const galeria = document.getElementById("cards-ds");

            if (!dsMostrarTodos && galeria) {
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

function inicializarDS() {
    if (dsInicializado) return;

    if (typeof projetos === "undefined" || !Array.isArray(projetos)) {
        return;
    }

    // Mantém apenas os projetos do curso DS.
    const projetosOriginais = projetos.filter(projeto =>
        String(projeto.curso || "").trim().toUpperCase() === "DS"
    );

    dsProjetos = dsRemoverDuplicados(projetosOriginais)
        .map(dsPrepararProjeto);

    dsInicializado = true;

    dsAtualizarEstatisticas();
    dsCriarFiltrosAnos();
    dsCriarFiltroCategorias();
    dsConfigurarEventos();
    dsAplicarFiltros();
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
            inicializarDS();
            return;
        }

        if (tentativas >= 100) {
            window.clearInterval(intervalo);

            if (
                typeof projetos !== "undefined" &&
                Array.isArray(projetos)
            ) {
                inicializarDS();
            }
        }
    }, 100);
});