import { ModuleData } from '../../types/knowledge';

export const module19: ModuleData = {
  id: 'detection-engineering',
  number: '19',
  slug: 'detection-engineering-siem-mitre-telemetria',
  title: 'Detection Engineering, SIEM Multi-Plataforma, MITRE ATT&CK & Telemetria',
  shortTitle: 'Detection Engineering & SIEM',
  domain: 'protecao-continuidade',
  domainLabel: 'Proteção & Continuidade',
  iconName: 'SearchCheck',
  description:
    'Engenharia de Deteção ponta-a-ponta: desenho, desenvolvimento, teste e otimização de regras e casos de uso; ciclo de vida completo (Detection-as-Code); cobertura e análise de lacunas MITRE ATT&CK; qualidade de telemetria; redução de falsos positivos e alert fatigue; deteções comportamentais baseadas em Threat Intelligence e TTPs; colaboração entre SOC, Threat Hunting, DFIR, Red Team e Security Engineering; métricas de eficácia e domínio de plataformas SIEM modernas (Microsoft Sentinel, Google SecOps, Splunk ES, IBM QRadar, Cortex XSIAM, CrowdStrike Next-Gen SIEM e FortiSIEM), Windows/AD/Entra ID e protocolos de rede.',
  objectives: [
    'Gerir o ciclo de vida completo da deteção como código (Detection-as-Code): design, desenvolvimento, testes unitários/replay, CI/CD, deploy, tuning e melhoria contínua.',
    'Dominar linguagens de deteção e correlação em múltiplas plataformas SIEM (KQL, YARA-L, SPL, AQL, XQL) garantindo interoperabilidade com Sigma.',
    'Mapear cobertura e identificar lacunas com precisão usando MITRE ATT&CK, avaliando requisitos de telemetria (Windows, AD, Entra ID, EDR, DNS, HTTP/HTTPS, VPN, Firewall).',
    'Reduzir falsos positivos e alert fatigue através de Risk-Based Alerting (RBA), métricas (TPR, FPR, Precision, MTTD) e retroalimentação contínua com SOC, Threat Hunters, DFIR e Red Teams.',
  ],
  chapters: [
    {
      id: 'mod19-cap01',
      number: '01',
      title: 'Ciclo de Vida Completo da Deteção & Detection-as-Code (DaC)',
      subtitle: 'Da hipótese de ameaça e requisitos de telemetria ao versionamento Git, testes automatizados em CI/CD, deploy multi-SIEM e tuning contínuo.',
      definition: [
        'Detection Engineering aplica rigor de Engenharia de Software à criação e manutenção de regras de deteção de ameaças: em vez de regras criadas manualmente na consola Web do SIEM sem histórico nem testes, cada regra nasce como código versionado em Git (YAML/Sigma, KQL, YARA-L ou SPL), acompanhada de metadados MITRE ATT&CK, casos de teste positivos/negativos e runbook de triagem.',
        'Gerir o ciclo de vida completo significa controlar todas as fases: Design (hipótese + telemetria) -> Desenvolvimento -> Testes (sintaxe, unit tests, log replay, emulação Purple Team) -> Deployment faseado -> Tuning pós-produção -> Revisão periódica ou depreciação.',
      ],
      theory: [
        'O modelo Detection-as-Code (DaC) resolve os três maiores problemas dos SOC tradicionais: ausência de rastreabilidade (ninguém sabe quem alterou uma exclusão crítica), regressões silenciosas após alterações de parsing, e falta de documentação operacional para analistas N1/N2.',
        'Um repositório DaC maduro impõe revisão por pares (Pull Request), validação automática de esquema (campos obrigatórios: `id`, `author`, `severity`, `mitre_attack`, `data_sources`, `false_positives`, `runbook_url`), testes contra datasets benignos e maliciosos, e deployment automático via API/Terraform/GitHub Actions.',
      ],
      technicalDetails: [
        {
          id: 'mod19-cap01-sub01',
          title: 'Fases do Ciclo de Vida: Design, Build, Test, Deploy, Tune & Retire',
          content: [
            '1. Design & Hipótese: definir o comportamento malicioso alvo (não apenas um hash ou IP efémero), validar fontes de log necessárias e estimar volume de eventos.',
            '2. Build & Documentação: escrever lógica clara com comentário de intenção e runbook de investigação ligado diretamente no alerta.',
            '3. Test & Validation: validar sintaxe, testar contra logs reais históricos (*historical backtesting* de 7–30 dias) e validar deteção com ataque simulado (Atomic Red Team).',
            '4. Deploy, Tuning & Retire: publicar primeiro em modo informacional/canary (`staging`), afinar ruído com exclusões cirúrgicas e arquivar regras obsoletas que já não geram valor.',
          ],
        },
        {
          id: 'mod19-cap01-sub02',
          title: 'Detection-as-Code (DaC) com Sigma, Git e Pipelines CI/CD',
          content: [
            'Sigma atua como formato neutro em YAML que descreve assinaturas de log independentemente do SIEM destino, sendo transpilado automaticamente via `sigma-cli` / `pySigma` para KQL (Microsoft Sentinel), SPL (Splunk), YARA-L (Google SecOps) ou Lucene.',
            'Regras que exigem joins temporais complexos ou funções proprietárias de risco mantêm-se em código nativo dentro do mesmo repositório Git, mantendo o mesmo rigor de PR review e deploy automatizado.',
          ],
        },
        {
          id: 'mod19-cap01-sub03',
          title: 'Testes Unitários, Replay de Logs e Validação em Canary/Staging',
          content: [
            'Antes de ativar uma regra em produção, o pipeline CI executa testes com pares de payloads JSON: pelo menos um evento `True Positive` (deve disparar) e vários eventos `True Negative` benignos semelhantes (ex.: scripts administrativos legítimos de SCCM/Intune).',
            'Em seguida, uma consulta retrospetiva no SIEM (`lookback 14d`) confirma que a nova regra não gera centenas de alertas por dia antes de ser promovida a alerta acionável para o SOC.',
          ],
        },
        {
          id: 'mod19-cap01-sub04',
          title: 'Padronização, Runbooks Vivos e Governação de Regras',
          content: [
            'Cada regra deve cumprir um contrato de qualidade: título descritivo (Técnica + Plataforma + Comportamento), tags MITRE normalizadas, severidade calibrada pelo impacto real no negócio e passos de triagem concretos (o que verificar nos 5 minutos antes e depois do evento).',
          ],
        },
      ],
      architecture: {
        description: [
          'Pipeline completo de Detection-as-Code interligando Git, validação automática em CI/CD, transpilação multi-SIEM, testes de regressão e ciclo contínuo de tuning com o SOC.',
        ],
        diagramId: 'detection-lifecycle-dac',
        components: [
          {
            name: 'Repositório Git DaC',
            role: 'Fonte única de verdade para regras, watchlists, exclusões e runbooks.',
            details: 'Histórico auditável, code owners e revisão obrigatória por pares.',
          },
          {
            name: 'CI Pipeline (sigma-cli / pytest)',
            role: 'Linter de metadados, transpilação e testes unitários positivos/negativos.',
            details: 'Bloqueia PRs sem mapeamento MITRE, sem runbook ou com exclusões demasiado amplas.',
          },
          {
            name: 'Deploy & Tuning Loop',
            role: 'Publicação automática em Staging/Produção via REST/Terraform + feedback SOC.',
            details: 'Regressa ao Git para afinar falsos positivos e medir KPIs contínuos.',
          },
        ],
      },
      usageExamples: [
        'Gerir 150+ regras num catálogo unificado que alimenta simultaneamente Microsoft Sentinel e Splunk ES sem divergência manual.',
      ],
      codeExamples: [
        {
          title: 'Regra Sigma Padronizada com Metadados MITRE, Campos e Exclusões Seguras (YAML)',
          language: 'yaml',
          explanation:
            'Exemplo completo de regra Sigma pronta para Detection-as-Code detetando execução codificada suspeita de PowerShell com filtragem explícita de falsos positivos administrativos.',
          code: `title: Suspicious Encoded PowerShell Execution Outside Admin Tooling
id: 9b3e4f1a-6c2d-4e8a-9f12-71c8a9e04112
status: production
description: Deteta execucao de PowerShell com argumentos Base64 codificados fora de agentes de gestao autorizados.
author: Detection Engineering Team
date: 2026-03-10
references:
  - https://attack.mitre.org/techniques/T1059/001/
tags:
  - attack.execution
  - attack.t1059.001
  - attack.defense_evasion
  - attack.t1027
logsource:
  category: process_creation
  product: windows
detection:
  selection_img:
    Image|endswith:
      - '\\powershell.exe'
      - '\\pwsh.exe'
  selection_cli:
    CommandLine|contains:
      - ' -enc '
      - ' -EncodedCommand '
      - 'FromBase64String('
  filter_legit_mgmt:
    ParentImage|endswith:
      - '\\CcmExec.exe'
      - '\\IntuneManagementExtension.exe'
    User: 'NT AUTHORITY\\SYSTEM'
  condition: selection_img and selection_cli and not filter_legit_mgmt
falsepositives:
  - Scripts legados de deployment que ainda utilizam wrapper Base64 sob contas de automacao.
level: high
fields:
  - ComputerName
  - User
  - ParentImage
  - CommandLine`,
        },
        {
          title: 'Pipeline CI/CD GitHub Actions para Validação & Transpilação Sigma (YAML)',
          language: 'yaml',
          explanation:
            'Automação que valida o schema de todas as regras Sigma, transpila para KQL e SPL e falha se existirem erros de sintaxe ou campos inválidos.',
          code: `name: Detection-as-Code CI
on:
  pull_request:
    paths: ['rules/**']
jobs:
  validate-and-build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - name: Instalar Sigma CLI e Backends
        run: pip install sigma-cli pySigma-backend-microsoft365defender pySigma-backend-splunk
      - name: Validar Schema e Regras Sigma
        run: sigma check rules/
      - name: Transpilar para KQL e Splunk SPL
        run: |
          mkdir -p dist/kql dist/spl
          sigma convert -t microsoft365defender -p sysmon -o dist/kql/rules.kql rules/
          sigma convert -t splunk -p splunk_windows -o dist/spl/rules.spl rules/`,
        },
        {
          title: 'Validador Automático de Contrato DaC e Cobertura de Runbook (Python)',
          language: 'python',
          explanation:
            'Script de quality gate que garante que nenhuma regra entra em produção sem tags MITRE ATT&CK, descrição de falsos positivos e referência a runbook.',
          code: `def validate_rule_contract(rule: dict) -> list[str]:
    errors = []
    for req in ("id", "title", "level", "tags", "falsepositives", "custom_runbook"):
        if not rule.get(req):
            errors.append(f"Campo obrigatorio em falta: {req}")
    tags = rule.get("tags", [])
    if not any(str(t).startswith("attack.t") for t in tags):
        errors.append("Falta tag de tecnica MITRE ATT&CK (ex: attack.t1059.001)")
    if rule.get("level") in ("high", "critical") and not str(rule.get("custom_runbook", "")).startswith("https://"):
        errors.append("Regras high/critical exigem URL valido de runbook de triagem")
    return errors`,
        },
      ],
      comparisonTable: {
        title: 'Abordagem Ad-Hoc na Consola SIEM vs. Detection-as-Code (DaC)',
        headers: ['Dimensão', 'Criação Manual no SIEM', 'Detection-as-Code (Git + CI/CD)'],
        rows: [
          ['Controlo de Versões', 'Sem diff nem rollback fácil de alterações', 'Git history completo, blame, rollback em 1 minuto'],
          ['Testes antes de Produção', 'Testado ao vivo sobre analistas SOC', 'Unit tests + backtest histórico + Purple validation'],
          ['Portabilidade Multi-SIEM', 'Regras presas a uma única sintaxe proprietária', 'Sigma + transpilers geram KQL, SPL, YARA-L em paralelo'],
          ['Documentação & Runbooks', 'Conhecimento tácito na cabeça do autor', 'Obrigatória no PR e injetada no alerta do SIEM'],
        ],
      },
      advantages: [
        'Elimina desvios entre ambientes, reduz drasticamente regressões e acelera a entrega segura de novas deteções após incidentes ou novos CVEs.',
      ],
      limitations: [
        'Requer investimento inicial em pipelines CI/CD, normalização de schemas e disciplina de Pull Requests mesmo sob urgência.',
      ],
      bestPractices: [
        'Manter uma fase obrigatória de `Shadow / Informacional` de 7 dias para regras novas de alto volume antes de paginar o SOC.',
        'Separar listas de exclusão (`allowlists`) em ficheiros/tabelas versionadas com data de expiração (TTL) para evitar exceções eternas.',
      ],
      enterpriseUseCases: [
        'Equipas de Detection Engineering gerindo ambientes híbridos ou MSSPs com múltiplos clientes em plataformas SIEM distintas.',
      ],
      relatedTechnologies: [
        { name: 'SigmaHQ / pySigma', relationship: 'Linguagem neutra padrão da indústria para assinaturas de deteção portáteis.' },
        { name: 'Terraform / Sentinel Repositories', relationship: 'Infraestrutura-como-Código para sincronizar regras do Git com o SIEM.' },
      ],
      callouts: [
        {
          variant: 'best-practice',
          title: 'Nunca edite regras de produção diretamente na UI sem sincronizar com Git',
          content: 'Qualquer ajuste rápido feito durante um incidente deve ser retro-importado no repositório no mesmo dia (ou bloqueado via GitOps Drift Check), caso contrário será sobrescrito no próximo deploy.',
        },
      ],
      summary: [
        'Detection-as-Code transforma regras de segurança em software testável, auditável, portátil e documentado ao longo de todo o seu ciclo de vida.',
      ],
    },
    {
      id: 'mod19-cap02',
      number: '02',
      title: 'Análise de Telemetria, Fontes de Dados & Qualidade de Logs',
      subtitle: 'Audit policies, Sysmon, OCSF/ASIM/CIM, deteção de fontes silenciosas, parsing rigoroso e otimização de ingestão (DCR).',
      definition: [
        'Uma regra de deteção perfeita falha completamente se a telemetria subjacente estiver ausente, truncada, mal normalizada ou atrasada. Analisar telemetria significa validar não apenas se o log chega ao SIEM, mas se contém os campos críticos (`CommandLine`, `ParentImage`, `ClientIP`, `UserPrincipalName`, `QueryName`) necessários para distinguir atividade legítima de ataque.',
      ],
      theory: [
        'A maior parte das lacunas de deteção em empresas não vem da falta de regras no SIEM, mas de *blind spots* de telemetria: ausência de `Audit Process Creation` com linha de comandos no Windows, logs de DNS sem registo de clientes internos atrás de NAT, ou políticas cloud sem `Data Events` ativados.',
        'Modelos comuns de informação como **OCSF** (Open Cybersecurity Schema Framework), **Microsoft ASIM** e **Splunk CIM** abstraem diferenças entre fornecedores (ex.: Palo Alto vs. Fortinet vs. Zeek), permitindo escrever uma única regra sobre `NetworkSession` ou `DnsActivity`.',
      ],
      technicalDetails: [
        {
          id: 'mod19-cap02-sub01',
          title: 'Requisitos Mínimos de Telemetria por Superfície (Endpoint, Identity, Network, Cloud)',
          content: [
            'Endpoint/Windows: Event IDs `4688` (com Command Line logging), `4624/4625/4648`, `4768/4769/4776`, `4662`, `1102`, `7045`, complementados por **Sysmon** (IDs 1, 3, 7, 8, 10, 11, 13, 22) ou telemetria EDR equivalente.',
            'Identidade & Cloud: Entra ID `SigninLogs`, `NonInteractiveUserSignInLogs`, `AuditLogs`, AD FS/DC Security logs, AWS CloudTrail, Azure Activity/KeyVault Diagnostic Logs e registos SaaS (M365 Unified Audit Log).',
          ],
        },
        {
          id: 'mod19-cap02-sub02',
          title: 'Normalização de Schemas: OCSF, Microsoft ASIM e Splunk CIM',
          content: [
            'Sem normalização, uma regra para deteção de C2 por DNS precisaria de consultar nomes de campos diferentes por fabricante (`query`, `qname`, `DnsQuery`, `dest_dns`).',
            'Parsers normalizados garantem timestamps em UTC (`EventTime`), IPs separados de portas, domínios em minúsculas e códigos de resultado padronizados.',
          ],
        },
        {
          id: 'mod19-cap02-sub03',
          title: 'Silent Log Source Monitoring & Saúde da Ingestão',
          content: [
            'Agentes parados, certificados expirados ou alterações de firewall podem silenciar uma fonte crítica sem disparar erro óbvio. Regras meta-operacionais monitorizam o heartbeat por `Computer` / `SourceSystem` e variação abrupta de EPS (Events Per Second).',
            'Atrasos de ingestão (*Ingestion Latency* > janela de execução da regra) provocam falhas silenciosas: se a regra corre de 5 em 5 minutos olhando aos últimos 5 minutos, logs que cheguem com 8 minutos de atraso nunca são avaliados.',
          ],
        },
        {
          id: 'mod19-cap02-sub04',
          title: 'Filtragem na Origem & Data Collection Rules (DCR) sem Cegueira',
          content: [
            'Filtrar ruído de baixo valor na ingestão (ex.: logs de firewall de *deny* trivial em portas aleatórias ou eventos Sysmon de processos estáticos assinados conhecidos) reduz custos de SIEM em 30–60% e financia a recolha de telemetria de alto valor (PowerShell ScriptBlock `4104`, DNS interno, LDAP queries).',
          ],
        },
      ],
      architecture: {
        description: [
          'Cadeia de qualidade de telemetria desde o produtor de logs até ao schema normalizado pronto para correlação SIEM.',
        ],
        components: [
          {
            name: 'Coletores & Agentes (AMA / Cribl / Vector / NXLog)',
            role: 'Recolha fiável com buffering local e transformações DCR antes do SIEM.',
            details: 'Remove campos supérfluos e encaminha cópias baratas para Data Lake/Object Storage.',
          },
          {
            name: 'Camada de Parsing & Normalização (OCSF / ASIM)',
            role: 'Mapeamento consistente de campos, tipos, timestamps UTC e enriquecimento GeoIP/Asset.',
            details: 'Garante portabilidade e fiabilidade nas queries de deteção.',
          },
          {
            name: 'Telemetry Health Monitor',
            role: 'Deteção proativa de fontes silenciosas, campos nulos críticos e latência de ingestão.',
            details: 'Alimenta o cálculo real de confiança de cobertura MITRE ATT&CK.',
          },
        ],
      },
      usageExamples: [
        'Detetar que um Domain Controller deixou de enviar logs de autenticação Kerberos há mais de 30 minutos antes que ocorra um ataque sem visibilidade.',
      ],
      codeExamples: [
        {
          title: 'Deteção de Fontes Silenciosas e Latência de Ingestão (KQL - Microsoft Sentinel)',
          language: 'text',
          explanation:
            'Query KQL que identifica hosts/coletores que enviaram eventos nos últimos 7 dias mas ficaram silenciosos nas últimas 2 horas, medindo também o atraso médio entre geração e ingestão.',
          code: `Heartbeat
| where TimeGenerated > ago(7d)
| summarize LastSeen = max(TimeGenerated), AvgLatencySec = avg(datetime_diff('second', ingestion_time(), TimeGenerated)) by Computer, OSType
| where LastSeen < ago(2h) or AvgLatencySec > 300
| extend Status = iff(LastSeen < ago(2h), "SilentHost", "HighIngestionLatency")
| order by LastSeen asc`,
        },
        {
          title: 'Auditoria de Qualidade de Campos Críticos em Telemetria (SPL - Splunk)',
          language: 'text',
          explanation:
            'Verifica a percentagem de preenchimento de campos essenciais (`CommandLine`, `ParentImage`, `User`) para evitar regras que falham por eventos truncados.',
          code: `index=windows EventCode=4688 earliest=-24h
| stats count as total,
        count(eval(isnull(CommandLine) OR CommandLine="")) as missing_cmdline,
        count(eval(isnull(ParentProcessName))) as missing_parent
  by host
| eval pct_cmdline_ok = round(((total - missing_cmdline) / total) * 100, 2)
| where pct_cmdline_ok < 99.0
| sort pct_cmdline_ok`,
        },
        {
          title: 'Data Collection Rule (DCR) KQL Transform para Filtrar Ruído Benigno em Logs',
          language: 'text',
          explanation:
            'Transformação executada na ingestão do Azure Monitor/Sentinel que descarta ruído repetitivo mantendo integralmente eventos de criação de processo e segurança críticos.',
          code: `source
| where EventID != 4688 or not (CommandLine has_any ("svchost.exe -k netsvcs", "conhost.exe 0xffffffff"))
| extend IngestionPipeline = "DCR-Windows-Security-Filtered"`,
        },
      ],
      advantages: [
        'Assegura que o investimento em regras de deteção assenta em dados completos, consistentes e economicamente sustentáveis.',
      ],
      limitations: [
        'Exige colaboração contínua com equipas de Infraestrutura, Redes e Cloud para manter GPOs, Sysmon configs e diagnósticos atualizados.',
      ],
      bestPractices: [
        'Usar `ingestion_time()` (ou tempo de indexação) na lógica de janela de regras agendadas sempre que a fonte tenha latência variável (ex.: APIs cloud M365/Entra).',
        'Validar explicitamente no onboarding de cada nova fonte de dados um checklist de campos preenchidos antes de dar o onboarding como concluído.',
      ],
      enterpriseUseCases: [
        'Programas de racionalização de ingestão SIEM (reduzindo custos em 40% via Cribl/DCR enquanto aumenta cobertura real de deteção).',
      ],
      relatedTechnologies: [
        { name: 'Cribl Stream / Vector.dev', relationship: 'Pipelines de telemetria para roteamento, mascaramento PII e normalização OCSF.' },
        { name: 'Sysmon Modular (Olaf Hartong)', relationship: 'Configuração comunitária de referência para máxima telemetria Windows com baixo ruído.' },
      ],
      summary: [
        'Sem telemetria completa, normalizada e monitorizada quanto a silêncios e latência, nenhuma regra de deteção oferece garantia operacional.',
      ],
    },
    {
      id: 'mod19-cap03',
      number: '03',
      title: 'Plataformas SIEM & Security Analytics Enterprise (Multi-SIEM)',
      subtitle: 'Microsoft Sentinel, Google SecOps, Splunk ES, IBM QRadar, Palo Alto Cortex XSIAM, CrowdStrike Falcon Next-Gen SIEM e Fortinet FortiSIEM.',
      definition: [
        'Um engenheiro de deteção sénior compreende os fundamentos comuns (correlação, agregação temporal, lookups, Risk-Based Alerting) e sabe traduzir padrões de ataque para o motor de pesquisa e arquitetura específica de cada SIEM líder de mercado.',
      ],
      theory: [
        'A arquitetura SIEM evoluiu de sistemas monolíticos orientados a EPS/armazenamento on-premises (QRadar/ArcSight clássicos) para plataformas cloud-nativas separando armazenamento e computação (Microsoft Sentinel sobre Log Analytics/Data Lake, Google SecOps sobre infraestrutura Google Bigtable/Chronicle) e plataformas XDR/Next-Gen SIEM convergidas com telemetria nativa de endpoint (Cortex XSIAM, CrowdStrike Falcon Next-Gen SIEM).',
        'Apesar das diferenças sintáticas entre **KQL**, **YARA-L 2.0**, **SPL**, **AQL** e **XQL**, todos suportam padrões centrais equivalentes: filtros estruturados, agregação temporal (`bin`/`window`), correlação multi-estágio (`join`/`match`), enriquecimento por tabelas de contexto (Watchlists/Reference Sets/Lookups) e pontuação de risco acumulada.',
      ],
      technicalDetails: [
        {
          id: 'mod19-cap03-sub01',
          title: 'Microsoft Sentinel & Google Security Operations (Chronicle)',
          content: [
            '**Microsoft Sentinel**: utiliza KQL (Kusto Query Language), Analytics Rules (Scheduled, NRT - Near Real Time, Fusion ML), ASIM parsers, Watchlists e integração nativa com Defender XDR e Entra ID.',
            '**Google SecOps**: focado em velocidade massiva de pesquisa (sub-segundo em petabytes) e Unified Data Model (UDM); usa **YARA-L 2.0** para regras multi-evento com secções `events`, `match`, `outcome` (cálculo dinâmico de risk score) e `condition`.',
          ],
        },
        {
          id: 'mod19-cap03-sub02',
          title: 'Splunk Enterprise Security & IBM QRadar',
          content: [
            '**Splunk ES**: utiliza SPL com Data Models acelerados (`tstats`), Correlation Searches e o paradigma **Risk-Based Alerting (RBA)** onde cada regra escreve eventos no Risk Index gerando *Notable Events* só quando uma entidade excede um limiar combinado.',
            '**IBM QRadar**: baseado em Flows + Events normalizados por DSMs, Custom Rules Engine (CRE) em tempo real e pesquisa em **AQL (Ariel Query Language)** com Reference Sets/Tables agrupando alertas em *Offenses*.',
          ],
        },
        {
          id: 'mod19-cap03-sub03',
          title: 'Palo Alto Cortex XSIAM, CrowdStrike Next-Gen SIEM & Fortinet FortiSIEM',
          content: [
            '**Cortex XSIAM**: plataforma SOC autónoma baseada em XDR + XQL (XDR Query Language), Data Model unificado e correlation rules + playbooks SOAR nativos integrando firewalls Palo Alto e agentes Cortex.',
            '**CrowdStrike Falcon Next-Gen SIEM**: assente sobre motor LogScale (Humio) de altíssimo débito com LogScale Query Language, unindo telemetria nativa do sensor Falcon com logs de terceiros via conectores e parsers OCSF.',
            '**Fortinet FortiSIEM**: arquitetura orientada a CMDB unindo segurança (UEBA/correlação XML em tempo real) e visibilidade NOC/rede (SNMP, NetFlow, FortiGate) para ambientes multi-tenant e infraestruturas distribuídas.',
          ],
        },
        {
          id: 'mod19-cap03-sub04',
          title: 'Padrões Avançados: Correlação Multi-Evento, Watchlists & Lookups Temporais',
          content: [
            'Correlacionar eventos raros entre fontes (ex.: acesso VPN de IP anómalo + download em massa SharePoint + nova regra de reencaminhamento Inbox em < 20 min) produz sinais de altíssima precisão impossíveis de obter numa regra de fonte única.',
            'Para evitar joins lentos em produção, pré-agregam-se indicadores em Watchlists/KV Stores/Reference Sets atualizados de forma assíncrona.',
          ],
        },
      ],
      architecture: {
        description: [
          'Comparação estrutural entre arquiteturas SIEM tradicionais, cloud-nativas e Next-Gen SIEM centradas em modelo de dados unificado.',
        ],
        components: [
          {
            name: 'Motor de Ingestão & Modelo Canónico',
            role: 'UDM (Google), ASIM (Sentinel), CIM (Splunk), XDM (XSIAM) ou OCSF (Falcon).',
            details: 'Uniformiza campos antes de qualquer regra correr.',
          },
          {
            name: 'Motor de Correlação & Estado',
            role: 'Janelas temporais deslizantes, agrupamento por entidade (User/Host/IP) e RBA.',
            details: 'Mantém contexto entre eventos sequenciais e acumula risco.',
          },
          {
            name: 'Camada de Investigação & Orquestração',
            role: 'Queries ad-hoc rápidas, incident workbench e automação SOAR.',
            details: 'Permite pivots imediatos sobre semanas/meses de histórico.',
          },
        ],
      },
      usageExamples: [
        'Traduzir uma mesma deteção comportamental (Password Spray seguido de MFA/Sucesso) para KQL, YARA-L 2.0 e SPL/XQL em ambiente multi-plataforma.',
      ],
      codeExamples: [
        {
          title: 'Microsoft Sentinel (KQL) — Password Spray Seguido de Sucesso',
          language: 'text',
          explanation:
            'Correlaciona múltiplos utilizadores distintos com falhas de login vindos do mesmo IP seguidos de pelo menos um logon bem-sucedido na mesma janela.',
          code: `SigninLogs
| where TimeGenerated > ago(1h)
| summarize
    FailedUsers = dcountif(UserPrincipalName, ResultType != "0"),
    SuccessUsers = make_set_if(UserPrincipalName, ResultType == "0"),
    FailCount = countif(ResultType != "0")
    by IPAddress, bin(TimeGenerated, 15m)
| where FailedUsers >= 8 and array_length(SuccessUsers) >= 1`,
        },
        {
          title: 'Google SecOps / Chronicle (YARA-L 2.0) — Correlação Multi-Evento com Risk Score',
          language: 'text',
          explanation:
            'Exemplo idiomático em YARA-L 2.0 correlacionando processo PowerShell codificado seguido de ligação de rede externa na mesma máquina em 5 minutos.',
          code: `rule encoded_ps_followed_by_network_c2 {
  meta:
    author = "Detection Engineering"
    mitre_tactic = "Execution / C2"
    severity = "High"
  events:
    $proc.metadata.event_type = "PROCESS_LAUNCH"
    $proc.principal.hostname = $host
    re.regex($proc.target.process.command_line, \`(?i)(-enc|-encodedcommand)\`)

    $net.metadata.event_type = "NETWORK_CONNECTION"
    $net.principal.hostname = $host
    $net.target.ip_geo_artifact.ip != ""
    $net.metadata.event_timestamp.seconds > $proc.metadata.event_timestamp.seconds
  match:
    $host over 5m
  outcome:
    $risk_score = 75
    $target_ips = array_distinct($net.target.ip)
  condition:
    $proc and $net
}`,
        },
        {
          title: 'Splunk ES (SPL RBA), QRadar (AQL) e Cortex XSIAM (XQL) — Equivalentes Rápidos',
          language: 'text',
          explanation:
            'Comparação prática de pesquisa e investigação de processos suspeitos em Splunk `tstats`, QRadar AQL e Palo Alto Cortex XSIAM XQL.',
          code: `// 1) Splunk ES (tstats sobre Data Model Endpoint)
| tstats count min(_time) as firstTime max(_time) as lastTime
  from datamodel=Endpoint.Processes
  where Processes.process_name IN ("certutil.exe","bitsadmin.exe")
  by Processes.dest Processes.user Processes.process

// 2) IBM QRadar (AQL)
SELECT sourceip, destinationip, UTF8(payload)
FROM events WHERE QIDNAME(qid) ILIKE '%Logon Failure%' LAST 1 HOURS

// 3) Palo Alto Cortex XSIAM (XQL)
dataset = xdr_data
| filter event_type = ENUM.PROCESS and action_process_image_name in ("rundll32.exe", "regsvr32.exe")
| fields agent_hostname, actor_process_image_name, action_process_command_line`,
        },
      ],
      comparisonTable: {
        title: 'Comparativo Técnico das 7 Plataformas SIEM Enterprise',
        headers: ['Plataforma', 'Linguagem & Modelo', 'Diferencial Arquitetural', 'Ponto Forte em Detection Eng.'],
        rows: [
          ['Microsoft Sentinel', 'KQL + ASIM + NRT/Scheduled', 'Cloud-native Azure + integração nativa Defender/Entra', 'Fusion ML, Workbooks, Watchlists e Repositories Git nativos'],
          ['Google SecOps', 'YARA-L 2.0 + UDM', 'Pesquisa em petabytes (1 ano hot) com motor Google', 'Correlação multi-evento YARA-L + outcome risk scores + VT/Mandiant TI'],
          ['Splunk ES', 'SPL + CIM + tstats', 'Ecossistema maduro com Risk-Based Alerting (RBA)', 'Risk Index/Notable clustering e flexibilidade total de apps/lookups'],
          ['IBM QRadar', 'AQL + DSM + CRE', 'Motor de eventos + fluxos agrupados em Offenses', 'Correlação em tempo real baseada em fluxos de rede e Reference Sets'],
          ['Palo Alto Cortex XSIAM', 'XQL + XDM + Playbooks', 'SOC autónomo convergindo XDR, SIEM, ASM e SOAR', 'Telemetria nativa XDR/Firewall e automação fechada de incidentes'],
          ['CrowdStrike Next-Gen SIEM', 'LogScale Query + OCSF', 'Streaming index-free sobre arquitetura Falcon/LogScale', 'Latência mínima de alerta + correlação nativa com telemetria Falcon'],
          ['Fortinet FortiSIEM', 'XML Rules + CMDB', 'Unifica monitorização NOC (SNMP/Flows) e SOC multi-tenant', 'Visibilidade topológica de rede e correlação nativa com stack Fortinet'],
        ],
      },
      advantages: [
        'Dominar o modelo mental transversal (entidades, janelas temporais, normalização e RBA) torna o engenheiro eficaz em qualquer SIEM em dias.',
      ],
      limitations: [
        'Funcionalidades específicas (ex.: Fusion ML no Sentinel, Risk Attribution no Splunk ES) exigem sempre adaptação quando se migra ou gere múltiplos SIEMs.',
      ],
      bestPractices: [
        'Evitar `join` pesados sobre tabelas não indexadas; preferir `summarize`/`stats` por entidade ou `lookup` sobre listas pré-computadas.',
        'Garantir sempre projeção mínima de colunas antes de deduplicação para manter custo de computação e tempos de execução previsíveis.',
      ],
      enterpriseUseCases: [
        'Migração de SIEM legado para plataformas Next-Gen Cloud SIEM preservando cobertura MITRE e reduzindo custos de licenciamento.',
      ],
      relatedTechnologies: [
        { name: 'SOC Prime Uncoder / Sigma', relationship: 'Aceleradores de tradução de lógica entre KQL, SPL, YARA-L, AQL e XQL.' },
      ],
      summary: [
        'Independentemente da consola (Sentinel, SecOps, Splunk, QRadar, XSIAM, CrowdStrike ou FortiSIEM), a excelência assenta em modelos canónicos, correlação temporal eficiente e Risk-Based Alerting.',
      ],
    },
    {
      id: 'mod19-cap04',
      number: '04',
      title: 'Mapeamento MITRE ATT&CK, TTPs & Análise de Lacunas (Coverage Gap Analysis)',
      subtitle: 'Táticas, técnicas e sub-técnicas, cálculo real de confiança ponderada por telemetria, ATT&CK Navigator e priorização por risco.',
      definition: [
        'O MITRE ATT&CK fornece uma taxonomia comum de táticas (o "porquê" do atacante) e técnicas/sub-técnicas (o "como"). Em Detection Engineering, mapear uma regra para `T1003.001` (OS Credential Dumping: LSASS Memory) não significa apenas pôr uma etiqueta: implica avaliar se a regra cobre as variantes reais da técnica, se a telemetria está presente em 100% dos ativos críticos e quão eficaz é a deteção face à evasão.',
      ],
      theory: [
        'Um erro clássico é "pintar a matriz MITRE toda de verde" apenas porque existe uma regra por técnica: 100% das técnicas com 1 regra frágil de baixo sinal gera falsa segurança. A análise moderna (inspirada em metodologias como **DeTT&CT** e **MITRE Engenuity**) cruza três dimensões: **Visibilidade da Fonte de Dados (Data Quality)**, **Maturidade da Deteção (0 a 5)** e **Relevância do Adversário (Threat Model)**.',
        'Priorizam-se primeiro as lacunas em técnicas usadas por grupos de ransomware e atores relevantes para o setor da organização (Initial Access, Valid Accounts, Credential Access, Defense Evasion, Lateral Movement e Exfiltration).',
      ],
      technicalDetails: [
        {
          id: 'mod19-cap04-sub01',
          title: 'Mapeamento Rigoroso de Técnicas vs. Sub-Técnicas',
          content: [
            'Mapear sempre ao nível de sub-técnica quando aplicável (ex.: `T1059.001` PowerShell vs. `T1059.003` Windows Command Shell; `T1558.003` Kerberoasting vs. `T1558.004` AS-REP Roasting).',
            'Uma regra pode cobrir múltiplas técnicas numa cadeia (ex.: execução ofuscada = `T1059.001` + `T1027`), devendo o mapeamento refletir exatamente o que a query deteta sem inflacionar falsamente a cobertura.',
          ],
        },
        {
          id: 'mod19-cap04-sub02',
          title: 'Pontuação de Maturidade e Coverage Gap Analysis (DeTT&CT)',
          content: [
            'Escala prática de cobertura por técnica: `0` Nenhuma; `1` Apenas logging básico (caça manual possível); `2` Deteção parcial / dependente de IOC; `3` Deteção comportamental em ambiente parcial; `4` Cobertura robusta validada por Atomic Test; `5` Cobertura multi-fonte resiliente a evasão.',
            'Cruzar a matriz de pontuação com os grupos de ameaça prioritários expõe imediatamente os "Top 10 Blind Spots" a atacar no próximo sprint.',
          ],
        },
        {
          id: 'mod19-cap04-sub03',
          title: 'Mapeamento de Data Components MITRE para Fontes Reais',
          content: [
            'Desde a v10+, o ATT&CK liga cada técnica a *Data Components* granulares (ex.: `Process: Process Creation`, `Logon Session: Logon Session Creation`, `Active Directory: Active Directory Object Access`).',
            'Auditar quais os Data Components disponíveis por segmento (Servidores Windows, Estações Linux, Mac, Azure, SaaS) revela onde faltam logs antes mesmo de escrever código.',
          ],
        },
        {
          id: 'mod19-cap04-sub04',
          title: 'Geração Programática de Camadas ATT&CK Navigator',
          content: [
            'Em vez de editar o ATT&CK Navigator à mão num browser, pipelines de Detection-as-Code lêem as tags YAML de todas as regras ativas e geram automaticamente um ficheiro JSON de camada (`layer.json`) atualizado diariamente com scores, cores e comentários por técnica.',
          ],
        },
      ],
      architecture: {
        description: [
          'Relação entre fontes de telemetria, normalização SIEM, matriz MITRE ATT&CK e testes Purple Team para medição objetiva de cobertura.',
        ],
        diagramId: 'mitre-siem-telemetry',
        components: [
          {
            name: 'Telemetria & Data Components',
            role: 'Auditoria da disponibilidade e qualidade de logs por plataforma.',
            details: 'Define o teto máximo possível de visibilidade antes das regras.',
          },
          {
            name: 'Inventário de Regras + Scores',
            role: 'Associa regras ativas a sub-técnicas com peso de confiança (1–5).',
            details: 'Evita que regras experimentais ou de cobertura parcial mascarem lacunas.',
          },
          {
            name: 'ATT&CK Navigator & Gap Backlog',
            role: 'Camada visual automática + backlog priorizado para o próximo trimestre.',
            details: 'Alinha Detection Engineering com Threat Intel e equipa Red/Purple.',
          },
        ],
      },
      usageExamples: [
        'Avaliar impacto na cobertura se o grupo LockBit/Scattered Spider tentar Credential Access e Entra ID Persistence na infraestrutura da empresa.',
      ],
      codeExamples: [
        {
          title: 'Gerador Automático de Camada MITRE ATT&CK Navigator JSON (Python)',
          language: 'python',
          explanation:
            'Lê um catálogo de regras e produz o JSON oficial v4.5 compatível com o MITRE ATT&CK Navigator calculando o score de maturidade por técnica.',
          code: `import json

def build_navigator_layer(rules: list[dict], domain: str = "enterprise-attack") -> dict:
    technique_scores: dict[str, list[str]] = {}
    for r in rules:
        if r.get("status") != "production":
            continue
        for tech in r.get("mitre_techniques", []):
            technique_scores.setdefault(tech, []).append(r["title"])

    techniques = [
        {
            "techniqueID": tech_id,
            "score": min(len(titles) * 25, 100),
            "comment": f"Regras ativas: {', '.join(titles)}",
            "enabled": True,
        }
        for tech_id, titles in sorted(technique_scores.items())
    ]
    return {
        "name": "Cobertura SOC Producao",
        "versions": {"attack": "16", "navigator": "5.0", "layer": "4.5"},
        "domain": domain,
        "techniques": techniques,
    }`,
        },
        {
          title: 'Auditoria de Cobertura MITRE por Tática a partir de Incidentes/Alertas (KQL)',
          language: 'text',
          explanation:
            'Mede no Microsoft Sentinel quais as regras analíticas ativas mapeadas por Tática MITRE ATT&CK e quantos alertas reais cada uma gerou nos últimos 30 dias.',
          code: `SecurityAlert
| where TimeGenerated > ago(30d)
| mv-expand Tactics = parse_json(Tactics)
| summarize DistinctRules = dcount(AlertName), TotalAlerts = count() by tostring(Tactics)
| order by DistinctRules desc`,
        },
        {
          title: 'Script de Mapeamento de Lacunas: Técnica vs. Telemetria Disponível (Python)',
          language: 'python',
          explanation:
            'Identifica automaticamente se uma lacuna requer escrever nova regra (telemetria já existe) ou primeiro ativar recolha de logs (Engineering blocker).',
          code: `REQUIRED_LOGS = {
    "T1558.003": {"windows_security_4769"},
    "T1003.001": {"sysmon_10_lsass", "edr_process_access"},
    "T1098.001": {"entra_audit_logs"},
}
AVAILABLE_LOGS = {"windows_security_4769", "entra_audit_logs"}

for tech, req in REQUIRED_LOGS.items():
    missing = req - AVAILABLE_LOGS
    status = "PRONTO PARA REGRA" if not missing else f"LACUNA TELEMETRIA: {sorted(missing)}"
    print(f"{tech}: {status}")`,
        },
      ],
      comparisonTable: {
        title: 'Classificação de Ações no Gap Analysis MITRE ATT&CK',
        headers: ['Estado Encontrado', 'Diagnóstico', 'Equipa Responsável & Próxima Ação'],
        rows: [
          ['Telemetria OK + Sem Regra', 'Lacuna pura de deteção', 'Detection Engineering: desenhar regra + testar com Atomic Red Team'],
          ['Sem Telemetria + Sem Regra', 'Cegueira estrutural (Blind Spot)', 'Security Engineering + Infra: ativar audit policy / DCR / agente'],
          ['Regra Existe + Falhou no Teste Red Team', 'Regra frágil / facilmente evadida', 'Detection Engineering + Purple Team: generalizar para o comportamento raiz'],
          ['Regra Existe + Ruído Extremo (>80% FP)', 'Cobertura ilusória (analistas ignoram)', 'Detection Engineering + SOC: tuning cirúrgico ou migração para RBA'],
        ],
      },
      advantages: [
        'Substitui perceções subjetivas por um mapa quantitativo de risco defensivo alinhado com ameaças reais.',
      ],
      limitations: [
        'MITRE ATT&CK mede cobertura de deteção de técnicas pós-compromisso e acesso, não substituindo gestão de vulnerabilidades nem arquitetura preventiva.',
      ],
      bestPractices: [
        'Validar cada técnica crítica através de testes controlados (Atomic Red Team / Purple Team) antes de a classificar como "coberta".',
        'Incluir explicitamente Cloud (`Azure/Entra`, `AWS`), Containers e SaaS na matriz em vez de focar apenas em Windows endpoints.',
      ],
      enterpriseUseCases: [
        'Relatórios trimestrais de maturidade de deteção para o CISO e priorização de investimentos em novas fontes de telemetria.',
      ],
      relatedTechnologies: [
        { name: 'MITRE ATT&CK Navigator & DeTT&CT', relationship: 'Ferramentas padrão para visualização de camadas e pontuação de cobertura.' },
        { name: 'Atomic Red Team / Caldera', relationship: 'Frameworks de emulação de adversários para provar que a regra realmente dispara.' },
      ],
      summary: [
        'O mapeamento MITRE ATT&CK só gera valor quando pondera a qualidade da telemetria subjacente e valida cada deteção com testes adversariais reais.',
      ],
    },
    {
      id: 'mod19-cap05',
      number: '05',
      title: 'Deteções Comportamentais, Threat Intelligence & Colaboração Cross-Team',
      subtitle: 'Pyramid of Pain (TTPs vs. IOCs), engenharia guiada por incidentes (Lessons Learned), Threat Hunting, Red/Purple Teaming e liderança técnica no SOC.',
      definition: [
        'Regras baseadas apenas em hashes, IPs ou domínios (IOCs) ficam obsoletas em horas quando o atacante recompila o binário ou roda a infraestrutura. Deteções comportamentais focam-se no topo da *Pyramid of Pain* de David Bianco: **Ferramentas** e **TTPs** — relações pai-filho anómalas, sequências de API, abusos de protocolo e desvios de comportamento normal que obrigam o adversário a mudar completamente a forma como opera.',
      ],
      theory: [
        'Detection Engineering não funciona isolado num silo: atua como o centro nervoso técnico que liga **Cyber Threat Intelligence (CTI)**, **SOC Analysts (N1/N2)**, **Threat Hunters**, **Incident Responders (DFIR)**, **Red Teams** e **Security Engineering**.',
        'Todo o incidente real (ou exercício Red Team que passe sem deteção) gera um *Post-Incident Detection Review*: que sinais existiam antes do impacto que não geraram alerta? Como transformá-los numa regra comportamental generalizada — e não apenas numa assinatura específica para aquele incidente único?',
      ],
      technicalDetails: [
        {
          id: 'mod19-cap05-sub01',
          title: 'Do Threat Intelligence (CTI) ao Comportamento Detetável',
          content: [
            'Ao receber um relatório de ameaça (ex.: nova campanha de phishing AiTM ou ransomware), o engenheiro extrai os TTPs (ex.: acesso via proxy reverso + registo imediato de novo dispositivo MFA + criação de inbox rule O365) e cria uma deteção para essa sequência comportamental em vez de bloquear apenas os 5 domínios do relatório.',
          ],
        },
        {
          id: 'mod19-cap05-sub02',
          title: 'Transformar Lições Aprendidas de Incidentes (DFIR) em Deteções',
          content: [
            'Durante a fase *Lessons Learned* pós-incidente, analisa-se a linha temporal forense completa: vetor de entrada, ferramentas LOLBAS usadas, movimento lateral e preparação de exfiltração.',
            'Cada etapa sem alerta torna-se um ticket de engenharia com prioridade definida, evitando que o mesmo caminho de ataque volte a funcionar no futuro.',
          ],
        },
        {
          id: 'mod19-cap05-sub03',
          title: 'Ciclo Virtuoso com Threat Hunters, SOC Analysts e Red Teams (Purple Teaming)',
          content: [
            '**Threat Hunting -> Detection Engineering**: quando uma hipótese manual de hunting descobre atividade suspeita ou um novo padrão recorrente, é automatizada e convertida em regra contínua no SIEM.',
            '**Red Team / Purple Team**: sessões conjuntas onde cada TTP executado tem medição de telemetria gerada e alerta emitido; qualquer falha gera melhoria imediata da regra ou dos logs.',
            '**SOC Analysts -> Detection Engineering**: canal direto de feedback (botão de "False Positive / Tuning Request" no ticket) alimentando sprints semanais de melhoria.',
          ],
        },
        {
          id: 'mod19-cap05-sub04',
          title: 'Papel de Referência Técnica & Security Engineering',
          content: [
            'Enquanto referência técnica em Detection Engineering, o especialista apoia arquitetos e Security Engineers a definir requisitos de logging em novos projetos (Security-by-Design), revê queries complexas da equipa SOC, define padrões de codificação e orienta analistas juniores na investigação de telemetria profunda.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo colaborativo bidirecional que transforma inteligência externa, descobertas de hunting, exercícios ofensivos e incidentes reais em melhorias permanentes de deteção.',
        ],
        components: [
          {
            name: 'Threat Intel & Threat Hunting',
            role: 'Gera hipóteses proativas baseadas em TTPs emergentes e anomalias manuais.',
            details: 'Converte queries ad-hoc bem-sucedidas em deteções permanentes.',
          },
          {
            name: 'DFIR & SOC Operacional',
            role: 'Fornece contexto forense de incidentes reais e feedback contínuo de ruído.',
            details: 'Fecha lacunas identificadas em post-mortems e refina runbooks.',
          },
          {
            name: 'Red Team & Security Engineering',
            role: 'Valida deteções contra evasão realista e corrige recolha na infraestrutura.',
            details: 'Assegura que novos sistemas entram em produção já com logging observável.',
          },
        ],
      },
      usageExamples: [
        'Após um incidente de compromisso BEC, converter a sequência forense (login anómalo + criação de app OAuth + regra oculta de email) numa regra de correlação multi-estágio.',
      ],
      codeExamples: [
        {
          title: 'Deteção Comportamental LOLBAS: Processo Pai Office Gerando Shell/Script (KQL)',
          language: 'text',
          explanation:
            'Independentemente do anexo malicioso ou domínio de download, aplicações Office gerarem interpretadores de sistema é um comportamento T1566+T1059 de elevada fiabilidade.',
          code: `DeviceProcessEvents
| where TimeGenerated > ago(1h)
| where InitiatingProcessFileName in~ ("winword.exe", "excel.exe", "powerpnt.exe", "outlook.exe", "onenote.exe")
| where FileName in~ ("cmd.exe", "powershell.exe", "pwsh.exe", "wscript.exe", "cscript.exe", "mshta.exe", "rundll32.exe", "certutil.exe")
| project TimeGenerated, DeviceName, AccountName, InitiatingProcessFileName, FileName, ProcessCommandLine`,
        },
        {
          title: 'Pós-Incidente BEC/AiTM: Login Suspeito + Alteração Persistente em < 30 Min (KQL)',
          language: 'text',
          explanation:
            'Deteção derivada de lições aprendidas ligando atividade de identidade (Entra ID) a ações pós-compromisso no Exchange/M365 (`New-InboxRule`, `Set-Mailbox`).',
          code: `let HighRiskSignins = SigninLogs
| where TimeGenerated > ago(2h)
| where RiskLevelDuringSignIn in ("medium", "high") or ResultType == "0"
| project SigninTime = TimeGenerated, UserPrincipalName = tolower(UserPrincipalName), IPAddress, Location;
OfficeActivity
| where TimeGenerated > ago(2h)
| where Operation in ("New-InboxRule", "Set-InboxRule", "UpdateInboxRules", "Add-MailboxPermission")
| extend UserPrincipalName = tolower(UserId)
| join kind=inner HighRiskSignins on UserPrincipalName
| where TimeGenerated between (SigninTime .. (SigninTime + 30m))
| project TimeGenerated, UserPrincipalName, Operation, Parameters, IPAddress, Location`,
        },
        {
          title: 'Template Markdown de Relatório Purple Team & Lessons Learned -> Detection Ticket',
          language: 'text',
          explanation:
            'Estrutura normalizada para converter qualquer exercício Red Team ou incidente DFIR num artefacto acionável de Detection Engineering.',
          code: `# Detection Gap Post-Mortem: [INC-2026-042 / Purple Exercise]
- Tecnica MITRE ATT&CK: T1558.003 (Kerberoasting)
- Observacao Forense: Conta servico svc_backup sofreu 48 pedidos TGS RC4 em 9s de host WS-042.
- Telemetria Presente? SIM (Windows Security 4769 enviado para Sentinel), mas TicketEncryptionType 0x17 nao era filtrado.
- Acao Corretiva: Nova regra DaC + Atomic Test T1558.003 em CI + Runbook de quarentena de conta.`,
        },
      ],
      advantages: [
        'Eleva drasticamente o custo para o atacante ao detetar comportamentos estruturais invariantes, mesmo quando ferramentas e IPs mudam.',
      ],
      limitations: [
        'Deteções comportamentais exigem conhecimento profundo de processos administrativos legítimos para evitar bloquear automações internas.',
      ],
      bestPractices: [
        'Realizar pelo menos um exercício Purple Team mensal focado numa tática crítica envolvendo Red Team, Detection Engineering e SOC N2.',
        'Institucionalizar SLA para tradução de lições aprendidas de incidentes Sev1/Sev2 em novas deteções ou ajustes em < 5 dias úteis.',
      ],
      enterpriseUseCases: [
        'Operações SOC maduras que passam de resposta reativa a deteção contínua orientada por TTPs e inteligência.',
      ],
      relatedTechnologies: [
        { name: 'VECTR / Prelude / AttackIQ', relationship: 'Plataformas para rastrear exercícios Purple Team e evolução histórica de deteções.' },
      ],
      summary: [
        'A força de uma equipa de Detection Engineering reside em transformar TTPs, hunting e lições reais de incidentes em deteções comportamentais duradouras em estreita colaboração com todo o ecossistema SecOps.',
      ],
    },
    {
      id: 'mod19-cap06',
      number: '06',
      title: 'Qualidade de Alertas, Redução de Falsos Positivos, Alert Fatigue & KPIs',
      subtitle: 'Tuning cirúrgico, supressão inteligente, Risk-Based Alerting (RBA) e métricas objetivas (TPR, FPR, Precision, MTTD e Noise Index).',
      definition: [
        'Produzir milhares de alertas de baixa fidelidade é pior do que não alertar: gera *alert fatigue*, faz analistas fecharem alertas em piloto automático ("auto-close") e oculta ataques reais no meio do ruído. O trabalho central do Detection Engineer é maximizar o rácio sinal-ruído (*Signal-to-Noise Ratio*), combinando tuning rigoroso com reporting quantitativo de desempenho.',
      ],
      theory: [
        'Reduzir falsos positivos não significa "desligar a regra" nem colocar um servidor ou utilizador inteiro na lista de exclusões globais (o que cria um atalho óbvio para atacantes!). O tuning seguro aplica exclusões **multi-atributo cirúrgicas**: combinar caminho exato assinado + hash/publicador + utilizador específico + argumento restrito.',
        'Métricas formais permitem gerir a deteção como uma disciplina de engenharia: **True Positive Rate (TPR / Recall)**, **False Positive Rate (FPR)**, **Precision (`TP / (TP + FP)`)**, **Alert-to-Incident Ratio**, **Alert Fatigue / Analyst Triage Time** e **MTTD (Mean Time to Detect)**.',
      ],
      technicalDetails: [
        {
          id: 'mod19-cap06-sub01',
          title: 'Técnicas de Tuning Cirúrgico sem Criar Pontos Cegos',
          content: [
            'Substituir exclusões amplas (ex.: `where User != "admin_svc"`) por condições específicas (ex.: `not (AccountName == "svc_sccm" and ParentProcess == "CcmExec.exe" and CommandLine startswith "...")`).',
            'Aplicar expiração automática em exceções temporárias (`ExpirationDate`) e agrupar alertas idênticos por entidade numa janela (`suppression / throttling`) para evitar 200 alertas para o mesmo varrimento.',
          ],
        },
        {
          id: 'mod19-cap06-sub02',
          title: 'Risk-Based Alerting (RBA) para Eliminar Alert Fatigue',
          content: [
            'Em vez de cada sinal médio gerar um incidente separado para o SOC, sinais fracos/médios acumulam pontos num **Risk Index** por entidade (`Host` ou `User`) ao longo de 24 horas (ex.: PowerShell ofuscado +35, Nova tarefa agendada +30, Ligação IP raro +40).',
            'Um incidente acionável só dispara quando a pontuação agregada ultrapassa um limiar (ex.: `>= 100`) ou envolve 2+ táticas MITRE distintas — reduzindo o volume de alertas em 60–80% enquanto aumenta a taxa de incidentes verdadeiros.',
          ],
        },
        {
          id: 'mod19-cap06-sub03',
          title: 'KPIs e Reporting de Desempenho de Deteção',
          content: [
            '**Precision (`TP / (TP+FP)`)**: idealmente > 85% para alertas de alta prioridade pagináveis.',
            '**Benign Positive Rate (BTP)** vs. **False Positive (FP)**: distinguir atividade legítima esperada de erro de lógica da regra.',
            '**Dead/Silent Rules**: regras que não disparam em 90 dias devem ser testadas para confirmar se a telemetria não partiu.',
          ],
        },
        {
          id: 'mod19-cap06-sub04',
          title: 'Enriquecimento Automático para Reduzir Tempo de Triagem (MTTR/MTTD)',
          content: [
            'Um alerta que já traz anexado o departamento do utilizador, criticidade do servidor (CMDB Tier), reputação do IP, últimos 5 comandos do processo pai e links diretos de pivot poupa 10–15 minutos por investigação ao analista N1.',
          ],
        },
      ],
      architecture: {
        description: [
          'Modelo Risk-Based Alerting (RBA) e loop de qualidade de alertas com telemetria de feedback do SOC.',
        ],
        components: [
          {
            name: 'Sinais de Risco (Risk Rules)',
            role: 'Emitir eventos leves com peso e tática MITRE sem abrir ticket imediato.',
            details: 'Captura comportamentos suspeitos mas isoladamente ambíguos.',
          },
          {
            name: 'Agregador RBA & Deduplicação',
            role: 'Soma risco por Entidade + diversidade de Táticas em janelas de 24h.',
            details: 'Converte múltiplos sinais dispersos num único incidente contextualizado.',
          },
          {
            name: 'Painel KPI & Feedback Loop',
            role: 'Mede TP/FP/BTP, custo de triagem e identifica top-10 regras ruidosas semanais.',
            details: 'Alimenta o backlog semanal de afinação e melhoria contínua.',
          },
        ],
      },
      usageExamples: [
        'Identificar semanalmente as 5 regras responsáveis por 70% dos falsos positivos no SOC e convertê-las ou afiná-las.',
      ],
      codeExamples: [
        {
          title: 'Implementação Prática de Risk-Based Alerting (RBA) Multi-Tática (KQL)',
          language: 'text',
          explanation:
            'Agrega sinais de risco acumulados por entidade nas últimas 24h numa tabela/índice de risco e dispara incidente apenas quando o risco >= 100 e existem >= 2 táticas distintas.',
          code: `let RiskSignals = union
(
  DeviceProcessEvents | where ProcessCommandLine has "-enc"
  | project TimeGenerated, Entity=DeviceName, Tactic="Execution", RiskScore=40, Signal="EncodedPS"
),
(
  DeviceNetworkEvents | where RemotePort in (4444, 8443) and RemoteIPType == "Public"
  | project TimeGenerated, Entity=DeviceName, Tactic="CommandAndControl", RiskScore=65, Signal="UnusualC2Port"
);
RiskSignals
| where TimeGenerated > ago(24h)
| summarize TotalRisk = sum(RiskScore), Tactics = make_set(Tactic), Signals = make_set(Signal) by Entity
| where TotalRisk >= 100 and array_length(Tactics) >= 2`,
        },
        {
          title: 'Relatório Semanal de KPIs de Qualidade por Regra no SOC (SPL - Splunk)',
          language: 'text',
          explanation:
            'Calcula volume total, percentagem de Falsos Positivos, Precision e identifica regras candidatas urgentes a tuning.',
          code: `index=notable status_group IN ("Closed", "Resolved") earliest=-30d
| eval is_tp=if(disposition=="True Positive", 1, 0), is_fp=if(disposition=="False Positive", 1, 0)
| stats count as total_alerts, sum(is_tp) as tp, sum(is_fp) as fp by search_name
| eval precision_pct = round((tp / nullif(tp + fp, 0)) * 100, 1)
| eval fp_rate_pct = round((fp / total_alerts) * 100, 1)
| where total_alerts >= 10
| sort - fp, - total_alerts`,
        },
        {
          title: 'Exclusão Segura Multi-Atributo vs. Exclusão Insegura (YAML / Sigma)',
          language: 'yaml',
          explanation:
            'Contraste entre uma exclusão ingénua (facilmente abusada por malware na mesma pasta/conta) e uma exclusão cirúrgica por processo pai, utilizador e caminho canónico.',
          code: `# MAU (Cria blind spot grave: qualquer binario chamado updater.exe ou executado como svc_deploy fica cego)
# filter_bad:
#   User: 'svc_deploy'

# BOM (Exclusao cirurgica vinculando processo pai, caminho completo e argumento exato)
filter_safe_deploy:
  User: 'CORP\\svc_deploy'
  ParentImage: 'C:\\Program Files\\DeployAgent\\agent.exe'
  Image: 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe'
  CommandLine|startswith: 'powershell.exe -NoProfile -File "C:\\Program Files\\DeployAgent\\scripts\\healthcheck.ps1"'`,
        },
      ],
      comparisonTable: {
        title: 'Métricas Essenciais de Performance em Detection Engineering',
        headers: ['Métrica', 'Fórmula / Definição', 'Objetivo Saudável', 'Ação se Degradada'],
        rows: [
          ['Precision (Fidelidade)', 'TP / (TP + FP)', '> 80% em alertas críticos', 'Aplicar exclusões cirúrgicas ou exigir correlação secundária'],
          ['Alert Fatigue / Dia', 'Total alertas acionáveis por analista/turno', '< 15–20 incidentes qualificados/dia', 'Migrar regras ruidosas para Risk-Based Alerting (RBA)'],
          ['Silent/Dead Rule %', '% regras com 0 disparos em > 90 dias sem testes', '< 10%', 'Executar Atomic Test para verificar se a regra não está quebrada'],
          ['MTTD (Mean Time to Detect)', 'Tempo médio entre ocorrência e criação do alerta', '< 15 min (críticos)', 'Reduzir janelas de agendamento ou migrar para NRT/streaming'],
        ],
      },
      advantages: [
        'Devolve tempo ao SOC para investigação profunda e Threat Hunting em vez de afogar analistas em tickets redundantes.',
      ],
      limitations: [
        'Exige que analistas SOC classifiquem corretamente *disposition codes* (TP/BTP/FP) no fecho de cada incidente; lixo nos rótulos distorce os KPIs.',
      ],
      bestPractices: [
        'Definir um orçamento de ruído (*Noise Budget*): se uma regra gera > 5 falsos positivos por semana sem nenhum TP, entra automaticamente em revisão ou baixa para modo Risk Signal.',
        'Rever todas as exclusões de regras trimestralmente removendo exceções antigas de sistemas já descontinuados.',
      ],
      enterpriseUseCases: [
        'Redução de 3.000 alertas/semana para ~250 incidentes RBA de alta fidelidade mantendo 100% de deteção em testes Red Team.',
      ],
      relatedTechnologies: [
        { name: 'SOAR / Case Management (TheHive, XSOAR, Sentinel Incidents)', relationship: 'Captura automática da classificação TP/FP/BTP usada nos KPIs.' },
      ],
      summary: [
        'Qualidade de deteção mede-se por precisão e rapidez de ação, não por quantidade de regras ou volume de alertas gerados.',
      ],
    },
    {
      id: 'mod19-cap07',
      number: '07',
      title: 'Telemetria Windows, Active Directory, Entra ID & Mecanismos de Autenticação',
      subtitle: 'Kerberos (AS-REQ, TGS RC4 Kerberoasting, Golden Ticket), NTLM, Logon Types, Sysmon, DCSync e ataques Cloud Entra ID (AiTM, OAuth Consent, Spraying).',
      definition: [
        'A identidade é o principal plano de controlo atacado em intrusões modernas. Um engenheiro de deteção precisa de compreender ao nível do protocolo e do Event ID como funcionam **Kerberos**, **NTLM**, **logons Windows** e tokens **OAuth 2.0 / OIDC / SAML** no **Microsoft Entra ID**, diferenciando comportamento normal de roubo de credenciais, movimento lateral e persistência.',
      ],
      theory: [
        'No Active Directory on-premises, pedidos anómalos de bilhetes Kerberos deixam impressões digitais claras: pedido de TGT sem pré-autenticação (`4768` com `PreAuthType = 0` em AS-REP Roasting), pedidos em massa de TGS (`4769`) encriptados com **RC4-HMAC (`0x17`)** em contas com SPN (Kerberoasting), ou replicação não autorizada de segredos de domínio (`4662` com GUIDs `DS-Replication-Get-Changes-All` = DCSync).',
        'No **Microsoft Entra ID**, os atacantes visam contornar MFA tradicional com proxies **Adversary-in-the-Middle (AiTM)**, abusar de **Device Code Flow**, fazer **Password Spraying** distribuído contra endpoints legados ou plantar **OAuth App Consent** malicioso para manter acesso permanente mesmo após mudança de password.',
      ],
      technicalDetails: [
        {
          id: 'mod19-cap07-sub01',
          title: 'Event IDs Críticos de Autenticação & Logon Windows (4624, 4625, 4648, 4672)',
          content: [
            '**4624 / 4625 (Logon Sucesso / Falha)**: distinguir `LogonType 2` (Interativo), `3` (Rede SMB/WinRM), `7` (Unlock), `9` (NewCredentials - típico de `runas /netonly` / Mimikatz pass-the-hash), `10` (RDP).',
            '**4648**: logon com credenciais explícitas (movimento lateral via ferramentas administrativas ou scripts); **4672**: atribuição de privilégios especiais (`SeDebugPrivilege`) à sessão.',
          ],
        },
        {
          id: 'mod19-cap07-sub02',
          title: 'Ataques a Kerberos & NTLM no Active Directory',
          content: [
            '**Kerberoasting (`4769`)**: filtrar `TicketEncryptionType == "0x17"` (RC4), `ServiceName` diferente de `krbtgt` e terminado sem `$` (contas de serviço de utilizador), especialmente quando uma única workstation pede múltiplos SPNs em segundos.',
            '**AS-REP Roasting (`4768`)**: `PreAuthType == 0` e encriptação `0x17`. **NTLM Relay / Pass-the-Hash (`4776` + `4624` LogonType 3/9)**: validar `AuthPackage = NTLM` fora de fluxos legados esperados.',
          ],
        },
        {
          id: 'mod19-cap07-sub03',
          title: 'DCSync (`4662`), Execução de Processos (`4688` / Sysmon) & Serviços (`7045`)',
          content: [
            '**DCSync (`4662`)**: qualquer conta que não seja um Domain Controller (`AccountName` não terminado em `$` ou fora do grupo DCs) pedindo propriedades `1131f6aa...` / `1131f6ad...` indica extração direta do `NTDS.dit`.',
            '**Sysmon ID 10 (ProcessAccess)** ao `lsass.exe` com máscara `0x1010`/`0x1410` deteta tentativas diretas de dumping de memória fora de EDR/antivírus assinados.',
          ],
        },
        {
          id: 'mod19-cap07-sub04',
          title: 'Entra ID SigninLogs, AuditLogs & Abusos OAuth / AiTM / Token Replay',
          content: [
            '**AiTM & Token Replay**: mesmo utilizador autentica-se a partir de dois ASNs/IPs geograficamente incompatíveis usando o mesmo `SessionId`/`CorrelationId`, ou agente de browser anómalo logo seguido de registo de novo método MFA (`AuditLogs`: *User registered security info*).',
            '**Illicit OAuth Consent**: evento `Consent to application` em `AuditLogs` concedendo permissões `Mail.ReadWrite`, `Files.Read.All` ou `Directory.Read.All` a aplicações não verificadas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Correlação híbrida de eventos de autenticação desde endpoints/AD on-premises até sessões cloud no Microsoft Entra ID.',
        ],
        components: [
          {
            name: 'Domain Controllers & Endpoints (AD)',
            role: 'Auditoria Kerberos/NTLM, DCSync (4662), criação de processos e acesso LSASS.',
            details: 'Recolhido via AMA/Winlogbeat/MDI com tempo sincronizado NTP.',
          },
          {
            name: 'Microsoft Entra ID (Cloud IdP)',
            role: 'SigninLogs interativos/não-interativos, AuditLogs e Identity Protection.',
            details: 'Expõe SessionId, DeviceDetail, ConditionalAccessStatus e RiskState.',
          },
          {
            name: 'Correlação Híbrida SIEM',
            role: 'Liga utilizadores AD (`SamAccountName`) a UPN Entra ID para detetar movimento híbrido.',
            details: 'Deteta escalamento do on-premises para Global Admin Cloud ou vice-versa.',
          },
        ],
      },
      usageExamples: [
        'Detetar uma tentativa real de Kerberoasting RC4 num Domain Controller ou abuso de Token Replay AiTM no Entra ID em menos de 5 minutos.',
      ],
      codeExamples: [
        {
          title: 'Deteção de Kerberoasting RC4 e DCSync Não Autorizado (KQL - Sentinel)',
          language: 'text',
          explanation:
            'Duas regras de altíssima fidelidade sobre `SecurityEvent`: pedidos TGS com encriptação fraca RC4 (`0x17`) e pedido de replicação AD (`4662`) fora de contas de Domain Controllers.',
          code: `// 1) Kerberoasting (Event ID 4769 - TGS RC4)
SecurityEvent
| where EventID == 4769
| where TicketEncryptionType == "0x17" and TicketOptions in ("0x40810000", "0x40800000")
| where ServiceName !endswith "$" and ServiceName != "krbtgt"
| summarize DistinctServices = dcount(ServiceName), Services = make_set(ServiceName) by IpAddress, TargetUserName, bin(TimeGenerated, 10m)
| where DistinctServices >= 3

// 2) DCSync fora de Domain Controllers (Event ID 4662)
SecurityEvent
| where EventID == 4662
| where Properties has_any ("1131f6aa-9c07-11d1-f79f-00c04fc2dcd2", "1131f6ad-9c07-11d1-f79f-00c04fc2dcd2")
| where SubjectUserName !endswith "$" and SubjectUserName !in ("MSOL_sync", "AAD_sync")`,
        },
        {
          title: 'Entra ID: Token Replay / Mudança de IP no Mesmo SessionId (KQL)',
          language: 'text',
          explanation:
            'Deteta possível roubo de token de sessão (AiTM / Cookie Theft) quando o mesmo `SessionId` Entra ID surge em múltiplos ASNs ou países diferentes em curto espaço de tempo.',
          code: `SigninLogs
| where TimeGenerated > ago(24h)
| where ResultType == "0" and isnotempty(SessionId)
| extend Country = tostring(LocationDetails.countryOrRegion), ASN = tostring(AutonomousSystemNumber)
| summarize DistinctIPs = dcount(IPAddress), DistinctASNs = dcount(ASN), Countries = make_set(Country), IPs = make_set(IPAddress) by UserPrincipalName, SessionId
| where DistinctASNs >= 2 and array_length(Countries) >= 2`,
        },
        {
          title: 'Deteção de Acesso Direto ao Processo LSASS (Sysmon Event ID 10 - SPL)',
          language: 'text',
          explanation:
            'Identifica leituras suspeitas de memória do processo `lsass.exe` com máscaras típicas de dump de credenciais.',
          code: `index=sysmon EventCode=10 TargetImage="*\\lsass.exe"
| where GrantedAccess IN ("0x1010", "0x1410", "0x1438", "0x143a", "0x1fffff")
| where NOT match(SourceImage, "(?i)\\\\(MsMpEng|csagent|svchost|lsass)\\.exe$")
| table _time, host, SourceUser, SourceImage, TargetImage, GrantedAccess, CallTrace`,
        },
      ],
      comparisonTable: {
        title: 'Mapa Rápido de Event IDs & Logs Críticos de Identidade',
        headers: ['Evento / Fonte', 'O que Regista', 'Técnica MITRE Associada'],
        rows: [
          ['Windows 4624 / 4625', 'Logons bem-sucedidos e falhados (com LogonType)', 'T1110 Brute Force · T1021 Lateral Movement'],
          ['Windows 4769 / 4768', 'Pedidos Kerberos TGS e TGT (Encryption & PreAuth)', 'T1558.003 Kerberoasting · T1558.004 AS-REP'],
          ['Windows 4662 (DC)', 'Acesso a objetos AD / Direitos de Replicação', 'T1003.006 DCSync'],
          ['Entra SigninLogs / AuditLogs', 'Logons OIDC, risco sessão, Consent OAuth, MFA', 'T1528 Steal App Token · T1556 / T1098'],
        ],
      },
      advantages: [
        'Permite intercetar o atacante na fase mais crítica da cadeia de intrusão — antes de escalar para Domain Admin ou Global Admin.',
      ],
      limitations: [
        'Ambientes sem NTP sincronizado ou com contas de serviço mal inventariadas geram ruído ao investigar `4624` e `4769`.',
      ],
      bestPractices: [
        'Migrar contas de serviço humanas com SPNs para **gMSA (Group Managed Service Accounts)** com passwords de 120 caracteres e forçar AES256.',
        'Ativar auditoria explícita de `Directory Service Access` nos Domain Controllers para garantir geração fiável do Event ID `4662`.',
      ],
      enterpriseUseCases: [
        'Proteção proativa de infraestruturas híbridas Windows AD + Microsoft 365 contra ransomware e sequestro de contas executivas.',
      ],
      relatedTechnologies: [
        { name: 'Microsoft Defender for Identity (MDI)', relationship: 'Sensor dedicado em Domain Controllers enriquecendo o SIEM com deteção nativa de AD.' },
      ],
      summary: [
        'Dominar os mecanismos Kerberos, NTLM e OAuth/Entra ID permite escrever deteções precisas que capturam roubo de credenciais e movimento lateral no instante em que ocorrem.',
      ],
    },
    {
      id: 'mod19-cap08',
      number: '08',
      title: 'Análise de Logs de Rede & Protocolos de Segurança (TCP/IP, DNS, HTTP/HTTPS, VPN & Firewalls)',
      subtitle: 'Beaconing C2 periódico, entropia e tunneling DNS, anomalias HTTP/TLS/JA4, ataques VPN e correlação de firewall com telemetria de endpoint.',
      definition: [
        'Mesmo quando um atacante desativa agentes no endpoint ou compromete um dispositivo *appliance*/Linux sem EDR, o tráfego tem de atravessar a rede. Analisar logs de protocolos (**TCP/IP**, **DNS**, **HTTP/HTTPS**, **VPN** e **NGFW**) permite detetar comando e controlo (C2), exfiltração furtiva, varrimentos internos e acessos remotos abusivos.',
      ],
      theory: [
        'Embora mais de 90% do tráfego web seja encriptado em HTTPS/TLS, os metadados de rede continuam extremamente ricos: tamanho e periodicidade dos pacotes (beaconing), fingerprints de cliente TLS (**JA3 / JA4**), Server Name Indication (**SNI**), User-Agents inconsistentes, idade/entropia do domínio consultado via DNS e assimetria extrema entre bytes enviados e recebidos (*Exfiltration Ratio*).',
        'A correlação de firewalls com logs VPN e endpoints fecha o ciclo: saber que a conexão suspeita para `185.x.x.x:443` partiu do processo `powershell.exe` e não do browser corporativo transforma uma anomalia ambígua num incidente imediato.',
      ],
      technicalDetails: [
        {
          id: 'mod19-cap08-sub01',
          title: 'TCP/IP & Firewalls: Beaconing, Port Scanning & Exfiltração Assimétrica',
          content: [
            '**Varrimentos internos**: um único IP interno com centenas de ligações falhadas (`Action == Deny` / `SYN` sem resposta `ACK`, bytes recebidos = 0) para múltiplas portas ou múltiplos hosts em sequência.',
            '**Beaconing C2**: analisar o desvio padrão (`stdev`) e coeficiente de variação dos intervalos entre ligações para o mesmo destino externo; ferramentas como *RITA* ou queries estatísticas detetam periodicidades mesmo com algum *jitter*.',
          ],
        },
        {
          id: 'mod19-cap08-sub02',
          title: 'DNS Security Analytics: DGA, Tunneling e Subdomínios de Alta Entropia',
          content: [
            '**DNS Tunneling (Iodine, dnscat2)**: subdomínios muito longos (> 50 caracteres), alta **Entropia de Shannon** (codificação Base32/Hex), volume anormal de registos `TXT`, `NULL` ou `CNAME` para um único domínio raiz.',
            '**DGA (Domain Generation Algorithms)**: elevado rácio de respostas `NXDOMAIN` (domínio inexistente) originadas por um único host tentando contactar domínios pseudo-aleatórios.',
          ],
        },
        {
          id: 'mod19-cap08-sub03',
          title: 'HTTP/HTTPS, Proxy & Metadados TLS (SNI, JA4, User-Agent)',
          content: [
            'Detetar chamadas diretas a endereços IP sem SNI/Host header válido, certificados auto-assinados ou recém-emitidos em portas incomuns (`4444`, `8080`, `8443`), User-Agents de ferramentas CLI (`curl`, `python-requests`, `Go-http-client`) em estações de trabalho de utilizadores não-técnicos.',
            'Fingerprints TLS **JA4** identificam bibliotecas TLS específicas (ex.: cliente Python/Go/Sliver C2) mesmo quando o cabeçalho HTTP `User-Agent` é falsificado para parecer Chrome.',
          ],
        },
        {
          id: 'mod19-cap08-sub04',
          title: 'Logs de VPN, Remote Access & Correlação Rede-Endpoint',
          content: [
            'Monitorizar tentativas distribuídas de Password Spraying contra portais VPN SSL (FortiGate, Palo Alto GlobalProtect, Cisco AnyConnect), logins fora de horas sem dispositivo gerido e acesso VPN seguido de tráfego RDP/SMB para servidores críticos (Tier 0/1).',
          ],
        },
      ],
      architecture: {
        description: [
          'Correlação de telemetria multi-camada combinando DNS, Proxy HTTP/TLS, Firewall L7, VPN e processos do endpoint.',
        ],
        components: [
          {
            name: 'DNS & Zeek / Suricata Sensors',
            role: 'Extração granular de metadata L7 (queries, JA4, SNI, certificados, bytes).',
            details: 'Visibilidade profunda mesmo sobre tráfego HTTPS encriptado.',
          },
          {
            name: 'NGFW, Proxy & Concentrador VPN',
            role: 'Enforcement, logs de bloqueio/permissão e sessões autenticadas de acesso remoto.',
            details: 'Mapeia IP público externo -> Utilizador autenticado -> IP interno atribuído.',
          },
          {
            name: 'Análise Estatística & Correlação Endpoint',
            role: 'Cálculo de entropia DNS, regularidade de beacons e ligação com `DeviceNetworkEvents`.',
            details: 'Atribui cada fluxo de rede ao binário exato que o originou.',
          },
        ],
      },
      usageExamples: [
        'Identificar um canal furtivo de DNS Tunneling ou um implante C2 HTTPS com beaconing regular através dos logs do Proxy/Firewall.',
      ],
      codeExamples: [
        {
          title: 'Deteção de DNS Tunneling & Alta Entropia / NXDOMAIN Storm (KQL)',
          language: 'text',
          explanation:
            'Combina deteção de subdomínios excessivamente longos (típico de payloads codificados em DNS) e picos de respostas NXDOMAIN indicativas de malware DGA.',
          code: `DnsEvents
| where TimeGenerated > ago(1h)
| extend SubdomainLen = strlen(Name)
| summarize
    AvgLen = avg(SubdomainLen),
    MaxLen = max(SubdomainLen),
    TxtQueries = countif(QueryType == "TXT"),
    NxDomains = countif(ResultCode == 3),
    Total = count()
    by ClientIP, RootDomain = strcat(split(Name, ".")[-2], ".", split(Name, ".")[-1])
| where (MaxLen > 60 and Total > 20) or (TxtQueries > 30) or (NxDomains > 50)
| order by Total desc`,
        },
        {
          title: 'Deteção Estatística de Beaconing HTTP/HTTPS por Coeficiente de Variação (SPL)',
          language: 'text',
          explanation:
            'Calcula intervalos (`delta`) entre ligações consecutivas para o mesmo destino externo; um desvio padrão muito baixo face à média denuncia beaconing automatizado.',
          code: `index=proxy OR index=firewall action=allowed
| where NOT cidrmatch("10.0.0.0/8", dest_ip) AND NOT cidrmatch("192.168.0.0/16", dest_ip)
| sort 0 src_ip, dest_ip, _time
| streamstats current=f window=1 last(_time) as prev_time by src_ip, dest_ip
| eval delta = _time - prev_time
| where isnotnull(delta) AND delta > 5 AND delta < 3600
| stats count, avg(delta) as avg_int, stdev(delta) as std_int by src_ip, dest_ip
| eval jitter_ratio = round(std_int / avg_int, 3)
| where count >= 25 AND jitter_ratio < 0.15
| sort jitter_ratio`,
        },
        {
          title: 'Correlação VPN Brute-Force / Password Spray + Acesso Interno Sensível (KQL)',
          language: 'text',
          explanation:
            'Identifica múltiplos erros de autenticação VPN seguidos de sucesso e ligação imediata para portas administrativas internas (RDP 3389 / SMB 445 / SSH 22).',
          code: `CommonSecurityLog
| where DeviceProduct in ("PAN-OS", "Fortigate") and Activity has_any ("auth-fail", "sslvpn-login")
| summarize Fails = countif(Activity has "fail"), Success = countif(Activity has "success") by SourceIP, DestinationUserName, bin(TimeGenerated, 15m)
| where Fails >= 10 and Success >= 1`,
        },
      ],
      comparisonTable: {
        title: 'Sinais de Ameaça por Protocolo de Rede',
        headers: ['Protocolo / Fonte', 'Sinal Normal', 'Anomalia Suspeita (Indicador)', 'Ação de Resposta / Pivot'],
        rows: [
          ['TCP / Firewall', 'Ligações estabelecidas bidirecionais', 'Muitos `SYN` bloqueados em sequência; bytes_out >> bytes_in', 'Verificar scanner interno ou exfiltração'],
          ['DNS', 'Domínios legíveis (10–25 chars), `A`/`AAAA`', 'Subdomínios > 60 chars, entropia > 3.8, pico `TXT` ou `NXDOMAIN`', 'Inspecionar processo emissor no host'],
          ['HTTP / HTTPS (Proxy)', 'Browser conhecido + SNI corporativo', 'TLS sem SNI, JA4 incomum, beacons periódicos (`cv < 0.15`)', 'Bloquear domínio/hash e isolar endpoint'],
          ['VPN SSL / IPsec', '1 IP por utilizador, dispositivo Intune', 'Spray multi-utilizador, 2 países simultâneos, acesso direto a DCs', 'Revogar sessão VPN + reset password/MFA'],
        ],
      },
      advantages: [
        'Proporciona defesa independente do estado do agente EDR, capturando Shadow IT, equipamentos de rede comprometidos e exfiltração furtiva.',
      ],
      limitations: [
        'DNS-over-HTTPS (DoH) não bloqueado e proxies corporativos sem inspeção de metadados TLS reduzem visibilidade sobre canais encriptados.',
      ],
      bestPractices: [
        'Bloquear DNS direto na firewall para a Internet obrigando todo o tráfego interno a passar pelos servidores DNS internos monitorizados.',
        'Ativar logs de *Denied* e *Allowed* estruturados nas interfaces críticas (DMZ, VPN, saída Internet e acesso a Tier 0).',
      ],
      enterpriseUseCases: [
        'Deteção precoce de C2 resiliente a EDR e exfiltração silenciosa para armazenamento cloud não autorizado.',
      ],
      relatedTechnologies: [
        { name: 'Zeek / Suricata / RITA', relationship: 'Motores open-source de referência para extração de metadados L7 e análise de beacons.' },
      ],
      summary: [
        'O domínio prático dos protocolos TCP/IP, DNS, HTTP/HTTPS, VPN e Firewalls fecha o triângulo de visibilidade juntamente com Endpoint e Identidade.',
      ],
    },
  ],
};
