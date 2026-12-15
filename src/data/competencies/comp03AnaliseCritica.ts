import { CompetencyData } from '../../types/knowledge';

export const COMP_03_ANALISE_CRITICA: CompetencyData = {
  id: 'analise-critica-resolucao-problemas',
  number: '03',
  code: 'COMP-03',
  title: 'Análise Crítica e Resolução de Problemas',
  shortTitle: 'Análise Crítica e Problemas',
  iconName: 'SearchCheck',
  focusAxis: 'Rigor factual, interpretação sistémica de dados, diagnóstico de causa raiz, avaliação de risco e decisão atempada de soluções viáveis.',
  officialDefinition:
    'Recolher, interpretar e compreender informação relacionada com a atividade, estabelecer relações e tirar conclusões lógicas a partir de factos e dados objetivos, antecipar e sinalizar problemas, utilizar processos técnico-científicos na abordagem aos problemas, e recorrer a diferentes fontes para encontrar soluções em tempo útil.',
  framingAndContext: [
    'Em funções técnicas e superiores na Administração Pública, os problemas raramente se apresentam isolados, lineares ou com uma única resposta imediata. Incidentes operacionais, divergências entre registos administrativos, falhas em sistemas de informação, estrangulamentos processuais ou interpretações normativas complexas exigem capacidade analítica rigorosa.',
    'A competência de Análise Crítica e Resolução de Problemas distingue a reação impulsiva à superfície dos sintomas da investigação estruturada apoiada em factos, dados objetivos e método técnico-científico. Envolve igualmente a capacidade de decidir e agir em tempo útil, ponderando impactos, riscos, restrições de recursos e exequibilidade prática.',
    'Para a entidade empregadora pública, esta competência garante decisões fundamentadas, rastreáveis e proporcionais — essenciais tanto na resolução de ocorrências críticas do quotidiano como na fundamentação de pareceres, projetos ou medidas corretivas de longo prazo.',
  ],
  detailedInterpretation: [
    {
      id: 'pensamento-analitico-logico',
      title: 'Pensamento analítico, raciocínio lógico e recolha/interpretação de informação',
      paragraphs: [
        'O pensamento analítico consiste em decompor uma situação complexa nos seus elementos constituintes, identificar padrões, distinguir factos verificáveis de suposições ou opiniões não fundamentadas e estabelecer ligações lógicas consistentes entre variáveis.',
        'Recolher e interpretar informação implica consultar fontes diversas e fiáveis — logs técnicos, registos processuais, legislação aplicável, relatórios históricos e testemunhos de interlocutores operacionais — verificando a coerência e atualidade dos dados antes de concluir.',
      ],
    },
    {
      id: 'dados-evidencias-causa-raiz',
      title: 'Análise de dados e evidências, identificação de problemas e técnicas de causa raiz',
      paragraphs: [
        'Corrigir apenas o sintoma imediato de um problema garante que o mesmo incidente voltará a ocorrer. A abordagem técnico-científica procura a causa raiz através de métodos estruturados: os "5 Porquês" (questionamento iterativo até atingir a falha estrutural ou procedimental de base), o Diagrama de Ishikawa ou Espinha de Peixe (agrupando causas por pessoas, processos, tecnologia, normas e contexto), análise de Pareto (identificação dos 20% de causas que originam 80% das ocorrências) e correlação cronológica de eventos.',
        'Estabelecer relações de causa e efeito significa testar hipóteses contra evidências objetivas, evitando conclusões precipitadas baseadas apenas em coincidências temporais.',
      ],
    },
    {
      id: 'riscos-priorizacao-decisao',
      title: 'Avaliação de riscos e impactos, priorização e tomada de decisão fundamentada',
      paragraphs: [
        'Nem todos os problemas têm a mesma gravidade ou urgência. Priorizar exige cruzar dois vetores objetivos: o impacto (número de cidadãos/utilizadores afetados, implicações legais, financeiras, operacionais ou reputacionais) e a urgência ou probabilidade de agravamento em cascata.',
        'A tomada de decisão fundamentada pondera alternativas comparáveis segundo critérios transparentes — eficácia na resolução da causa, custo de implementação, prazo de execução, riscos residuais e conformidade normativa — deixando rasto claro das razões que sustentam a opção escolhida.',
      ],
    },
    {
      id: 'comparacao-solucoes-situacoes-criticas',
      title: 'Identificação e comparação de soluções e resolução em situações críticas',
      paragraphs: [
        'Para cada problema complexo devem ser desenhadas múltiplas opções de resposta (por exemplo: mitigação imediata de contenção vs. correção definitiva estrutural). Comparar soluções evita a armadilha da primeira ideia disponível.',
        'Em situações críticas — como uma paragem de sistema de atendimento, uma falha de backup crítico ou uma inconformidade grave num prazo legal iminente — a resolução divide-se frequentemente em duas fases coordenadas: contenção rápida para estabilizar o serviço dentro da janela crítica e posterior investigação definitiva da causa raiz (post-mortem sem culpabilização).',
      ],
    },
    {
      id: 'gestao-tempo-ocorrencias',
      title: 'Gestão do tempo e resposta a ocorrências em tempo útil',
      paragraphs: [
        'A análise perfeita que chega depois de esgotado o prazo legal ou após a degradação irreversível do serviço falha no critério fundamental de utilidade. Gerir o tempo na resolução de problemas significa calibrar a profundidade da investigação ao horizonte disponível, definir pontos de decisão intercalares e escalar atempadamente quando os recursos ou a autoridade necessária excedem o próprio âmbito.',
      ],
    },
  ],
  behaviors: [
    {
      number: '01',
      title: 'Integração de múltiplas fontes de informação para resposta eficaz e atempada',
      officialText:
        'Integra informação de diferentes tipos e consulta outras fontes sempre que necessário, tendo em vista uma resposta eficaz e atempada às ocorrências críticas.',
      detailedAnalysis: [
        'Evita a visão em túnel baseada numa única fonte ou num único relatório incompleto. O profissional cruza dados quantitativos, evidências técnicas, enquadramento regulamentar e informação qualitativa obtida junto de especialistas ou áreas relacionadas.',
        'Essa integração orienta-se explicitamente para a ação atempada perante ocorrências críticas, garantindo que a recolha de dados serve a decisão em tempo útil.',
      ],
      observableIndicators: [
        'Cruza registos de sistema, indicadores operacionais e testemunhos das equipas antes de diagnosticar.',
        'Consulta documentação técnica, jurisprudência, circulares ou colegas especialistas perante dúvidas fundadas.',
        'Sintetiza informação dispersa num quadro coerente e compreensível para apoiar decisões rápidas.',
        'Distingue dados confirmados de hipóteses ainda em validação durante a gestão de incidentes.',
      ],
      publicAdminApplication:
        'Perante uma discrepância grave entre dados estatísticos de duas plataformas públicas, cruzar logs de integração, regras de apuramento normativo e registos das equipas de atendimento antes de emitir nota técnica corretiva.',
    },
    {
      number: '02',
      title: 'Identificação de componentes críticas e relações de causa e efeito fundamentadas',
      officialText:
        'Identifica situações críticas e respetivas componentes, produzindo conclusões lógicas e fundamentadas, que consideram as relações de causa e efeito entre as variáveis.',
      detailedAnalysis: [
        'Traduz a capacidade de estruturar o caos de um problema complexo: isolar as variáveis relevantes, identificar o ponto crítico de rutura, distinguir causa primária de efeitos secundários e construir um raciocínio dedutivo ou indutivo defensável.',
        'Implica rigor intelectual na apresentação de conclusões, suportando cada afirmação em factos e métricas concretas em vez de impressões subjetivas.',
      ],
      observableIndicators: [
        'Decompõe incidentes complexos em componentes (infraestrutura, dados, processo humano, regra de negócio).',
        'Aplica técnicas sistemáticas (5 Porquês, árvore de falhas, linha temporal) para apurar causa raiz.',
        'Antecipa efeitos secundários ou riscos em cadeia que uma variável alterada pode desencadear.',
        'Redige pareceres, relatórios de incidente ou diagnósticos com encadeamento lógico transparente.',
      ],
      publicAdminApplication:
        'Analisar um aumento súbito de tempos de resposta num portal de serviços públicos separando camada aplicacional, base de dados, picos de procura externa e alterações recentes de configuração até isolar a causa exata.',
    },
    {
      number: '03',
      title: 'Apresentação de soluções viáveis ajustadas às exigências da situação',
      officialText:
        'Apresenta soluções viáveis que vão ao encontro das exigências das situações.',
      detailedAnalysis: [
        'A análise crítica só se completa com propostas de resolução praticáveis. Uma solução viável respeita restrições reais de tempo, orçamento, quadro legal, competências da equipa e impacto nos destinatários.',
        'Quando a solução ideal de longo prazo exige meses de implementação, o profissional propõe uma medida transitória segura que responde à exigência imediata enquanto prepara o plano definitivo.',
      ],
      observableIndicators: [
        'Formula pelo menos duas alternativas de ação comparando benefícios, custos, prazos e riscos.',
        'Propõe medidas de contenção imediatas combinadas com ações preventivas de causa raiz.',
        'Ajusta a complexidade da solução à criticidade e ao prazo imposto pela ocorrência.',
        'Define critérios objetivos para verificar após a implementação se o problema foi efetivamente resolvido.',
      ],
      publicAdminApplication:
        'Apresentar à direção um plano em duas fases para corrigir inconformidades num processo concursal ou técnico: mitigação imediata sem prejuízo dos prazos legais e ajuste estrutural do fluxo de validação.',
    },
  ],
  associatedKnowledge: [
    'Metodologias de resolução estruturada de problemas e análise de causa raiz (5 Porquês, Ishikawa, PDCA, matriz de impacto/esforço).',
    'Princípios de lógica formal, pensamento crítico e deteção de vieses cognitivos (viés de confirmação, correlação espúria).',
    'Técnicas básicas de análise de dados, leitura de indicadores, logs e evidências quantitativas.',
    'Gestão de incidentes críticos: triagem, contenção, diagnóstico, resolução, escalamento e revisão pós-incidente.',
    'Critérios de avaliação de risco, custo-benefício e exequibilidade administrativa e jurídica.',
  ],
  associatedAttitudes: [
    'Objetividade, rigor factual e ceticismo construtivo perante explicações simplistas.',
    'Calma, clareza mental e controlo emocional em situações de pressão ou urgência.',
    'Curiosidade investigativa para compreender o funcionamento real dos sistemas e processos.',
    'Pragmatismo e orientação para soluções exequíveis em tempo útil.',
    'Transparência para reconhecer lacunas de informação e consultar fontes especializadas.',
  ],
  professionalExamples: [
    {
      id: 'exemplo-prof-analise-1',
      title: 'Diagnóstico de causa raiz em falhas intermitentes de serviço',
      paragraphs: [
        'Perante falhas intermitentes que eram recorrentemente "resolvidas" apenas com reinícios manuais de serviço, a correlação cronológica entre logs de aplicação, consumo de ligações à base de dados e tarefas agendadas noturnas permitiu identificar uma fuga de conexões num processo batch específico, levando à correção definitiva em código e à eliminação das interrupções.',
      ],
    },
    {
      id: 'exemplo-prof-analise-2',
      title: 'Priorização objetiva perante múltiplos incidentes simultâneos',
      paragraphs: [
        'Durante uma janela crítica com várias ocorrências abertas em simultâneo, a aplicação de uma matriz de criticidade (impacto nos utilizadores × urgência de prazo × risco de perda de dados) permitiu canalizar recursos imediatamente para a ocorrência de maior risco sistémico, comunicando previsões realistas para os pedidos de menor impacto.',
      ],
    },
  ],
  publicAdminExamples: [
    {
      id: 'exemplo-ap-analise-1',
      title: 'Resolução de incongruências procedimentais através de análise comparada de fontes',
      paragraphs: [
        'Num procedimento de atribuição de apoios públicos onde se detetaram critérios contraditórios entre um guia operacional antigo e uma portaria recente, o cruzamento sistemático do diploma legal, de pareceres anteriores e dos casos já instruídos permitiu identificar o universo exato de processos afetados e propor uma retificação uniforme e juridicamente segura.',
      ],
    },
    {
      id: 'exemplo-ap-analise-2',
      title: 'Antecipação de estrangulamentos operacionais antes de picos de procura pública',
      paragraphs: [
        'A análise de séries históricas de submissões e tempos médios de tramitação de anos anteriores permite identificar antecipadamente as semanas de maior pressão sobre sistemas informáticos e equipas de validação, fundamentando o reforço preventivo de capacidade e testes prévios de carga.',
      ],
    },
  ],
  illustrativeSituations: [
    {
      title: 'Ocorrência crítica com prazos curtos e informação inicial contraditória',
      context:
        'A poucas horas do fecho de um prazo oficial de submissão, reporta-se uma falha na validação de ficheiros submetidos por entidades externas, com relatos divergentes sobre a origem do erro.',
      challenge:
        'Separar rapidamente factos de ruído, identificar a causa real e viabilizar uma solução antes do termo do prazo.',
      evidencedApproach:
        'Recolher amostras reais dos ficheiros rejeitados e respetivos logs de validação, cruzar com as especificações técnicas publicadas, isolar se o erro reside na regra do servidor ou no formato de origem e apresentar opções viáveis (correção imediata se for erro aplicacional ou orientação técnica clara e eventual mecanismo de contingência conforme regra institucional).',
      behaviorsActivated: [
        'Comportamento 01 · Integração rápida de múltiplas fontes',
        'Comportamento 02 · Isolamento lógico das componentes e causa',
        'Comportamento 03 · Solução viável em tempo útil',
      ],
    },
    {
      title: 'Problema recorrente sem dono claro entre várias áreas',
      context:
        'Nos últimos três meses, cerca de 10% dos processos ficam retidos num estado intermédio sem aviso automático às equipas.',
      challenge:
        'Compreender a causa sistémica do bloqueio e propor uma solução sustentável em vez de desbloqueios manuais avulsos.',
      evidencedApproach:
        'Analisar uma amostra representativa de processos retidos para identificar padrões comuns (tipo de pedido, perfil de utilizador, etapa de transição), mapear a relação causa-efeito com a ausência de alertas e regras de transição de estado, e propor alteração de fluxo associada a monitorização preventiva.',
      behaviorsActivated: [
        'Comportamento 02 · Análise de causa e efeito com base em dados',
        'Comportamento 03 · Solução estrutural exequível',
      ],
    },
  ],
  bestPractices: [
    'Verificar sempre os factos na fonte primária (logs, registos, diploma legal, dados brutos) antes de assumir diagnósticos.',
    'Separar explicitamente sintomas visíveis, fatores contribuintes e causa raiz nas análises escritas.',
    'Documentar hipóteses testadas e descartadas durante incidentes críticos para evitar repetições em equipa.',
    'Comparar opções de solução com critérios objetivos (impacto, prazo, custo, risco residual e conformidade).',
    'Equilibrar rigor analítico com sentido de urgência: agir por fases (contenção imediata + correção estrutural).',
  ],
  pitfallsToAvoid: [
    'Saltar diretamente para conclusões ou culpabilizações com base no primeiro indício superficial ("paralisia ou precipitação").',
    'Aplicar apenas soluções paliativas repetidas sem investigar porque o problema continua a regressar.',
    'Propor soluções teoricamente perfeitas mas inexequíveis face aos prazos, orçamento ou enquadramento legal.',
    'Ignorar fontes de informação externas à própria área por excesso de confiança.',
    'Prolongar indefinidamente a análise ("paralisia por análise") deixando expirar a janela útil de resposta.',
  ],
  keyTakeaways: [
    'Análise Crítica e Resolução de Problemas alia método rigoroso (factos, múltiplas fontes, relação causa-efeito) à capacidade prática de decidir e propor soluções viáveis em tempo útil.',
    'Os três comportamentos estruturantes incidem sobre a integração de informação em ocorrências críticas, a decomposição lógica de variáveis e a formulação de respostas exequíveis.',
    'Em contextos de elevada responsabilidade pública, decisões fundamentadas e baseadas em evidência protegem a qualidade do serviço e a transparência administrativa.',
  ],
};
