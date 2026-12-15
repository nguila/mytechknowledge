import { CompetencyData } from '../../types/knowledge';

export const COMP_04_SEGURANCA: CompetencyData = {
  id: 'orientacao-seguranca',
  number: '04',
  code: 'COMP-04',
  title: 'Orientação para a Segurança',
  shortTitle: 'Orientação para a Segurança',
  iconName: 'ShieldAlert',
  focusAxis: 'Prevenção de riscos, proteção de pessoas/bens/ambiente, segurança da informação, confidencialidade, cumprimento normativo e melhoria contínua dos controlos.',
  officialDefinition:
    'Priorizar a segurança no trabalho em todas as atividades e decisões, seguir as regras e procedimentos relacionados com a segurança, identificar, avaliar e mitigar riscos para si, para os outros e para o meio ambiente, identificar oportunidades de melhoria nos procedimentos e práticas de segurança.',
  framingAndContext: [
    'Na Administração Pública, a segurança abrange simultaneamente a integridade física das pessoas (trabalhadores e cidadãos), a proteção das instalações e do ambiente, a continuidade dos serviços essenciais e a salvaguarda rigorosa da informação, dos dados pessoais e dos sistemas digitais do Estado.',
    'A competência de Orientação para a Segurança traduz o compromisso inegociável de não sacrificar procedimentos de segurança e confidencialidade em nome da mera conveniência ou pressa momentânea. Mais do que cumprir normas passivamente por receio de sanção, exige postura preventiva, atenção permanente a vulnerabilidades e contributo ativo para o aperfeiçoamento dos regulamentos e mecanismos de mitigação.',
    'Num contexto marcado pelo Regulamento Geral sobre a Proteção de Dados (RGPD), pelo Quadro Nacional de Referência para a Cibersegurança, por exigências de Segurança e Saúde no Trabalho (SST) e por planos de continuidade operacional, esta competência é um pilar de confiança pública.',
  ],
  detailedInterpretation: [
    {
      id: 'cultura-seguranca-organizacoes',
      title: 'Cultura de segurança nas organizações e segurança no trabalho',
      paragraphs: [
        'Uma cultura de segurança madura existe quando a proteção das pessoas, dos ativos e da informação está integrada naturalmente na forma como o trabalho é planeado e executado em todos os níveis hierárquicos — e não tratada como um entrave burocrático separado da operação.',
        'A Segurança e Saúde no Trabalho (SST) aplica este princípio ao quotidiano profissional: ergonomia, prevenção de acidentes, sinalização de perigos físicos ou elétricos, utilização correta de equipamentos, planos de evacuação e reporte precoce de condições inseguras antes que provoquem lesões.',
      ],
    },
    {
      id: 'identificacao-avaliacao-riscos',
      title: 'Identificação e avaliação de riscos e medidas preventivas e corretivas',
      paragraphs: [
        'Gerir risco exige distinguir perigo (fonte potencial de dano), vulnerabilidade (fraqueza explorável num processo ou sistema) e risco (combinação entre probabilidade de ocorrência e severidade do impacto).',
        'A prioridade recai sempre sobre medidas preventivas — eliminar o perigo na origem, reduzir exposição através de controlos técnicos e organizacionais, segregar funções e aplicar o princípio do menor privilégio — complementadas por medidas corretivas rápidas e planos de contingência quando um evento ocorre.',
      ],
    },
    {
      id: 'cumprimento-normas-regulamentos',
      title: 'Cumprimento de normas, regulamentos e procedimentos',
      paragraphs: [
        'O cumprimento disciplinado de políticas internas, instruções de trabalho, normas técnicas e legislação aplicável constitui a linha de defesa basal da organização. Contudo, a competência vai além da obediência mecânica: implica compreender o racional de proteção subjacente a cada regra para evitar contornos informais ("atalhos inseguros") que anulam a proteção desenhada.',
      ],
    },
    {
      id: 'seguranca-informacao-confidencialidade',
      title: 'Segurança da informação, confidencialidade e proteção de dados pessoais e institucionais',
      paragraphs: [
        'Os serviços públicos tratam grandes volumes de dados pessoais sensíveis, informação financeira, processos disciplinares ou dados estratégicos de infraestruturas públicas. A segurança da informação assenta na tríade Confidencialidade, Integridade e Disponibilidade (CIA), reforçada pelo cumprimento rigoroso do RGPD e da Lei de Proteção de Dados.',
        'Na prática diária, exige controlo rigoroso de acessos (autenticação multifator, não partilha de credenciais, bloqueio de sessões), encriptação em trânsito e em repouso, verificação cuidadosa de destinatários antes do envio de informação reservada, gestão segura de suportes físicos e proteção contra engenharia social (phishing).',
      ],
    },
    {
      id: 'seguranca-fisica-ambiental',
      title: 'Segurança física, ambiental e proteção de infraestruturas',
      paragraphs: [
        'Inclui o controlo de acessos físicos a edifícios, arquivos e salas técnicas/datacenters, política de secretária limpa para documentos confidenciais, proteção contra incêndio ou falhas ambientais (climatização, energia) e gestão responsável de resíduos ou equipamentos com impacto ambiental (por exemplo, abate seguro de suportes de armazenamento ou resíduos perigosos).',
      ],
    },
    {
      id: 'melhoria-procedimentos-gestao-incidentes',
      title: 'Melhoria de procedimentos de segurança e gestão preventiva de incidentes',
      paragraphs: [
        'Os regulamentos e planos de segurança perdem eficácia se não acompanharem a evolução tecnológica e organizacional (como trabalho remoto, serviços na cloud ou novas ameaças). Avaliar criticamente processos existentes permite identificar lacunas e propor atualizações realistas.',
        'Perante incidentes ou quase-acidentes (near misses), a atuação segura privilegia a contenção imediata, a preservação de evidências, a notificação atempada através dos canais oficiais (Encarregado de Proteção de Dados, CSIRT/equipa de cibersegurança ou serviços de SST) e a revisão posterior para prevenir recorrências.',
      ],
    },
  ],
  behaviors: [
    {
      number: '01',
      title: 'Revisão, atualização e disseminação de regulamentos e procedimentos de segurança',
      officialText:
        'Contribui para a revisão, a atualização e a disseminação dos regulamentos e procedimentos de segurança e de confidencialidade.',
      detailedAnalysis: [
        'Mostra que o profissional não apenas conhece e respeita as normas vigentes, mas participa ativamente na sua manutenção e divulgação junto dos pares. Regulamentos desatualizados ou desconhecidos criam falsas sensações de proteção.',
        'Disseminar procedimentos implica explicar boas práticas de forma acessível aos colegas, integrar orientações de segurança no acolhimento de novos elementos e sinalizar normas que ficaram desalinhadas com a realidade operacional.',
      ],
      observableIndicators: [
        'Propõe atualizações a manuais ou políticas quando mudam ferramentas, fluxos ou enquadramento legal.',
        'Partilha alertas e recomendações de segurança e confidencialidade de forma clara com a equipa.',
        'Assegura que novos colaboradores ou prestadores externos conhecem as regras de acesso e sigilo antes de operar.',
        'Mantém os procedimentos de segurança em formato consultável e atualizado.',
      ],
      publicAdminApplication:
        'Colaborar na revisão periódica do regulamento interno de teletrabalho, acessos remotos e tratamento de dados pessoais, dinamizando sessões curtas de sensibilização junto das equipas operacionais.',
    },
    {
      number: '02',
      title: 'Avaliação crítica de mitigação de riscos e medidas preventivas',
      officialText:
        'Contribui para a avaliação crítica de processos de mitigação de riscos, sugerindo ajustes e medidas preventivas.',
      detailedAnalysis: [
        'Exige olhar inquisitivo e responsável sobre processos quotidianos, ambientes físicos e arquiteturas técnicas para detetar exposições desnecessárias antes da ocorrência de incidentes.',
        'Em vez de aceitar riscos latentes como inevitáveis, o profissional avalia a eficácia real dos controlos existentes e recomenda ajustes práticos proporcionais ao risco.',
      ],
      observableIndicators: [
        'Identifica falhas potenciais em circuitos físicos, acessos lógicos, partilhas de ficheiros ou procedimentos de backup.',
        'Sinaliza condições de risco laboral ou ambiental aos responsáveis competentes antes de ocorrer dano.',
        'Questiona permissões excessivas ou etapas sem verificação de segurança durante novos projetos.',
        'Participa em exercícios de simulação (evacuação, recuperação de desastres, testes de restauro) propondo melhorias.',
      ],
      publicAdminApplication:
        'Detetar que um repositório partilhado ou uma pasta de rede concede permissões de leitura/escrita genéricas a documentos com dados pessoais, propondo segmentação baseada no princípio do menor privilégio.',
    },
    {
      number: '03',
      title: 'Desenvolvimento de melhores práticas de segurança e confidencialidade da informação',
      officialText:
        'Contribui para a avaliação crítica e para o desenvolvimento de melhores práticas de segurança e de confidencialidade da informação.',
      detailedAnalysis: [
        'Foca especificamente a proteção ativa da informação institucional e dos dados pessoais face a riscos internos (erro humano, partilha indevida) e externos (intrusões, engenharia social, fugas de informação).',
        'Envolve elevar o padrão de maturidade da equipa, introduzindo hábitos e controlos mais robustos — desde anonimização/pseudonimização em testes até verificação dupla em comunicações sensíveis e classificação documental.',
      ],
      observableIndicators: [
        'Aplica rigorosamente controlo de sigilo profissional, encriptação e canais seguros para dados sensíveis.',
        'Impede o uso de dados reais de produção em ambientes de teste sem anonimização prévia.',
        'Promove práticas como gestão segura de palavras-passe, MFA, bloqueio de ecrã e limpeza documental.',
        'Analisa incidentes ou quase-incidentes de confidencialidade para extrair novos mecanismos de proteção.',
      ],
      publicAdminApplication:
        'Definir prática obrigatória de mascaramento/anonimização de dados de cidadãos antes de utilizar amostras em formação ou diagnóstico técnico, bem como verificação de remetentes e listas de distribuição em comunicações oficiais.',
    },
  ],
  associatedKnowledge: [
    'Princípios fundamentais de gestão de risco (identificação, análise, avaliação, tratamento e monitorização).',
    'Segurança da informação: tríade CIA, menor privilégio, segregação de funções, encriptação, cópias de segurança imutáveis e proteção contra phishing.',
    'Enquadramento legal e normativo essencial: RGPD (princípios, bases de licitude, minimização, prazos de notificação de violações), sigilo profissional na Administração Pública e Quadro Nacional de Referência para a Cibersegurança.',
    'Regras de Segurança e Saúde no Trabalho (SST), prevenção de acidentes, ergonomia e procedimentos de emergência.',
    'Segurança física, controlo de acessos e gestão ambiental responsável no local de trabalho.',
  ],
  associatedAttitudes: [
    'Vigilância preventiva e atenção rigorosa ao detalhe em matérias críticas.',
    'Integridade ética, sentido de dever público e respeito absoluto pelo sigilo e privacidade dos cidadãos.',
    'Coragem responsável para recusar atalhos inseguros e sinalizar vulnerabilidades mesmo sob pressão de prazos.',
    'Humildade para cumprir normas independentemente da antiguidade ou função.',
    'Prontidão e serenidade no reporte e contenção de incidentes.',
  ],
  professionalExamples: [
    {
      id: 'exemplo-prof-seguranca-1',
      title: 'Implementação de menor privilégio e testes de recuperação seguros',
      paragraphs: [
        'Numa revisão periódica de acessos administrativos e cópias de segurança, a identificação de contas genéricas partilhadas e da ausência de verificação isolada de restauros levou à introdução de contas nominais auditáveis com MFA e testes mensais automatizados em ambiente isolado (sandbox), reforçando drasticamente a postura preventiva contra falhas e ransomware.',
      ],
    },
    {
      id: 'exemplo-prof-seguranca-2',
      title: 'Prevenção de fuga acidental de dados por automatização e verificação',
      paragraphs: [
        'Após um quase-incidente relacionado com envio de anexos sensíveis por correio eletrónico comum, a adoção de partilha através de repositório interno autenticado com ligação temporária e aviso de classificação documental reduziu o risco de destinatários errados e garantiu rastreabilidade completa de acessos.',
      ],
    },
  ],
  publicAdminExamples: [
    {
      id: 'exemplo-ap-seguranca-1',
      title: 'Salvaguarda de dados pessoais e sigilo administrativo em procedimentos eletrónicos',
      paragraphs: [
        'Durante a publicação de listas de ordenação ou editais eletrónicos no âmbito de procedimentos administrativos ou concursais, o cumprimento rigoroso das regras de minimização de dados (omitindo números de identificação completos ou dados clínicos protegidos, e respeitando os prazos de retenção) concilia transparência administrativa com conformidade RGPD.',
      ],
    },
    {
      id: 'exemplo-ap-seguranca-2',
      title: 'Prevenção de riscos físicos e continuidade em instalações públicas',
      paragraphs: [
        'A verificação regular de saídas de emergência desimpedidas, o controlo rigoroso de visitas em áreas técnicas ou de arquivo reservado, a eliminação segura (destruição certificada) de suportes em papel caducados e a realização de simulacros regulares protegem trabalhadores, utentes e acervo público.',
      ],
    },
  ],
  illustrativeSituations: [
    {
      title: 'Pressão para contornar um controlo de segurança por urgência operacional',
      context:
        'Perante um prazo apertado para concluir uma entrega, é sugerida a partilha temporária de uma conta privilegiada ou o envio de uma listagem completa com dados pessoais por canal externo não cifrado.',
      challenge:
        'Responder à urgência do serviço sem abrir uma vulnerabilidade crítica nem violar normas de segurança e confidencialidade.',
      evidencedApproach:
        'Sinalizar de imediato o risco associado à alternativa insegura, recusar a partilha de credenciais ou o uso de canais não autorizados e viabilizar rapidamente a alternativa conforme (concessão temporária auditada de acesso individual com termo definido ou transferência cifrada via canal institucional aprovado).',
      behaviorsActivated: [
        'Comportamento 02 · Mitigação preventiva de risco',
        'Comportamento 03 · Salvaguarda da confidencialidade da informação',
      ],
    },
    {
      title: 'Deteção de potencial violação de dados ou mensagem suspeita (phishing)',
      context:
        'Um trabalhador deteta que recebeu um anexo suspeito dirigido à sua divisão ou apercebe-se de que um documento interno ficou acessível a um grupo mais alargado do que o previsto.',
      challenge:
        'Conter rapidamente o risco de propagação ou exposição adicional e transformar a ocorrência em melhoria duradoura.',
      evidencedApproach:
        'Interromper de imediato a exposição (revogar acesso indevido ou isolar equipamento/mensagem sem reencaminhar o ficheiro malicioso), notificar atempadamente a equipa de segurança informática e o Encarregado de Proteção de Dados com descrição factual exata, e propor ajuste preventivo nos perfis de partilha e aviso à equipa.',
      behaviorsActivated: [
        'Comportamento 01 · Atualização e alerta procedimental à equipa',
        'Comportamento 02 · Ajuste corretivo e preventivo',
        'Comportamento 03 · Proteção ativa da informação',
      ],
    },
  ],
  bestPractices: [
    'Aplicar o princípio do menor privilégio e da necessidade de conhecer em todos os acessos físicos e digitais.',
    'Nunca partilhar palavras-passe, cartões de acesso ou sessões autenticadas entre colegas.',
    'Verificar sempre destinatários, permissões de partilha e classificação de confidencialidade antes de enviar informação.',
    'Utilizar exclusivamente dados anonimizados ou sintéticos fora dos ambientes produtivos autorizados.',
    'Reportar prontamente quase-incidentes, vulnerabilidades ou condições de trabalho inseguras para prevenir ocorrências graves.',
  ],
  pitfallsToAvoid: [
    'Aceitar atalhos inseguros ("só desta vez, para despachar") que comprometem integridade, privacidade ou segurança física.',
    'Ocultar ou atrasar o reporte de um incidente ou erro de segurança por receio de exposição.',
    'Tratar normas de RGPD, cibersegurança ou SST como formalidades meramente burocráticas sem aplicação prática.',
    'Armazenar documentos institucionais ou dados pessoais em dispositivos pessoais não autorizados ou serviços públicos gratuitos não homologados.',
    'Desativar alertas, atualizações de segurança ou bloqueios automáticos por conveniência individual.',
  ],
  keyTakeaways: [
    'Orientação para a Segurança integra prevenção física, operacional, ambiental e digital como critério prioritário de decisão.',
    'Os três comportamentos oficiais valorizam a contribuição ativa para atualizar/disseminar normas, avaliar criticamente a mitigação de riscos e aperfeiçoar práticas de segurança e confidencialidade da informação.',
    'Na Administração Pública, proteger pessoas, infraestruturas e dados dos cidadãos é condição essencial da integridade e confiança no serviço público.',
  ],
};
