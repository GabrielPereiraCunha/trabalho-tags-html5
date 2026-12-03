/**
 * js/dados.js
 * Centraliza os dados acadêmicos do LMS (Faculdade Nova Serra) e funções
 * seguras de leitura/gravação no localStorage.
 */

const LMS_STORAGE_KEYS = {
  TEMA: "educalms_tema",
  SIDEBAR: "educalms_sidebar_recolhida",
  TAREFAS: "educalms_tarefas_v2",
  NOTAS: "educalms_notas_v2",
  CHAMADOS: "educalms_chamados_suporte",
  PERFIL: "educalms_perfil_aluno"
};

const CURSOS_INICIAIS = [
  {
    id: "alg-101",
    codigo: "ADS-101",
    titulo: "Lógica de Programação: Vetores e Matrizes",
    professor: "Prof. Silva",
    categoria: "Algoritmos",
    progresso: 60,
    corClasse: "bg-blue",
    ementa: "Estruturas homogêneas unidimensionais e bidimensionais, algoritmos de busca e ordenação."
  },
  {
    id: "cs-202",
    codigo: "ADS-202",
    titulo: "C# Essencial: Condicionais e Loops",
    professor: "Prof. Costa",
    categoria: "Desenvolvimento",
    progresso: 100,
    corClasse: "bg-green",
    ementa: "Sintaxe C#, estruturas de decisão if/else, switch, laços for/while e coleções."
  },
  {
    id: "err-205",
    codigo: "ADS-205",
    titulo: "Tratamento de Erros: Try-Catch",
    professor: "Prof. Almeida",
    categoria: "Desenvolvimento",
    progresso: 25,
    corClasse: "bg-red",
    ementa: "Exceções personalizadas, blocos try-catch-finally, logs e resiliência de aplicações."
  },
  {
    id: "web-301",
    codigo: "ADS-301",
    titulo: "Programação Web: HTML, CSS e JavaScript",
    professor: "Prof.ª Mendes",
    categoria: "Web",
    progresso: 85,
    corClasse: "bg-purple",
    ementa: "Semântica HTML5, layouts responsivos com Grid/Flexbox, manipulação do DOM e bibliotecas JS."
  },
  {
    id: "bd-210",
    codigo: "ADS-210",
    titulo: "Banco de Dados Relacional e SQL",
    professor: "Prof. Nunes",
    categoria: "Dados",
    progresso: 75,
    corClasse: "bg-teal",
    ementa: "Modelagem ER, normalização, consultas JOIN, funções de agregação e transações."
  }
];

const TAREFAS_INICIAIS = [
  {
    id: 1,
    titulo: "Exercício Prático: Processamento de Matrizes",
    disciplina: "Lógica de Programação",
    prazo: "Vence hoje às 23:59",
    urgente: true,
    concluida: false,
    arquivoEnviado: ""
  },
  {
    id: 2,
    titulo: "Questionário: Estruturas Condicionais (if/else)",
    disciplina: "C# Essencial",
    prazo: "Vence em 2 dias",
    urgente: false,
    concluida: false,
    arquivoEnviado: ""
  },
  {
    id: 3,
    titulo: "Entrega 2 (Grau B): Portal LMS com JavaScript",
    disciplina: "Programação Web",
    prazo: "Vence em 4 dias",
    urgente: true,
    concluida: false,
    arquivoEnviado: ""
  },
  {
    id: 4,
    titulo: "Lista de Exercícios: Laços de Repetição em C#",
    disciplina: "C# Essencial",
    prazo: "Entregue no prazo",
    urgente: false,
    concluida: true,
    arquivoEnviado: "lista_loops_gabriel.cs"
  }
];

const NOTAS_INICIAIS = [
  {
    id: "alg-101",
    disciplina: "Lógica de Programação",
    ga: 7.5,
    gb: null
  },
  {
    id: "cs-202",
    disciplina: "C# Essencial",
    ga: 8.8,
    gb: 9.2
  },
  {
    id: "err-205",
    disciplina: "Tratamento de Erros",
    ga: 5.5,
    gb: null
  },
  {
    id: "web-301",
    disciplina: "Programação Web",
    ga: 8.0,
    gb: 8.5
  },
  {
    id: "bd-210",
    disciplina: "Banco de Dados e SQL",
    ga: 7.0,
    gb: 7.8
  }
];

/**
 * Lê dados JSON do localStorage com fallback seguro em caso de erro.
 */
function lerStorage(chave, valorPadrao) {
  try {
    const salvo = localStorage.getItem(chave);
    return salvo ? JSON.parse(salvo) : valorPadrao;
  } catch (erro) {
    console.warn("Não foi possível ler o localStorage:", erro);
    return valorPadrao;
  }
}

/**
 * Salva dados JSON no localStorage com tratamento de exceções.
 */
function salvarStorage(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch (erro) {
    console.warn("Não foi possível gravar no localStorage:", erro);
  }
}
