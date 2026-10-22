import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { onAuthStateChanged } from "firebase/auth";

import {
    doc,
    getDoc
} from "firebase/firestore";

import {
    auth,
    db
} from "../../../firebase/firebaseConfig";

import {
    listarSolicitacoes
} from "../../../services/solicitacoesService";

import "./MinhasSolicitacoes.css";

function obterDataCriacao(valor) {

    const data =
        valor?.toDate
            ? valor.toDate()
            : new Date(valor || 0);

    const timestamp =
        data.getTime();

    return Number.isNaN(timestamp)
        ? 0
        : timestamp;

}


function MinhasSolicitacoes() {

    const [solicitacoes, setSolicitacoes] =
        useState([]);

    const [perfilUsuario, setPerfilUsuario] =
        useState("");

    const [categoriaAdministrador, setCategoriaAdministrador] =
        useState("andamento");

    const [carregando, setCarregando] =
        useState(true);

    const [erro, setErro] =
        useState("");

    const [numeroUT, setNumeroUT] =
        useState("");

    const [nomeUT, setNomeUT] =
        useState("");

    const navigate =
        useNavigate();


    /* =====================================================
       CARREGAR USUÁRIO E SOLICITAÇÕES
    ===================================================== */

    useEffect(() => {

        const cancelar =
            onAuthStateChanged(
                auth,
                async (usuario) => {
                    let perfilIdentificado = "";

                    if (!usuario) {

                        setSolicitacoes([]);

                        setPerfilUsuario("");

                        setCarregando(false);

                        return;

                    }


                    try {

                        setCarregando(true);

                        setErro("");


                        /* =================================
                           BUSCAR USUÁRIO LOGADO
                        ================================= */

                        const usuarioRef =
                            doc(
                                db,
                                "Usuarios",
                                usuario.uid
                            );


                        const usuarioDoc =
                            await getDoc(
                                usuarioRef
                            );


                        if (!usuarioDoc.exists()) {

                            throw new Error(
                                "Usuário não encontrado."
                            );

                        }


                        const dadosUsuario =
                            usuarioDoc.data();

                        perfilIdentificado =
                            dadosUsuario.perfil || "";

                        const ehAdministrador =
                            perfilIdentificado === "ADMIN";

                        setPerfilUsuario(
                            perfilIdentificado
                        );

                        if (ehAdministrador) {
                            const todas =
                                await listarSolicitacoes();

                            setSolicitacoes(
                                [...todas].sort((a, b) =>
                                    obterDataCriacao(b.criadoEm) -
                                    obterDataCriacao(a.criadoEm)
                                )
                            );

                            return;
                        }


                        console.log(
                            "USUÁRIO LOGADO:",
                            dadosUsuario
                        );


                        /* =================================
                           GARANTIR PERFIL UT
                        ================================= */

                        if (
                            dadosUsuario.perfil !== "UT"
                        ) {

                            console.warn(
                                "Usuário não possui perfil UT."
                            );

                        }


                        /* =================================
                           NÚMERO DA UT DO USUÁRIO
                        ================================= */

                        const utUsuario =
                            String(
                                dadosUsuario.numeroUT ||
                                ""
                            ).trim();


                        const nomeUnidade =
                            dadosUsuario.nomeUT ||
                            dadosUsuario.nome ||
                            "";


                        if (!utUsuario) {

                            setErro(
                                "Sua conta não possui uma Unidade de Trabalho vinculada."
                            );

                            setSolicitacoes([]);

                            return;

                        }


                        setNumeroUT(
                            utUsuario
                        );


                        setNomeUT(
                            nomeUnidade
                        );


                        console.log(
                            "================================="
                        );

                        console.log(
                            "UT DO USUÁRIO:",
                            utUsuario
                        );

                        console.log(
                            "NOME DA UT:",
                            nomeUnidade
                        );

                        console.log(
                            "================================="
                        );


                        /* =================================
                           BUSCAR SOLICITAÇÕES
                        ================================= */

                        const todas =
                            await listarSolicitacoes();


                        console.log(
                            "TODAS AS SOLICITAÇÕES:",
                            todas
                        );


                        /* =================================
                           FILTRAR PELA UT
                           
                           REGRA:
                           
                           1. dadosCadastro.numeroUT
                              é o campo PRINCIPAL.

                           2. item.ut é utilizado apenas
                              para compatibilidade com
                              registros antigos.

                           3. criadoPorUid NÃO participa
                              do filtro.
                        ================================= */

                        const minhas =
                            todas.filter(
                                (item) => {

                                    const numeroUTSolicitacao =

                                        item.dadosCadastro
                                            ?.numeroUT

                                        ||

                                        item.ut

                                        ||

                                        "";


                                    const utSolicitacao =
                                        String(
                                            numeroUTSolicitacao
                                        ).trim();


                                    const pertence =
                                        utSolicitacao ===
                                        utUsuario;


                                    console.log(
                                        "FILTRO:",
                                        {
                                            protocolo:
                                                item.protocolo,

                                            utSolicitacao:
                                                utSolicitacao,

                                            utUsuario:
                                                utUsuario,

                                            pertence:
                                                pertence
                                        }
                                    );


                                    return pertence;

                                }
                            );


                        console.log(
                            "================================="
                        );

                        console.log(
                            "SOLICITAÇÕES DA UT:",
                            minhas
                        );

                        console.log(
                            "================================="
                        );


                        setSolicitacoes(
                            minhas
                        );

                    }

                    catch (erro) {

                        console.error(
                            "Erro ao carregar solicitações:",
                            erro
                        );


                        setErro(
                            perfilIdentificado === "ADMIN"
                                ? "Não foi possível carregar as solicitações."
                                : "Não foi possível carregar as solicitações da sua Unidade de Trabalho."
                        );

                    }

                    finally {

                        setCarregando(false);

                    }

                }
            );


        return () => {

            cancelar();

        };

    }, []);


    /* =====================================================
       SLA
    ===================================================== */

    function calcularSLA(
        criadoEm
    ) {

        if (!criadoEm) {

            return "-";

        }


        let data;


        if (
            typeof criadoEm.toDate ===
            "function"
        ) {

            data =
                criadoEm.toDate();

        }

        else {

            data =
                new Date(
                    criadoEm
                );

        }


        if (
            isNaN(
                data.getTime()
            )
        ) {

            return "-";

        }


        const hoje =
            new Date();


        const dias =
            Math.floor(

                (
                    hoje - data
                )
                /
                (
                    1000 *
                    60 *
                    60 *
                    24
                )

            );


        return (

            `${dias} dia${dias !== 1 ? "s" : ""}`

        );

    }

    const ehAdministrador =
        perfilUsuario === "ADMIN";

    const solicitacoesDaCategoria =
        ehAdministrador
            ? solicitacoes.filter((item) =>
                categoriaAdministrador === "concluidas"
                    ? item.status === "Concluído"
                    : item.status !== "Concluído"
            )
            : solicitacoes;


    /* =====================================================
       CARREGANDO
    ===================================================== */

    if (carregando) {

        return (

            <div className="caixaEntrada">

                <h2>

                    📄 Minhas Solicitações

                </h2>


                <p>

                    Carregando suas solicitações...

                </p>

            </div>

        );

    }


    /* =====================================================
       ERRO
    ===================================================== */

    if (erro) {

        return (

            <div className="caixaEntrada">

                <h2>

                    📄 Minhas Solicitações

                </h2>


                <div className="mensagem erro">

                    ❌ {erro}

                </div>

            </div>

        );

    }


    /* =====================================================
       TELA
    ===================================================== */

    return (

        <div className="caixaEntrada">


            <h2>

                📄 Minhas Solicitações
                {" "}
                ({solicitacoesDaCategoria.length})

            </h2>

            {
                ehAdministrador && (
                    <div
                        className="minhasSolicitacoesCategorias"
                        role="tablist"
                        aria-label="Categorias de solicitações"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={categoriaAdministrador === "andamento"}
                            className={categoriaAdministrador === "andamento" ? "ativo" : ""}
                            onClick={() => setCategoriaAdministrador("andamento")}
                        >
                            Em andamento
                            {" "}
                            ({
                                solicitacoes.filter(
                                    (item) => item.status !== "Concluído"
                                ).length
                            })
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={categoriaAdministrador === "concluidas"}
                            className={categoriaAdministrador === "concluidas" ? "ativo" : ""}
                            onClick={() => setCategoriaAdministrador("concluidas")}
                        >
                            Concluídas
                            {" "}
                            ({
                                solicitacoes.filter(
                                    (item) => item.status === "Concluído"
                                ).length
                            })
                        </button>
                    </div>
                )
            }

            {
                !ehAdministrador && (
                    <p>

                        Unidade de Trabalho:
                        {" "}

                        <strong>
                            {nomeUT}
                        </strong>

                        {" "}

                        (
                        {numeroUT}
                        )

                    </p>
                )
            }


            {solicitacoesDaCategoria.length === 0 ? (

                <div className="mensagem">

                    {
                        ehAdministrador
                            ? categoriaAdministrador === "concluidas"
                                ? "Não há solicitações concluídas."
                                : "Não há solicitações em andamento."
                            : "Você ainda não possui solicitações cadastradas para sua Unidade de Trabalho."
                    }

                </div>

            ) : (

                <table
                    className="tabelaSolicitacoes"
                >

                    <thead>

                        <tr>

                            <th>
                                Protocolo
                            </th>

                            <th>
                                UT
                            </th>

                            <th>
                                Documento
                            </th>

                            <th>
                                Status
                            </th>

                            <th>
                                SLA
                            </th>

                            <th>
                                Ação
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {solicitacoesDaCategoria.map(
                            (item) => (

                                <tr
                                    key={item.id}
                                >

                                    {/* PROTOCOLO */}

                                    <td>

                                        {
                                            item.protocolo
                                            ||
                                            "-"
                                        }

                                    </td>


                                    {/* UT */}

                                    <td>

                                        {
                                            item.dadosCadastro
                                                ?.nomeUT
                                            ||
                                            item.nomeUT
                                            ||
                                            item.ut
                                            ||
                                            "-"
                                        }

                                    </td>


                                    {/* DOCUMENTO */}

                                    <td>

                                        {
                                            item.dadosSolicitacao
                                                ?.documentosGerados
                                                ?.length

                                            ?

                                            item.dadosSolicitacao
                                                .documentosGerados
                                                .join(", ")

                                            :

                                            item.documentosGerados
                                                ?.length

                                            ?

                                            item.documentosGerados
                                                .join(", ")

                                            :

                                            "-"
                                        }

                                    </td>


                                    {/* STATUS */}

                                    <td>

                                        {
                                            item.status
                                            ||
                                            "-"
                                        }

                                    </td>


                                    {/* SLA */}

                                    <td>

                                        {
                                            calcularSLA(
                                                item.criadoEm
                                            )
                                        }

                                    </td>


                                    {/* AÇÃO */}

                                    <td>

                                        <button

                                            type="button"

                                            className="btnAbrir"

                                            onClick={() =>
                                                navigate(
                                                    `/solicitacoes/${item.id}`
                                                )
                                            }

                                        >

                                            Abrir

                                        </button>

                                    </td>

                                </tr>

                            )
                        )}

                    </tbody>

                </table>

            )}

        </div>

    );

}


export default MinhasSolicitacoes;