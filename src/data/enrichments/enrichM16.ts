import { ChapterEnrichmentMap } from './types';

export const enrichM16: ChapterEnrichmentMap = {
  'mod16-cap01': {
    extraSubtopics: [
      {
        id: 'mod16-cap01-ext01',
        title: 'Monitorização Contínua da Superfície de Exposição Externa (EASM)',
        content: [
          'Mesmo com hardening interno sólido, subdomínios esquecidos, VPNs antigas de teste ou buckets expostos criam portas de entrada externas. Ferramentas EASM descobrem continuamente ativos públicos associados aos domínios e IPs da organização.',
          'Cruzar descoberta externa com o inventário interno permite desativar serviços órfãos antes que scanners automatizados de atacantes explorem interfaces administrativas expostas.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inventário Rápido de Segurança de Endpoint via osquery (SQL)',
        language: 'sql',
        code: `-- Verificar estado de encriptação de disco e processos a escutar na rede
SELECT name, path, pid FROM processes
WHERE pid IN (SELECT DISTINCT pid FROM listening_ports WHERE address = '0.0.0.0');

SELECT * FROM disk_encryption WHERE encrypted = 0;`,
        explanation:
          'Permite consultar uniformemente servidores Linux, macOS e Windows em formato SQL para detetar discos por encriptar e serviços expostos em todas as interfaces.',
      },
    ],
    callouts: [
      {
        variant: 'best-practice',
        title: 'Regra de Ouro do Inventário Dinâmico',
        content:
          'Compare semanalmente a lista de dispositivos no Active Directory/Entra ID com a consola EDR e MDM: qualquer máquina ativa nos últimos 14 dias sem agente EDR instalado é um ponto cego prioritário.',
      },
    ],
  },

  'mod16-cap02': {
    extraSubtopics: [
      {
        id: 'mod16-cap02-ext01',
        title: 'Cobertura MITRE ATT&CK e Gestão do Ciclo de Vida de Regras SIEM',
        content: [
          'Uma regra de deteção deve ser tratada como código: versionada em Git, testada contra eventos simulados (*Atomic Red Team*) e documentada com falsos positivos esperados, severidade e procedimento de resposta (Runbook).',
          'Rever mensalmente o mapa de cobertura MITRE ATT&CK evita acumular centenas de regras repetitivas para força bruta enquanto táticas críticas como *Valid Accounts* ou *Credential Dumping* ficam sem visibilidade.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Consulta de Correlação SIEM para Impossibilidade Geográfica / Token Replay (Text)',
        language: 'text',
        code: `SigninLogs
| where TimeGenerated > ago(24h) and ResultType == 0
| summarize Locations=make_set(LocationDetails.countryOrRegion), IPs=make_set(IPAddress), Count=dcount(LocationDetails.countryOrRegion) by UserPrincipalName
| where Count >= 2`,
        explanation:
          'Identifica sessões bem-sucedidas da mesma identidade a partir de países distintos numa janela curta, útil para detetar roubo de cookies/sessões ou VPNs não autorizadas.',
      },
    ],
    comparisonTable: {
      title: 'SIEM vs. EDR/XDR vs. SOAR na Operação de Segurança',
      headers: ['Tecnologia', 'Foco Principal', 'Limitação Isolada'],
      rows: [
        ['SIEM', 'Correlação transversal de logs (Rede, Cloud, IAM, Apps)', 'Não contém ou isola endpoints diretamente sem integração'],
        ['EDR / XDR', 'Telemetria profunda de processo/memória e contenção rápida', 'Menor visibilidade sobre firewalls legacy e apps internas on-prem'],
        ['SOAR', 'Orquestração automática de enriquecimento e resposta (Playbooks)', 'Depende da qualidade e fiabilidade dos alertas recebidos'],
      ],
    },
    callouts: [
      {
        variant: 'warning',
        title: 'Armadilha da Ingestão Sem Normalização',
        content:
          'Enviar gigabytes de logs de firewall ou debug sem parser adequado apenas aumenta custos do SIEM e degrada o tempo de triagem; priorize sempre logs de autenticação, DNS, proxy e criação de processos.',
      },
    ],
  },

  'mod16-cap03': {
    extraSubtopics: [
      {
        id: 'mod16-cap03-ext01',
        title: 'Comunicação de Crise, Enquadramento Legal (RGPD / NIS2) e Lições Aprendidas',
        content: [
          'Em incidentes com potencial impacto em dados pessoais ou serviços essenciais, o relógio regulatório arranca com a deteção: o RGPD exige notificação à autoridade de controlo em 72 horas e a diretiva NIS2 impõe alerta inicial em 24 horas.',
          'Após o restauro, a reunião *blameless post-mortem* traduz a causa raiz em melhorias técnicas concretas (novas deteções SIEM, correção de gaps de IAM ou atualização de playbooks) com prazos e responsáveis.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Template Estruturado de Registo e Linha Temporal de Incidente (YAML)',
        language: 'yaml',
        code: `incident_id: INC-2026-041
severity: P1_HIGH
tactic_initial_access: Phishing_AiTM
timeline_utc:
  - time: "2026-12-16T08:12:00Z"
    event: "Utilizador clicou em link phishing e autenticou em proxy AiTM"
  - time: "2026-12-16T08:19:00Z"
    event: "Alerta SIEM/Entra ID Risk disparou"
  - time: "2026-12-16T08:26:00Z"
    event: "Contenção: sessões revogadas, password reposta e regras Inbox removidas"
metrics:
  mttd_minutes: 7
  mttc_minutes: 14`,
        explanation:
          'Padroniza o registo cronológico de evidências para suporte à investigação forense, auditoria ISO 27001 (A.5.24–A.5.28) e reporte regulatório.',
      },
    ],
    comparisonTable: {
      title: 'Fases Críticas da Resposta a Incidentes (Contenção vs. Erradicação vs. Recuperação)',
      headers: ['Fase', 'Objetivo Imediato', 'Erro Comum a Evitar'],
      rows: [
        ['Contenção', 'Travão rápido do impacto (isolar host, revogar tokens)', 'Reiniciar ou formatar a máquina antes de recolher provas voláteis'],
        ['Erradicação', 'Eliminar persistência (tarefas agendadas, backdoors, chaves OAuth)', 'Assumir que apenas apagar o executável removeu o atacante'],
        ['Recuperação', 'Repor operação com monitorização intensiva e credenciais rodadas', 'Reconectar o serviço mantendo a mesma vulnerabilidade explorada'],
      ],
    },
    callouts: [
      {
        variant: 'warning',
        title: 'Nunca Reutilize Canais Comprometidos na Crise',
        content:
          'Se houver suspeita de compromisso do servidor de e-mail ou tenant Microsoft 365, ative o canal de comunicação de contingência *out-of-band* para que o atacante não leia a estratégia de resposta.',
      },
    ],
  },

  'mod16-cap04': {
    extraSubtopics: [
      {
        id: 'mod16-cap04-ext01',
        title: 'Controlos Compensatórios Quando o Patch Imediato Não É Viável',
        content: [
          'Em sistemas críticos 24/7 ou aplicações legadas de fornecedores sem atualização disponível, aceitar o risco em silêncio é inaceitável. Deve aplicar-se um controlo compensatório documentado e com data de revisão.',
          'Exemplos práticos incluem bloquear a porta afetada na firewall, ativar assinatura virtual no WAF/IPS, restringir acesso via VPN/ZTNA a um grupo específico ou aplicar regras ASR bloqueando o componente vulnerável.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Scan Rápido de Vulnerabilidades em Contentores/Dependências com Trivy (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Verificar CVEs HIGH e CRITICAL com fix disponível e exportar resumo JSON
trivy image --severity HIGH,CRITICAL --ignore-unfixed --format table nginx:1.27-alpine`,
        explanation:
          'Permite validar imagens e pacotes locais em segundos antes de promover serviços para produção.',
      },
    ],
    diagramId: 'vuln-tvm-pentest-cycle',
    comparisonTable: {
      title: 'Priorização de Vulnerabilidades: CVSS Isolado vs. Baseada em Risco (KEV + EPSS)',
      headers: ['Critério', 'Abordagem Tradicional (CVSS)', 'Abordagem Moderna (Risco Real)'],
      rows: [
        ['Fonte de Decisão', 'Apenas pontuação teórica 0–10', 'CVSS + CISA KEV + EPSS + Exposição de Rede'],
        ['Eficiência Operacional', 'Satura equipas com milhares de alertas internos', 'Foca recursos nos ~5% com probabilidade real de ataque'],
        ['SLA Recomendado', 'Rígido por gravidade genérica', 'Dinâmico: 48h para KEV exposta vs. 30–60d interno'],
      ],
    },
  },

  'mod16-cap05': {
    extraSubtopics: [
      {
        id: 'mod16-cap05-ext01',
        title: 'Registo Formal de Aceitação de Risco e Reavaliação Periódica',
        content: [
          'Nenhum especialista de segurança aprova exceções sozinho: quando uma área de negócio precisa de operar com um risco residual elevado (ex.: sistema legado sem MFA), o risco deve ser formalmente assinado pelo *Risk Owner* executivo.',
          'Cada exceção no Registo de Riscos deve incluir justificação de negócio, controlos mitigadores temporários e validade máxima (ex.: 90 ou 180 dias) para impedir exceções permanentes.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Estrutura Declarativa de Registo de Risco e Tratamento ISO 27001 (YAML)',
        language: 'yaml',
        code: `risk_id: RSK-2026-014
asset: "Portal de Pagamentos & Base de Dados"
threat: "Exfiltração por SQL Injection / Credencial Comprometida"
inherent_risk:
  likelihood: 4
  impact: 5
  score: 20 # Crítico
treatment: Mitigate
controls_applied:
  - "ISO A.8.26: WAF + SAST/DAST obrigatório em CI/CD"
  - "ISO A.8.5: MFA FIDO2 + Private Endpoint DB"
residual_risk:
  likelihood: 1
  impact: 5
  score: 5 # Baixo/Aceitável
owner: "Diretor de Engenharia"`,
        explanation:
          'Estrutura pronta a versionar em repositório SGSI documentando risco inerente, controlos selecionados e risco residual após mitigação.',
      },
    ],
    comparisonTable: {
      title: 'As Quatro Opções de Tratamento de Risco (ISO/IEC 27005)',
      headers: ['Estratégia', 'Quando Aplicar', 'Exemplo Prático'],
      rows: [
        ['Mitigar (Reduzir)', 'Risco acima do apetite; controlo técnico/org viável', 'Implementar MFA, EDR e segmentação de rede'],
        ['Evitar (Eliminar)', 'Risco extremo supera o benefício da atividade', 'Descomissionar servidor legacy exposto sem suporte'],
        ['Transferir (Partilhar)', 'Impacto financeiro severo transferível parcialmente', 'Seguro cibernético ou cloud gerida (mantendo responsabilidade)'],
        ['Aceitar (Reter)', 'Risco residual dentro do apetite aprovado formalmente', 'Exceção assinada com revisão trimestral obrigatória'],
      ],
    },
  },

  'mod16-cap06': {
    extraSubtopics: [
      {
        id: 'mod16-cap06-ext01',
        title: 'Ciclo Joiner-Mover-Leaver (JML) e Contas de Serviço Não-Humanas',
        content: [
          'Grande parte das fugas de acesso resulta de processos manuais quando alguém muda de equipa (*Mover* acumula privilégios antigos) ou sai da organização (*Leaver* mantém contas ativas em SaaS sem SSO).',
          'Além das contas humanas, contas de serviço, tokens API e *Service Principals* exigem inventário próprio, rotação automática de segredos e restrição de privilégios por princípio de menor privilégio.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Deteção de Contas Inativas e Privilegiadas em Active Directory (PowerShell)',
        language: 'powershell',
        code: `$cutoff = (Get-Date).AddDays(-45)
Search-ADAccount -AccountInactive -TimeSpan 45.00:00:00 -UsersOnly |
  Where-Object { $_.Enabled -eq $true } |
  Select-Object Name, SamAccountName, LastLogonDate |
  Sort-Object LastLogonDate`,
        explanation:
          'Permite identificar rapidamente contas ativas sem autenticação recente para desativação preventiva em conformidade com o controlo A.5.15/A.5.18.',
      },
    ],
    diagramId: 'entra-zero-trust-pim',
    comparisonTable: {
      title: 'Modelos de Controlo de Acesso e Gestão de Privilégios',
      headers: ['Controlo', 'Mecanismo', 'Benefício de Segurança'],
      rows: [
        ['RBAC', 'Permissões atribuídas a papéis funcionais (Grupos)', 'Evita atribuições diretas a utilizadores individuais'],
        ['PAM / JIT', 'Elevação temporária aprovada por pedido e gravada', 'Elimina privilégios permanentes 24/7 (*Standing Access*)'],
        ['Zero Trust / ABAC', 'Decisão dinâmica por identidade, dispositivo, risco e localização', 'Bloqueia acessos legítimos originados de dispositivos comprometidos'],
      ],
    },
  },

  'mod16-cap07': {
    extraSubtopics: [
      {
        id: 'mod16-cap07-ext01',
        title: 'Testes Contínuos de Controlos (BAS) vs. Auditoria Pontual Anual',
        content: [
          'Um controlo pode estar marcado como "Implementado" no Excel mas falhar na prática porque o forwarder SIEM parou há duas semanas ou uma regra de firewall foi alterada numa urgência.',
          'Combinar monitorização automatizada da saúde dos agentes/controlos (*Control Health*) com simulações periódicas (BAS / Purple Team) garante prova contínua de eficácia operacional.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Calculadora Local de KRI e Eficácia de Controlos para Comité de Segurança (Python)',
        language: 'python',
        code: `metrics = {
    "edr_coverage_pct": 98.4,
    "mfa_privileged_pct": 100.0,
    "critical_kev_sla_met_pct": 91.0,
    "backup_restore_verified_pct": 100.0,
}
thresholds = {"edr_coverage_pct": 98.0, "mfa_privileged_pct": 100.0, "critical_kev_sla_met_pct": 95.0, "backup_restore_verified_pct": 100.0}

for k, val in metrics.items():
    status = "GREEN" if val >= thresholds[k] else "ACTION_REQUIRED"
    print(f"{k:28s}: {val:5.1f}% (meta >= {thresholds[k]}%) -> {status}")`,
        explanation:
          'Automatiza o semáforo mensal de Indicadores Chave de Risco (KRI) e eficácia de controlos para revisão pela gestão (Cláusula 9.1 ISO 27001).',
      },
    ],
    comparisonTable: {
      title: 'KPI vs. KRI vs. Teste de Eficácia Operacional',
      headers: ['Indicador', 'Pergunta que Responde', 'Exemplo'],
      rows: [
        ['KPI (Desempenho)', 'O controlo está implementado e a funcionar?', '% endpoints com agente EDR ativo (99%)'],
        ['KRI (Risco)', 'Onde está a subir a exposição ao risco?', 'Nº de vulnerabilidades CISA KEV fora de SLA'],
        ['Eficácia Real', 'O controlo trava realmente o ataque esperado?', 'Simulação Atomic Red Team detetada pelo SIEM em <10 min'],
      ],
    },
  },

  'mod16-cap08': {
    extraSubtopics: [
      {
        id: 'mod16-cap08-ext01',
        title: 'Preparação Prática para Auditorias Internas e Externas ISO 27001',
        content: [
          'Numa auditoria ISO/IEC 27001:2022 (Estágio 1 Documental e Estágio 2 Eficácia), o auditor pede evidências amostrais datadas: atas de Revisão pela Gestão, matriz de riscos atualizada, SoA assinada, tickets de alteração/acesso e testes de restauro.',
          'Manter um repositório estruturado de evidências por cláusula e controlo do Anexo A reduz semanas de stress pré-auditoria para um processo contínuo e previsível.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Estrutura de Declaração de Aplicabilidade (SoA) ISO/IEC 27001:2022 (YAML)',
        language: 'yaml',
        code: `soa_version: "2026.2"
standard: "ISO/IEC 27001:2022"
controls:
  - id: "A.5.15"
    title: "Controlo de acessos"
    applicable: true
    status: "Implementado"
    justification: "Requisito legal/negócio e mitigação de acesso indevido"
    evidence_ref: "Entra ID Conditional Access + Revisões Trimestrais"
  - id: "A.8.8"
    title: "Gestão de vulnerabilidades técnicas"
    applicable: true
    status: "Implementado"
    justification: "Redução de exposição a exploits conhecidos"
    evidence_ref: "Relatórios TVM + Tickets Jira SLA"`,
        explanation:
          'Permite manter a SoA rastreável e versionada com ligação direta às evidências técnicas que a comprovam.',
      },
    ],
    comparisonTable: {
      title: 'Estrutura dos 4 Temas do Anexo A da ISO/IEC 27001:2022 (93 Controlos)',
      headers: ['Domínio Anexo A', 'Nº Controlos', 'Exemplos Chave'],
      rows: [
        ['A.5 Organizacionais', '37', 'Políticas, papéis, Threat Intel, fornecedores (TPRM), incidentes, continuidade'],
        ['A.6 Pessoas', '8', 'Triagem pré-contratação, termos confidencialidade, formação e sensibilização'],
        ['A.7 Físicos', '14', 'Perímetros seguros, controlo acessos físicos, proteção equipamentos e cablagem'],
        ['A.8 Tecnológicos', '34', 'Privileged access, malware, patching (A.8.8), hardening (A.8.9), backups, criptografia, logs'],
      ],
    },
    callouts: [
      {
        variant: 'note',
        title: 'Distinção Importante em Auditoria: Políticas vs. Normas vs. Procedimentos',
        content:
          'Políticas definem o mandato e objetivos de alto nível aprovados pela Direção; Normas (Standards) definem requisitos mensuráveis (ex.: password/MFA/TLS); Procedimentos detalham o passo-a-passo operacional.',
      },
    ],
  },

  'mod16-cap09': {
    extraSubtopics: [
      {
        id: 'mod16-cap09-ext01',
        title: 'Cláusulas Contratuais de Segurança, Exit Strategy e Modelo de Responsabilidade Partilhada',
        content: [
          'Antes de contratar um serviço cloud ou SaaS, é crítico formalizar um Anexo de Segurança e DPA contendo SLA de notificação de incidentes (ex.: 24h), direito a relatórios SOC 2 Type II / ISO 27001 anuais, localização dos dados e plano de saída (*Exit Strategy*) com devolução e destruição certificada de dados.',
          'Em projetos internos, a revisão *Security by Design* nas fases iniciais (Modelação de Ameaças e Checklist de Arquitetura) evita retrabalhos dispendiosos em véspera de entrada em produção.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Checklist Security-by-Design em Formato Policy-as-Code para Novos Projetos (YAML)',
        language: 'yaml',
        code: `security_gate_new_project:
  authentication:
    sso_required: true # Entra ID / OIDC / SAML
    mfa_enforced: true
  data_protection:
    encryption_in_transit: "TLS 1.2+"
    encryption_at_rest: "AES-256 / KMS"
    secrets_in_git: false
  observability:
    audit_logs_to_siem: true
    waf_or_api_gateway: true`,
        explanation:
          'Serve como gate objetivo para aprovar a entrada em produção de novas aplicações ou integrações SaaS.',
      },
    ],
    comparisonTable: {
      title: 'Avaliação de Fornecedores por Nível de Criticidade (TPRM)',
      headers: ['Nível do Fornecedor', 'Critérios de Classificação', 'Exigências Mínimas'],
      rows: [
        ['Crítico / Tier 1', 'Trata dados sensíveis/PII ou liga-se por VPN/API ao core', 'ISO 27001 / SOC 2 Type II + DPA + SSO/MFA + Pentest anual'],
        ['Moderado / Tier 2', 'SaaS departamental sem dados críticos regulados', 'Questionário segurança + SSO/MFA + HTTPS + revisão anual'],
        ['Baixo / Tier 3', 'Sem acesso à rede interna nem dados pessoais', 'Validação básica contratual e termo de confidencialidade'],
      ],
    },
  },

  'mod16-cap10': {
    extraSubtopics: [
      {
        id: 'mod16-cap10-ext01',
        title: 'Operacionalização de Threat Intelligence (Tático, Operacional e Estratégico)',
        content: [
          'Consumir feeds de Threat Intelligence só gera valor quando é acionável: IOCs táticos (hashes, domínios C2, IPs) alimentam bloqueios e regras SIEM com janela de expiração; inteligência operacional (TTPs de grupos ransomware visando o setor) orienta o Threat Hunting e testes de deteção.',
          'Do lado humano, simulações de phishing educativas sem punição punitiva e treinos específicos por função (ex.: finanças contra fraude CEO/BEC, programadores em OWASP Top 10) aumentam significativamente a taxa de reporte precoce.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Validação e Normalização Simples de Indicadores de Compromisso (IOCs) em Python',
        language: 'python',
        code: `import re

raw_iocs = ["hxxps://login-seguro[.]evil.tld/auth", "185[.]220[.]101[.]4", "44d88612fea8a8f36de82e1278abb02f"]
for item in raw_iocs:
    refanged = item.replace("hxxp", "http").replace("[.]", ".")
    kind = "MD5" if re.fullmatch(r"[a-fA-F0-9]{32}", refanged) else ("IP" if re.fullmatch(r"\\d+\\.\\d+\\.\\d+\\.\\d+", refanged) else "URL")
    print(f"[{kind}] {refanged}")`,
        explanation:
          'Converte IOCs *defanged* de relatórios de Threat Intelligence para formato limpo pronto a pesquisar ou bloquear no SIEM/EDR.',
      },
    ],
    comparisonTable: {
      title: 'Níveis de Threat Intelligence e Público-Alvo',
      headers: ['Nível', 'Conteúdo Típico', 'Quem Utiliza'],
      rows: [
        ['Tático', 'IOCs (IPs, URLs, domínios, hashes de ficheiros)', 'SIEM, EDR, Firewalls e Proxies DNS'],
        ['Operacional', 'TTPs (MITRE ATT&CK), campanhas e ferramentas de atacantes', 'Analistas SOC, Threat Hunters e Resposta a Incidentes'],
        ['Estratégico', 'Tendências setoriais, impacto geopolítico e risco de negócio', 'CISO, Direção Executiva e Gestão de Riscos'],
      ],
    },
  },
};
