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
      labRequirements: {
        title: 'Configuração de Laboratório Necessária (Hardware, Software e Rede Isolada)',
        summary:
          'O ARTEX corre em arquitetura contentorizada (Go + Next.js + PostgreSQL + Runners Docker) e exige um ambiente estritamente segmentado, quer utilize APIs LLM externas quer opte por inferência 100% offline via Ollama.',
        profiles: [
          {
            name: '1. Lab Leve (Com API Cloud)',
            specs: 'Linux (Ubuntu 22.04/24.04 ou Kali VM), Docker Engine 24+ & Compose v2, 2–4 vCPUs, 4–8 GB RAM, 20 GB disco SSD.',
            networkIsolation:
              'Acesso de saída HTTPS limitado exclusivamente ao endpoint da API LLM escolhida; alvos de teste confinados a rede bridge Docker interna.',
          },
          {
            name: '2. Lab 100% Privado / Air-Gapped (Ollama Local)',
            specs: '4–8 vCPUs, 16 GB RAM mínimo (32 GB recomendado), GPU NVIDIA com 8–16 GB VRAM (ex.: RTX 3060/4070+ para Qwen 2.5 14B/7B com contexto 16k), 40 GB disco.',
            networkIsolation:
              'Zero ligação à Internet durante os testes. Ollama escuta apenas na interface Docker interna (172.17.0.1:11434) protegido por firewall no host.',
          },
          {
            name: '3. Topologia de Rede & Alvos de Treino',
            specs: 'Host VirtualBox / VMware / Proxmox com rede Host-Only ou sub-rede Docker `--internal` para contentores vulneráveis (OWASP Juice Shop / DVWA / Metasploitable).',
            networkIsolation:
              'Proibido encaminhamento (routing) para a LAN corporativa ou WAN. `artex-egress-proxy` controla todas as ligações efetuadas pelos workers.',
          },
        ],
        checklist: [
          'Bloquear exposição da consola web (:8787) fora de `127.0.0.1` ou túnel SSH administrativo.',
          'Garantir que o daemon Ollama tem janela de contexto suficiente (`OLLAMA_CONTEXT_LENGTH=16384`) para que o Planner não trunque resultados de scans.',
          'Executar testes apenas contra contentores e sub-redes criados especificamente para o laboratório.',
          'Fazer snapshot da VM antes de iniciar sessões e limpar volumes (`docker compose down -v`) no encerramento.',
        ],
      },
      architectureDiagramId: 'artex-agentic-pentest',
      howItWorks: [
        {
          title: '1. Goals Agent & Monólito Go (+ Next.js embutido)',
          role: 'Traduz pedidos em linguagem natural para escopo, alvos e critérios operacionais estruturados.',
          details:
            'A aplicação principal é compilada num binário Go com a consola Next.js embutida (`go:embed`) e PostgreSQL persistente. O *Goals Agent* converte o pedido do operador em objetivos formalizados e valida que os alvos permanecem dentro do escopo configurado.',
        },
        {
          title: '2. Planner Central Sem Context Drift',
          role: 'Planeamento iterativo em circuito fechado com janela de contexto limpa a cada ciclo.',
          details:
            'O *Planner* lê o estado atualizado dos dois grafos no PostgreSQL, gera tarefas atómicas (*intents*) na fila e entra em espera. A cada despertar (*wake cycle*), abre uma **nova sessão de contexto limpa** evitando *context drift* e alucinações acumuladas em campanhas longas.',
        },
        {
          title: '3. artex-runner & Workers Efémers Isolados',
          role: 'Orquestração via Docker socket de contentores `artex-worker` e `artex-egress-proxy`.',
          details:
            'O serviço `artex-runner` lança contentores `artex-worker` descartáveis e proxies de saída dedicados. Cada Worker reclama um *intent* e executa ferramentas reais (`nmap`, `curl`, `nuclei`, `sqlmap`, browser headless) escrevendo factos de volta para o PostgreSQL.',
        },
        {
          title: '4. Sistema Dual-Graph (Asset Graph + Exploration Graph)',
          role: 'Separação rigorosa entre inventário descoberto e histórico de tentativas.',
          details:
            'O **Asset Graph (Global)** guarda domínios, subdomínios, IPs, portas, serviços e endpoints (evitando repetir reconhecimento já feito). O **Exploration Graph (Por Tarefa)** regista hipóteses, comandos executados, saídas e conclusões lógicas.',
        },
        {
          title: '5. Proxy MITM & Validação Baseada em Evidência',
          role: 'Nenhuma vulnerabilidade é aceite sem prova HTTP/HTTPS bruta associada.',
          details:
            'Todo o tráfego dos Workers atravessa um proxy MITM de gravação que associa pedidos e respostas reais a cada descoberta. O motor só classifica uma falha como **verificada** se existir evidência capturada reproduzível.',
        },
        {
          title: '6. Motor LLM Agnóstico (Ollama Local ou APIs Cloud)',
          role: 'Compatível com OpenAI, Anthropic, Groq/OpenRouter ou Ollama privado on-premises.',
          details:
            'Seleciona o fornecedor por variáveis de ambiente no `.env`, permitindo alternar facilmente entre modelos locais privados (ex.: `qwen2.5:14b` / `qwen2.5:3b`) e APIs cloud.',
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
          appName: 'Lab + Ollama + Build Docker ARTEX',
          title: 'Preparar rede isolada, configurar Ollama com contexto 16k e construir imagens do ARTEX',
          whatIsIt:
            'Prepara o ambiente de laboratório antes do arranque: ativa o Ollama para responder apenas aos contentores internos (`OLLAMA_CONTEXT_LENGTH=16384`), descarrega um modelo local, clona uma edição auditada do ARTEX e compila separadamente o plano de controlo (`artex`, `artex-runner`) e os contentores de execução (`artex-worker`, `artex-egress-proxy`).',
          description:
            'Configura o motor local Ollama e compila todas as imagens Docker da arquitetura ARTEX dentro de uma VM isolada.',
          prerequisites: [
            'Linux Ubuntu 22.04/24.04 ou Kali em VM isolada com Docker Engine 24+, Docker Compose v2 e Git.',
            '16 GB RAM (ou 8 GB se usar API Cloud) e Ollama instalado se executar 100% offline.',
            'Rede sem encaminhamento para ativos reais externos.',
          ],
          code: {
            title: 'Preparação do Ollama Local, Rede Isolada e Build ARTEX (Bash)',
            language: 'bash',
            explanation:
              'Ajusta o serviço `systemd` do Ollama para aceitar pedidos dos contentores Docker com janela de 16k tokens, cria rede Docker interna sem saída para Internet e compila as 4 imagens do ARTEX.',
            code: `# 1. Configurar Ollama no host para aceitar pedidos da bridge Docker (com contexto 16k)
sudo mkdir -p /etc/systemd/system/ollama.service.d
sudo tee /etc/systemd/system/ollama.service.d/override.conf > /dev/null << 'EOF'
[Service]
Environment="OLLAMA_HOST=0.0.0.0"
Environment="OLLAMA_CONTEXT_LENGTH=16384"
EOF
sudo systemctl daemon-reload && sudo systemctl restart ollama
ollama pull qwen2.5:14b   # ou qwen2.5:3b em máquinas com menos RAM/VRAM

# 2. Clonar edição auditada em diretório de laboratório e preparar .env
git clone https://github.com/BaaRai/ARTEX.git artex-lab
cd artex-lab
cp .env.example .env

# 3. Construir plano de controlo + imagens build-only dos workers e proxy egress
docker compose build artex artex-runner
docker compose --profile build-only build artex-worker artex-egress-proxy`,
          },
          howToRun: [
            'Execute o bloco 1 apenas se optar por correr modelos localmente com Ollama (bloqueie a porta `11434` na interface externa com `ufw deny in on eth0 to any port 11434`).',
            'Execute os blocos 2 e 3 dentro da pasta do laboratório.',
            'Valide as imagens criadas executando `docker images | grep artex`.',
          ],
          expectedOutput: `pulling manifest ... success (qwen2.5:14b)
[+] Building 42.3s (18/18) FINISHED
artex-lab-artex               latest   ...   485MB
artex-lab-artex-runner        latest   ...   210MB
artex-lab-artex-worker        latest   ...   1.42GB
artex-lab-artex-egress-proxy  latest   ...   145MB`,
          verificationCriteria: [
            '`ollama list` exibe o modelo escolhido pronto e `ss -tulnp | grep 11434` mostra escuta local ativa.',
            'As quatro imagens (`artex`, `artex-runner`, `artex-worker`, `artex-egress-proxy`) estão construídas sem erros.',
          ],
        },
        {
          phase: 'Configurar',
          appName: '.env + Docker Compose Up + Setup Token',
          title: 'Configurar variáveis (.env), arrancar PostgreSQL/Runner e extrair o Setup Token',
          whatIsIt:
            'Preenche as variáveis obrigatórias no `.env` (password do PostgreSQL, token de comunicação entre `artex` e `artex-runner`, e endpoint LLM local), inicia a stack em segundo plano e obtém o *Setup Token* único para ativar a consola em `http://localhost:8787/setup`.',
          description:
            'Liga a base de dados, o orquestrador de runners e o servidor Go/Next.js com segurança de laboratório.',
          prerequisites: [
            'Imagens compiladas na etapa anterior e Ollama ativo.',
          ],
          code: {
            title: 'Configuração .env Completa, Arranque da Stack e Token Inicial (Bash)',
            language: 'bash',
            explanation:
              'Define `POSTGRES_PASSWORD`, `ARTEX_RUNNER_TOKEN` e apontamento para o Ollama local no `.env`, arranca os serviços e lê o estado e o token nos logs.',
            code: `# 1. Definir credenciais, token de runner e endpoint Ollama no .env
cat << 'EOF' >> .env
POSTGRES_PASSWORD=artex_lab_strong_pw_2026
ARTEX_RUNNER_TOKEN=arx_runner_secret_lab_2026
LLM_BASE_URL=http://host.docker.internal:11434/v1
LLM_API_KEY=ollama-local
LLM_MODEL=qwen2.5:14b
EOF

# 2. Subir PostgreSQL, consola Web ARTEX e artex-runner
docker compose up -d

# 3. Confirmar saúde dos contentores e extrair Setup Token
docker compose ps
docker compose logs artex | grep -i "Setup token"`,
          },
          howToRun: [
            'Ajuste `LLM_MODEL` caso tenha descarregado `qwen2.5:3b` ou outra variante no Ollama.',
            'Corra `docker compose up -d` e aguarde ~10 segundos até o PostgreSQL completar a inicialização.',
            'Copie o `Setup token` mostrado pelo comando `grep` e aceda a `http://127.0.0.1:8787/setup` para concluir a criação da conta local.',
          ],
          expectedOutput: `NAME                 IMAGE                    STATUS
artex-artex-1        artex-lab-artex          Up 12 seconds (healthy)
artex-postgres-1     postgres:16-alpine       Up 15 seconds (healthy)
artex-runner-1       artex-lab-artex-runner   Up 11 seconds
Setup token: arx_setup_7f9c2e41b8d04a33`,
          verificationCriteria: [
            '`docker compose ps` confirma `artex`, `postgres` e `artex-runner` em execução saudável.',
            'A página `http://127.0.0.1:8787/setup` aceita o token e abre o painel principal do ARTEX.',
          ],
        },
        {
          phase: 'Testar',
          appName: 'Alvo Lab Isolado + Comandos Operacionais',
          title: 'Executar validação segura contra alvo de treino Docker, monitorizar grafos e limpar laboratório',
          whatIsIt:
            'Cria uma rede Docker interna estritamente isolada (`--internal`, sem acesso à Internet), sobe um contentor intencionalmente vulnerável (*OWASP Juice Shop*), acompanha os ciclos Planner -> Runner -> Worker -> MITM Proxy em tempo real e mostra os comandos corretos de limpeza após o laboratório.',
          description:
            'Valida o funcionamento completo do ARTEX de forma controlada e garante o encerramento limpo do ambiente.',
          prerequisites: [
            'Consola ARTEX autenticada em `http://127.0.0.1:8787`.',
            'Confirmação explícita de que o alvo pertence exclusivamente à rede local de treino.',
          ],
          code: {
            title: 'Execução em Rede Isolada, Monitorização e Teardown Seguro (Bash)',
            language: 'bash',
            explanation:
              'Cria uma rede isolada sem saída para a Internet (`--internal`), inicia o alvo de treino, monitoriza o ciclo do `artex-runner` e limpa tudo no fim.',
            code: `# 1. Subir alvo de treino autorizado na rede interna da stack (sem exposição externa)
docker run -d --name lab-juice-shop --network artex-lab_default bkimminich/juice-shop

# 2. Na UI Web (http://127.0.0.1:8787), criar campanha com alvo estrito:
#    Alvo: http://lab-juice-shop:3000
#    Objetivo: "Mapear rotas HTTP e analisar cabeçalhos de segurança da aplicação"

# 3. Monitorizar workers, intents e evidências MITM em tempo real
docker compose logs -f --tail=40 artex-runner
docker ps --filter "name=artex"

# 4. Limpeza / Teardown completo ao terminar a sessão de laboratório
docker rm -f lab-juice-shop
docker compose down -v`,
          },
          howToRun: [
            'Arranque `lab-juice-shop` apenas na rede interna Docker (note que não usamos `-p 3000:3000` para não expor na rede física).',
            'Na UI web (`http://127.0.0.1:8787`), crie a tarefa apontada a `http://lab-juice-shop:3000` e observe o preenchimento progressivo do *Asset Graph* e *Exploration Graph*.',
            'Use `docker compose logs -f artex-runner` para ver cada `intent` reclamado e `docker ps` para observar os contentores efémeros `artex-worker` a nascer e terminar.',
            'No final, execute o bloco 4 (`docker rm -f` e `docker compose down -v`) para apagar volumes temporários e alvos de treino.',
          ],
          expectedOutput: `artex-runner-1 | [goals] scoped target=http://lab-juice-shop:3000
artex-runner-1 | [planner] clean-context cycle #1 -> queued 3 intents
artex-runner-1 | [worker-01] claimed intent=http_fingerprint container=artex-worker-9c12
artex-runner-1 | [asset-graph] updated nodes=15 (http:3000)
artex-runner-1 | [exploration-graph] verified finding with MITM proof_id=mitm-0042`,
          verificationCriteria: [
            'O *Asset Graph* apresenta serviços e endpoints pertencentes exclusivamente a `lab-juice-shop:3000`.',
            'Cada descoberta marcada como verificada apresenta pedido e resposta HTTP brutos associados pelo proxy MITM.',
            'Após `docker compose down -v`, não permanecem contentores de treino nem workers ativos (`docker ps`).',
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
