let anoSelecionado = "Todos";

function filtrarProjetos(){

    let filtrados = projetos.filter(projeto=>{

        return projeto.curso==="DS";

    });

    if(anoSelecionado!="Todos"){

        filtrados = filtrados.filter(

            projeto=>projeto.ano==anoSelecionado

        );

    }

    criarCardsCurso(filtrados);

}