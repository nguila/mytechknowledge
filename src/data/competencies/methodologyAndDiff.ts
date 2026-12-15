import {
  CompetencyDifferentiationData,
  StarMethodologyData,
} from '../../types/knowledge';

export const STAR_METHODOLOGY: StarMethodologyData = {
  title: 'Metodologia de Preparação — Modelo STAR',
  subtitle:
    'Estrutura documental para organização clara, objetiva e fundamentada de evidências comportamentais a partir de experiências profissionais reais.',
  introduction: [
    'Nos procedimentos de recrutamento da Administração Pública, a Entrevista de Avaliação de Competências procura recolher evidências comportamentais concretas — aquilo que o profissional efetivamente fez em contextos de trabalho reais ou próximos da função — em vez de opiniões abstratas ou declarações genéricas sobre intenções futuras.',
    'O Modelo STAR (Situação, Tarefa, Ação e Resultado) constitui uma estrutura lógica de comunicação e organização da memória profissional. Permite apresentar um episódio real com princípio, meio e fim, destacando os comportamentos individuais observáveis e o impacto obtido para o serviço ou organização.',
    'A sua utilização eficaz exige rigor factual: cada relato deve apoiar-se exclusivamente em experiências reais e verificáveis da trajetória profissional, académica ou institucional do próprio, adaptando o grau de detalhe técnico à relevância da competência em análise.',
  ],
  components: [
    {
      letter: 'S',
      name: 'Situação',
      subtitle: 'Enquadramento factual do contexto',
      purpose:
        'Contextualizar de forma breve e precisa onde e quando ocorreu a experiência, qual era a natureza da equipa ou serviço e qual o constrangimento ou desafio existente.',
      guidingPrinciples: [
        'Delimitar o contexto organizacional (unidade orgânica, projeto, sistema ou equipa envolvida) sem desvios narrativos longos.',
        'Indicar o ponto de partida factual: prazo apertado, alteração normativa, incidente operacional ou bloqueio entre áreas.',
        'Manter esta secção concisa (cerca de 10% a 15% do relato), fornecendo apenas a informação necessária para compreender a exigência.',
      ],
      structuralFocus: 'Responde a: «Em que contexto real e sob que condições surgiu o desafio?»',
    },
    {
      letter: 'T',
      name: 'Tarefa',
      subtitle: 'Objetivo e responsabilidade atribuída',
      purpose:
        'Clarificar qual era a responsabilidade específica do profissional naquela situação e que resultado ou meta precisava de ser assegurado.',
      guidingPrinciples: [
        'Separar claramente o objetivo global da equipa da responsabilidade concreta do próprio.',
        'Explicitar restrições relevantes (prazo legal, orçamento, requisitos de segurança, disponibilidade de recursos).',
        'Evitar descrições vagas; definir o critério que determinava o cumprimento bem-sucedido da tarefa.',
      ],
      structuralFocus: 'Responde a: «Qual era exatamente o papel, o objetivo e o compromisso sob responsabilidade individual?»',
    },
    {
      letter: 'A',
      name: 'Ação',
      subtitle: 'Núcleo comportamental e decisões próprias',
      purpose:
        'Descrever sequencialmente os atos concretos, decisões, métodos, interações e critérios utilizados pelo profissional — constituindo o centro da evidência comportamental.',
      guidingPrinciples: [
        'Dedicar cerca de 55% a 60% da explicação a esta componente, pois é nela que se observam os comportamentos da competência.',
        'Distinguir com rigor o contributo individual («analisou», «coordenou», «propôs», «validou») do esforço coletivo da equipa.',
        'Explicar o raciocínio e o critério por trás das escolhas (porque se consultou determinada fonte, como se mitigou o risco, como se envolveu outro serviço).',
      ],
      structuralFocus: 'Responde a: «Que comportamentos concretos, passos técnicos e interações foram executados pelo próprio?»',
    },
    {
      letter: 'R',
      name: 'Resultado',
      subtitle: 'Impacto concreto e aprendizagem organizacional',
      purpose:
        'Evidenciar o desfecho alcançado, o benefício gerado para o serviço, equipa ou destinatários e eventuais melhorias consolidadas de forma duradoura.',
      guidingPrinciples: [
        'Apresentar efeitos concretos e verificáveis (redução de prazos, eliminação de erros recorrentes, continuidade do serviço, conformidade assegurada).',
        'Sempre que existam factos mensuráveis (tempos, taxas de cumprimento, volume processado), referi-los com sobriedade e exatidão.',
        'Incluir, quando pertinente, o que ficou institucionalizado após a ocorrência (documentação, regra preventiva, melhoria de procedimento).',
      ],
      structuralFocus: 'Responde a: «Qual foi o impacto objetivo e o valor acrescentado para o serviço ou organização?»',
    },
  ],
  structuringGuidelines: [
    {
      title: 'Especificidade factual em vez de generalizações',
      description:
        'Afirmações como «há sempre boa colaboração na equipa» ou «os riscos são sempre analisados» não constituem evidência comportamental. O relato deve ancorar-se num episódio específico, identificável no tempo, com decisões e factos observáveis.',
    },
    {
      title: 'Alinhamento explícito com os comportamentos oficiais da competência',
      description:
        'Antes de selecionar uma experiência profissional para ilustrar determinada competência, verificar se a componente Ação demonstra efetivamente os comportamentos definidos para essa competência (por exemplo, partilha ativa e comunicação na Colaboração vs. causa raiz e comparação de alternativas na Análise Crítica).',
    },
    {
      title: 'Equilíbrio temporal e clareza narrativa',
      description:
        'Evitar introduções longas sobre a história do projeto ou pormenores periféricos que consomem tempo antes de chegar à Ação. Uma proporção equilibrada situa-se em torno de 20% para Situação + Tarefa, 60% para Ação e 20% para Resultado.',
    },
    {
      title: 'Clareza sobre o contributo individual em trabalho de equipa',
      description:
        'Mesmo quando o contexto envolve equipas multidisciplinares, é essencial tornar transparente qual foi a iniciativa, coordenação, análise ou execução própria dentro do esforço coletivo, sem apropriar méritos de terceiros nem diluir o papel pessoal num «nós» indeterminado.',
    },
  ],
  pitfallsInAccounts: [
    'Permanecer no plano hipotético («o que normalmente se deve fazer») em vez de relatar um episódio real vivenciado.',
    'Concentrar quase todo o relato na explicação do problema técnico (Situação) e resumir a Ação numa frase genérica.',
    'Omitir o Resultado final, deixando por esclarecer se as ações resolveram o problema ou geraram impacto positivo.',
    'Utilizar apenas descrições coletivas vagas sem clarificar decisões e comportamentos individuais.',
    'Selecionar um exemplo cujo foco principal pertence a outra competência sem evidenciar os comportamentos da competência pretendida.',
  ],
  examples: [
    {
      competencyId: 'orientacao-colaboracao',
      competencyNumber: '01',
      competencyTitle: 'Orientação para a Colaboração',
      scenarioTitle: 'Exemplo Estrutural — Articulação interdepartamental em entrega sujeita a prazo legal',
      contextLabel: 'Ilustração documental · Projeto transversal entre área técnica e área jurídica/operacional',
      situation:
        'Durante a preparação de uma atualização obrigatória num portal de atendimento digital, verificou-se que os requisitos jurídicos e as validações informáticas estavam a ser trabalhados em paralelo por duas divisões sem pontos de contacto regulares, originando interpretações divergentes a duas semanas do prazo.',
      task:
        'Assegurar a integração técnica das regras no sistema mantendo o alinhamento completo com os requisitos legais e evitando atrasos na publicação oficial.',
      action:
        'Foi proposta e dinamizada uma reunião de alinhamento entre os pontos focais das duas áreas para mapear dependências críticas numa matriz partilhada. Elaborou-se documentação intermédia em linguagem acessível a perfis não técnicos, validada em conjunto, e estabeleceram-se revisões rápidas de quinze minutos a cada dois dias para desbloquear dúvidas mútuas e redistribuir tarefas de validação de testes entre colegas disponíveis.',
      result:
        'A atualização entrou em produção dentro do prazo legal sem inconformidades detetadas, o guia de validações partilhado passou a servir futuras alterações normativas e consolidou-se um canal direto de cooperação entre as duas divisões.',
      evidencedBehaviors: [
        'Partilha estruturada de informação e documentação acessível entre perfis distintos',
        'Construção de rede facilitadora de comunicação e valorização do contributo jurídico e técnico',
        'Assunção conjunta do objetivo comum com partilha de validações',
      ],
    },
    {
      competencyId: 'orientacao-mudanca-inovacao',
      competencyNumber: '02',
      competencyTitle: 'Orientação para a Mudança e Inovação',
      scenarioTitle: 'Exemplo Estrutural — Simplificação de processo manual recorrente com apoio à equipa',
      contextLabel: 'Ilustração documental · Modernização de fluxo interno de conferência e reporte',
      situation:
        'Numa unidade de gestão operacional, a consolidação mensal de registos de atividade era executada manualmente através de dezenas de folhas de cálculo enviadas por correio eletrónico, consumindo cerca de três dias de trabalho e originando discrepâncias de versão.',
      task:
        'Identificar uma forma de modernizar o processo de recolha e apuramento mantendo compatibilidade com os sistemas existentes e garantindo adesão dos colegas habituados ao método anterior.',
      action:
        'Foram analisadas as etapas sem valor acrescentado do circuito antigo e questionada a necessidade de retranscrição manual dos mesmos dados. Concebeu-se um protótipo de formulário estruturado com regras automáticas de validação e exportação padronizada, apresentou-se o piloto à equipa recolhendo sugestões práticas de usabilidade e organizaram-se pequenas sessões de apoio individual durante os dois primeiros meses de transição.',
      result:
        'O tempo de consolidação mensal foi reduzido de três dias para menos de duas horas, eliminaram-se os erros de transcrição entre versões e a equipa passou a utilizar os indicadores automatizados para acompanhar prazos de resposta em tempo real.',
      evidencedBehaviors: [
        'Identificação objetiva de necessidade de mudança num processo obsoleto',
        'Questionamento construtivo de pressupostos e apresentação de solução alternativa viável',
        'Incentivo e acompanhamento prático da equipa na adoção da nova ferramenta',
      ],
    },
    {
      competencyId: 'analise-critica-resolucao-problemas',
      competencyNumber: '03',
      competencyTitle: 'Análise Crítica e Resolução de Problemas',
      scenarioTitle: 'Exemplo Estrutural — Diagnóstico de causa raiz em lentidão crítica de plataforma',
      contextLabel: 'Ilustração documental · Ocorrência crítica em ambiente operacional com impacto nos utilizadores',
      situation:
        'Num período de pico de submissões eletrónicas, uma aplicação interna começou a apresentar tempos de resposta superiores a 30 segundos e erros intermitentes de timeout, afetando equipas de atendimento em simultâneo.',
      task:
        'Diagnosticar a causa efetiva da degradação a partir de evidências objetivas e apresentar uma solução viável capaz de estabilizar o serviço em tempo útil.',
      action:
        'Recolheram-se e cruzaram-se métricas de CPU/memória, registos de consultas lentas na base de dados e logs de alterações recentes em múltiplas fontes. Ao correlacionar o horário exato do início dos timeouts com o plano de execução das consultas, identificou-se que uma nova funcionalidade introduzira uma pesquisa sem índice adequado sobre uma tabela em rápido crescimento (causa raiz). Compararam-se duas opções — limitar temporariamente a consulta ou aplicar um índice concorrente sem bloqueio — executando a criação segura do índice em paralelo com monitorização contínua.',
      result:
        'A latência média regressou a menos de 200 milissegundos em poucos minutos sem perda de dados nem paragem programada, tendo sido instituída verificação obrigatória de planos de execução em revisões posteriores.',
      evidencedBehaviors: [
        'Integração sistemática de múltiplas fontes de dados e logs em ocorrência crítica',
        'Raciocínio causal rigoroso separando sintomas de causa raiz',
        'Seleção e execução de solução viável e proporcional à urgência do serviço',
      ],
    },
    {
      competencyId: 'orientacao-seguranca',
      competencyNumber: '04',
      competencyTitle: 'Orientação para a Segurança',
      scenarioTitle: 'Exemplo Estrutural — Mitigação de exposição de dados pessoais e atualização procedimental',
      contextLabel: 'Ilustração documental · Proteção de dados, menor privilégio e conformidade RGPD',
      situation:
        'Durante a preparação de um ambiente de testes para validar uma nova versão de sistema de gestão processual, constatou-se que a prática habitual consistia em copiar integralmente a base de dados de produção contendo dados pessoais reais de cidadãos para um servidor acessível a equipas alargadas.',
      task:
        'Garantir o realismo necessário aos testes funcionais assegurando simultaneamente estrita conformidade com os princípios de confidencialidade, minimização e segurança da informação.',
      action:
        'Sinalizou-se o risco de exposição indevida junto da coordenação técnica e do Encarregado de Proteção de Dados, propondo a interrupção imediata de cópias diretas de dados reais. Desenvolveu-se um procedimento automatizado de anonimização e geração de dados sintéticos preservando a estrutura referencial, restringiram-se permissões de acesso segundo o princípio do menor privilégio e atualizou-se a norma interna de preparação de ambientes, divulgando-a à equipa.',
      result:
        'Eliminou-se a presença de dados pessoais reais em ambientes não produtivos, manteve-se a eficácia integral dos testes de sistema e o procedimento passou a integrar a lista obrigatória de verificação antes de novos projetos.',
      evidencedBehaviors: [
        'Atualização e disseminação de procedimento interno de confidencialidade',
        'Avaliação crítica de risco latente com implementação de medida preventiva duradoura',
        'Promoção de melhores práticas de proteção de dados e menor privilégio',
      ],
    },
  ],
};

export const COMPETENCIES_DIFFERENTIATION: CompetencyDifferentiationData = {
  title: 'Diferenciação entre Competências',
  subtitle:
    'Análise comparativa das fronteiras conceptuais, focos de observação e critérios distintivos entre as quatro competências comportamentais.',
  introduction: [
    'Embora no exercício profissional real as quatro competências atuem frequentemente em conjunto sobre os mesmos desafios, cada uma avalia uma dimensão comportamental específica e distinta. Confundir os focos conduz muitas vezes a evidenciar comportamentos de uma competência quando se pretende demonstrar outra.',
    'Distinguir com precisão o eixo central de cada competência permite selecionar experiências profissionais mais pertinentes e destacar os aspetos corretos da atuação individual — quer o foco esteja nas relações com os outros (Colaboração), na evolução de métodos e sistemas (Mudança e Inovação), no rigor lógico e decisório (Análise Crítica e Resolução de Problemas) ou na prevenção e salvaguarda de pessoas, normas e informação (Segurança).',
  ],
  axes: [
    {
      competencyId: 'orientacao-colaboracao',
      competencyNumber: '01',
      title: 'Orientação para a Colaboração',
      primaryFocus: 'Relação com os outros, coesão e alcance conjunto de objetivos',
      triggerQuestion: 'Como atua com colegas, equipas e outros serviços para trabalhar melhor em conjunto?',
      coreAction: 'Partilhar informação, facilitar comunicação, gerir divergências e assumir responsabilidades comuns.',
      distinctionNote:
        'Mesmo perante um problema técnico ou uma mudança, o foco da Colaboração está na qualidade da articulação humana, na entreajuda e na valorização dos interlocutores — e não apenas na solução técnica isolada.',
    },
    {
      competencyId: 'orientacao-mudanca-inovacao',
      competencyNumber: '02',
      title: 'Orientação para a Mudança e Inovação',
      primaryFocus: 'Adaptação, melhoria contínua e modernização de processos ou serviços',
      triggerQuestion: 'Como antecipa evoluções, questiona rotinas existentes e apoia novas formas de trabalhar?',
      coreAction: 'Detetar oportunidades de evolução, desafiar pressupostos e apoiar a exploração de novas soluções.',
      distinctionNote:
        'Diferencia-se da Análise Crítica por focar não só a resolução de uma avaria ou ocorrência pontual para repor o normal, mas a transformação positiva do próprio processo ou serviço para um patamar superior.',
    },
    {
      competencyId: 'analise-critica-resolucao-problemas',
      competencyNumber: '03',
      title: 'Análise Crítica e Resolução de Problemas',
      primaryFocus: 'Recolha factual, raciocínio lógico causal e decisão viável em tempo útil',
      triggerQuestion: 'Como investiga factos, identifica causas raiz, pondera variáveis e escolhe soluções exequíveis?',
      coreAction: 'Integrar múltiplas fontes, diagnosticar relações de causa e efeito e propor respostas viáveis.',
      distinctionNote:
        'Diferencia-se da Mudança e Inovação pelo rigor analítico aplicado à resolução fundamentada de problemas, anomalias ou situações críticas com base em evidências verificáveis.',
    },
    {
      competencyId: 'orientacao-seguranca',
      competencyNumber: '04',
      title: 'Orientação para a Segurança',
      primaryFocus: 'Prevenção de riscos, proteção integral, cumprimento normativo e confidencialidade',
      triggerQuestion: 'Como protege pessoas, ambiente, ativos e informação e melhora procedimentos de controlo?',
      coreAction: 'Cumprir e atualizar normas, avaliar criticamente riscos e reforçar medidas preventivas e de sigilo.',
      distinctionNote:
        'Diferencia-se da Análise Crítica por colocar o critério de proteção, prevenção de dano, conformidade normativa e confidencialidade acima da mera velocidade ou conveniência operacional.',
    },
  ],
  comparisonTable: {
    title: 'Quadro Comparativo das Quatro Competências',
    headers: [
      'Competência',
      'Foco Principal',
      'Objetivo Central',
      'Comportamentos-Chave',
      'Critério Distintivo de Evidência',
    ],
    rows: [
      [
        '01 · Orientação para a Colaboração',
        'Relações interpessoais e trabalho coletivo',
        'Alcançar objetivos comuns através de redes colaborativas e clima de bem-estar',
        'Partilha de informação/recursos; rede facilitadora e valorização; assunção conjunta de objetivos',
        'Como envolveu, apoiou, escutou e alinhou equipas ou serviços distintos',
      ],
      [
        '02 · Orientação para a Mudança e Inovação',
        'Evolução, adaptação e modernização',
        'Responder aos desafios atuais e futuros melhorando processos e serviços públicos',
        'Identificar necessidades de mudança; desafiar pressupostos; apoiar exploração de novas soluções',
        'O que questionou ou transformou para evoluir além da rotina estabelecida',
      ],
      [
        '03 · Análise Crítica e Resolução de Problemas',
        'Factos, causalidade lógica e decisão',
        'Diagnosticar situações críticas com método e encontrar soluções viáveis em tempo útil',
        'Integrar fontes diversas; concluir com lógica causa-efeito; propor soluções exequíveis',
        'Que dados cruzou, que causa raiz apurou e como comparou alternativas de decisão',
      ],
      [
        '04 · Orientação para a Segurança',
        'Prevenção, normas e confidencialidade',
        'Proteger pessoas, bens, ambiente e informação mitigando riscos proativamente',
        'Atualizar/disseminar regulamentos; avaliar mitigação de riscos; desenvolver boas práticas de sigilo',
        'Que riscos identificou preventivamente e que controlos ou regras garantiu e melhorou',
      ],
    ],
  },
  overlapScenarios: [
    {
      scenarioTitle: 'Cenário 1 · Entrada em produção de um novo portal digital público',
      description:
        'Um mesmo projeto de modernização de serviço público mobiliza as quatro competências segundo o ângulo de atuação evidenciado:',
      perspectives: [
        {
          competencyTitle: 'Colaboração',
          analyticalAngle:
            'Articulação contínua entre equipa informática, juristas e balcões de atendimento, partilhando documentação e reconhecendo o papel de cada área.',
        },
        {
          competencyTitle: 'Mudança e Inovação',
          analyticalAngle:
            'Questionamento de formulários redundantes em papel, desenho de fluxo desmaterializado e apoio aos utilizadores na transição para o novo modelo.',
        },
        {
          competencyTitle: 'Análise Crítica',
          analyticalAngle:
            'Investigação de erros de validação detetados nos testes piloto, cruzando logs de API e regras legais até isolar a causa exata e corrigir o fluxo.',
        },
        {
          competencyTitle: 'Segurança',
          analyticalAngle:
            'Verificação de requisitos RGPD, autenticação forte, controlo de acessos por perfil, encriptação e atualização das normas de confidencialidade.',
        },
      ],
    },
    {
      scenarioTitle: 'Cenário 2 · Ocorrência crítica com risco de exposição de informação e atraso operacional',
      description:
        'Numa falha súbita de um sistema de gestão documental ou de backups institucionais, o ângulo comportamental distingue-se claramente:',
      perspectives: [
        {
          competencyTitle: 'Colaboração',
          analyticalAngle:
            'Comunicação transparente entre equipas de sistemas, suporte ao utilizador e direções afetadas para coordenar esforços sem atribuição de culpas.',
        },
        {
          competencyTitle: 'Mudança e Inovação',
          analyticalAngle:
            'Aproveitamento das lições aprendidas após o incidente para introduzir automatismos modernos de monitorização e eliminar passos manuais frágeis.',
        },
        {
          competencyTitle: 'Análise Crítica',
          analyticalAngle:
            'Correlação cronológica de registos de sistema e métricas para distinguir sintomas da causa raiz real e decidir a solução de retoma mais viável.',
        },
        {
          competencyTitle: 'Segurança',
          analyticalAngle:
            'Contenção imediata de acessos potencialmente expostos, salvaguarda da integridade dos backups imutáveis e reporte formal dentro dos prazos regulamentares.',
        },
      ],
    },
  ],
  synthesisPoints: [
    'Colaboração centra-se nas pessoas, relações, partilha e coesão em torno de objetivos comuns.',
    'Mudança e Inovação centra-se no futuro, questionamento de rotinas, adaptação e melhoria dos serviços.',
    'Análise Crítica e Resolução de Problemas centra-se nos factos, lógica causal, fontes múltiplas e decisões viáveis.',
    'Segurança centra-se na prevenção de riscos físicos e informacionais, cumprimento normativo e confidencialidade.',
  ],
};
