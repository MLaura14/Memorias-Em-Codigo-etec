
/* ==========================================
   MEMÓRIAS EM CÓDIGO — ANIMAÇÕES
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {
    const movimentoReduzido = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* REVELAÇÃO AO DESCER A PÁGINA */

    const elementosParaRevelar = document.querySelectorAll([
        "#banner .container > *",
        "#destaque .titulo-destaque",
        "#destaque .cards-destaque",
        "#pesquisa .container > *",
        "#ds .topo-curso",
        "#ds .ds-estatisticas",
        "#ds .ds-galeria-cabecalho",
        "#ds .ds-filtros",
        "#ds .rodape-curso",
        "#info .container > *",
        "#footer .container > *"
    ].join(","));

    if (movimentoReduzido) {
        elementosParaRevelar.forEach(elemento => {
            elemento.classList.add("visivel");
        });
    } else {
        elementosParaRevelar.forEach((elemento, indice) => {
            elemento.classList.add("revelar-scroll");

            // Evita atrasos exagerados em páginas com muitos elementos.
            elemento.dataset.atraso = String(indice % 4);
        });

        if ("IntersectionObserver" in window) {
            const observador = new IntersectionObserver((entradas, observer) => {
                entradas.forEach(entrada => {
                    if (entrada.isIntersecting) {
                        entrada.target.classList.add("visivel");
                        observer.unobserve(entrada.target);
                    }
                });
            }, {
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px"
            });

            elementosParaRevelar.forEach(elemento => {
                observador.observe(elemento);
            });
        } else {
            elementosParaRevelar.forEach(elemento => {
                elemento.classList.add("visivel");
            });
        }
    }

    /* CURSOR COM RASTRO DE LUZ */

    const temMouse = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;

    if (!temMouse || movimentoReduzido) return;

    const ponto = document.createElement("div");
    ponto.className = "cursor-luz";
    ponto.setAttribute("aria-hidden", "true");

    const rastro = document.createElement("div");
    rastro.className = "cursor-rastro";
    rastro.setAttribute("aria-hidden", "true");

    document.body.append(ponto, rastro);

    let cursorAtivo = false;

    document.addEventListener("pointermove", evento => {
        if (evento.pointerType !== "mouse") return;

        const x = evento.clientX;
        const y = evento.clientY;

        ponto.style.left = `${x}px`;
        ponto.style.top = `${y}px`;

        rastro.style.left = `${x}px`;
        rastro.style.top = `${y}px`;

        if (!cursorAtivo) {
            document.body.classList.add("cursor-ativo");
            cursorAtivo = true;
        }
    });

    document.addEventListener("pointerout", evento => {
        if (evento.relatedTarget === null) {
            document.body.classList.remove("cursor-ativo");
            cursorAtivo = false;
        }
    });

    /* REAÇÃO DO RASTRO SOBRE ELEMENTOS CLICÁVEIS */

    document.addEventListener("pointerover", evento => {
        if (!(evento.target instanceof Element)) return;

        const interativo = evento.target.closest(
            "a, button, .card, input, select, textarea, [role='button']"
        );

        ponto.classList.toggle("cursor-interativo", Boolean(interativo));
        rastro.classList.toggle("cursor-interativo", Boolean(interativo));
    });
});
