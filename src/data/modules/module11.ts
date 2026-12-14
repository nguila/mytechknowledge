import { ModuleData } from '../../types/knowledge';

export const module11: ModuleData = {
  id: 'devops-cicd',
  number: '11',
  slug: 'devops-e-cicd',
  title: 'DevOps e Integração Contínua',
  shortTitle: 'DevOps e CI/CD',
  domain: 'infraestrutura-cloud',
  domainLabel: 'Infraestrutura & Cloud',
  iconName: 'Workflow',
  description:
    'Cultura DevOps & SRE, pipelines CI/CD, Git internals e rebase/merge, gestão de branches (Trunk-Based vs. GitFlow), deploys Blue-Green/Canary/GitOps, pirâmide de testes, SemVer, IaC (Terraform) e métricas DORA.',
  objectives: [
    'Aplicar princípios DevOps (CALMS, feedback rápido, automação) e distinguir Continuous Integration, Delivery e Deployment.',
    'Dominar workflows Git, estratégias de branching (Trunk-Based Development, GitHub Flow, GitFlow) e versionamento SemVer.',
    'Projetar estratégias avançadas de entrega (Blue-Green, Canary, GitOps) e testes automatizados em camadas.',
    'Implementar Infraestrutura como Código (Terraform/Ansible) com gestão segura de estado e monitorizar métricas DORA.',
  ],
  chapters: [
    {
      id: 'mod11-cap01',
      number: '01',
      title: 'Conceitos DevOps',
      subtitle: 'Cultura CALMS, quebra de silos Dev/Ops, Shift-Left, SRE (SLIs, SLOs, Error Budgets) e Blameless Post-Mortems.',
      definition: [
        'DevOps é uma cultura organizacional e conjunto de práticas de engenharia que integra desenvolvimento de software (Dev) e operações de sistemas (Ops) ao longo de todo o ciclo de vida do produto, visando entregar valor com elevada frequência, qualidade e fiabilidade.',
      ],
      theory: [
        'A base cultural resume-se frequentemente ao acrónimo CALMS: Culture (responsabilidade partilhada "You build it, you run it"), Automation (eliminar trabalho manual repetitivo — toil), Lean (lotes pequenos e redução de desperdício), Measurement (decisões baseadas em telemetria objetiva) e Sharing.',
        'A disciplina complementar SRE (Site Reliability Engineering) formaliza a tensão entre velocidade de inovação e estabilidade através de Error Budgets: se o SLO mensal de disponibilidade é 99.9% (máximo ~43 minutos de indisponibilidade/mês), enquanto existir orçamento de erro disponível as equipas podem lançar funcionalidades rapidamente; se o orçamento esgotar, prioriza-se estabilidade até recuperar.',
      ],
      technicalDetails: [
        {
          id: 'mod11-cap01-sub01',
          title: 'Shift-Left e Blameless Post-Mortems',
          content: [
            'Shift-Left significa deslocar verificações de qualidade, testes de performance e análise de segurança (SAST, SCA, linting) o mais cedo possível no ciclo — no IDE e no Pull Request — onde corrigir um defeito custa minutos em vez de dias em produção.',
            'Blameless Post-Mortems analisam incidentes assumindo boa-fé dos engenheiros, focando exclusivamente em falhas sistémicas de processo, automação ou guardrails em vez de procurar culpados individuais.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo contínuo infinito DevOps: Plan -> Code -> Build -> Test -> Release -> Deploy -> Operate -> Monitor -> Feedback para Plan.',
        ],
        components: [
          {
            name: 'Error Budget Policy',
            role: 'Contrato objetivo entre Produto e Engenharia equilibrando risco de mudança e fiabilidade.',
            details: 'Substitui bloqueios subjetivos de aprovações manuais (CABs lentos).',
          },
          {
            name: 'Shift-Left Quality & Security Gates',
            role: 'Feedback automático imediato antes do código entrar na branch principal.',
            details: 'Reduz drasticamente falhas tardias em produção.',
          },
        ],
      },
      usageExamples: [
        'Adoção de Error Budgets para decidir objetivamente quando avançar com novas funcionalidades vs. dedicar um sprint a redução de dívida técnica.',
      ],
      codeExamples: [
        {
          title: 'Definição Declarativa de SLO e Error Budget (OpenSLO YAML)',
          language: 'yaml',
          explanation:
            'Formaliza em código um objetivo de fiabilidade de 99.9% de pedidos bem-sucedidos em janelas móveis de 28 dias.',
          code: `apiVersion: openslo/v1
kind: SLO
metadata:
  name: orders-api-availability
spec:
  service: orders-api
  description: "99.9% das respostas HTTP válidas (não-5xx) em 28 dias"
  budgetingMethod: Occurrences
  objectives:
    - displayName: Availability Target
      target: 0.999
      timeWindow:
        - duration: 28d
          isRolling: true`,
        },
      ],
      advantages: [
        'Entregas mais rápidas com menor taxa de falhas em produção e recuperação acelerada quando incidentes ocorrem.',
      ],
      limitations: [
        'Comprar ferramentas CI/CD sem mudar a cultura de silos e incentivos desalinhados não produz resultados DevOps.',
      ],
      bestPractices: [
        'Substituir reuniões burocráticas semanais de aprovação de mudanças (Change Advisory Boards) por testes automatizados rigorosos e deploys pequenos frequentes.',
        'Conduzir Post-Mortems sem culpabilização com ações corretivas concretas e prazos definidos.',
      ],
      enterpriseUseCases: [
        'Transformação de ciclos de release trimestrais arriscados em dezenas de deploys diários seguros em organizações digitais.',
      ],
      relatedTechnologies: [
        { name: 'OpenSLO / Prometheus Sloth', relationship: 'Automação de alertas baseados em Burn Rate de Error Budgets.' },
      ],
      summary: [
        'DevOps une pessoas, processos e automação (CALMS) para ciclos rápidos e fiáveis.',
        'SRE usa SLIs/SLOs e Error Budgets para equilibrar objetivamente inovação vs. estabilidade.',
      ],
    },
    {
      id: 'mod11-cap02',
      number: '02',
      title: 'CI/CD (Integração Contínua e Entrega Contínua)',
      subtitle: 'Continuous Integration vs. Continuous Delivery vs. Continuous Deployment e anatomia de pipelines.',
      definition: [
        'Continuous Integration (CI) é a prática de integrar alterações de código frequentemente na linha principal (várias vezes ao dia), validando automaticamente cada integração através de build, linting, análise de segurança e suite de testes automatizados.',
        'Continuous Delivery (CD) garante que cada alteração validada pelo CI produz um artefacto pronto para ir para produção a qualquer momento mediante aprovação humana de um clique. Continuous Deployment avança automaticamente todas as alterações aprovadas nos testes diretamente para produção sem intervenção manual.',
      ],
      theory: [
        'Um pipeline CI/CD robusto respeita o princípio da Construção Única do Artefacto (Build Once, Deploy Many): o binário ou imagem Docker é compilado e assinado UMA vez na fase de CI e exatamente esse mesmo artefacto imutável avança por Dev -> Staging -> Produção.',
        'A velocidade do feedback no CI é crítica: passos rápidos (< 2 minutos: lint, testes unitários) correm primeiro para falhar rápido (Fail-Fast) antes de construir imagens Docker ou correr testes pesados de integração.',
      ],
      technicalDetails: [
        {
          id: 'mod11-cap02-sub01',
          title: 'Segurança na Cadeia de Fornecimento (Supply Chain Security)',
          content: [
            'Pipelines modernos evitam credenciais estáticas de longa duração nas variáveis de CI usando Federação OIDC (GitHub Actions / GitLab CI obtêm tokens temporários efémeros da AWS/GCP/Azure), geram SBOMs (Software Bill of Materials) e assinam imagens com Cosign/Sigstore.',
          ],
        },
      ],
      architecture: {
        description: [
          'Pipeline sequencial e paralelo em etapas: Commit/PR -> Lint + Unit Tests + SAST -> Build & Push OCI Artifact + Scan CVE -> Deploy Staging + Integration/Contract Tests -> Promotion Gate -> Production Deploy.',
        ],
        diagramId: 'cicd-gitops-pipeline',
        components: [
          {
            name: 'CI Runner & Build Cache',
            role: 'Execução isolada e efémera de validações, testes e empacotamento.',
            details: 'Runners efémeros garantem builds limpos sem estado residual entre execuções.',
          },
          {
            name: 'Artifact Registry',
            role: 'Repositório central versionado e imutável de imagens OCI, pacotes Maven/PyPI e Helm charts.',
            details: 'Unifica a fonte de entrega para todos os ambientes.',
          },
        ],
      },
      usageExamples: [
        'Pipeline GitHub Actions/GitLab CI validando PRs em < 5 minutos e promovendo releases taggeadas para Staging e Produção.',
      ],
      codeExamples: [
        {
          title: 'Pipeline CI/CD Completo com Build Único e Promoção Segura (GitHub Actions YAML)',
          language: 'yaml',
          explanation:
            'Executa testes e scan de vulnerabilidades primeiro, constrói e publica imagem Docker identificada por commit SHA e realiza deploy em Staging antes da aprovação para Produção.',
          code: `name: Service CI/CD
on:
  push:
    branches: [main]
  pull_request:

jobs:
  test-and-lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run unit tests
        run: pytest --cov=src --cov-fail-under=80

  build-and-scan:
    needs: test-and-lint
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    outputs:
      image_tag: \${{ github.sha }}
    steps:
      - uses: actions/checkout@v4
      - name: Build OCI image
        run: docker build -t ghcr.io/empresa/orders-api:\${{ github.sha }} .
      - name: Scan CVEs with Trivy
        run: trivy image --exit-code 1 --severity CRITICAL ghcr.io/empresa/orders-api:\${{ github.sha }}
      - name: Push to Registry
        run: docker push ghcr.io/empresa/orders-api:\${{ github.sha }}

  deploy-production:
    needs: build-and-scan
    environment: production
    runs-on: ubuntu-latest
    steps:
      - name: Trigger GitOps image update
        run: echo "Atualizar tag para \${{ needs.build-and-scan.outputs.image_tag }}"`,
        },
      ],
      advantages: [
        'Elimina integrações dolorosas de fim de projeto ("merge hell") e erros manuais de empacotamento.',
      ],
      limitations: [
        'Pipelines lentos (> 20–30 min) ou com testes instáveis (flaky tests) destroem a produtividade e a confiança dos programadores.',
      ],
      bestPractices: [
        'Manter o tempo total do pipeline de PR abaixo de 10 minutos usando paralelismo e caches de dependências.',
        'Usar autenticação OIDC sem segredos estáticos sempre que o provedor suportar.',
      ],
      enterpriseUseCases: [
        'Fábricas de software corporativas padronizando qualidade e conformidade de auditoria em centenas de repositórios.',
      ],
      relatedTechnologies: [
        { name: 'GitHub Actions / GitLab CI / ArgoCD', relationship: 'Orquestradores líderes de CI e CD GitOps.' },
      ],
      summary: [
        'CI integra e testa continuamente; Continuous Delivery mantém artefacto pronto para produção; Continuous Deployment automatiza até produção.',
        'Construir o artefacto uma única vez no CI e promovê-lo imutavelmente entre ambientes.',
      ],
    },
    {
      id: 'mod11-cap03',
      number: '03',
      title: 'Git e Workflows de Desenvolvimento',
      subtitle: 'Modelo de objetos (Blob, Tree, Commit), Merge vs. Rebase vs. Squash, Cherry-Pick e Git Bisect.',
      definition: [
        'O Git é um sistema distribuído de controlo de versões baseado num grafo acíclico dirigido (DAG) de snapshots imutáveis endereçados por hash criptográfico, permitindo trabalho paralelo assíncrono, histórico auditável e fusão flexível entre linhas de desenvolvimento.',
      ],
      theory: [
        'Internamente, o Git armazena quatro tipos de objetos: `blob` (conteúdo de um ficheiro), `tree` (diretório com ponteiros para blobs/sub-trees), `commit` (snapshot apontando para uma tree raiz, metadados de autor e hash do(s) commit(s) pai) e `tag`. Uma branch é apenas um ponteiro leve de 41 bytes para um hash de commit.',
        'Ao integrar alterações: `git merge` cria um commit de fusão preservando a topologia exata do histórico paralelo; `git rebase` reaplica os seus commits locais por cima da ponta mais recente da branch destino criando um histórico linear limpo (mas reescreve hashes — regra de ouro: nunca fazer rebase em branches públicas partilhadas!).',
      ],
      technicalDetails: [
        {
          id: 'mod11-cap03-sub01',
          title: 'Squash Merge, Cherry-Pick e Diagnóstico com `git bisect`',
          content: [
            'Squash Merge em Pull Requests colapsa dezenas de commits intermédios ("fix typo", "wip") num único commit limpo e atómico na `main`, facilitando `git revert` imediato caso uma feature cause regressão.',
            '`git bisect` executa pesquisa binária automática sobre centenas de commits entre um commit bom e um mau para isolar em $O(\\log N)$ passos exatamente qual commit introduziu um bug.',
          ],
        },
      ],
      architecture: {
        description: [
          'Comparação de DAGs resultantes: Merge tradicional (dois pais), Squash Merge (commit único limpo na `main`) e Rebase (histórico linear reaplicado).',
        ],
        components: [
          {
            name: '`.git/objects` (DAG Imutável)',
            role: 'Garante integridade histórica criptográfica de cada ficheiro e alteração.',
            details: '`git reflog` preserva referências locais temporárias mesmo após resets ou rebases acidentais.',
          },
        ],
      },
      usageExamples: [
        'Manter uma branch de funcionalidade atualizada com `main` via `git pull --rebase origin main` antes do Code Review.',
      ],
      codeExamples: [
        {
          title: 'Comandos Essenciais de Workflow Profissional e Recuperação em Git (Bash)',
          language: 'bash',
          explanation:
            'Atualização limpa com rebase local, transporte pontual de hotfix (`cherry-pick`) e reversão segura em branch pública (`revert`).',
          code: `# Atualizar branch de trabalho com últimos commits da main sem merge commits ruidosos
git fetch origin
git rebase origin/main

# Aplicar correção específica já feita noutra branch (hotfix)
git cherry-pick a1b2c3d4

# Reverter um commit defeituoso na main SEM reescrever histórico partilhado
git revert f9e8d7c6

# Recuperar commit perdido após reset acidental consultando o reflog local
git reflog -n 10`,
        },
      ],
      advantages: [
        'Colaboração distribuída rápida com suporte offline total e rastreabilidade completa (`git blame`, `git bisect`).',
      ],
      limitations: [
        'Reescrever histórico (`rebase` / `commit --amend` + `push --force`) em branches partilhadas quebra clones de colegas; usar sempre `--force-with-lease` quando necessário forçar push na própria feature branch.',
      ],
      bestPractices: [
        'Nunca usar `git push --force` cego; usar sempre `git push --force-with-lease`.',
        'Nunca commitar ficheiros binários grandes, artefactos compilados (`dist/`, `target/`) ou credenciais (usar `.gitignore` e pre-commit hooks como `gitleaks`).',
      ],
      enterpriseUseCases: [
        'Colaboração simultânea de dezenas de equipas sobre monorepos ou múltiplos repositórios com proteção estrita da branch `main`.',
      ],
      relatedTechnologies: [
        { name: 'Conventional Commits / Gitleaks', relationship: 'Padronização de mensagens e prevenção de fuga de segredos em commits.' },
      ],
      summary: [
        'Merge preserva ramificação; Rebase lineariza reescrevendo commits locais; Revert cria novo commit inverso seguro para branches públicas.',
        'Usar `--force-with-lease` em vez de `--force` e nunca reescrever histórico da `main`.',
      ],
    },
    {
      id: 'mod11-cap04',
      number: '04',
      title: 'Gestão de Branches',
      subtitle: 'Trunk-Based Development (TBD), GitHub Flow e GitFlow: critérios de escolha, PRs curtos e Feature Flags.',
      definition: [
        'Uma estratégia de gestão de branches define as convenções de criação, integração, revisão e promoção de ramos no repositório Git para coordenar desenvolvimento concorrente e lançamentos em produção.',
      ],
      theory: [
        'GitFlow utiliza múltiplas branches de longa duração (`main`, `develop`, `release/*`, `hotfix/*`, `feature/*`). Funciona para software empacotado com versões suportadas em paralelo instaladas em clientes (ex.: apps móveis ou software on-premise), mas cria atrito elevado e merges dolorosos em equipas SaaS/cloud modernas.',
        'GitHub Flow simplifica para uma única branch permanente (`main`, sempre deployável) com branches curtas (`feature/*`) integradas via Pull Request. Trunk-Based Development (TBD) leva a agilidade ao máximo: todos os programadores integram pequenas alterações diretamente na `main` (ou via PRs curtíssimos de horas/< 1 dia), protegendo funcionalidades inacabadas atrás de Feature Flags em vez de branches isoladas por semanas.',
      ],
      technicalDetails: [
        {
          id: 'mod11-cap04-sub01',
          title: 'Branch Protection Rules e Tamanho de Pull Requests',
          content: [
            'Independentemente do modelo, a branch `main` deve estar protegida com: proibição de push direto, obrigatoriedade de Pull Request aprovado por pelo menos 1 revisor (`CODEOWNERS`), pipeline CI verde obrigatório e conversa resolvida.',
            'Pull Requests pequenos (< 300 linhas alteradas) recebem revisões de qualidade muito superior e aceleram o Lead Time.',
          ],
        },
      ],
      architecture: {
        description: [
          'Comparação topológica entre GitFlow (múltiplas branches paralelas duradouras) e Trunk-Based Development (linha principal única contínua com releases por tag).',
        ],
        components: [
          {
            name: 'Trunk (`main`) + Short-Lived Branches',
            role: 'Elimina conflitos de merge prolongados e viabiliza verdadeira Integração Contínua.',
            details: 'Apoiado por Feature Toggles para esconder código em progresso em produção.',
          },
          {
            name: 'Branch Protection & `CODEOWNERS`',
            role: 'Controlo automático de qualidade e aprovação obrigatória de domínios críticos.',
            details: 'Garante auditoria e revisão por pares em todas as mudanças.',
          },
        ],
      },
      usageExamples: [
        'Equipa de microsserviços cloud usando Trunk-Based Development com PRs curtos e deploys automáticos após merge na `main`.',
      ],
      codeExamples: [
        {
          title: 'Ficheiro CODEOWNERS para Revisão Obrigatória por Domínio (Git)',
          language: 'text',
          explanation:
            'Direciona automaticamente pedidos de revisão de Pull Requests para as equipas responsáveis por áreas sensíveis (infraestrutura, migrações SQL, pipelines).',
          code: `# Proprietário padrão para todo o repositório
* @empresa/platform-core

# Alterações em infraestrutura Kubernetes/Terraform exigem aprovação da equipa SRE
/infra/             @empresa/sre-team
/.github/workflows/ @empresa/sre-team

# Migrações de base de dados exigem revisão de DBAs/Engenharia de Dados
/db/migrations/     @empresa/data-architecture`,
        },
      ],
      comparisonTable: {
        title: 'Comparação de Modelos de Branching',
        headers: ['Critério', 'Trunk-Based Development', 'GitHub Flow', 'GitFlow'],
        rows: [
          ['Branches Permanentes', 'Apenas `main`', 'Apenas `main`', '`main` + `develop`'],
          ['Duração das Feature Branches', 'Horas a 1–2 dias (ou commit direto)', 'Dias', 'Semanas'],
          ['Complexidade de Merge', 'Muito baixa', 'Baixa', 'Elevada (merges entre `develop`/`release`/`main`)'],
          ['Indicado Para', 'SaaS/Cloud alta cadência + Feature Flags', 'Web apps e microsserviços modernos', 'Releases agendadas/multi-versão (Mobile, On-Prem)'],
        ],
      },
      advantages: [
        'Trunk-Based Development correlaciona-se fortemente com desempenho de elite nas métricas DORA.',
      ],
      limitations: [
        'TBD exige excelente cobertura de testes automatizados no CI e disciplina com Feature Flags.',
      ],
      bestPractices: [
        'Preferir Trunk-Based Development ou GitHub Flow para serviços cloud/web; reservar GitFlow apenas quando é necessário manter múltiplas versões antigas simultaneamente.',
        'Limpar automaticamente branches após merge do Pull Request.',
      ],
      enterpriseUseCases: [
        'Equipas ágeis publicando múltiplas atualizações diárias com mínima fricção de integração.',
      ],
      relatedTechnologies: [
        { name: 'LaunchDarkly / Unleash / Flagsmith', relationship: 'Plataformas de gestão de Feature Flags essenciais para Trunk-Based Development.' },
      ],
      summary: [
        'Trunk-Based Development integra continuamente numa `main` sempre saudável usando Feature Flags.',
        'GitFlow gere releases paralelas formais mas dificulta a entrega contínua rápida.',
      ],
    },
    {
      id: 'mod11-cap05',
      number: '05',
      title: 'Automação de Deployments',
      subtitle: 'Rolling, Blue-Green, Canary Releases, Feature Flags (Deploy vs. Release) e GitOps (ArgoCD / Flux).',
      definition: [
        'A automação de deployments substitui procedimentos manuais de publicação por transições progressivas, verificáveis e reversíveis automaticamente — desacoplando o ato técnico de colocar código em produção (Deploy) do ato comercial de ativar uma funcionalidade para os utilizadores (Release).',
      ],
      theory: [
        'Blue-Green Deployment mantém dois ambientes idênticos: Blue (ativo em produção) e Green (nova versão validada com smoke tests). O Load Balancer comuta 100% do tráfego de Blue para Green instantaneamente — permitindo rollback em 1 segundo voltando o router para Blue (mas duplica temporariamente recursos e exige compatibilidade de base de dados).',
        'Canary Deployment expõe a nova versão inicialmente a uma pequena fatia do tráfego (ex.: 5% ou utilizadores internos), monitoriza taxas de erro e latência p99 automaticamente, e avança progressivamente (25% -> 50% -> 100%) ou reverte automaticamente se as métricas degradarem.',
        'GitOps (ArgoCD / Flux) inverte o modelo tradicional "CI faz push para o cluster": um agente dentro do próprio cluster observa um repositório Git de manifestos e sincroniza continuamente o cluster por Pull — evitando expor credenciais admin do Kubernetes ao CI externo e detetando desvios manuais (Drift).',
      ],
      technicalDetails: [
        {
          id: 'mod11-cap05-sub01',
          title: 'Separação Deploy vs. Release com Feature Flags',
          content: [
            'Com Feature Flags, novas funcionalidades são enviadas para produção desligadas (`flag = false`), testadas em produção para um subconjunto interno de utilizadores (Dogfooding) e ativadas gradualmente sem novo deploy nem reinício de contentores — e desligadas em milissegundos (Kill Switch) se causarem erro.',
          ],
        },
      ],
      architecture: {
        description: [
          'Modelo GitOps Pull-Based: CI atualiza tag no repositório `infra-manifests` -> ArgoCD deteta alteração -> Argo Rollouts executa Canary progressivo monitorizando métricas Prometheus.',
        ],
        components: [
          {
            name: 'GitOps Controller (ArgoCD / Flux)',
            role: 'Reconcilia continuamente o cluster Kubernetes contra o estado declarado em Git.',
            details: 'Fornece auditoria exata de quem aprovou o estado em produção via histórico Git.',
          },
          {
            name: 'Progressive Delivery (Argo Rollouts)',
            role: 'Automatiza promoções Canary/Blue-Green guiadas por métricas Prometheus.',
            details: 'Executa rollback automático sem intervenção humana perante subida de erros 5xx.',
          },
        ],
      },
      usageExamples: [
        'Lançamento progressivo Canary de um novo motor de recomendações (5% -> 25% -> 100%) validado por taxa de erro e latência.',
      ],
      codeExamples: [
        {
          title: 'Especificação Canary Progressiva com Análise Automática (Argo Rollouts YAML)',
          language: 'yaml',
          explanation:
            'Envia 10% do tráfego para a nova versão, pausa 5 minutos para análise automática e só avança para 50% e 100% se os indicadores estiverem saudáveis.',
          code: `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: checkout-service
spec:
  replicas: 10
  strategy:
    canary:
      steps:
        - setWeight: 10
        - pause: { duration: 5m }
        - analysis:
            templates:
              - templateName: success-rate-check
        - setWeight: 50
        - pause: { duration: 10m }
        - setWeight: 100`,
        },
      ],
      comparisonTable: {
        title: 'Estratégias de Deployment',
        headers: ['Estratégia', 'Custo Extra de Infra', 'Velocidade de Rollback', 'Raio de Impacto em Erro'],
        rows: [
          ['Rolling Update', 'Mínimo (1–2 pods extra)', 'Moderada (recria pods)', 'Proporcional aos pods atualizados'],
          ['Blue-Green', 'Alto (2x ambiente temporário)', 'Instantânea (troca de router)', '100% no corte (mitigado por testes em Green)'],
          ['Canary Release', 'Baixo (poucos pods canary)', 'Instantânea (reduz peso a 0%)', 'Mínimo (5%–10% do tráfego)'],
        ],
      },
      advantages: [
        'Redução drástica do risco de cada lançamento e reversão quase instantânea.',
      ],
      limitations: [
        'Canary requer roteamento L7 inteligente (Ingress/Service Mesh) e tráfego suficiente para significância estatística.',
      ],
      bestPractices: [
        'Adotar GitOps para declarações Kubernetes eliminando comandos `kubectl apply` manuais de máquinas de programadores.',
        'Limpar Feature Flags antigas após estabilização completa em produção para evitar dívida técnica condicional.',
      ],
      enterpriseUseCases: [
        'Plataformas de alto tráfego onde falhas globais têm elevado custo financeiro ou reputacional.',
      ],
      relatedTechnologies: [
        { name: 'ArgoCD / Flux / Argo Rollouts', relationship: 'Ferramentas padrão CNCF para GitOps e Progressive Delivery.' },
      ],
      summary: [
        'Blue-Green troca entre dois ambientes completos; Canary expõe gradualmente uma percentagem do tráfego validando métricas.',
        'GitOps garante que o Git é a única fonte de verdade para o estado dos clusters.',
      ],
    },
    {
      id: 'mod11-cap06',
      number: '06',
      title: 'Testes Automatizados',
      subtitle: 'Pirâmide de Testes (Unitários, Integração, Contrato, E2E), Testcontainers e cobertura significativa.',
      definition: [
        'Os testes automatizados verificam continuamente no pipeline CI que alterações novas mantêm os requisitos funcionais e não introduzem regressões no comportamento existente, formando a rede de segurança indispensável para deploys frequentes.',
      ],
      theory: [
        'A Pirâmide de Testes (Mike Cohn) propõe uma distribuição equilibrada por custo, velocidade e isolamento: na base, muitos Testes Unitários (milissegundos, isolados sem rede/disco, testam lógica pura de domínio); no meio, Testes de Integração (validam queries SQL reais, serialização Kafka, camadas HTTP usando Testcontainers reais em vez de mocks frágeis de base de dados) e Testes de Contrato (Contract Testing para APIs e eventos entre equipas); no topo, poucos Testes End-to-End (E2E) focados apenas nos fluxos críticos de utilizador.',
        'Inverter a pirâmide ("Cone de Gelado" — depender quase só de testes manuais ou E2E pesados por browser) gera suites lentíssimas de horas e altamente instáveis (flaky).',
      ],
      technicalDetails: [
        {
          id: 'mod11-cap06-sub01',
          title: 'Contract Testing (Pact / OpenAPI) vs. Mocks Cegos',
          content: [
            'Em microsserviços, testar contra mocks escritos manualmente esconde divergências quando o produtor muda o formato JSON. O Consumer-Driven Contract Testing (ex.: Pact) ou validação estrita contra esquemas OpenAPI/Avro partilhados garante no CI que produtor e consumidor concordam com o contrato sem precisar de subir 20 serviços juntos.',
          ],
        },
      ],
      architecture: {
        description: [
          'Execução por camadas no CI: Unit Tests (segundos, sem Docker) -> Integration Tests com Testcontainers PostgreSQL/Kafka (1–3 minutos) -> Smoke/E2E Tests em Staging.',
        ],
        components: [
          {
            name: 'Testcontainers',
            role: 'Lança instâncias Docker reais efémeras de PostgreSQL, Kafka ou Redis durante os testes de integração.',
            details: 'Elimina falsos positivos de bases em memória incompatíveis (como H2 a simular PostgreSQL).',
          },
          {
            name: 'Mutation / Coverage Analysis',
            role: 'Avalia qualidade dos testes para além de simples percentagem de linhas executadas.',
            details: 'Cobertura de 80% sem asserções fortes é ilusória; testar fronteiras e casos de erro é prioritário.',
          },
        ],
      },
      usageExamples: [
        'Testar repositórios SQL e consumidores Kafka em Java/Python usando Testcontainers reais dentro do pipeline CI.',
      ],
      codeExamples: [
        {
          title: 'Teste de Integração com PostgreSQL Real via Testcontainers (Python Pytest)',
          language: 'python',
          explanation:
            'Inicia um contentor PostgreSQL efémero para validar queries SQL reais e restrições de integridade sem depender de mocks.',
          code: `import psycopg
from testcontainers.postgres import PostgresContainer

def test_order_persistence_constraints():
    with PostgresContainer("postgres:16-alpine") as postgres:
        dsn = postgres.get_connection_url().replace("postgresql+psycopg2://", "postgresql://")
        with psycopg.connect(dsn) as conn:
            conn.execute("CREATE TABLE orders (id INT PRIMARY KEY, total NUMERIC CHECK (total >= 0))")
            conn.execute("INSERT INTO orders (id, total) VALUES (1, 99.50)")
            row = conn.execute("SELECT total FROM orders WHERE id = 1").fetchone()
            assert float(row[0]) == 99.50`,
        },
      ],
      advantages: [
        'Confiança elevada para refatorar código e atualizar dependências com risco controlado.',
      ],
      limitations: [
        'Testes acoplados a detalhes internos de implementação (excessivos mocks privados) quebram a cada refatoração sem acrescentar valor.',
      ],
      bestPractices: [
        'Testar comportamento público observável em vez de métodos internos privados.',
        'Usar Testcontainers reais em testes de integração em vez de motores diferentes (ex.: SQLite/H2 em vez de Postgres/MySQL).',
      ],
      enterpriseUseCases: [
        'Suites automáticas bloqueando PRs que quebrem compatibilidade de APIs REST ou queries SQL.',
      ],
      relatedTechnologies: [
        { name: 'Pytest / JUnit 5 / Testcontainers / Pact', relationship: 'Ferramentas padrão de testes unitários, integração e contrato.' },
      ],
      summary: [
        'Pirâmide de Testes: base larga de Unitários rápidos, camada sólida de Integração (Testcontainers) + Contratos e topo enxuto de E2E.',
        'Testar contra motores reais evita surpresas em produção.',
      ],
    },
    {
      id: 'mod11-cap07',
      number: '07',
      title: 'Versionamento de Aplicações',
      subtitle: 'Semantic Versioning (SemVer `MAJOR.MINOR.PATCH`), CalVer, Conventional Commits e artefactos imutáveis.',
      definition: [
        'O versionamento atribui identificadores únicos, ordenáveis e semanticamente significativos às releases de software, bibliotecas, APIs e imagens de contentores, comunicando claramente o impacto de cada atualização.',
      ],
      theory: [
        'O padrão Semantic Versioning 2.0.0 (`MAJOR.MINOR.PATCH`, ex.: `2.4.1`) estabelece um contrato rigoroso: incrementa-se `MAJOR` quando existem alterações incompatíveis na API pública (breaking changes); incrementa-se `MINOR` quando são adicionadas funcionalidades mantendo compatibilidade retroativa; incrementa-se `PATCH` exclusivamente para correções de bugs retrocompatíveis.',
        'Em conjunto com Conventional Commits (`feat:`, `fix:`, `feat!:` / `BREAKING CHANGE:`), ferramentas de automação calculam automaticamente a próxima versão SemVer, geram o `CHANGELOG.md` e publicam tags Git sem intervenção manual.',
      ],
      technicalDetails: [
        {
          id: 'mod11-cap07-sub01',
          title: 'SemVer vs. CalVer e Tags Imutáveis em Containers',
          content: [
            'Para bibliotecas e APIs públicas, SemVer é obrigatório. Para aplicações SaaS contínuas que lançam dezenas de vezes por semana, usa-se frequentemente `CalVer` (`2026.12.11-sha`) ou tags SemVer ligadas ao commit SHA (`v2.4.1+g8a1f3c`). Crucialmente, nunca sobrescrever uma tag já publicada num registry.',
          ],
        },
      ],
      architecture: {
        description: [
          'Integração automática: Conventional Commits -> Semantic Release no CI -> Tag Git `vX.Y.Z` + Changelog + Imagem OCI `app:X.Y.Z`.',
        ],
        components: [
          {
            name: 'Conventional Commits',
            role: 'Convenção legível por humanos e máquinas nas mensagens de commit.',
            details: 'Permite automação determinística de versões e notas de lançamento.',
          },
        ],
      },
      usageExamples: [
        'Automação completa de releases de pacotes internos Python/Java e imagens Docker com `release-please` ou `semantic-release`.',
      ],
      codeExamples: [
        {
          title: 'Exemplos de Conventional Commits e Mapeamento SemVer',
          language: 'text',
          explanation:
            'Demonstra como prefixos padronizados de commits determinam automaticamente incrementos PATCH, MINOR ou MAJOR.',
          code: `# Incrementa PATCH (ex.: 2.4.0 -> 2.4.1)
fix(billing): handle null tax identifier on international invoices

# Incrementa MINOR (ex.: 2.4.1 -> 2.5.0)
feat(orders): add endpoint to filter orders by status

# Incrementa MAJOR (ex.: 2.5.0 -> 3.0.0) devido ao '!' ou rodapé BREAKING CHANGE
feat(api)!: change order_id field type from integer to UUIDv7

BREAKING CHANGE: consumers must parse order_id as UUID string instead of int64.`,
        },
      ],
      advantages: [
        'Comunicação inequívoca de risco de atualização entre equipas produtoras e consumidoras.',
      ],
      limitations: [
        'Versões `0.y.z` em SemVer indicam desenvolvimento inicial onde a API ainda não é considerada estável.',
      ],
      bestPractices: [
        'Nunca republicar código diferente sob a mesma versão/tag SemVer já distribuída.',
        'Incluir o endpoint `/version` ou `/actuator/info` expondo a versão SemVer + commit SHA curto em execução para rastreabilidade imediata.',
      ],
      enterpriseUseCases: [
        'Gestão de centenas de bibliotecas internas partilhadas e APIs B2B com versões suportadas.',
      ],
      relatedTechnologies: [
        { name: 'release-please / semantic-release', relationship: 'Automatizam cálculo SemVer, PRs de release e tags no GitHub/GitLab.' },
      ],
      summary: [
        'SemVer (`MAJOR.MINOR.PATCH`): MAJOR quebra compatibilidade, MINOR adiciona mantendo compatibilidade, PATCH corrige bugs.',
        'Conventional Commits automatizam geração de versões e changelogs no CI.',
      ],
    },
    {
      id: 'mod11-cap08',
      number: '08',
      title: 'Infraestrutura como Código (IaC)',
      subtitle: 'Modelo Declarativo vs. Imperativo, Provisionamento (Terraform/OpenTofu) vs. Configuração (Ansible), State e Drift.',
      definition: [
        'Infraestrutura como Código (IaC) consiste em definir, provisionar e gerir redes, servidores, clusters Kubernetes, bases de dados e permissões IAM através de ficheiros de código versionados em Git em vez de cliques manuais em consolas web ("ClickOps").',
      ],
      theory: [
        'É fundamental distinguir Ferramentas de Provisionamento Declarativo (Terraform / OpenTofu / Pulumi — criam e gerem o ciclo de vida da infraestrutura cloud mantendo um ficheiro de Estado `terraform.tfstate` para calcular planos diferenciais `plan` -> `apply`) de Ferramentas de Gestão de Configuração (Ansible / Chef — configuram pacotes, ficheiros e serviços dentro de servidores existentes, preferencialmente de forma idempotente).',
        'A grande vantagem do modelo declarativo é a Idempotência e Deteção de Desvios (Drift Detection): se alguém alterar manualmente uma regra de firewall na consola cloud, o próximo `terraform plan` deteta imediatamente a divergência face ao código Git e restaura o estado desejado.',
      ],
      technicalDetails: [
        {
          id: 'mod11-cap08-sub01',
          title: 'Gestão Segura de State Remoto e State Locking',
          content: [
            'Nunca guardar o ficheiro `terraform.tfstate` localmente no portátil nem o commitar no Git (ele pode conter atributos sensíveis em claro!). Deve residir num Backend Remoto cifrado (ex.: S3 com encriptação KMS + versionamento) com mecanismo de Locking (`use_lockfile = true` / DynamoDB) para impedir que dois engenheiros ou pipelines executem `terraform apply` em simultâneo corrompendo a infraestrutura.',
          ],
        },
      ],
      architecture: {
        description: [
          'Workflow Terraform/OpenTofu em PR: `terraform fmt` & `validate` -> `terraform plan` (com comentário automático no PR mostrando recursos a criar/alterar/destruir) -> Revisão -> Merge -> `terraform apply` com State Remoto bloqueado.',
        ],
        components: [
          {
            name: 'Remote State + Lock',
            role: 'Mapeia recursos declarados em `.tf` aos IDs reais na cloud impedindo corridas concorrentes.',
            details: 'Isolar ficheiros de estado por ambiente (`dev`, `staging`, `prod`) e por camada (Rede vs. Aplicação) para limitar raio de impacto.',
          },
          {
            name: 'Módulos Reutilizáveis',
            role: 'Encapsulam padrões aprovados de segurança (ex.: módulo VPC ou módulo RDS encriptado).',
            details: 'Garantem conformidade por defeito em toda a organização.',
          },
        ],
      },
      usageExamples: [
        'Provisionamento reprodutível de VPCs, clusters Kubernetes geridos (EKS/AKS), tópicos Kafka e políticas IAM.',
      ],
      codeExamples: [
        {
          title: 'Definição Terraform Declarativa com Backend Remoto Seguro e Módulo VPC (HCL)',
          language: 'hcl',
          explanation:
            'Configura backend S3 cifrado com lock nativo, fixa versões do provider e cria um bucket Data Lake com bloqueio público estrito.',
          code: `terraform {
  required_version = ">= 1.10.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.80"
    }
  }
  backend "s3" {
    bucket       = "empresa-terraform-state-prod"
    key          = "data-platform/lakehouse/terraform.tfstate"
    region       = "eu-west-1"
    encrypt      = true
    use_lockfile = true
  }
}

resource "aws_s3_bucket" "bronze_lake" {
  bucket = "empresa-datalake-bronze-prod"
}

resource "aws_s3_bucket_public_access_block" "bronze_lake_lock" {
  bucket                  = aws_s3_bucket.bronze_lake.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}`,
        },
      ],
      advantages: [
        'Reprodutibilidade exata de ambientes completos em minutos, revisão por pares em Pull Requests e eliminação de configurações manuais esquecidas.',
      ],
      limitations: [
        'Atenção redobrada a alterações que exigem recriação destrutiva (`Forces replacement` no `terraform plan`) em bases de dados ou volumes — proteger recursos críticos com `lifecycle { prevent_destroy = true }`.',
      ],
      bestPractices: [
        'Rever sempre cuidadosamente o output de `terraform plan` antes de aplicar — especialmente linhas marcadas para destruição (`-/+` ou `-`).',
        'Separar o estado de componentes fundacionais (VPC, IAM) do estado de aplicações.',
      ],
      enterpriseUseCases: [
        'Criação padronizada de Landing Zones multi-conta cloud e plataformas de dados completas.',
      ],
      relatedTechnologies: [
        { name: 'Terraform / OpenTofu / Ansible / Pulumi', relationship: 'Principais ferramentas do ecossistema IaC.' },
      ],
      summary: [
        'Terraform provisiona recursos declarativamente gerindo estado remoto com lock; Ansible configura estado interno de servidores.',
        'Proteger recursos críticos com `prevent_destroy` e rever sempre o `plan` antes de `apply`.',
      ],
    },
    {
      id: 'mod11-cap09',
      number: '09',
      title: 'Monitorização de Pipelines',
      subtitle: 'As 4 Métricas DORA (Deployment Frequency, Lead Time, Change Failure Rate, MTTR) e saúde dos runners CI/CD.',
      definition: [
        'A monitorização de pipelines CI/CD acompanha tanto a eficiência técnica da entrega (tempo de build, taxa de sucesso/flakiness, fila de runners) quanto o desempenho global de engenharia através das métricas DORA (DevOps Research and Assessment).',
      ],
      theory: [
        'O programa de investigação DORA identificou quatro métricas objetivas que distinguem equipas de engenharia de alto desempenho combinando Velocidade e Estabilidade: duas de Velocidade — Deployment Frequency (frequência com que a equipa lança para produção) e Lead Time for Changes (tempo desde o commit até correr em produção); e duas de Estabilidade — Change Failure Rate (percentagem de deploys que causam degradação/rollback em produção) e Mean Time to Recovery / Failed Deployment Recovery Time (tempo para restaurar o serviço após falha).',
      ],
      technicalDetails: [
        {
          id: 'mod11-cap09-sub01',
          title: 'Diagnóstico de Gargalos no CI/CD',
          content: [
            'Se o `Lead Time for Changes` for alto apesar de o pipeline CI correr em 5 minutos, o gargalo está na espera por Code Review ou em aprovações manuais tardias (batching grande). Se a `Change Failure Rate` subir, é necessário reforçar testes de integração/contrato e adoção de Canary Releases antes de acelerar ainda mais os deploys.',
          ],
        },
      ],
      architecture: {
        description: [
          'Recolha de eventos de Git, CI/CD, Incidentes e Deploys via webhooks (ex.: Apache DevLake / OpenTelemetry CI/CD) alimentando dashboards DORA.',
        ],
        components: [
          {
            name: 'Métricas de Velocidade (DF & Lead Time)',
            role: 'Medem agilidade do fluxo commit -> produção.',
            details: 'Equipas de elite têm Lead Time < 1 dia e múltiplos deploys/dia ou sob demanda.',
          },
          {
            name: 'Métricas de Estabilidade (CFR & MTTR)',
            role: 'Garantem que velocidade não degrada fiabilidade percebida pelo utilizador.',
            details: 'CFR saudável em equipas maduras é < 5–15% com MTTR < 1 hora.',
          },
        ],
      },
      usageExamples: [
        'Dashboard trimestral de engenharia correlacionando introdução de Testcontainers com queda da Change Failure Rate.',
      ],
      codeExamples: [
        {
          title: 'Cálculo de Métricas DORA a partir de Tabela de Eventos de Deploy (SQL)',
          language: 'sql',
          explanation:
            'Calcula frequência semanal de deploys, mediana do Lead Time para alterações e taxa de falha de mudanças por serviço.',
          code: `SELECT
    service_name,
    COUNT(*)                                                                  AS total_deploys,
    ROUND(COUNT(*) / 4.0, 1)                                                  AS deploys_per_week,
    ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY lead_time_minutes), 1)  AS median_lead_time_min,
    ROUND(100.0 * SUM(CASE WHEN caused_incident THEN 1 ELSE 0 END) / COUNT(*), 2) AS change_failure_rate_pct,
    ROUND(AVG(recovery_minutes) FILTER (WHERE caused_incident), 1)          AS mean_time_to_recovery_min
FROM devops_metrics.deployments
WHERE deployed_at >= NOW() - INTERVAL '28 days'
GROUP BY service_name
ORDER BY deploys_per_week DESC;`,
        },
      ],
      advantages: [
        'Substitui métricas vaidosas nocivas ("linhas de código" ou "número de commits") por indicadores ligados diretamente ao fluxo de valor e estabilidade.',
      ],
      limitations: [
        'Métricas DORA servem para melhorar o sistema de entrega da equipa, nunca para avaliar individualmente programadores (Lei de Goodhart).',
      ],
      bestPractices: [
        'Analisar sempre as 4 métricas DORA em conjunto (nunca otimizar velocidade isoladamente à custa de disparar a Change Failure Rate).',
        'Rastrear e eliminar testes intermitentes (flaky tests) logo que ultrapassem 1% de taxa de falso negativo.',
      ],
      enterpriseUseCases: [
        'Gestão estratégica de engenharia de plataformas em médias e grandes organizações tecnológicas.',
      ],
      relatedTechnologies: [
        { name: 'Apache DevLake / Four Keys', relationship: 'Coletores open-source de métricas DORA sobre GitHub, GitLab, Jira e PagerDuty.' },
      ],
      summary: [
        'DORA equilibra Velocidade (Deployment Frequency, Lead Time) com Estabilidade (Change Failure Rate, MTTR).',
        'Usar percentis para Lead Time e nunca utilizar métricas de pipeline para avaliação individual punitiva.',
      ],
    },
    {
      id: 'mod11-cap10',
      number: '10',
      title: 'DevSecOps, Supply Chain Security e Gestão de Terraform State',
      subtitle: 'Shift-Left Security (SAST, Secret Scanning, Trivy, SBOM, Cosign) e operação segura de State remoto Terraform com locking e Drift Detection.',
      definition: [
        'DevSecOps integra controlos contínuos e automatizados de segurança diretamente nas fases de desenvolvimento e entrega (Shift-Left), protegendo tanto o código aplicacional como a cadeia de fornecimento de artefactos (Software Supply Chain: dependências, imagens Docker, SBOM e assinaturas criptográficas).',
        'No domínio de Infraestrutura como Código, a gestão enterprise de Terraform State garante consistência atómica entre os ficheiros `.tf` em Git e os recursos reais na cloud através de backends remotos encriptados, bloqueio concorrente (State Locking) e deteção contínua de desvios (Drift Detection).',
      ],
      theory: [
        'Ataques modernos visam frequentemente a Supply Chain (dependências comprometidas em PyPI/npm, segredos esquecidos em commits Git ou imagens base com CVEs críticos). Um pipeline DevSecOps automatizado bloqueia código antes do merge usando Secret Scanning (Gitleaks), SAST (Semgrep/SonarQube), SCA + SBOM (Software Bill of Materials em CycloneDX/SPDX) e assinatura sem-chave (Keyless Signing) de imagens via Sigstore Cosign por digest SHA-256.',
        'Em Terraform, o ficheiro `terraform.tfstate` mapeia IDs reais de recursos e pode conter atributos sensíveis em texto claro: nunca deve ser commitado no Git nem guardado localmente na máquina do engenheiro.',
      ],
      technicalDetails: [
        {
          id: 'mod11-cap10-sub01',
          title: 'Camadas de Segurança no Pipeline CI/CD',
          content: [
            '1. Pre-commit & PR: Secret Scanning (Gitleaks/TruffleHog) + SAST.',
            '2. Build & Package: Geração de SBOM (Syft) + Scan de CVEs em SO/bibliotecas (Trivy) bloqueando CVEs `CRITICAL` com correção disponível.',
            '3. Attestation & Admission: Assinatura da imagem no Registry (Cosign) verificada no Kubernetes por Admission Controller (Kyverno) antes de permitir o Pod arrancar.',
          ],
        },
        {
          id: 'mod11-cap10-sub02',
          title: 'Remote Backend, Locking e Drift Detection no Terraform',
          content: [
            'Configurar um backend remoto versionado e encriptado (ex.: S3 com `use_lockfile = true` / DynamoDB locking ou Azure Storage Blob com lease automático) impede que dois pipelines executem `terraform apply` em simultâneo e corrompam a infraestrutura.',
            'Executar `terraform plan -detailed-exitcode` agendado deteta alterações manuais feitas diretamente na consola cloud (Configuration Drift).',
          ],
        },
      ],
      architecture: {
        description: [
          'Pipeline DevSecOps: Commit -> Gitleaks/SAST -> Build Imagem -> Trivy + SBOM -> Cosign Sign -> Verificação Kyverno no Cluster; em paralelo, IaC protegido por Remote State Locking.',
        ],
        components: [
          {
            name: 'SBOM & Cosign Attestation',
            role: 'Regista inventário completo de dependências (CycloneDX) e prova criptograficamente a origem do build.',
            details: 'Permite responder em minutos quais serviços usam uma biblioteca afetada por um novo CVE zero-day.',
          },
          {
            name: 'Terraform Remote State + Lock',
            role: 'Armazena estado cifrado com controlo de concorrência exclusivo durante `plan`/`apply`.',
            details: 'Combinar com OIDC Federation (sem chaves IAM estáticas no CI).',
          },
        ],
      },
      usageExamples: [
        'Etapas de verificação Trivy + SBOM + assinatura Cosign num pipeline e configuração segura de Remote State Terraform.',
      ],
      codeExamples: [
        {
          title: 'Auditoria de Imagem OCI (Trivy + SBOM + Cosign) em Pipeline CI',
          language: 'bash',
          explanation:
            'Analisa vulnerabilidades críticas na imagem compilada por digest imutável, gera SBOM SPDX e assina a imagem.',
          code: `IMAGE_DIGEST="ghcr.io/empresa/orders-api@sha256:9f86d081884c7d659a2feaa0c55ad015"

# 1. Bloquear build se houver CVEs HIGH/CRITICAL com patch disponível
trivy image --exit-code 1 --severity HIGH,CRITICAL --ignore-unfixed "$IMAGE_DIGEST"

# 2. Gerar SBOM (Software Bill of Materials) para auditoria e rastreabilidade
trivy image --format cyclonedx --output sbom-orders-api.json "$IMAGE_DIGEST"

# 3. Assinar artefacto por digest com Sigstore Cosign (OIDC keyless em CI)
cosign sign --yes "$IMAGE_DIGEST"`,
        },
      ],
      advantages: [
        'Deteta falhas de segurança enquanto ainda custam minutos para corrigir e garante proveniência verificável de tudo o que corre em produção.',
      ],
      limitations: [
        'Scans mal calibrados que bloqueiam builds por CVEs irrelevantes sem fix disponível geram frustração e tentativas de bypass.',
      ],
      bestPractices: [
        'Autenticar pipelines CI/CD na cloud via OIDC Federation (credenciais temporárias por execução) em vez de secrets estáticos.',
        'Separar Terraform States por ambiente e domínio de falha (ex.: `network/prod`, `eks/prod`, `app/prod`) para limitar blast radius.',
      ],
      enterpriseUseCases: [
        'Conformidade com requisitos europeus CRA/NIS2/DORA exigindo inventário SBOM e integridade comprovada da cadeia de entrega.',
      ],
      relatedTechnologies: [
        { name: 'Trivy / Sigstore Cosign / Kyverno / OpenTofu', relationship: 'Pilha padrão open-source de segurança da cadeia de entrega.' },
      ],
      summary: [
        'DevSecOps automatiza deteção de segredos, SAST, SBOM e assinatura Cosign antes da admissão em produção.',
        'Terraform State deve residir sempre em backend remoto cifrado, versionado e com State Locking ativo.',
      ],
    },
  ],
};
