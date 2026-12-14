import { ModuleData } from '../../types/knowledge';

export const module15: ModuleData = {
  id: 'continuidade-negocio-dr',
  number: '15',
  slug: 'continuidade-negocio-disaster-recovery',
  title: 'Continuidade de Negócio e Disaster Recovery',
  shortTitle: 'Continuidade e DR',
  domain: 'protecao-continuidade',
  domainLabel: 'Proteção & Continuidade',
  iconName: 'LifeBuoy',
  description:
    'Gestão de Continuidade de Negócio (ISO 22301) e Disaster Recovery: Business Impact Analysis (BIA), RPO/RTO/WRT/MTD, topologias DR (Backup & Restore, Pilot Light, Warm Standby, Active-Active), orquestração de Failover/Failback, Cyber Vaults e Clean Room pós-ransomware, DR de Bases de Dados e Kubernetes, e simulações periódicas.',
  objectives: [
    'Conduzir análises de impacto (BIA) e traduzir requisitos de negócio em métricas técnicas RPO, RTO, WRT e MTD.',
    'Projetar topologias DR proporcionais à criticidade: Backup & Restore, Pilot Light, Warm Standby e Active-Active.',
    'Orquestrar procedimentos seguros de Failover, mitigação de Split-Brain e Failback controlado.',
    'Executar recuperação ciber-resiliente em Clean Room após ransomware e conduzir exercícios formais de DR.',
  ],
  chapters: [
    {
      id: 'mod15-cap01',
      number: '01',
      title: 'Fundamentos de BCM (ISO 22301) e Business Impact Analysis (BIA)',
      subtitle: 'Gestão de Continuidade de Negócio, inventário de dependências aplicacionais, classificação em Tiers e matriz de criticidade.',
      definition: [
        'Business Continuity Management (BCM), normatizado pela ISO 22301, é o processo holístico que identifica ameaças potenciais a uma organização e constrói resiliência organizacional e técnica para assegurar a entrega de produtos e serviços críticos durante incidentes graves. O Disaster Recovery (DR) é o braço tecnológico focado especificamente na recuperação de infraestruturas de TI, dados e aplicações.',
      ],
      theory: [
        'Toda a estratégia de DR começa na Business Impact Analysis (BIA), e nunca na escolha arbitrária de ferramentas. A BIA quantifica o impacto financeiro, regulatório, reputacional e operacional de cada hora de indisponibilidade de um processo de negócio, mapeando depois as cadeias de dependência técnica (processo -> aplicação -> base de dados -> identidade/AD -> rede/DNS -> storage).',
        'Sem mapear dependências ocultas, uma equipa pode restaurar o ERP em 30 minutos no site DR e descobrir que ninguém consegue autenticar porque o Active Directory, o DNS interno ou o serviço de HSM/certificados ficou no datacenter indisponível.',
      ],
      technicalDetails: [
        {
          id: 'mod15-cap01-sub01',
          title: 'Classificação de Serviços por Tiers de Criticidade',
          content: [
            'Tier 0 (Fundacional): Identidade (AD/IdP), DNS, PKI, VPN/Firewall, Consolas de Backup. Sem Tier 0 nenhum outro tier recupera.',
            'Tier 1 (Missão Crítica): Core bancário, faturação em tempo real, linhas de produção industriais, portais clínicos (exigem RTO/RPO em minutos ou segundos).',
            'Tier 2 (Operacional Importante): CRM interno, BI analítico, e-mail corporativo histórico (toleram horas).',
            'Tier 3 (Não-Crítico / Desenvolvimento): Ambientes dev/test, intranets estáticas (recuperam após estabilização em dias).',
          ],
        },
        {
          id: 'mod15-cap01-sub02',
          title: 'Single Points of Failure (SPOF) e Dependências Externas',
          content: [
            'A BIA deve incluir dependências de fornecedores terceiros (gateways de pagamento, links MPLS de operador único, APIs fiscais), estabelecendo soluções alternativas operacionais (workarounds) caso o parceiro também falhe.',
          ],
        },
      ],
      architecture: {
        description: [
          'Grafo de dependências de recuperação começando obrigatoriamente na camada Tier 0 antes de subir aplicações de negócio.',
        ],
        components: [
          {
            name: 'Tier 0 — Infraestrutura Fundacional',
            role: 'DNS, DHCP, Active Directory / Kerberos, Bastion Hosts e KMS.',
            details: 'Arranque prioritário no site de contingência antes de qualquer workload.',
          },
          {
            name: 'Tier 1 — Dados & Serviços Nucleares',
            role: 'Bases de dados transacionais, message brokers e APIs core.',
            details: 'Dependem de rede, DNS e credenciais do Tier 0 funcionais.',
          },
          {
            name: 'Catálogo CMDB & Mapa de Dependências',
            role: 'Regista IPs, portas, proprietários de negócio e contactos de validação.',
            details: 'Mantido atualizado continuamente via CI/CD ou descoberta automática.',
          },
        ],
      },
      usageExamples: [
        'Estruturação de uma matriz de classificação BIA em YAML/CMDB para governar políticas automáticas de backup e planos DR.',
      ],
      codeExamples: [
        {
          title: 'Catálogo Declarativo de Criticidade e Dependências DR (CMDB / YAML)',
          language: 'yaml',
          explanation:
            'Modelo estruturado utilizado por plataformas de orquestração DR para validar ordem de arranque e requisitos por Tier.',
          code: `services:
  - id: core-identity-ad
    tier: 0
    rto_minutes: 15
    rpo_minutes: 15
    depends_on: []
    owner: infra-platform@empresa.pt

  - id: erp-postgres-primary
    tier: 1
    rto_minutes: 30
    rpo_minutes: 5
    depends_on: ["core-identity-ad"]
    owner: dba-team@empresa.pt

  - id: billing-portal-web
    tier: 1
    rto_minutes: 45
    rpo_minutes: 15
    depends_on: ["core-identity-ad", "erp-postgres-primary"]
    owner: billing-squad@empresa.pt`,
        },
      ],
      advantages: [
        'Alinha investimento de infraestrutura DR ao risco financeiro real evitando pagar arquiteturas Active-Active para sistemas Tier 3.',
      ],
      limitations: [
        'Matrizes BIA desatualizadas após migrações aplicacionais rápidas tornam os planos de DR obsoletos num prazo de meses.',
      ],
      bestPractices: [
        'Rever a BIA e o grafo de dependências semestralmente e integrá-los como passo obrigatório de aprovação de novos projetos em produção.',
        'Atribuir sempre um Business Owner (que valida funcionalmente o serviço após o restauro) distinto do Technical Owner.',
      ],
      enterpriseUseCases: [
        'Programas de certificação ISO 22301 e auditorias de continuidade operacional no setor financeiro e saúde.',
      ],
      relatedTechnologies: [
        { name: 'ISO 22301 / NIST SP 800-34', relationship: 'Normas internacionais de referência para BCM e planos de contingência TI.' },
      ],
      summary: [
        'A BIA determina quanto custa a paragem e quais são os prazos máximos toleráveis antes de desenhar soluções técnicas.',
        'Sistemas Tier 0 (Identidade, DNS, Rede) têm prioridade absoluta de recuperação antes de qualquer aplicação.',
      ],
    },
    {
      id: 'mod15-cap02',
      number: '02',
      title: 'Métricas de Continuidade: RPO, RTO, WRT e MTD',
      subtitle: 'Definição rigorosa na linha temporal do incidente, cálculo técnico realista e equilíbrio entre custo e resiliência.',
      definition: [
        'As métricas temporais de continuidade definem os limites contratuais de perda de dados e tempo de inatividade: RPO (Recovery Point Objective), RTO (Recovery Time Objective), WRT (Work Recovery Time) e MTD / MTPD (Maximum Tolerable Downtime / Period of Disruption).',
      ],
      theory: [
        'RPO (Recovery Point Objective): olha para o passado a partir do instante do desastre (t₀) — representa a quantidade máxima de dados que o negócio aceita perder, medida em tempo (ex.: RPO = 15 min significa backups de transaction log ou replicação assíncrona pelo menos a cada 15 min).',
        'RTO (Recovery Time Objective): olha para o futuro a partir de t₀ — tempo máximo aceitável para restaurar a infraestrutura tecnológica, sistemas e dados operacionais.',
        'WRT (Work Recovery Time): tempo adicional após a TI entregar os sistemas restaurados até o negócio concluir validação funcional, reconciliação manual de transações perdidas no intervalo RPO e retoma plena.',
        'MTD (Maximum Tolerable Downtime): teto absoluto antes de danos irreversíveis à empresa. Regra matemática obrigatória: `RTO + WRT <= MTD`.',
      ],
      technicalDetails: [
        {
          id: 'mod15-cap02-sub01',
          title: 'Realidade Física: Largura de Banda vs. RTO',
          content: [
            'Um erro comum é prometer RTO de 1 hora para um serviço de 20 TB restaurado a partir de um bucket S3 remoto sobre um link de 1 Gbps. À velocidade teórica máxima de ~115 MB/s, transferir 20 TB demora mais de 48 horas! O RTO inclui deteção, decisão de failover, transferência/montagem, arranque de VMs, replay de logs e validação.',
          ],
        },
        {
          id: 'mod15-cap02-sub02',
          title: 'SLA vs. SLO vs. RTO/RPO Efetivo',
          content: [
            'Enquanto o SLA de disponibilidade mede percentagem de uptime anual (ex.: 99.95% = 4,38h/ano), RPO e RTO medem a resposta a um evento catastrófico único. Deve monitorizar-se continuamente o "RPO/RTO Efetivo Observado" em testes reais face aos objetivos definidos.',
          ],
        },
      ],
      architecture: {
        description: [
          'Relação cronológica entre RPO (passado), ponto de falha, RTO (recuperação TI), WRT (validação negócio) e topologias DR.',
        ],
        diagramId: 'bcdr-tiers-rpo-rto',
        components: [
          {
            name: 'RPO (Intervalo de Captura)',
            role: 'Determinado pela frequência de backup, log shipping ou replicação síncrona/assíncrona.',
            details: 'RPO = 0 exige replicação síncrona com latência de fibra < 5 ms RTT.',
          },
          {
            name: 'RTO (Tempo de Recuperação TI)',
            role: 'Soma de tempo de deteção + ativação DR + arranque ordenado + conectividade.',
            details: 'Otimizado via Instant Recovery, replicas pré-sincronizadas ou clusters Warm/Active.',
          },
          {
            name: 'WRT (Validação e Reconciliação)',
            role: 'Execução de smoke tests, verificação de consistência de dados e comunicação.',
            details: 'Muitas vezes subestimado quando há reconciliação contabilística pós-RPO.',
          },
        ],
      },
      usageExamples: [
        'Cálculo de viabilidade de RTO face ao volume de dados e largura de banda disponível num link DR.',
      ],
      codeExamples: [
        {
          title: 'Calculadora de Viabilidade Física de RTO por Largura de Banda (Python)',
          language: 'python',
          explanation:
            'Calcula o tempo mínimo físico de transferência de dados para evitar prometer RTOs impossíveis por restrições de rede ou disco.',
          code: `def min_transfer_hours(data_tb: float, bandwidth_gbps: float, efficiency: float = 0.80) -> float:
    total_gigabits = data_tb * 1024 * 8
    effective_gbps = bandwidth_gbps * efficiency
    seconds = total_gigabits / effective_gbps
    return round(seconds / 3600, 2)

for bw in [1, 10, 25]:
    print(f"20 TB @ {bw} Gbps -> mínimo teórico: {min_transfer_hours(20, bw)} horas")`,
        },
      ],
      advantages: [
        'Fornece critérios objetivos e mensuráveis para dimensionar links, storage, licenciamento e acordos de nível de serviço.',
      ],
      limitations: [
        'Reduzir RPO e RTO para perto de zero aumenta exponencialmente o custo e a complexidade operacional (síncrono cross-site, quóruns multi-região).',
      ],
      bestPractices: [
        'Incluir explicitamente o tempo de deteção e aprovação executiva ("Decision Time") dentro do orçamento de RTO.',
        'Verificar matematicamente `RTO + WRT <= MTD` em todos os serviços Tier 1.',
      ],
      enterpriseUseCases: [
        'Negociação formal entre equipas de Infraestrutura/Arquitetura e Direção de Operações para definição de catálogos de serviço.',
      ],
      relatedTechnologies: [
        { name: 'RPO/RTO Continuous Observability', relationship: 'Dashboards de monitorização alertando sempre que o lag de replicação excede o RPO contratado.' },
      ],
      summary: [
        'RPO mede tolerância máxima de perda de dados no tempo; RTO mede prazo máximo de reposição técnica; WRT mede validação até operação plena.',
        'RTO deve respeitar os limites físicos da rede e do throughput dos repositórios.',
      ],
    },
    {
      id: 'mod15-cap03',
      number: '03',
      title: 'Estratégias e Topologias de Disaster Recovery',
      subtitle: 'Comparativo arquitetural: Backup & Restore, Pilot Light, Warm Standby e Multi-Site Active-Active.',
      definition: [
        'As topologias de Disaster Recovery organizam-se num espectro contínuo entre custo operacional mínimo (infraestrutura provisionada apenas após o desastre) e recuperação instantânea sem downtime (múltiplos sites ativos em paralelo a servir tráfego de produção).',
      ],
      theory: [
        'Backup & Restore: os dados estão protegidos off-site (S3, fita, segundo site), mas não existem servidores ligados no destino. Em desastre, aprovisiona-se infraestrutura (ou via Terraform/IaC) e restauram-se os backups. RTO de horas a dias; custo mínimo.',
        'Pilot Light: a camada crítica de dados (réplica assíncrona da base de dados e volumes) corre continuamente no site DR em dimensão reduzida ("chama piloto"), enquanto servidores aplicacionais permanecem desligados ou em templates prontos a escalar no momento do failover.',
        'Warm Standby: versão funcional completa em escala reduzida (ex.: 20% da capacidade) ligada em permanência no DR, recebendo tráfego sintético de health check. Durante failover, basta redirecionar DNS/GSLB e escalar horizontalmente.',
        'Multi-Site Active-Active: dois ou mais datacenters/regiões processam tráfego real de produção simultaneamente atrás de balanceamento global (GSLB/Anycast) com replicação bidirecional ou particionada. RTO/RPO próximos de zero; custo e complexidade máximos.',
      ],
      technicalDetails: [
        {
          id: 'mod15-cap03-sub01',
          title: 'Infrastructure as Code (IaC) como Acelerador de DR',
          content: [
            'Mesmo em topologias Backup & Restore ou Pilot Light, usar Terraform/OpenTofu e Ansible elimina configuração manual sob stress durante um incidente grave, garantindo redes, Security Groups, load balancers e IAM idênticos aos de produção em minutos.',
          ],
        },
        {
          id: 'mod15-cap03-sub02',
          title: 'Desafios de Dados em Active-Active',
          content: [
            'Escalar computação stateless em Active-Active é trivial; o desafio real reside no estado: conflitos de escrita simultânea (multi-master) exigem particionamento geográfico de clientes (sharding por região), consenso distribuído (Spanner/CockroachDB) ou aceitação explícita de latência síncrona entre datacenters.',
          ],
        },
      ],
      architecture: {
        description: [
          'Progressão de topologias DR do menor custo / maior RTO até disponibilidade contínua multi-região.',
        ],
        components: [
          {
            name: 'Backup & Restore (Cold DR)',
            role: 'Apenas artefactos de backup armazenados externamente; compute criado sob demanda.',
            details: 'Adequado para cargas Tier 2/3 com RTO > 4–24 horas.',
          },
          {
            name: 'Pilot Light & Warm Standby',
            role: 'Dados sempre sincronizados no DR com compute pré-configurado ou escalável rapidamente.',
            details: 'Ponto ótimo custo/benefício para a maioria das aplicações empresariais Tier 1.',
          },
          {
            name: 'Active-Active / Metro Cluster',
            role: 'Ambos os sites servem tráfego real; perda de um site drena carga para o restante.',
            details: 'Exige quorum de 3ª localização (Witness/Arbitrator) para prevenir split-brain.',
          },
        ],
      },
      usageExamples: [
        'Mapeamento arquitetural de um banco digital: Active-Active para gateway de pagamentos, Warm Standby para backoffice e Backup & Restore para arquivo analítico.',
      ],
      codeExamples: [
        {
          title: 'Módulo Terraform Parametrizado para Ativação Pilot Light -> Produção DR',
          language: 'hcl',
          explanation:
            'Controla a escala da camada de computação DR através de uma única variável (`dr_active = true`), mantendo Pilot Light económico em operação normal.',
          code: `variable "dr_active" {
  type        = bool
  default     = false
  description = "Alterar para true durante failover ou exercício DR para escalar computacao"
}

resource "aws_autoscaling_group" "app_dr_asg" {
  name                = "erp-app-dr"
  min_size            = var.dr_active ? 4 : 0
  max_size            = 12
  desired_capacity    = var.dr_active ? 6 : 0
  vpc_zone_identifier = var.dr_private_subnets

  launch_template {
    id      = aws_launch_template.erp_app.id
    version = "$Latest"
  }
}`,
        },
      ],
      comparisonTable: {
        title: 'Matriz Comparativa das 4 Topologias de Disaster Recovery',
        headers: ['Topologia', 'RTO Típico', 'RPO Típico', 'Custo Infraestrutura DR', 'Complexidade Operacional'],
        rows: [
          ['Backup & Restore', '4h – 48h', '1h – 24h', 'Muito Baixo (apenas storage)', 'Baixa'],
          ['Pilot Light', '15 min – 2h', 'Segundos – 15 min', 'Baixo-Médio (BD ligada + Snapshots)', 'Média'],
          ['Warm Standby', 'Minutos (1–15 min)', 'Segundos – Minutos', 'Médio-Alto (réplica reduzida 24/7)', 'Média-Alta'],
          ['Active-Active', '< 1 min (quase 0)', '0 – Segundos', 'Muito Alto (2x capacidade plena)', 'Muito Alta (consenso e GSLB)'],
        ],
      },
      advantages: [
        'Permite aplicar investimento granular por aplicação em vez de replicar cegamente todo o datacenter em Active-Active.',
      ],
      limitations: [
        'Topologias Warm Standby sofrem frequentemente de "configuration drift" se atualizações de código ou patches forem aplicadas apenas em produção.',
      ],
      bestPractices: [
        'Aplicar pipelines CI/CD e IaC idênticos tanto no site primário como no site DR para impedir desvios de versão no Warm Standby.',
        'Reservar capacidade garantida na cloud (Capacity Reservations) para cargas críticas Pilot Light evitando falhas de aprovisionamento durante desastres regionais.',
      ],
      enterpriseUseCases: [
        'Arquitetura multi-tier em plataformas de comércio eletrónico e serviços financeiros.',
      ],
      relatedTechnologies: [
        { name: 'Global Server Load Balancing (GSLB)', relationship: 'Route 53, Cloudflare Load Balancing ou F5 GTM para comutar tráfego DNS entre sites.' },
      ],
      summary: [
        'As 4 topologias (Backup & Restore, Pilot Light, Warm Standby, Active-Active) equilibram custo contínuo versus velocidade de recuperação.',
        'Pilot Light e Warm Standby suportados por IaC representam o melhor equilíbrio para a maioria dos sistemas críticos.',
      ],
    },
    {
      id: 'mod15-cap04',
      number: '04',
      title: 'Planos de DR, Orquestração, Failover e Failback',
      subtitle: 'Runbooks executáveis, comutação DNS/GSLB e BGP, prevenção de Split-Brain (Witness/Quórum) e Re-Protect pós-failover.',
      definition: [
        'Orquestração de Disaster Recovery é a execução coordenada e determinística de runbooks automatizados que verificam a falha real, isolam o site primário (fencing), promovem dados e infraestrutura no site secundário (Failover), comutam o acesso dos utilizadores (DNS/GSLB/VPN) e, após recuperação física do site original, invertem a replicação (Re-Protect) para regressar ordenadamente (Failback).',
      ],
      theory: [
        'O maior perigo durante um failover não planeado é o Split-Brain: se ocorrer apenas uma quebra de comunicação WAN entre o site A e o site B (e ambos continuarem ligados), ambos os sites podem aceitar escritas simultâneas divergentes nas bases de dados, gerando corrupção irreversível difícil de reconciliar.',
        'Para evitar Split-Brain, decisões automáticas exigem um terceiro ponto independente (Witness / Tie-breaker / Arbiter num datacenter neutro ou cloud). Na ausência de confirmação inequívoca de que o site primário está morto ou cercado (STONITH / Fencing), o failover em produção crítica exige autorização explícita humana ("Push-Button Failover").',
      ],
      technicalDetails: [
        {
          id: 'mod15-cap04-sub01',
          title: 'TTL de DNS e Redirecionamento de Tráfego',
          content: [
            'Registos DNS com TTL de 24 horas (86400s) fazem com que utilizadores continuem a tentar aceder ao datacenter morto durante horas após o failover. Registos críticos orientados a DR devem usar TTLs curtos (30–60 segundos) com health checks GSLB ativos.',
          ],
        },
        {
          id: 'mod15-cap04-sub02',
          title: 'Ciclo Completo de Failback (Reverse Sync)',
          content: [
            'Muitas equipas planeiam o Failover mas esquecem o Failback. Após correr semanas no site B, os dados mais recentes estão no site B! Antes de voltar ao site A, é obrigatório executar **Re-Protect** (inverter o sentido do SnapMirror / replicação de B -> A transferindo apenas os deltas gerados durante o incidente), validar sincronia, colocar aplicação em manutenção breve (Planned Failover B -> A) e retomar operação normal sem perder transações ocorridas no DR.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fases sequenciais: Deteção & Quórum Witness -> Fencing Origem -> Promoção Armazenamento & Arranque Tiered -> Comutação Rede/DNS -> Re-Protect & Failback.',
        ],
        components: [
          {
            name: 'DR Orchestrator (SRM / Veeam Recovery Orchestrator)',
            role: 'Executa planos ordenados por grupos de prioridade com Re-IP e scripts pós-arranque.',
            details: 'Mantém documentação viva automática de todos os passos e tempos reais.',
          },
          {
            name: 'Witness / Tie-Breaker Node (3º Site)',
            role: 'Resolve partições de rede garantindo maioria estrita (2 de 3 votos) antes da promoção.',
            details: 'Impede ambos os sites de ficarem ativos em leitura-escrita em simultâneo.',
          },
          {
            name: 'Reverse Replication / Re-Protect',
            role: 'Sincroniza alterações produzidas em DR de volta para o site primário reparado.',
            details: 'Pré-requisito indispensável antes de qualquer Failback sem perda de dados.',
          },
        ],
      },
      usageExamples: [
        'Runbook operacional de Failover Planeado e Failback com NetApp SnapMirror ou VMware Site Recovery.',
      ],
      codeExamples: [
        {
          title: 'Sequência Operacional de Failover e Re-Protect (NetApp SnapMirror CLI)',
          language: 'bash',
          explanation:
            'Ilustra a quebra controlada da relação SnapMirror para promover o volume DR em produção, seguida da inversão (`resync -reverse` / novo SnapMirror B->A) para posterior Failback.',
          code: `# === FASE 1: FAILOVER PARA SITE DR (svm_dr) ===
# 1. Quiesce/Parar última transferência se site primário ainda acessível
snapmirror quiesce -destination-path svm_dr:vol_erp_dr
snapmirror break -destination-path svm_dr:vol_erp_dr
# Agora svm_dr:vol_erp_dr está em modo Read-Write (RW) pronto para produção!

# === FASE 2: RE-PROTECT APÓS SITE PRIMÁRIO RECUPERADO ===
# 2. Criar/ressincronizar relação inversa (Site DR passa a Origem -> Site Primário passa a Destino)
snapmirror resync -source-path svm_dr:vol_erp_dr -destination-path svm_prod:vol_erp
snapmirror show -destination-path svm_prod:vol_erp`,
        },
      ],
      advantages: [
        'Runbooks automatizados reduzem erro humano sob pressão, garantem respeito por dependências Tier 0->1 e tornam o retorno (Failback) seguro.',
      ],
      limitations: [
        'Scripts de Re-IP e alterações DNS podem falhar silenciosamente se credenciais em sistemas restaurados expiraram ou se caches locais de aplicações fixaram IPs.',
      ],
      bestPractices: [
        'Usar sempre nomes DNS internos em strings de conexão em vez de IPs codificados (hardcoded) para simplificar o Re-IP entre sites.',
        'Manter sempre uma cópia offline/impressa e em repositório acessível fora do datacenter primário dos Runbooks de DR e credenciais de emergência (Break-Glass).',
      ],
      enterpriseUseCases: [
        'Migrações planeadas de datacenter (zero perda de dados via Planned Failover) e resposta a falhas de energia/incêndio regionais.',
      ],
      relatedTechnologies: [
        { name: 'Veeam Recovery Orchestrator / VMware Live Site Recovery', relationship: 'Motores dedicados à orquestração automática de Failover/Failback e documentação de DR.' },
      ],
      summary: [
        'Prevenir Split-Brain exige Fencing do site original ou quórum com Witness num 3º local antes da promoção.',
        'O retorno à normalidade exige sempre Re-Protect (replicação reversa do DR para o primário) antes do Failback.',
      ],
    },
    {
      id: 'mod15-cap05',
      number: '05',
      title: 'Resiliência Cibernética e Recuperação Pós-Ransomware',
      subtitle: 'Cyber Vaults Air-Gapped, Clean Room Recovery, deteção de malware dormente em backups, rotação de credenciais e AD Forest Recovery.',
      definition: [
        'A recuperação pós-ransomware (Cyber Recovery) difere fundamentalmente da recuperação de desastres físicos: o adversário pode ainda residir nos sistemas restaurados, a infraestrutura de identidade (Active Directory) pode estar comprometida e os ficheiros de produção mais recentes podem conter payloads cifrados ou backdoors dormentes.',
      ],
      theory: [
        'Num desastre físico (incêndio), restaura-se simplesmente o backup mais recente (ex.: há 15 minutos) para o segundo site. Num ataque de ransomware, restaurar o backup mais recente para a rede de produção frequentemente reintroduz o malware, as contas privilegiadas criadas pelo atacante e tarefas agendadas maliciosas, levando à re-encriptação imediata.',
        'Por isso, o padrão de Cyber Recovery utiliza um Isolated Recovery Environment (IRE / Clean Room) desligado da rede corporativa, onde os pontos imutáveis são montados, analisados por equipas de DFIR/EDR com assinaturas atualizadas para identificar o último ponto limpo ("Golden Clean Point"), sanitizados e reconstruídos antes de restabelecer a conectividade.',
      ],
      technicalDetails: [
        {
          id: 'mod15-cap05-sub01',
          title: 'Cyber Vaults Air-Gapped e Clean Room Recovery',
          content: [
            'Um Cyber Vault mantém cópias imutáveis atrás de um air-gap lógico/operacional (interface de replicação ativada apenas por janelas curtas pelo cofre em modo pull, sem acesso administrativo a partir da rede de produção).',
            'Na Clean Room: (1) restaurar primeiro o Active Directory isolado e invalidar duas vezes o segredo `krbtgt` (para anular Golden Tickets); (2) reconstruir servidores limpos a partir de imagens base gold e restaurar apenas dados/BDs validados; (3) rodar YARA/EDR sobre os backups montados antes de promover.',
          ],
        },
        {
          id: 'mod15-cap05-sub02',
          title: 'Preservação de Evidências Forenses',
          content: [
            'Nunca apagar ou formatar imediatamente as máquinas infetadas sem autorização da equipa de Resposta a Incidentes (CSIRT): snapshots das VMs comprometidas contêm logs de acesso inicial, IPs de comando e controlo e extensão da exfiltração exigida para notificação legal (ex.: RGPD em 72h / NIS2).',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo de recuperação em Clean Room: Vault Imutável -> Sandbox Isolada + Scan Malware/DFIR -> Sanitização AD (`krbtgt` reset) -> Promoção Gradual para Produção.',
        ],
        components: [
          {
            name: 'Air-Gapped Cyber Vault',
            role: 'Armazenamento WORM isolado onde a rede de produção não inicia sessões administrativas.',
            details: 'Protegido por autenticação separada, MFA físico (FIDO2) e zero ligação ao AD corporativo.',
          },
          {
            name: 'Clean Room Sandbox (IRE)',
            role: 'Rede estritamente isolada sem rota default para produção onde backups são montados e inspecionados.',
            details: 'Executa scanners antivírus, regras YARA e verificação forense de persistence mechanisms.',
          },
          {
            name: 'Identidade & AD Recovery Plan',
            role: 'Restauro não-autoritativo/autoritativo limpo de floresta AD, revogação de tokens e rotação de chaves.',
            details: 'Inclui reset duplo do utilizador `krbtgt` espaçado para invalidar tickets Kerberos forjados.',
          },
        ],
      },
      usageExamples: [
        'Procedimento de validação forense de um ponto de backup numa Clean Room Linux antes de autorizar o restauro de ficheiros para produção.',
      ],
      codeExamples: [
        {
          title: 'Inspeção de Malware/YARA e Ficheiros Suspeitos em Backup Montado na Clean Room',
          language: 'bash',
          explanation:
            'Executa análise ClamAV/YARA em modo leitura sobre um volume restaurado em sandbox e procura ficheiros alterados em massa num curto intervalo (sinal típico de encriptação).',
          code: `#!/usr/bin/env bash
set -euo pipefail

MOUNT_POINT="/mnt/cleanroom_restore"

# 1. Varrimento com motor de assinaturas atualizado (ClamAV / YARA)
clamscan -r -i --max-filesize=500M "$MOUNT_POINT" | tee /tmp/cleanroom_av.log

# 2. Detetar anomalias recentes de criação/alteração de extensões suspeitas ou notas de resgate
find "$MOUNT_POINT" -type f \\( -iname "*README*DECRYPT*" -o -iname "*.locked" -o -iname "*.enc" \\) \\
  -print | head -n 50

# 3. Verificar picos anormais de modificação nas últimas 48h anteriores ao snapshot
find "$MOUNT_POINT" -type f -mtime -2 | wc -l`,
        },
      ],
      advantages: [
        'Impede ciclos repetidos de re-infeção após restauro e protege dados históricos contra destruição total por atacantes com acesso Domain Admin.',
      ],
      limitations: [
        'A inspeção forense em Clean Room aumenta o RTO real (horas a dias adicionais face a desastres físicos), exigindo alinhamento prévio com a gestão executiva.',
      ],
      bestPractices: [
        'Manter um servidor de identidade, inventário de ativos e Runbook de Cyber Recovery impressos ou num cofre cloud externo independente do tenant comprometido.',
        'Testar anualmente um exercício específico de Active Directory Forest Recovery em ambiente isolado.',
      ],
      enterpriseUseCases: [
        'Recuperação controlada de organizações após ataques de ransomware com comprometimento do Active Directory e hipervisores.',
      ],
      relatedTechnologies: [
        { name: 'YARA / EDR / DFIR', relationship: 'Ferramentas forenses usadas na Clean Room para validar o último ponto limpo antes da infeção.' },
      ],
      summary: [
        'Em ransomware não se restaura cegamente o ponto mais recente; identifica-se o último ponto limpo numa Clean Room isolada.',
        'Recuperar Active Directory exige limpeza de persistência e dupla rotação de `krbtgt` para anular tokens comprometidos.',
      ],
    },
    {
      id: 'mod15-cap06',
      number: '06',
      title: 'Disaster Recovery de Bases de Dados e Kubernetes Multi-Cluster',
      subtitle: 'Replicação síncrona vs. assíncrona em BDs (PostgreSQL Patroni, SQL Server AG, Oracle Data Guard) e DR Kubernetes via GitOps + Kasten.',
      definition: [
        'Cargas stateful de elevada criticidade exigem estratégias de DR específicas ao nível do motor aplicacional: bases de dados relacionais replicam fluxos WAL/Redo em tempo real para réplicas standby prontas a promover, enquanto clusters Kubernetes combinam GitOps para o plano aplicacional stateless/configuração com replicação ou exportação de volumes para dados persistentes.',
      ],
      theory: [
        'Bases de Dados: replicação síncrona garante RPO = 0 (cada `COMMIT` aguarda confirmação da réplica remota), mas penaliza a latência de todas as transações pela distância ótica entre sites e bloqueia escritas se o link cair (a menos que mude para síncrono-assíncrono adaptativo). A replicação assíncrona preserva performance local com RPO típico de milissegundos a segundos.',
        'Kubernetes Multi-Cluster: raramente se recupera um cluster inteiro restaurando um `etcd` entre regiões distintas devido a IPs de nós, certificados e IDs de volumes cloud diferentes. O padrão moderno separa: (1) Control Plane / Manifestos reconstruídos declarativamente em cluster DR via ArgoCD/Flux (GitOps); (2) Estado persistente (PVCs e objetos dinâmicos) restaurado ou migrado pelo Kasten K10 / Velero com Transform Sets.',
      ],
      technicalDetails: [
        {
          id: 'mod15-cap06-sub01',
          title: 'Promoção de Réplicas e Prevenção de Divergência de Timeline',
          content: [
            'Em PostgreSQL (Patroni/Streaming Replication), quando uma réplica é promovida a Primary no site DR, avança para uma nova Timeline (`00000002`). O antigo Primary, se regressar online, não pode simplesmente reconectar como réplica sem executar `pg_rewind` para alinhar os blocos divergentes desde o instante da falha.',
          ],
        },
        {
          id: 'mod15-cap06-sub02',
          title: 'Backup e Restauro de `etcd` para Recuperação de Cluster Único',
          content: [
            'Quando a falha afeta apenas o Control Plane de um cluster autogerido (não um desastre multi-região), um snapshot consistente de `etcdctl snapshot save` combinado com os certificados PKI `/etc/kubernetes/pki` permite reconstruir integralmente o estado da API Kubernetes.',
          ],
        },
      ],
      architecture: {
        description: [
          'Combinação de GitOps (estado declarativo de Deployments/Ingress) com Kasten K10 Location Profiles (volumes PVC) para DR multi-cluster Kubernetes.',
        ],
        components: [
          {
            name: 'Motor BD Standby (Data Guard / Always On / Patroni)',
            role: 'Aplica continuamente logs WAL/Redo em standby quente pronto para `SWITCHOVER` ou `FAILOVER`.',
            details: 'Garante RTO de segundos a minutos em bases de dados multi-terabyte.',
          },
          {
            name: 'GitOps Sync (ArgoCD / Flux)',
            role: 'Provisiona namespaces, operadores, RBAC e serviços stateless no cluster DR a partir de Git.',
            details: 'Mantém infraestrutura declarativa versionada e idêntica entre clusters.',
          },
          {
            name: 'Kasten K10 Import Policy',
            role: 'Importa periodicamente RestorePoints do S3 imutável no cluster DR com Transformações de StorageClass.',
            details: 'Reduz o tempo de recuperação de PVCs de produção noutro cluster ou região cloud.',
          },
        ],
      },
      usageExamples: [
        'Verificação de atraso de replicação WAL numa réplica DR PostgreSQL e snapshot consistente de `etcd` num control plane Kubernetes.',
      ],
      codeExamples: [
        {
          title: 'Monitorização de Lag de Replicação PostgreSQL DR e Snapshot Seguro de etcd',
          language: 'sql',
          explanation:
            'Query executada no Primary PostgreSQL para medir atraso exato em bytes e segundos de todas as réplicas standby ligadas.',
          code: `-- Medir lag de replay (em bytes e tempo) das réplicas DR no PostgreSQL
SELECT
  application_name,
  client_addr,
  state,
  sync_state,
  pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn) AS replay_lag_bytes,
  EXTRACT(EPOCH FROM replay_lag)::numeric(10,2) AS replay_lag_seconds
FROM pg_stat_replication
ORDER BY replay_lag_bytes DESC;`,
        },
        {
          title: 'Backup e Verificação de Snapshot Consistente do etcd (Kubernetes Control Plane)',
          language: 'bash',
          explanation:
            'Cria um snapshot atómico do `etcd` com validação de integridade do ficheiro gerado.',
          code: `ETCDCTL_API=3 etcdctl \\
  --endpoints=https://127.0.0.1:2379 \\
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \\
  --cert=/etc/kubernetes/pki/etcd/server.crt \\
  --key=/etc/kubernetes/pki/etcd/server.key \\
  snapshot save /var/backups/etcd/etcd-snap-$(date +%F-%H%M).db

# Validar integridade, hash e número de chaves do snapshot gerado
ETCDCTL_API=3 etcdctl --write-out=table snapshot status /var/backups/etcd/etcd-snap-*.db`,
        },
      ],
      advantages: [
        'Replicação nativa ao nível de motor de base de dados atinge RPO/RTO ordens de grandeza inferiores aos backups baseados em ficheiros.',
        'GitOps + Kasten K10 evita dependência de nós físicos ou IPs de cluster ao recuperar Kubernetes noutra região.',
      ],
      limitations: [
        'Replicação de base de dados replica também comandos destrutivos (`DROP DATABASE`) instantaneamente; nunca substitui backups pontuais imutáveis para PITR.',
      ],
      bestPractices: [
        'Combinar sempre replicação em tempo real (para HA/DR rápido) com arquivamento contínuo de WAL/Logs e snapshots diários imutáveis (para erros lógicos e ransomware).',
        'Configurar `delayed replica` (atraso intencional de ex.: 4 horas) em clusters críticos como proteção adicional contra erros SQL humanos.',
      ],
      enterpriseUseCases: [
        'Clusters financeiros PostgreSQL/Oracle multi-região e plataformas OpenShift/EKS distribuídas com failovers automatizados.',
      ],
      relatedTechnologies: [
        { name: 'Patroni + etcd / Consul', relationship: 'Orquestrador de alta disponibilidade e failover automático para PostgreSQL.' },
      ],
      summary: [
        'Replicação nativa de BDs resolve disponibilidade e desastres físicos (baixo RTO/RPO), enquanto backups imutáveis + WAL resolvem erros lógicos e ransomware.',
        'Em Kubernetes multi-cluster, GitOps reconstrói os manifests e Kasten/Velero restaura os PVCs e estados dinâmicos.',
      ],
    },
    {
      id: 'mod15-cap07',
      number: '07',
      title: 'Testes e Simulações de Disaster Recovery',
      subtitle: 'Maturidade de exercícios (Checklist, Tabletop, Walkthrough, Parallel Simulation e Full Cutover) e melhoria contínua pós-mortem.',
      definition: [
        'Testes de Disaster Recovery são exercícios estruturados que validam a eficácia técnica dos backups/replicações, a exatidão dos Runbooks, a capacidade real dos links/equipas e o cumprimento dos RTOs/RPOs contratados antes de ocorrer uma crise real.',
      ],
      theory: [
        'A maturidade de testes segue uma escada progressiva de cinco níveis, equilibrando realismo com risco operacional:',
        '1. Checklist Review: auditoria documental estática dos planos, contactos e inventário. 2. Tabletop Exercise: equipa reúne-se em sala para simular verbalmente decisões perante um cenário de crise (ex.: perda de subestação elétrica + falha de VPN). 3. Structured Walkthrough / Technical Component Test: execução técnica de passos individuais sem afetar produção. 4. Parallel Simulation (Isolated Bubble): arranque completo de toda a pilha no site DR numa rede isolada em paralelo com a produção ativa. 5. Full Interruption / Live Cutover: desligamento controlado da produção no site A e transferência real do tráfego de negócio para o site B.',
      ],
      technicalDetails: [
        {
          id: 'mod15-cap07-sub01',
          title: 'Parallel Simulation vs. Live Cutover',
          content: [
            'A Simulação Paralela (Bubble Test) usando clones/snapshots isolados no DR permite testar o arranque de dezenas de VMs Tier 0->1, DNS interno e validação funcional sem downtime de produção.',
            'Já o Live Cutover (Planned Failover real durante janela de manutenção anual/semestral) comprova o que nenhuma simulação em bolha testa: latência real dos utilizadores finais sobre o site B, regras reais de firewall perimetral/WAF, integração real com parceiros externos e capacidade real de Failback.',
          ],
        },
        {
          id: 'mod15-cap07-sub02',
          title: 'Registo de Evidências e Lições Aprendidas (Action Items)',
          content: [
            'Um teste de DR em que tudo correu mal mas se descobriram 5 lacunas (ex.: certificado expirado no DR, firewall sem regra para API fiscal, senha desatualizada no runbook) é um exercício bem-sucedido — desde que cada desvio origine um Action Item com responsável e prazo para correção.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo contínuo de melhoria PDCA aplicado a Disaster Recovery: Planear Cenário -> Executar Exercício -> Medir RTO/RPO Reais -> Corrigir Gaps nos Runbooks.',
        ],
        components: [
          {
            name: 'Isolated DR Bubble Network',
            role: 'VLAN dedicada no site DR (ou FlexClone/Instant Recovery) sem rotas para produção.',
            details: 'Impede colisão de IP e corrupção de bases ativas durante testes paralelos.',
          },
          {
            name: 'Cronómetro & Métricas Reais',
            role: 'Regista timestamps de início, fim de infra, fim de restauro BD e aprovação do Business Owner.',
            details: 'Compara RTO Real Observado vs. RTO Contratado na BIA.',
          },
          {
            name: 'Relatório Executivo & Action Tracker',
            role: 'Documento formal exigido por auditores internos, reguladores e seguradoras cyber.',
            details: 'Classifica o exercício (Pass / Conditional Pass / Fail) com plano de remediação.',
          },
        ],
      },
      usageExamples: [
        'Calendário anual corporativo combinando Tabletop trimestral, Simulação Paralela semestral e Live Cutover anual para sistemas Tier 1.',
      ],
      codeExamples: [
        {
          title: 'Template de Relatório Estruturado de Exercício DR (JSON / Auditoria)',
          language: 'json',
          explanation:
            'Formato padronizado para registo automatizado de resultados de testes DR com comparação direta entre objetivos BIA e medições reais.',
          code: `{
  "exercise_id": "DR-TEST-2026-Q4",
  "type": "parallel_simulation",
  "scope_tier": "Tier-0 + Tier-1 (ERP & Billing)",
  "metrics": {
    "target_rpo_minutes": 15,
    "observed_rpo_minutes": 9,
    "target_rto_minutes": 60,
    "observed_rto_minutes": 52,
    "wrt_validation_minutes": 18
  },
  "status": "PASSED_WITH_FINDINGS",
  "findings": [
    {
      "severity": "medium",
      "description": "Certificado TLS do portal interno no proxy DR expirava em 10 dias",
      "remediation_owner": "platform-sec",
      "due_date": "2026-12-01"
    }
  ]
}`,
        },
      ],
      advantages: [
        'Transforma o plano de DR de documento teórico num procedimento rotineiro e confiável, reduzindo o pânico humano em crises reais.',
      ],
      limitations: [
        'Exercícios mal isolados (especialmente com integrações SMTP/e-mail ou gateways de pagamento ativos na bolha de teste) podem enviar notificações ou transações reais duplicadas se não forem neutralizados.',
      ],
      bestPractices: [
        'Desativar ou redirecionar serviços de saída externa (SMTP relay, webhooks bancários, jobs cron de faturação) logo nos scripts de arranque de testes em bolha.',
        'Garantir participação conjunta das equipas de Redes, Segurança, Sistemas, DBAs e Representantes do Negócio.',
      ],
      enterpriseUseCases: [
        'Simulações anuais obrigatórias em instituições bancárias, seguradoras e operadores de infraestruturas críticas (NIS2/DORA).',
      ],
      relatedTechnologies: [
        { name: 'Chaos Engineering (Litmus / Gremlin)', relationship: 'Injeção contínua e controlada de falhas em produção/staging para validar resiliência automática.' },
      ],
      summary: [
        'Testes evoluem de Checklist e Tabletop até Simulações Paralelas isoladas e Cutovers reais em produção.',
        'Neutralizar integrações externas (SMTP, pagamentos) em simulações paralelas evita efeitos colaterais reais durante o teste.',
      ],
    },
    {
      id: 'mod15-cap08',
      number: '08',
      title: 'Governança, Conformidade e Triagem Operacional de Incidentes de Proteção',
      subtitle: 'Gestão diária de SLAs de backup/restauro, relatórios de conformidade, matriz de escalação e pós-mortem técnico.',
      definition: [
        'A governança operacional de proteção de dados e continuidade assegura que todas as políticas definidas no papel são cumpridas diariamente na prática através de monitorização contínua de cobertura (Backup Coverage), gestão rigorosa de exceções, SLAs de resposta a incidentes de proteção e auditoria contínua.',
      ],
      theory: [
        'O maior risco silencioso em infraestruturas em crescimento é o "Coverage Drift": novas VMs, namespaces Kubernetes ou bases de dados são criados pelas equipas de desenvolvimento sem serem incluídos nas políticas de backup ou nos planos DR. Governança eficaz exige reconciliação automática entre o inventário ativo (vCenter, AWS/Azure, K8s) e o catálogo das plataformas de proteção.',
        'Na operação diária, cada alerta de backup ou replicação deve entrar num fluxo disciplinado de triagem: classificar severidade, verificar impacto na janela RPO/SLA, aplicar correção documentada e, em falhas críticas ou recorrentes, abrir investigação de causa raiz (Post-Mortem sem culpabilização).',
      ],
      technicalDetails: [
        {
          id: 'mod15-cap08-sub01',
          title: 'KPIs Operacionais Essenciais de Proteção e Continuidade',
          content: [
            'Backup Success Rate (Target >= 99% nas últimas 24h) vs. Protected Workload Coverage (100% dos ativos Tier 0/1 cobertos).',
            'Restore Test Pass Rate (% de testes automatizados semanais concluídos com sucesso).',
            'SnapMirror / Replication SLA Compliance (% do tempo com lag abaixo do RPO definido).',
            'Immutability Coverage (% de dados críticos com pelo menos 1 cópia WORM ativa).',
          ],
        },
        {
          id: 'mod15-cap08-sub02',
          title: 'Gestão de Exceções e Desativação Controlada (Decommissioning)',
          content: [
            'Qualquer servidor dispensado de backup precisa de aprovação formal documentada (Exemption Record). Quando um servidor é descomissionado, os seus backups históricos não devem ser eliminados imediatamente no próprio dia: entram em retenção legal/arquivo controlada até expirarem os prazos regulamentares.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo fechado de governança: Inventário Automático -> Aplicação de Políticas -> Monitorização & Triagem -> Auditoria & Relatórios SLA.',
        ],
        components: [
          {
            name: 'Reconciliação Inventário vs. Proteção',
            role: 'Deteta VMs, discos ou namespaces sem backup nas últimas 24–48 horas.',
            details: 'Integrado via scripts PowerCLI/API ou relatórios automáticos (Veeam ONE, Rubrik RSC, AIQUM).',
          },
          {
            name: 'ITSM Alert Routing & Runbooks',
            role: 'Encaminha falhas com prioridade alinhada ao Tier de negócio do ativo afetado.',
            details: 'Evita fadiga de alertas separando avisos informativos de falhas de RPO Tier-1.',
          },
          {
            name: 'Audit & Compliance Vault',
            role: 'Preserva logs de sucesso/falha, testes SureBackup/DR e alterações de retenção.',
            details: 'Responde diretamente a auditorias externas ISO 27001, ISO 22301, SOC 2 e RGPD.',
          },
        ],
      },
      usageExamples: [
        'Script diário de auditoria cruzando inventário de VMs ligadas no vSphere contra pontos de restauro recentes para detetar máquinas desprotegidas.',
      ],
      codeExamples: [
        {
          title: 'Auditoria de Cobertura: Detetar VMs em Produção Sem Backup Recente (PowerCLI + Veeam)',
          language: 'powershell',
          explanation:
            'Cruza todas as VMs ligadas no vCenter com os últimos pontos de restauro registados no Veeam nas últimas 26 horas, detetando falhas de cobertura.',
          code: `# Obter VMs ativas em produção (excluindo templates e máquinas de lab)
$prodVMs = Get-VM | Where-Object { $_.PowerState -eq 'PoweredOn' -and $_.Folder.Name -notmatch 'Sandbox|Test' }

# Obter nomes de VMs com ponto de restauro válido nas últimas 26 horas
$cutoff = (Get-Date).AddHours(-26)
$protectedNames = Get-VBRRestorePoint |
  Where-Object { $_.CreationTime -ge $cutoff } |
  Select-Object -ExpandProperty Name -Unique

# Listar máquinas sem proteção dentro da janela RPO diária
$unprotected = $prodVMs | Where-Object { $_.Name -notin $protectedNames }
$unprotected | Select-Object Name, @{N='Cluster';E={($_ | Get-Cluster).Name}}, Notes | Format-Table -AutoSize`,
        },
      ],
      advantages: [
        'Elimina pontos cegos operacionais, reduz fadiga de alertas com priorização por Tier e comprova conformidade contínua perante reguladores.',
      ],
      limitations: [
        'Sem automação de descoberta por Tags/Folders, manter listas manuais em equipas ágeis falha rapidamente.',
      ],
      bestPractices: [
        'Automatizar diariamente um relatório de "Unprotected Assets" cruzando CMDB/Hipervisor/Cloud com as plataformas de backup.',
        'Exigir dupla revisão (Four-Eyes Principle) para qualquer redução de política de retenção ou eliminação manual de pontos de backup.',
      ],
      enterpriseUseCases: [
        'Equipas de Cloud/Infrastructure Governance mantendo conformidade contínua em ambientes híbridos com centenas de alterações semanais.',
      ],
      relatedTechnologies: [
        { name: 'Veeam ONE / Prometheus + Grafana', relationship: 'Plataformas de monitorização, capacity planning e relatórios SLA multi-ambiente.' },
      ],
      summary: [
        'Proteção eficaz exige reconciliação automática contínua entre ativos reais em produção e catálogos de backup.',
        'Priorizar triagem por criticidade de negócio (Tier), preservar evidências de testes e controlar alterações de retenção fecha o ciclo de governança.',
      ],
    },
    {
      id: 'mod15-cap09',
      number: '09',
      title: 'Runbooks-as-Code e Automação de DR com Ansible e APIs REST',
      subtitle: 'Orquestração versionada em Git, playbooks idempotentes de Failover/Verificação, alteração automatizada de DNS e relatórios de auditoria.',
      definition: [
        'Runbooks-as-Code transforma procedimentos manuais estáticos (documentos Word/PDF frequentemente desatualizados) em código executável versionado em Git (Ansible Playbooks, scripts Python/PowerShell e módulos Terraform), permitindo disparar testes paralelos, validações de RPO/RTO e passos de Failover com repetibilidade e registo automático de auditoria.',
      ],
      theory: [
        'Durante uma crise grave às 03:00 da madrugada, copiar e colar dezenas de comandos manualmente sob stress conduz inevitavelmente a erros de sintaxe, passos omitidos ou execução fora de ordem. Ao codificar o plano de DR em playbooks Ansible idempotentes (onde correr o playbook duas vezes deixa o sistema no mesmo estado desejado), toda a sequência — quebrar SnapMirror, promover réplica PostgreSQL, atualizar registo DNS GSLB e correr smoke tests HTTP — executa em segundos com log completo.',
        'A mesma automação serve para validações diárias sem impacto: consultar APIs REST da Veeam/Rubrik/NetApp para verificar SLA, cruzar com inventário e gerar evidências auditáveis.',
      ],
      technicalDetails: [
        {
          id: 'mod15-cap09-sub01',
          title: 'Princípios de Desenho de Runbooks-as-Code',
          content: [
            '1. Modo Check / Dry-Run (`--check`): todo o playbook DR deve validar pré-requisitos (conectividade, espaço livre no destino, snapshots recentes disponíveis) antes de aplicar mudanças destrutivas.',
            '2. Human-in-the-Loop Gate: passos irreversíveis de produção (ex.: Break SnapMirror + troca de DNS público) devem exigir confirmação explícita ou aprovação no pipeline para prevenir ativações acidentais por falsos positivos.',
            '3. Armazenamento Resiliente: o repositório Git e o runner de automação de DR têm de estar hospedados fora do datacenter primário (ou replicados no site DR) para continuarem acessíveis se o site principal cair.',
          ],
        },
      ],
      architecture: {
        description: [
          'Controlador de Automação DR (no Site Secundário / Cloud) lendo Runbooks em Git e invocando APIs de Storage (ONTAP), Backup (Veeam/Kasten), DNS e Smoke Tests.',
        ],
        components: [
          {
            name: 'Ansible Automation / Git Runner (Site DR)',
            role: 'Executa playbooks idempotentes por ordem de dependências Tier 0 -> Tier 1.',
            details: 'Não pode depender de servidores no site primário para arrancar.',
          },
          {
            name: 'Verification & Evidence Collector',
            role: 'Executa probes HTTP/SQL após promoção e exporta JSON/HTML assinado com timestamps reais de RTO.',
            details: 'Substitui capturas de ecrã manuais em auditorias ISO 22301/DORA.',
          },
        ],
      },
      usageExamples: [
        'Playbook Ansible automatizado para verificar RPO do SnapMirror, criar clone de teste no DR e validar saúde aplicacional.',
      ],
      codeExamples: [
        {
          title: 'Playbook Ansible de Teste Paralelo DR e Validação Automatizada (YAML)',
          language: 'yaml',
          explanation:
            'Verifica atraso de replicação NetApp ONTAP via API REST, cria um FlexClone isolado para exercício DR e valida resposta da aplicação sem tocar na produção.',
          code: `---
- name: Exercicio Automatizado de Validacao DR (Bubble Test)
  hosts: localhost
  gather_facts: false
  vars:
    ontap_host: "https://dr-cluster.corp.local"
    max_rpo_seconds: 900

  tasks:
    - name: 1. Consultar estado e Lag RPO da relacao SnapMirror via API ONTAP
      ansible.builtin.uri:
        url: "{{ ontap_host }}/api/snapmirror/relationships?destination.path=svm_dr:vol_erp_dr"
        user: "{{ lookup('env', 'ONTAP_USER') }}"
        password: "{{ lookup('env', 'ONTAP_PASS') }}"
        force_basic_auth: true
        validate_certs: true
      register: sm_status

    - name: 2. Garantir que o RPO observado cumpre o SLA antes do teste
      ansible.builtin.assert:
        that:
          - sm_status.json.records[0].healthy | bool
          - sm_status.json.records[0].lag_duration_sec <= max_rpo_seconds
        fail_msg: "RPO excedido ou relacao SnapMirror degradada!"

    - name: 3. Validar endpoint de saude na bolha DR apos arranque ordenado
      ansible.builtin.uri:
        url: "https://erp-bubble.dr.corp.local/healthz"
        status_code: 200
        timeout: 15
      retries: 6
      delay: 10`,
        },
      ],
      advantages: [
        'Elimina documentação morta, reduz erros humanos em crises reais e automatiza recolha de evidências para reguladores.',
      ],
      limitations: [
        'Exige manutenção contínua sempre que a arquitetura aplicacional muda e gestão cuidadosa de credenciais de emergência (Break-Glass Vault) no site DR.',
      ],
      bestPractices: [
        'Alojar um espelho offline/secundário do repositório Git de Runbooks e do servidor Ansible/Terraform diretamente dentro da infraestrutura DR.',
        'Usar sempre passos de verificação explícitos (`assert`) antes e depois de cada fase crítica de failover.',
      ],
      enterpriseUseCases: [
        'Equipas SRE/Platform automatizando testes mensais de DR em bolha isolada com emissão automática de relatórios de conformidade.',
      ],
      relatedTechnologies: [
        { name: 'Ansible / Terraform / Veeam Recovery Orchestrator', relationship: 'Motores complementares de automação de infraestrutura e planos DR.' },
      ],
      summary: [
        'Runbooks-as-Code convertem planos DR em playbooks testáveis, idempotentes e auditáveis em Git.',
        'O controlador e os runbooks devem residir fora do domínio de falha do datacenter primário.',
      ],
    },
  ],
};
