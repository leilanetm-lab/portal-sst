import { useState } from "react";

import AutocompleteRisco from "./cadastroRiscos/AutocompleteRisco";
import { categoriasRisco, listarRiscosPorCategoria } from "./cadastroRiscos/categoriasRisco";
import PainelResumoRiscos from "./cadastroRiscos/PainelResumoRiscos";
import ListaRiscos from "./cadastroRiscos/ListaRiscos";
import FuncoesCadastradas from "./cadastroRiscos/FuncoesCadastradas";


function CadastroRiscos({

    dadosFuncao,

    setDadosFuncao,

    funcoes,

    setFuncoes,

    setEtapa

}) {


    const [categoria, setCategoria] = useState("");

    const [risco, setRisco] = useState("");

    const [operacao, setOperacao] = useState(
        dadosFuncao.operacaoRisco ||
        ((dadosFuncao.riscos || []).some((item) => item.operacao === "exclusao")
            ? "exclusao"
            : (dadosFuncao.riscos || []).length > 0
                ? "adicionar"
                : "")
    );

    const riscosCatalogo = listarRiscosPorCategoria(categoria);

    function selecionarOperacao(novaOperacao) {
        if (operacao && operacao !== novaOperacao && (dadosFuncao.riscos || []).length > 0) {
            alert("Remova os itens já informados antes de trocar a operação.");
            return;
        }

        setOperacao(novaOperacao);
        setDadosFuncao((atual) => ({
            ...atual,
            operacaoRisco: novaOperacao
        }));
    }


    /* ============================
       VALIDAR RISCO
    ============================ */

    function riscoValido(item) {

        return (

            item.atividade?.trim() &&

            item.contato?.trim() &&

            item.epi?.trim() &&

            item.ca?.trim() &&

            item.epc?.trim() &&

            item.medidas?.trim()

        );

    }


    /* ============================
       ADICIONAR RISCO
    ============================ */

    function adicionarRisco() {

        if (!categoria) {

            alert(
                "Selecione uma categoria."
            );

            return;

        }


        if (!risco.trim()) {

            alert(
                "Selecione um risco."
            );

            return;

        }


        const existe =
            (dadosFuncao.riscos || []).some(

                item =>

                    item.risco === risco &&

                    item.categoria === categoria

            );


        if (existe) {

            alert(
                "Este risco já foi adicionado."
            );

            return;

        }


        const novo = {

            categoria,

            risco,

            atividade: "",

            contato: "",

            epi: "",

            ca: "",

            epc: "",

            medidas: "",

            valido: false

        };


        setDadosFuncao({

            ...dadosFuncao,

            riscos: [

                ...(dadosFuncao.riscos || []),

                novo

            ]

        });


        setCategoria("");

        setRisco("");

    }


    /* ============================
       ATUALIZAR RISCO
    ============================ */

    function atualizarRisco(
        index,
        dados
    ) {

        const lista = [
            ...(dadosFuncao.riscos || [])
        ];


        lista[index] = {

            ...dados,

            valido:
                !!riscoValido(dados)

        };


        setDadosFuncao({

            ...dadosFuncao,

            riscos: lista

        });

    }


    /* ============================
       EXCLUIR RISCO
    ============================ */

    function excluirRisco(index) {

        const nome =
            dadosFuncao.riscos[index].risco;


        const confirmar =
            window.confirm(

                `Deseja realmente excluir o risco?\n\n${nome}\n\nEsta ação não poderá ser desfeita.`

            );


        if (!confirmar) {

            return;

        }


        const lista = [
            ...(dadosFuncao.riscos || [])
        ];


        lista.splice(index, 1);


        setDadosFuncao({

            ...dadosFuncao,

            riscos: lista

        });

    }


    function adicionarExclusao() {
        const riscoSelecionado = risco.trim();

        if (!categoria || !riscoSelecionado.trim()) {
            alert("Selecione uma categoria e informe o risco a ser excluído.");
            return;
        }

        if ((dadosFuncao.riscos || []).some((item) =>
            item.operacao === "exclusao" &&
            item.categoria === categoria &&
            item.risco.toLocaleLowerCase() === riscoSelecionado.trim().toLocaleLowerCase()
        )) {
            alert("Este risco já foi incluído na lista de exclusões.");
            return;
        }

        setDadosFuncao((atual) => ({
            ...atual,
            operacaoRisco: "exclusao",
            riscos: [
                ...(atual.riscos || []),
                {
                    categoria,
                    categoriaNome: categoriasRisco.find((item) => item.id === categoria)?.singular || categoria,
                    risco: riscoSelecionado.trim(),
                    operacao: "exclusao",
                    justificativaExclusao: "",
                    valido: false
                }
            ]
        }));

        setRisco("");
    }


    function atualizarJustificativa(index, justificativaExclusao) {
        const lista = [...(dadosFuncao.riscos || [])];
        lista[index] = {
            ...lista[index],
            justificativaExclusao,
            valido: !!justificativaExclusao.trim()
        };

        setDadosFuncao({
            ...dadosFuncao,
            riscos: lista
        });
    }


    function removerExclusao(index) {
        setDadosFuncao({
            ...dadosFuncao,
            riscos: (dadosFuncao.riscos || []).filter((_, itemIndex) => itemIndex !== index)
        });
    }


    /* ============================
       SALVAR / ATUALIZAR FUNÇÃO
    ============================ */

    function salvarFuncao() {

        const funcaoFinalizada = {

            ...dadosFuncao,

            finalizada: true

        };


        setFuncoes((listaAtual) => {


            /*
             * Procura se esta função
             * já existe na lista.
             *
             * Usamos função + setor como
             * identificação, mantendo a
             * lógica que já existia.
             */

            const indiceExistente =
                listaAtual.findIndex(

                    item =>

                        item.funcao ===
                            funcaoFinalizada.funcao &&

                        item.setor ===
                            funcaoFinalizada.setor

                );


            /*
             * SE JÁ EXISTE:
             *
             * Substitui a versão antiga
             * pela versão atualizada.
             *
             * Isso é o que permite que
             * novos riscos e alterações
             * apareçam no resumo.
             */

            if (
                indiceExistente !== -1
            ) {

                const novaLista = [
                    ...listaAtual
                ];


                novaLista[
                    indiceExistente
                ] = funcaoFinalizada;


                return novaLista;

            }


            /*
             * SE NÃO EXISTE:
             *
             * Adiciona normalmente.
             *
             * Isso mantém o funcionamento
             * da Nova Solicitação.
             */

            return [

                ...listaAtual,

                funcaoFinalizada

            ];

        });

    }


    /* ============================
       FUNÇÃO EM ANDAMENTO
    ============================ */

    const funcaoEmAndamento =

        !!dadosFuncao.funcao &&

        (dadosFuncao.riscos || [])
            .length > 0;


    /* ============================
       ADICIONAR NOVA FUNÇÃO
    ============================ */

    function adicionarNovaFuncao() {

        if (
            (dadosFuncao.riscos || [])
                .length === 0
        ) {

            alert(

                "⚠️ Você poderá incluir uma nova função somente após finalizar completamente o cadastro da função atual."

            );

            return;

        }


        const pendentes =
            (dadosFuncao.riscos || [])
                .filter(
                    item => !item.valido
                );


        if (pendentes.length) {

            alert(

                "⚠️ Você poderá incluir uma nova função somente após finalizar completamente o cadastro da função atual."

            );

            return;

        }


        salvarFuncao();


        setDadosFuncao({

            colaborador: "",

            emContratacao: false,

            funcao: "",

            setor: "",

            tipoGHE: "",

            identificacaoGHE: "",

            descricaoAtividade: "",

            descricaoLocal: "",

            riscos: [],

            operacaoRisco: "",

            finalizada: false

        });


        setCategoria("");

        setRisco("");


        setEtapa(4);

    }


    /* ============================
       EDITAR FUNÇÃO
    ============================ */

    function editarFuncao(index) {

        if (funcaoEmAndamento) {

            alert(

                "⚠️ Finalize completamente o cadastro da função atual antes de editar outra função."

            );

            return;

        }


        const funcaoSelecionada =
            funcoes[index];


        setDadosFuncao({

            ...funcaoSelecionada

        });


        /*
         * Retira temporariamente a função
         * da lista enquanto ela está sendo
         * editada.
         */

        setFuncoes(
            (listaAtual) =>

                listaAtual.filter(
                    (_, i) => i !== index
                )

        );


        setEtapa(4);


        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    }


    /* ============================
       EXCLUIR FUNÇÃO
    ============================ */

    function excluirFuncao(index) {

        console.log(
            "Excluir função:",
            index
        );


        const confirmar =
            window.confirm(

                "Deseja realmente excluir esta função?"

            );


        if (!confirmar) {

            return;

        }


        setFuncoes(
            (listaAtual) => {

                console.log(
                    "Lista antes:",
                    listaAtual
                );


                const novaLista =
                    listaAtual.filter(
                        (_, i) =>
                            i !== index
                    );


                console.log(
                    "Lista depois:",
                    novaLista
                );


                return novaLista;

            }
        );

    }


    /* ============================
       CONTINUAR
    ============================ */

    function continuar() {

        if (operacao === "exclusao") {
            const exclusoes = (dadosFuncao.riscos || []).filter((item) => item.operacao === "exclusao");

            if (exclusoes.length === 0) {
                alert("Selecione pelo menos um risco para exclusão.");
                return;
            }

            if (exclusoes.some((item) => !item.justificativaExclusao?.trim())) {
                alert("Informe uma justificativa para cada risco selecionado.");
                return;
            }

            salvarFuncao();
            setEtapa(6);
            return;
        }

        if (operacao !== "adicionar") {
            alert("Selecione se deseja adicionar ou excluir riscos.");
            return;
        }

        if (
            (dadosFuncao.riscos || [])
                .length === 0
        ) {

            alert(
                "Cadastre pelo menos um risco."
            );

            return;

        }


        const pendentes =
            (dadosFuncao.riscos || [])
                .filter(
                    item => !item.valido
                );


        if (pendentes.length) {

            alert(

                `Existem ${pendentes.length} risco(s) pendente(s).`

            );

            return;

        }


        /*
         * IMPORTANTE:
         *
         * Aqui salvamos a versão atual
         * da função antes de ir para
         * o resumo.
         *
         * Na correção isso substitui
         * a função antiga.
         */

        salvarFuncao();


        setEtapa(6);

    }


    return (

        <div className="card">


            <h2>

                ☣ Cadastro de Riscos Ocupacionais

            </h2>


            <p className="descricao">

                {operacao === "exclusao"
                    ? "Solicite a retirada de riscos do inventário desta função/GHE."
                    : "Cadastre todos os riscos identificados para esta função."}

            </p>


            <p className="subtituloRevisao">O que deseja realizar nesta função?</p>

            <div className="cardsRevisao">
                <label className={`cardRevisao ${operacao === "adicionar" ? "selecionado" : ""}`}>
                    <input
                        type="radio"
                        name="operacaoRisco"
                        value="adicionar"
                        checked={operacao === "adicionar"}
                        onChange={() => selecionarOperacao("adicionar")}
                    />
                    <div><h3>Adicionar risco(s)</h3></div>
                </label>

                <label className={`cardRevisao ${operacao === "exclusao" ? "selecionado" : ""}`}>
                    <input
                        type="radio"
                        name="operacaoRisco"
                        value="exclusao"
                        checked={operacao === "exclusao"}
                        onChange={() => selecionarOperacao("exclusao")}
                    />
                    <div><h3>Excluir risco(s)</h3></div>
                </label>
            </div>


            {operacao === "adicionar" && <>
            <div className="linha">


                <div className="campo">

                    <label>

                        Categoria

                        <span className="obrigatorio">
                            *
                        </span>

                    </label>


                    <select

                        value={categoria}

                        onChange={
                            (e) =>
                                setCategoria(
                                    e.target.value
                                )
                        }

                    >

                        <option value="">

                            Selecione...

                        </option>


                        {categoriasRisco.map((item) => (
                            <option key={item.id} value={item.id}>{item.plural}</option>
                        ))}

                    </select>

                </div>


                <div className="campo">

                    <label>

                        Risco

                        <span className="obrigatorio">
                            *
                        </span>

                    </label>


                    <AutocompleteRisco

                        categoria={
                            categoria
                        }

                        value={
                            risco
                        }

                        onChange={
                            setRisco
                        }

                    />

                </div>

            </div>


            <PainelResumoRiscos

                riscos={
                    dadosFuncao.riscos || []
                }

            />


            <FuncoesCadastradas

                funcoes={
                    funcoes
                }

                onEditar={
                    editarFuncao
                }

                onExcluir={
                    excluirFuncao
                }

            />


            <hr className="divisor" />


            <ListaRiscos

                riscos={
                    dadosFuncao.riscos || []
                }

                onExcluir={
                    excluirRisco
                }

                onAtualizar={
                    atualizarRisco
                }

            />


            <div className="rodape">


                <button

                    type="button"

                    className="cancelar"

                    onClick={
                        () => setEtapa(4)
                    }

                >

                    ← Voltar

                </button>


                <button

                    type="button"

                    onClick={
                        adicionarRisco
                    }

                    disabled={

                        !categoria ||

                        !risco.trim()

                    }

                >

                    + Adicionar risco

                </button>


                <button

                    type="button"

                    className="salvar"

                    onClick={
                        adicionarNovaFuncao
                    }

                >

                    + Adicionar Nova Função

                </button>


                <button

                    type="button"

                    className="salvar"

                    onClick={
                        continuar
                    }

                >

                    Continuar →

                </button>


            </div>
            </>}


            {operacao === "exclusao" && <div className="formularioExclusaoRiscos">
                <div className="linha">
                    <div className="campo">
                        <label>Categoria do risco <span className="obrigatorio">*</span></label>
                        <select
                            value={categoria}
                            onChange={(evento) => {
                                setCategoria(evento.target.value);
                                setRisco("");
                            }}
                        >
                            <option value="">Selecione...</option>
                            {categoriasRisco.map((item) => (
                                <option key={item.id} value={item.id}>{item.singular}</option>
                            ))}
                        </select>
                    </div>

                    <div className="campo">
                        <label>Risco a ser excluído <span className="obrigatorio">*</span></label>
                        <AutocompleteRisco
                            categoria={categoria}
                            value={risco}
                            onChange={setRisco}
                        />
                        <small className="riscoManualLabel">
                            Se não encontrar no catálogo, informe o nome e adicione à lista.
                        </small>
                    </div>
                </div>

                {categoria && riscosCatalogo.length === 0 && (
                    <p className="avisoSemRiscos">Não há riscos no catálogo desta categoria. Informe o nome manualmente.</p>
                )}

                <div className="acoesExclusaoRisco">
                    <button
                        type="button"
                        onClick={adicionarExclusao}
                        disabled={!categoria || !risco.trim()}
                    >
                        + Adicionar à lista de exclusão
                    </button>
                </div>

                {(dadosFuncao.riscos || []).some((item) => item.operacao === "exclusao") && (
                    <div className="listaExclusaoRiscos">
                        {(dadosFuncao.riscos || []).map((item, index) => item.operacao === "exclusao" && (
                            <article className="itemExclusaoRisco" key={`${item.categoria}-${item.risco}`}>
                                <div className="cabecalhoExclusaoRisco">
                                    <div>
                                        <span>{item.categoria}</span>
                                        <h3>{item.risco}</h3>
                                    </div>
                                    <button type="button" className="removerExclusaoRisco" onClick={() => removerExclusao(index)}>
                                        Remover
                                    </button>
                                </div>
                                <label>
                                    Justificativa da exclusão <span className="obrigatorio">*</span>
                                    <textarea
                                        rows="3"
                                        value={item.justificativaExclusao || ""}
                                        onChange={(evento) => atualizarJustificativa(index, evento.target.value)}
                                        placeholder="Informe por que este risco deve ser retirado do inventário."
                                    />
                                </label>
                            </article>
                        ))}
                    </div>
                )}

                <div className="rodape">
                    <button type="button" className="cancelar" onClick={() => setEtapa(4)}>
                        ← Voltar
                    </button>
                    <button type="button" className="salvar" onClick={adicionarNovaFuncao}>
                        + Adicionar Nova Função
                    </button>
                    <button type="button" className="salvar" onClick={continuar}>
                        Continuar →
                    </button>
                </div>
            </div>}


        </div>

    );

}


export default CadastroRiscos;