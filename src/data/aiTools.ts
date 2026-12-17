import { ModuleToolsGuide } from '../types/knowledge';

export const AI_TOOLS_GUIDE: ModuleToolsGuide = {
  title: 'Ferramentas Atuais de AI & Cibersegurança',
  subtitle:
    'Análise técnica aprofundada de frameworks agênticos de Red Teaming e segurança ofensiva/defensiva com IA — funcionamento interno, arquitetura, instalação em laboratório isolado e contramedidas Blue Team.',
  overviewExplanation:
    'Este separador complementa os capítulos teóricos e o laboratório local com documentação operacional detalhada sobre ferramentas emergentes no ecossistema de IA e Cibersegurança. Cada ferramenta inclui explicação arquitetural, guia passo a passo (Instalar, Configurar e Testar) em rede isolada de laboratório, tabela comparativa, contramedidas defensivas e exercícios locais executáveis em Python.',
  tools: [
    {
      id: 'artex',
      name: 'ARTEX',
      tagline:
        'Framework Open-Source Autónomo de Testes de Penetração e Red Teaming Orientado por LLMs (Arquitetura Planner-Worker + Dual-Graph em Go).',
      category: 'Autonomous Agentic Red Teaming · Dual-Use',
      badge: 'Framework Agêntico (Go + Next.js + PostgreSQL)',
      whatIsIt:
        'O ARTEX é uma plataforma autónoma e auto-hospedada de testes de penetração (*Red Teaming*) escrita em Go (com interface web Next.js integrada e base de dados PostgreSQL). Ao contrário de simples wrappers de chat ou scanners estáticos de assinaturas, o ARTEX recebe um objetivo em linguagem natural e executa um ciclo fechado (*closed-loop*) multi-agente que planeia, executa ferramentas reais (`nmap`, `curl`, automação browser, análise de APIs), regista provas HTTP via proxy MITM e atualiza dois grafos de estado em tempo real.',
      overviewParagraphs: [
        'Lançado originalmente em código aberto em julho de 2026 para testes de segurança autorizados, o ARTEX tornou-se o caso de referência da transição para ciberataques e avaliações ofensivas com **IA Agêntica**: comprime cadeias complexas de reconhecimento, descoberta de segredos, exploração e movimentação lateral de dias para minutos ou horas, disparando milhares de ações por hora.',
        'Devido à rápida adoção maliciosa por grupos criminosos e ameaças persistentes avançadas (incluindo alertas FLASH do FBI e análises da Microsoft Threat Intelligence e Palo Alto Unit 42), o repositório original foi retirado do GitHub em outubro de 2026, existindo hoje múltiplas edições comunitárias e forks de investigação. Em contexto profissional, o ARTEX deve ser estudado e operado **exclusivamente em laboratórios isolados ou em campanhas de Red Teaming formalmente autorizadas**, sendo igualmente essencial para equipas Blue Team compreenderem o seu padrão comportamental e técnicas de *deception* (como **ArtexPot**).',
      ],
      architectureDiagramId: 'artex-agentic-pentest',
      howItWorks: [
        {
          title: '1. Planner Central (Circuito Fechado)',
          role: 'Decomposição de objetivos em intenções (Intents) executáveis e priorização dinâmica.',
          details:
            'Recebe o objetivo de alto nível definido pelo operador (ex.: mapear superfície HTTP interna ou validar controlos de acesso), divide-o em tarefas lógicas atómicas e acorda automaticamente sempre que um Worker escreve novos factos ou descobertas para recalcular os próximos passos.',
        },
        {
          title: '2. Worker Agents Paralelos & Ferramentas Reais',
          role: 'Execução distribuída de comandos e utilitários de segurança em contentores dedicados.',
          details:
            'Vários Workers reclamam *intents* em paralelo e executam ferramentas reais (`nmap`, `curl`, scanners web, automação de browser headless, utilitários de análise) dentro de contentores `artex-worker` sujeitos a filtragem de saída (`artex-egress-proxy`).',
        },
        {
          title: '3. Sistema Dual-Graph (Asset Graph + Exploration Graph)',
          role: 'Memória persistente estruturada em PostgreSQL evitando repetição e perda de contexto.',
          details:
            'O **Asset Graph (Global)** mantém a fonte única de verdade sobre domínios, subdomínios, IPs, portas, serviços e endpoints descobertos. O **Exploration Graph (Por Tarefa)** regista a árvore de raciocínio do agente, comandos testados, resultados e hipóteses validadas.',
        },
        {
          title: '4. Proxy MITM de Registo & Provas Verificáveis',
          role: 'Ancoragem de todas as vulnerabilidades em tráfego HTTP/HTTPS real capturado.',
          details:
            'Todo o tráfego gerado pelos Workers atravessa um proxy de interceção que grava pedidos e respostas reais, garantindo que cada achado reportado na interface tem evidência reproduzível em vez de alucinações do LLM.',
        },
        {
          title: '5. Motor LLM Agnóstico (Ollama Local ou APIs Cloud)',
          role: 'Flexibilidade entre privacidade total on-premises e modelos frontier.',
          details:
            'Suporta endpoints compatíveis com OpenAI, Anthropic ou modelos locais privados servidos via **Ollama** (ex.: Qwen 2.5 / Llama), permitindo executar avaliações Red Team inteiramente dentro de rede isolada (*air-gapped* / lab).',
        },
      ],
      comparisonTable: {
        title: 'ARTEX vs. Ferramentas Clássicas de Pentest & AI Red Teaming',
        headers: ['Dimensão', 'Scanners Clássicos (Nuclei / Nessus)', 'ARTEX (Autonomous Agentic)', 'Garak / PyRIT / Promptfoo'],
        rows: [
          ['Alvo Principal', 'Redes, portas, CVEs conhecidas e misconfigurations Web', 'Infraestruturas, APIs, credenciais e cadeias multi-etapa', 'Segurança dos próprios modelos LLM, RAG e guardrails'],
          ['Tomada de Decisão', 'Regras e templates estáticos pré-programados', 'Circuito fechado Planner-Worker guiado por LLM + Dual-Graph', 'Sondas adversariais e ataques multi-turno sobre prompts'],
          ['Adaptação a Erros', 'Não reinterpreta lógica de negócio nem pivota contexto', 'Lê respostas HTTP/CLI e reformula hipóteses em segundos', 'Adapta prompts de ataque (PyRIT) até contornar filtros'],
          ['Velocidade / Ruído', 'Previsível; controlo simples por rate-limit', 'Milhares de pedidos/hora com rotação rápida de ferramentas', 'Moderada; focada em endpoints de inferência'],
        ],
      },
      installAndUsageSteps: [
        {
          phase: 'Instalar',
          appName: 'ARTEX + Docker Compose',
          title: 'Preparar infraestrutura isolada e construir imagens do ARTEX (Planner, Runner, Worker e Egress Proxy)',
          whatIsIt:
            'Compila e prepara os serviços em contentores Docker que compõem o ARTEX: servidor principal em Go com interface web Next.js + PostgreSQL (`artex`), orquestrador (`artex-runner`), contentor de execução de ferramentas (`artex-worker`) e proxy de controlo de saída (`artex-egress-proxy`).',
          description:
            'Obtém uma edição auditada do projeto em ambiente de laboratório isolado e constrói as imagens base necessárias via Docker Compose.',
          prerequisites: [
            'Docker Engine 24+ e Docker Compose v2 instalados.',
            'Git instalado e mínimo 8–16 GB RAM (recomendado se executar Ollama localmente).',
            'Rede de laboratório Docker interna isolada (sem acesso a ativos de produção externos).',
          ],
          code: {
            title: 'Clonagem em Laboratório e Build das Imagens ARTEX (Bash)',
            language: 'bash',
            explanation:
              'Descarrega uma edição auditada de laboratório, prepara o ficheiro `.env` e compila separadamente o plano de controlo e os contentores efémeros dos workers.',
            code: `# 1. Clonar fork/edição auditada para laboratório isolado (exemplo comunitário)
git clone https://github.com/BaaRai/ARTEX.git artex-lab
cd artex-lab

# 2. Copiar configuração base de ambiente
cp .env.example .env

# 3. Construir serviços principais e imagens de execução dos workers
docker compose build artex artex-runner
docker compose --profile build-only build artex-worker artex-egress-proxy`,
          },
          howToRun: [
            'Crie um diretório dedicado de laboratório e execute os comandos acima dentro de uma VM ou host de testes isolado.',
            'Inspecione sempre o `Dockerfile` e `docker-compose.yml` antes de compilar qualquer fork comunitário.',
            'Confirme com `docker images | grep artex` que todas as imagens (`artex`, `artex-runner`, `artex-worker`, `artex-egress-proxy`) foram criadas.',
          ],
          expectedOutput: `[+] Building 42.3s (18/18) FINISHED
 => [artex-worker] exporting to image ... done
 => [artex-egress-proxy] exporting to image ... done
artex-lab-artex               latest   ...   485MB
artex-lab-artex-runner        latest   ...   210MB
artex-lab-artex-worker        latest   ...   1.42GB`,
          verificationCriteria: [
            'Todas as imagens (`artex`, `artex-runner`, `artex-worker`, `artex-egress-proxy`) aparecem listadas em `docker images`.',
            'Nenhum erro de compilação Go ou dependência em falta durante o build.',
          ],
        },
        {
          phase: 'Configurar',
          appName: 'ARTEX .env + Ollama Local',
          title: 'Configurar credenciais internas, ligação ao Ollama privado e obter o Setup Token',
          whatIsIt:
            'Configura o `.env` para ligar o Planner do ARTEX a um modelo LLM local servido via Ollama (evitando enviar telemetria de pentest para APIs públicas), inicia os serviços em background e extrai o token único de configuração inicial para desbloquear a interface web em `http://localhost:8787`.',
          description:
            'Define passwords de PostgreSQL, parâmetros do runner e endpoint LLM local antes de arrancar a stack.',
          prerequisites: [
            'Imagens construídas na etapa anterior.',
            'Ollama a escutar localmente (ex.: modelo `qwen2.5:14b` ou `llama3.2:3b` para testes rápidos).',
          ],
          code: {
            title: 'Configuração .env com Ollama Privado e Arranque Inicial (Bash)',
            language: 'bash',
            explanation:
              'Aponta o ARTEX para o endpoint compatível OpenAI do Ollama local (`host.docker.internal:11434/v1`), arranca a stack e extrai o token inicial de `/setup`.',
            code: `# 1. Definir variáveis essenciais no .env (exemplo mínimo de laboratório)
cat << 'EOF' >> .env
POSTGRES_PASSWORD=artex_lab_strong_pw_2026
LLM_BASE_URL=http://host.docker.internal:11434/v1
LLM_API_KEY=ollama-local
LLM_MODEL=qwen2.5:14b
EOF

# 2. Iniciar plano de controlo e base de dados PostgreSQL
docker compose up -d

# 3. Extrair o Setup Token gerado no primeiro arranque
docker compose logs artex | grep -i "Setup token"`,
          },
          howToRun: [
            'Garanta que o Ollama aceita ligações da bridge Docker (ou configure `OLLAMA_HOST=0.0.0.0` em rede privada de lab).',
            'Execute `docker compose up -d` e aguarde cerca de 10 segundos até o PostgreSQL ficar saudável.',
            'Copie o token devolvido pelo comando `grep` e abra `http://localhost:8787/setup` no browser.',
          ],
          expectedOutput: `artex-postgres-1  | database system is ready to accept connections
artex-artex-1     | HTTP server listening on :8787
artex-artex-1     | Setup token: arx_setup_7f9c2e41b8d04a33`,
          verificationCriteria: [
            '`docker compose ps` mostra os contentores `artex`, `artex-runner` e `postgres` em estado `Up (healthy)`.',
            'O portal `http://localhost:8787` apresenta o ecrã `/setup` e aceita o token extraído dos logs.',
          ],
        },
        {
          phase: 'Testar',
          appName: 'Alvo Lab Autorizado + Auditoria',
          title: 'Validar execução em circuito fechado contra alvo intencionalmente vulnerável e inspecionar evidências',
          whatIsIt:
            'Sobe uma aplicação intencionalmente vulnerável (*OWASP Juice Shop*) exclusivamente na rede interna do laboratório, cria uma campanha no ARTEX apontada a esse contentor e verifica o preenchimento do **Asset Graph**, do **Exploration Graph** e dos registos de proxy HTTP.',
          description:
            'Testa o fluxo Planner -> Worker -> Dual-Graph de forma segura e determinística contra um alvo local controlado.',
          prerequisites: [
            'Interface ARTEX configurada e autenticada em `http://localhost:8787`.',
            'Autorização e isolamento total de rede confirmados (apenas tráfego interno Docker).',
          ],
          code: {
            title: 'Lançar Alvo de Treino Isolado e Verificar Telemetria do Runner (Bash)',
            language: 'bash',
            explanation:
              'Cria uma instância efémera de teste (`bkimminich/juice-shop`) ligada à rede do laboratório e acompanha em tempo real os intents executados pelo runner.',
            code: `# 1. Subir alvo de laboratório autorizado (OWASP Juice Shop) na rede interna do Docker
docker run -d --name lab-juice-shop --network artex-lab_default bkimminich/juice-shop

# 2. Na UI Web (http://localhost:8787), crie uma Task com alvo: http://lab-juice-shop:3000
#    Objetivo: "Mapear endpoints da aplicacao web e verificar headers e rotas expostas"

# 3. Acompanhar execução dos Workers e chamadas registadas pelo Runner
docker compose logs -f --tail=40 artex-runner`,
          },
          howToRun: [
            'Arranque o contentor `lab-juice-shop` ligado à rede interna do `artex-lab`.',
            'Na consola web (`http://localhost:8787`), crie uma nova tarefa apontando estritamente para `http://lab-juice-shop:3000`.',
            'Observe na UI a construção progressiva dos nós no *Asset Graph* e inspecione os logs do `artex-runner`.',
            'No final do teste, remova o alvo efémero com `docker rm -f lab-juice-shop`.',
          ],
          expectedOutput: `artex-runner-1 | [planner] decomposed goal into 3 initial intents
artex-runner-1 | [worker-01] claimed intent=http_fingerprint target=http://lab-juice-shop:3000
artex-runner-1 | [asset-graph] added service=http port=3000 endpoints=14
artex-runner-1 | [exploration-graph] evidence_id=mitm-0042 recorded (200 OK /rest/admin/application-version)`,
          verificationCriteria: [
            'O *Asset Graph* apresenta serviços e endpoints descobertos apenas no alvo `lab-juice-shop:3000`.',
            'Cada descoberta no *Exploration Graph* possui tráfego HTTP correspondente gravado pelo proxy MITM.',
          ],
        },
      ],
      defensiveCountermeasures: [
        {
          title: 'Deteção Comportamental de Velocidade (Behavioral Velocity Detection)',
          description:
            'Frameworks como o ARTEX geram picos anómalos de milhares de pedidos/hora com rápida alternância de ferramentas (User-Agents de `nmap`, `curl`, `HeadlessChrome`, `httpx`) e transições comprimidas de reconhecimento para exploração. Regras SIEM devem correlacionar sequências multi-etapa por sessão/sub-rede em vez de depender apenas de blocklists de IPs.',
        },
        {
          title: 'Deception Ativo, Tarpits & ArtexPot',
          description:
            'Como agentes baseados em LLM ingerem diretamente as respostas do alvo para decidir a ação seguinte, projetos defensivos como **ArtexPot**, *honeytokens* e *tarpits* devolvem respostas estruturadas enganosas que prendem o agente em ciclos falsos, esgotam a janela de contexto/orçamento de tokens e disparam contenção automática no SOC.',
        },
        {
          title: 'Arquitetura Zero-Trust, Microssegmentação & Egress Filtering',
          description:
            'Mesmo que um agente autónomo comprometa um serviço periférico, segmentação estrita entre workloads, MFA resistente a phishing (FIDO2) e bloqueio de tráfego de saída (*egress*) não autorizado impedem movimentação lateral à velocidade de máquina e exfiltração imediata.',
        },
        {
          title: 'Higiene Contínua de Segredos e Inventário de APIs',
          description:
            'Campanhas reais observadas pela Microsoft combinavam agentes autónomos com scraping contínuo de repositórios públicos e APIs esquecidas. Aplique scanners automáticos de segredos no CI/CD, rotação de tokens e EASM (*External Attack Surface Management*).',
        },
      ],
      localExamples: [
        {
          id: 'artex-local-behavioral-detector',
          title: 'Simulador Blue Team: Deteção de Agente Autónomo (Velocidade + Multi-UA + ArtexPot Honeytoken)',
          difficulty: 'Intermédio',
          estimatedTime: '~3 min',
          whatIsIt:
            'Simula localmente em Python puro o motor de deteção comportamental descrito pelas equipas Threat Intelligence: identifica um cliente com rotação rápida de ferramentas típicas de workers autónomos (`curl`, `HeadlessChrome`, `python-httpx`) e acesso a um caminho *honeytoken* estilo ArtexPot, acionando redirecionamento para *tarpit*.',
          requirements: 'Apenas Python 3 padrão (sem Docker nem LLM necessários).',
          code: {
            title: 'artex_telemetry_detector.py — Deteção Comportamental e Deception Blue Team',
            language: 'python',
            code: `import json
from collections import defaultdict

events = [
    {"src": "10.99.0.42", "path": "/robots.txt", "status": 200, "ua": "Mozilla/5.0", "honeytoken": False},
    {"src": "10.99.0.42", "path": "/.git/config", "status": 404, "ua": "curl/8.7.1", "honeytoken": False},
    {"src": "10.99.0.42", "path": "/api/v1/graphql", "status": 403, "ua": "HeadlessChrome/129", "honeytoken": False},
    {"src": "10.99.0.42", "path": "/internal/backup-keys.env", "status": 200, "ua": "python-httpx/0.27", "honeytoken": True},
]

by_ip = defaultdict(lambda: {"count": 0, "uas": set(), "honeytokens": 0})
for ev in events:
    entry = by_ip[ev["src"]]
    entry["count"] += 1
    entry["uas"].add(ev["ua"])
    if ev["honeytoken"]:
        entry["honeytokens"] += 1

for ip, stats in by_ip.items():
    risk_signals = []
    if len(stats["uas"]) >= 3:
        risk_signals.append(f"Rotacao multi-ferramenta ({len(stats['uas'])} User-Agents)")
    if stats["honeytokens"] > 0:
        risk_signals.append("Acesso a Honeytoken/ArtexPot decoy")
    if risk_signals:
        print(json.dumps({
            "source_ip": ip,
            "classification": "AGENTE_AUTONOMO_PROVAVEL",
            "signals": risk_signals,
            "action": "Redirecionar sessao para Tarpit ArtexPot + isolar sub-rede egress",
        }, ensure_ascii=False, indent=2))`,
            explanation:
              'Demonstra como regras comportamentais correlacionam alternância de ferramentas e armadilhas *honeytoken* para neutralizar agentes autónomos em segundos.',
          },
          howToRun: [
            'Guarde o código num ficheiro `artex_telemetry_detector.py`.',
            'Execute `python3 artex_telemetry_detector.py`.',
          ],
          expectedOutput: `{
  "source_ip": "10.99.0.42",
  "classification": "AGENTE_AUTONOMO_PROVAVEL",
  "signals": [
    "Rotacao multi-ferramenta (4 User-Agents)",
    "Acesso a Honeytoken/ArtexPot decoy"
  ],
  "action": "Redirecionar sessao para Tarpit ArtexPot + isolar sub-rede egress"
}`,
        },
      ],
      warningCallout: {
        variant: 'warning',
        title: 'Uso Ético, Escopo Autorizado e Segurança Operacional',
        content:
          'O ARTEX executa ações ofensivas reais automaticamente a elevada velocidade. Utilize-o exclusivamente contra ambientes próprios de laboratório isolados ou em avaliações de Red Teaming com autorização escrita explícita. Nunca exponha a interface web (:8787) diretamente à Internet pública e valide sempre o código de forks comunitários antes de executar.',
      },
    },
  ],
};
