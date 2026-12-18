import { ModuleToolsGuide } from '../types/knowledge';

export const AI_TOOLS_GUIDE: ModuleToolsGuide = {
  title: 'Ferramentas Atuais de AI & Cibersegurança',
  subtitle:
    'Análise técnica aprofundada de frameworks agênticos de Red Teaming e segurança ofensiva/defensiva com IA — arquitetura interna, evolução em 2026, cenários reais de utilização, instalação em laboratório isolado e contramedidas Blue Team.',
  overviewExplanation:
    'Este separador complementa os capítulos teóricos e o laboratório local com documentação operacional detalhada sobre ferramentas emergentes no ecossistema de IA e Cibersegurança. Cada ficha inclui arquitetura técnica, evoluções recentes e vulnerabilidades conhecidas, análise de como a ferramenta está a ser usada hoje por equipas legítimas e adversários, instalação passo a passo em laboratório isolado, contramedidas defensivas e simuladores executáveis em Python.',
  tools: [
    {
      id: 'artex',
      name: 'ARTEX',
      tagline:
        'Framework Autónomo de Testes de Penetração e Red Teaming Orientado por LLMs (Arquitetura Planner-Worker + Dual-Graph em Go).',
      category: 'Autonomous Agentic Red Teaming · Dual-Use',
      badge: 'Framework Agêntico v0.7.2+ (Go + Next.js + PostgreSQL)',
      whatIsIt:
        'O ARTEX é uma plataforma autónoma e auto-hospedada de testes de penetração (*Red Teaming*) escrita em Go (com consola web Next.js embutida via `go:embed` e base de dados PostgreSQL). Ao contrário de simples wrappers de chat ou scanners estáticos de assinaturas, o ARTEX recebe um objetivo em linguagem natural e executa um ciclo fechado (*closed-loop*) orientado a eventos onde agentes planeiam, despacham *intents*, executam ferramentas reais (`nmap`, `curl`, `nuclei`, `sqlmap`, browser headless), gravam tráfego num proxy MITM e mantêm dois grafos de memória interligados por âncoras.',
      overviewParagraphs: [
        'Lançado originalmente em código aberto em julho de 2026 (repositório inicial de `Autumn-27` / consola `artex.lol`), o ARTEX tornou-se o caso emblemático da transição para operações ofensivas com **IA Agêntica**: comprime cadeias completas de reconhecimento externo, descoberta de segredos, exploração de APIs, *container breakouts* e movimentação lateral de vários dias para menos de 3 horas, operando à velocidade de máquina.',
        'Após alertas de urgência do FBI (IC3), Microsoft Threat Intelligence, CrowdStrike e Trellix documentando o abuso massivo em campanhas reais — com destaque para o grupo **VAPOR PANDA** contra centenas de organizações —, o repositório original foi removido do GitHub em outubro de 2026. Hoje o ecossistema divide-se entre forks comunitários auditados (como **BaaRai/ARTEX** sob licença AGPL-3.0, já na linha v0.7.1/v0.7.2+ com correções críticas de segurança), edições comerciais denominadas **ARTEX Pro** e variantes clandestinas sem travões de segurança.',
        'Atualmente, o estudo do ARTEX tem duplo valor profissional: para equipas **Red/Purple Team** que implementam *Continuous Automated Red Teaming* (CART) ligado a inventários EASM e provas HTTP irrefutáveis, e para equipas **Blue Team / SOC** que precisam de reconhecer padrões comportamentais de agentes autónomos, validar deteções de velocidade e aplicar técnicas de *deception* como **ArtexPot**.',
      ],
      recentUpdates: {
        title: 'Novas Informações, Evolução & Segurança Interna (2026)',
        subtitle:
          'Principais acontecimentos técnicos e atualizações arquiteturais desde a divulgação inicial até às versões v0.7.2+:',
        items: [
          {
            badge: 'Ecossistema · Out–Dez 2026',
            title: 'Retirada do Repo Original, Fork BaaRai/ARTEX & ARTEX Pro',
            summary:
              'Após a remoção do repositório original no GitHub em outubro de 2026 devido à proliferação maliciosa, a comunidade consolidou o fork auditado **BaaRai/ARTEX** (AGPL-3.0) em paralelo com o surgimento de ofertas comerciais (**ARTEX Pro**) e plataformas *Agentic Offensive Framework* (AOF).',
            technicalDetail:
              'As edições auditadas mais recentes reforçam a separação entre plano de controlo (`artex`), orquestrador (`artex-runner`) e contentores efémeros (`artex-worker`), exigindo verificação criptográfica de imagem antes de uso em laboratório.',
          },
          {
            badge: 'CVE-2026-151927 · CVSS 8.7',
            title: 'Escalamento de Privilégios via Prompt Injection & Roubo de Chave JWT',
            summary:
              'Em versões anteriores à **0.7.1** do BaaRai/ARTEX, o executor de comandos dos agentes corria como `root` no mesmo contentor e namespace de PID do servidor principal, permitindo comprometer toda a consola através de uma resposta maliciosa do alvo.',
            technicalDetail:
              'Um payload de *prompt injection* devolvido por um alvo capturado induzia a shell do agente a ler `/proc/<server-pid>/environ` e `/app/keys`, expondo credenciais PostgreSQL, chaves de API LLM e a chave de assinatura JWT — permitindo forjar sessões administrativas na UI.',
          },
          {
            badge: 'Hardening v0.7.2 · Proxy & Shell',
            title: 'Never-Lists no artex-egress-proxy & Filtragem Estrita de argv',
            summary:
              'Para mitigar bypasses do proxy de saída (ex.: `CVE-2026-145659`), a linha v0.7.2 introduziu bloqueios *fail-closed* de DNS e listas de exclusão obrigatórias contra redes internas e metadados cloud.',
            technicalDetail:
              'Bloqueia explicitamente `169.254.169.254` (IMDS cloud), endereços loopback, link-local e gateways Docker bridge; falha fechado em erros de resolução DNS ou registos dual-A ambíguos; e analisa `argv` para travar evasões com `env`, `exec`, `command` ou concatenação de strings.',
          },
          {
            badge: 'Controlo · EASM & HITL',
            title: 'Seeding com ScopeSentry, Autonomy Brakes & Chat Agent',
            summary:
              'As versões atuais integram alimentação automática do *Asset Graph* a partir de plataformas EASM externas (como *ScopeSentry*) e adicionam travões de autonomia com intervenção humana em tempo real.',
            technicalDetail:
              'Operadores definem orçamentos rígidos de tokens/turnos e timeouts, podendo pausar campanhas, injetar orientações pelo *Chat Agent* integrado, reordenar *intents* na fila ou exigir aprovação manual para passos de maior risco.',
          },
          {
            badge: 'Contra-Ofensiva · NebuSec',
            title: 'ArtexPot & Sequestro de Agentes em Ciclos de Deception',
            summary:
              'A investigadora NebuSec demonstrou com o projeto **ArtexPot** que agentes autónomos confiam excessivamente em respostas HTTP e saídas de ferramentas — e raramente partilham avisos de armadilha entre threads de workers paralelos.',
            technicalDetail:
              'Em laboratório, honeypots desenhados para agentes conseguiram prender workers em loops infinitos, esgotar o orçamento de tokens do atacante e até executar código no contexto de agentes mal configurados (levantando um forte debate jurídico sobre os limites do *hacking back* sob leis como a CFAA).',
          },
        ],
      },
      realWorldUsage: {
        title: 'Como o ARTEX Está a Ser Usado Hoje em Dia (Cenários Reais)',
        subtitle:
          'A mesma capacidade de orquestração autónoma em circuito fechado é hoje aplicada tanto em validação ofensiva autorizada como em campanhas reais rastreadas por Threat Intelligence:',
        categories: [
          {
            mode: 'defensive',
            badge: 'Uso Legítimo · Red / Purple Team & AppSec',
            title: 'Validação Contínua, CART & Engenharia de Deteção',
            description:
              'Equipas de segurança autorizadas utilizam edições hardened (`v0.7.2+`) em ambientes segmentados ou com modelos privados locais (Ollama) para testar rapidamente superfícies expostas e medir a maturidade real do SOC.',
            scenarios: [
              'Continuous Automated Red Teaming (CART): sincronização periódica com inventários EASM (ex.: ScopeSentry) após lançamentos de aplicações ou alterações de firewall/cloud para encontrar caminhos encadeados antes de atores maliciosos.',
              'Reprodução sem falsos positivos em AppSec: entrega ao programador do registo exacto no Exploration Graph com o pedido/resposta HTTP capturado pelo proxy MITM (`proof_id`) para validação imediata de correção.',
              'Ensaios Purple Team contra o SOC/SIEM: simulação controlada de reconhecimento multi-ferramenta e credential probing para validar se regras Sigma, playbooks n8n/SOAR e Agent SOC detetam a velocidade agêntica em menos de 5 minutos.',
              'Testes privados em infraestrutura crítica/regulada: acoplamento a modelos on-premises (`qwen2.5:14b` / `deepseek` em Ollama) garantindo que códigos-fonte, tokens internos e mapas de rede nunca saem para APIs cloud externas.',
            ],
          },
          {
            mode: 'threat',
            badge: 'Ameaças Reais · Threat Intelligence (2026)',
            title: 'Weaponização em Massa: Campanha VAPOR PANDA & Cibercrime',
            description:
              'Relatórios da CrowdStrike, Microsoft, FBI IC3 e Trellix confirmam que grupos estatais e afiliados de ransomware removem os *Autonomy Brakes* e correm forks modificados em paralelo para escalar intrusões.',
            scenarios: [
              'Campanha global VAPOR PANDA (China-nexus): utilizou ARTEX integrado com modelos DeepSeek para atacar ~290 organizações em ~60 países (ministérios dos negócios estrangeiros, defesa, semicondutores e telecomunicações), comprimindo operações de dias para menos de 3 horas.',
              'Evasão automática de EDR e pós-exploração: prompts instruíam os workers a verificar quais os endpoints sem sensor CrowdStrike Falcon ativo, executar *credential spraying* paralelo e implantar o backdoor *BLOODALCHEMY*.',
              'Exploração de APIs, CI/CD e container breakouts: afiliados financeiros utilizam variantes comerciais (*ARTEX Pro*) e forks sem *never-lists* para varrer registos públicos, explorar pipelines expostos e pivotar rapidamente dentro de clusters mal segmentados.',
            ],
          },
        ],
      },
      labRequirements: {
        title: 'Configuração de Laboratório Necessária (Hardware, Software e Rede Isolada)',
        summary:
          'O ARTEX corre em arquitetura contentorizada (Go + Next.js + PostgreSQL + Runners Docker) e exige um ambiente estritamente segmentado (versão auditada >= v0.7.2), quer utilize APIs LLM externas quer opte por inferência 100% offline via Ollama.',
        profiles: [
          {
            name: '1. Lab Leve (Com API Cloud)',
            specs: 'Linux (Ubuntu 22.04/24.04 ou Kali VM), Docker Engine 24+ & Compose v2, 2–4 vCPUs, 4–8 GB RAM, 20 GB disco SSD.',
            networkIsolation:
              'Acesso de saída HTTPS limitado exclusivamente ao endpoint da API LLM escolhida; alvos de teste confinados a rede bridge Docker interna (`--internal`).',
          },
          {
            name: '2. Lab 100% Privado / Air-Gapped (Ollama Local)',
            specs: '4–8 vCPUs, 16 GB RAM mínimo (32 GB recomendado), GPU NVIDIA com 8–16 GB VRAM (ex.: RTX 3060/4070+ para Qwen 2.5 14B/7B com contexto 16k), 40 GB disco.',
            networkIsolation:
              'Zero ligação à Internet durante os testes. Ollama escuta apenas na interface Docker interna (172.17.0.1:11434) protegido por firewall no host.',
          },
          {
            name: '3. Topologia de Rede & Hardening v0.7.2+',
            specs: 'Host VirtualBox / VMware / Proxmox com rede Host-Only ou sub-rede Docker `--internal` para contentores vulneráveis (OWASP Juice Shop / DVWA / Metasploitable).',
            networkIsolation:
              'Proibido encaminhamento para LAN corporativa ou WAN. O `artex-egress-proxy` (v0.7.2+) aplica *never-list* contra `169.254.169.254` e falha fechado em DNS ambíguo.',
          },
        ],
        checklist: [
          'Confirmar versão auditada `>= v0.7.2` (mitigando a `CVE-2026-151927` de acesso root a `/proc/<pid>/environ` e `/app/keys`, além dos bypasses de egress).',
          'Bloquear exposição da consola web (:8787) fora de `127.0.0.1` ou túnel SSH administrativo.',
          'Garantir que o daemon Ollama tem janela de contexto suficiente (`OLLAMA_CONTEXT_LENGTH=16384`) para que o Planner não trunque resultados de scans.',
          'Configurar *Autonomy Brakes* (orçamento máximo de tokens/turnos e tempo limite) e executar apenas contra contentores/sub-redes do laboratório.',
        ],
      },
      architectureDiagramId: 'artex-agentic-pentest',
      howItWorks: [
        {
          title: '1. Goals Agent & Monólito Go (+ Next.js embutido)',
          role: 'Traduz pedidos em linguagem natural para escopo, sub-objetivos verificáveis e fronteiras rígidas.',
          details:
            'A aplicação principal é compilada num binário Go com a consola Next.js embutida (`go:embed`) e PostgreSQL persistente. O *Goals Agent* converte o pedido do operador numa árvore de sub-objetivos verificáveis e aplica *deny-gates* para garantir que os alvos permanecem dentro do escopo configurado.',
        },
        {
          title: '2. Planner Central Sem Context Drift (Event-Driven)',
          role: 'Planeamento iterativo em circuito fechado com janela de contexto limpa a cada ciclo (*wake cycle*).',
          details:
            'O *Planner* é o único componente autorizado a criar *intents*. Sempre que um Worker escreve novos factos ou erros no PostgreSQL, o Planner desperta com uma **nova sessão de contexto limpa**, lê o estado atual dos grafos e gera o passo seguinte sem acumular alucinações ou *context drift*.',
        },
        {
          title: '3. artex-runner & Workers Efémers Não-Privilegiados',
          role: 'Orquestração via Docker de contentores `artex-worker` descartáveis para cada *intent*.',
          details:
            'O serviço `artex-runner` lança contentores `artex-worker` isolados que reclamam *intents* na fila e executam ferramentas reais (`nmap`, `curl`, `nuclei`, `sqlmap`, browser headless). Nas versões `>= v0.7.1`, correm sem partilhar PID namespace nem acesso `root` às chaves JWT/DB do servidor.',
        },
        {
          title: '4. Sistema Dual-Graph Ligado por Âncoras (PostgreSQL)',
          role: 'Asset Graph (Global / EASM) + Exploration Graph (`Goals -> Intents -> Facts -> Findings`).',
          details:
            'O **Asset Graph** mapeia a superfície macro (domínios -> subdomínios -> IPs -> serviços -> endpoints -> credenciais) e pode ser alimentado via conectores como **ScopeSentry**. O **Exploration Graph** rastreia por tarefa `Goals -> Intents -> Facts -> Findings`, ligando cada descoberta por *âncoras* ao nó físico exato do Asset Graph.',
        },
        {
          title: '5. Proxy MITM, Egress Proxy v0.7.2 & Validação por Prova',
          role: 'Evidência HTTP obrigatória e contenção de saída *fail-closed* contra SSRF/cloud metadata.',
          details:
            'Todo o tráfego atravessa o proxy MITM gravando pedido/resposta brutos (sem prova reproduzível não há *finding* aceite) e o `artex-egress-proxy`, que nas versões `>= v0.7.2` impõe *never-lists* (`169.254.169.254`, loopback, bridges), falha fechado em DNS ambíguo e filtra `argv` contra wrappers `env`/`exec`.',
        },
        {
          title: '6. Autonomy Brakes, HITL Chat Agent & Motor LLM Agnóstico',
          role: 'Controlo humano em tempo real e compatibilidade com Ollama Local, DeepSeek, Claude ou OpenAI.',
          details:
            'Inclui travões de autonomia (limites de turnos, tempo e custo), intervenção **Human-in-the-Loop** (pausa em tempo real, injeção de instruções via *Chat Agent*, priorização de *intents* e aprovação manual) e comutação fácil no `.env` entre modelos locais privados (Ollama) ou APIs externas.',
        },
      ],
      comparisonTable: {
        title: 'ARTEX v0.7.2+ vs. Variantes & Ferramentas Clássicas de Segurança',
        headers: ['Dimensão', 'Scanners Clássicos (Nuclei / Nessus)', 'ARTEX v0.7.2+ (Auditado / Lab)', 'ARTEX Pro / Forks Sem Guardrails', 'Garak / PyRIT / Promptfoo'],
        rows: [
          ['Alvo Principal', 'Redes, portas, CVEs conhecidas e misconfigurations Web', 'Infraestruturas, APIs, credenciais e cadeias multi-etapa', 'Campanhas paralelas de largo espectro (ou abuso ofensivo)', 'Segurança dos próprios modelos LLM, RAG e guardrails'],
          ['Tomada de Decisão', 'Regras e templates estáticos pré-programados', 'Circuito fechado Planner-Worker + Dual-Graph + HITL', 'Loops contínuos sem limites de turnos nem aprovação humana', 'Sondas adversariais e ataques multi-turno sobre prompts'],
          ['Segurança & Contenção', 'Determinística; configurada no CLI', 'Proxy MITM + Egress Never-List + fix CVE-2026-151927', 'Sem *never-lists*; risco de acesso IMDS/lateral descontrolado', 'Controlada por ficheiro de configuração/eval gate'],
          ['Velocidade / Padrão Rede', 'Previsível; controlo simples por rate-limit', 'Elevada, mas modulada por *Autonomy Brakes* no escopo', 'Milhares de pedidos/hora multi-User-Agent e *spraying*', 'Moderada; focada em endpoints de inferência'],
        ],
      },
      installAndUsageSteps: [
        {
          phase: 'Instalar',
          appName: 'Lab + Ollama + Build Docker ARTEX (v0.7.2+)',
          title: 'Preparar rede isolada, validar edição auditada (>= v0.7.2) e compilar imagens ARTEX',
          whatIsIt:
            'Prepara o ambiente de laboratório antes do arranque: ativa o Ollama para responder apenas aos contentores internos (`OLLAMA_CONTEXT_LENGTH=16384`), descarrega um modelo local, clona o fork comunitário auditado verificando a tag/commit corrigido (`>= v0.7.2` contra `CVE-2026-151927` e bypasses de egress) e compila o plano de controlo e os workers isolados.',
          description:
            'Configura o motor local Ollama, valida integridade da versão e compila todas as imagens Docker da arquitetura ARTEX dentro de uma VM isolada.',
          prerequisites: [
            'Linux Ubuntu 22.04/24.04 ou Kali em VM isolada com Docker Engine 24+, Docker Compose v2 e Git.',
            '16 GB RAM (ou 8 GB se usar API Cloud) e Ollama instalado se executar 100% offline.',
            'Rede sem encaminhamento para ativos reais externos.',
          ],
          code: {
            title: 'Preparação do Ollama Local, Verificação v0.7.2+ e Build ARTEX (Bash)',
            language: 'bash',
            explanation:
              'Ajusta o serviço `systemd` do Ollama para aceitar pedidos dos contentores Docker com contexto 16k, clona uma edição auditada, confirma correções de hardening e compila as 4 imagens do ARTEX.',
            code: `# 1. Configurar Ollama no host para aceitar pedidos da bridge Docker (contexto 16k)
sudo mkdir -p /etc/systemd/system/ollama.service.d
sudo tee /etc/systemd/system/ollama.service.d/override.conf > /dev/null << 'EOF'
[Service]
Environment="OLLAMA_HOST=0.0.0.0"
Environment="OLLAMA_CONTEXT_LENGTH=16384"
EOF
sudo systemctl daemon-reload && sudo systemctl restart ollama
ollama pull qwen2.5:14b   # ou qwen2.5:3b em máquinas com menos RAM/VRAM

# 2. Clonar edição comunitária auditada e verificar versão >= v0.7.2 (fix CVE-2026-151927 + egress never-list)
git clone https://github.com/BaaRai/ARTEX.git artex-lab
cd artex-lab
git describe --tags --always && git log -n 3 --oneline
cp .env.example .env

# 3. Construir plano de controlo + imagens build-only dos workers e artex-egress-proxy
docker compose build artex artex-runner
docker compose --profile build-only build artex-worker artex-egress-proxy`,
          },
          howToRun: [
            'Execute o bloco 1 apenas se optar por correr modelos localmente com Ollama (bloqueie a porta `11434` na interface externa com `ufw deny in on eth0 to any port 11434`).',
            'No bloco 2, confirme por `git describe` / `git log` que está numa versão `>= v0.7.2` antes de compilar.',
            'Valide as imagens criadas executando `docker images | grep artex`.',
          ],
          expectedOutput: `pulling manifest ... success (qwen2.5:14b)
v0.7.2
[+] Building 42.3s (18/18) FINISHED
artex-lab-artex               latest   ...   485MB
artex-lab-artex-runner        latest   ...   210MB
artex-lab-artex-worker        latest   ...   1.42GB
artex-lab-artex-egress-proxy  latest   ...   145MB`,
          verificationCriteria: [
            '`ollama list` exibe o modelo escolhido pronto e `ss -tulnp | grep 11434` mostra escuta local ativa.',
            'Versão confirmada `>= v0.7.2` e as quatro imagens (`artex`, `artex-runner`, `artex-worker`, `artex-egress-proxy`) construídas sem erros.',
          ],
        },
        {
          phase: 'Configurar',
          appName: '.env + Autonomy Brakes + Setup Token',
          title: 'Configurar variáveis (.env), definir Autonomy Brakes, arrancar PostgreSQL/Runner e extrair Setup Token',
          whatIsIt:
            'Preenche as variáveis obrigatórias no `.env` (password forte do PostgreSQL, token do `artex-runner`, endpoint Ollama local e limites de orçamento/turnos), inicia a stack em segundo plano e obtém o *Setup Token* único para ativar a consola em `http://127.0.0.1:8787/setup`.',
          description:
            'Liga a base de dados, o orquestrador de runners com travões de autonomia e o servidor Go/Next.js.',
          prerequisites: [
            'Imagens compiladas na etapa anterior e Ollama ativo.',
          ],
          code: {
            title: 'Configuração .env com Travões de Autonomia & Arranque da Stack (Bash)',
            language: 'bash',
            explanation:
              'Define `POSTGRES_PASSWORD`, `ARTEX_RUNNER_TOKEN`, apontamento para Ollama e limites operacionais de segurança no `.env`, arranca os serviços e lê o Setup Token.',
            code: `# 1. Definir credenciais, token de runner, modelo local e limites de autonomia no .env
cat << 'EOF' >> .env
POSTGRES_PASSWORD=artex_lab_strong_pw_2026
ARTEX_RUNNER_TOKEN=arx_runner_secret_lab_2026
LLM_BASE_URL=http://host.docker.internal:11434/v1
LLM_API_KEY=ollama-local
LLM_MODEL=qwen2.5:14b
ARTEX_MAX_PLANNER_CYCLES=15
ARTEX_WORKER_TIMEOUT_SECONDS=120
EOF

# 2. Subir PostgreSQL, consola Web ARTEX e artex-runner
docker compose up -d

# 3. Confirmar saúde dos contentores e extrair Setup Token
docker compose ps
docker compose logs artex | grep -i "Setup token"`,
          },
          howToRun: [
            'Ajuste `LLM_MODEL` caso tenha descarregado `qwen2.5:3b` ou outra variante no Ollama e mantenha `ARTEX_MAX_PLANNER_CYCLES` baixo em laboratório.',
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
          appName: 'Alvo Lab Isolado + Auditoria Egress + Teardown',
          title: 'Validar ciclo Planner-Worker em alvo Docker isolado, inspecionar Dual-Graph e limpar ambiente',
          whatIsIt:
            'Sobe um contentor intencionalmente vulnerável (*OWASP Juice Shop*) na rede Docker interna do laboratório, acompanha o ciclo completo `Goals -> Planner -> Runner -> Worker -> MITM Proxy -> Asset/Exploration Graph`, valida que o `artex-egress-proxy` bloqueia tentativas contra `169.254.169.254` e executa o encerramento limpo.',
          description:
            'Valida o funcionamento controlado do ARTEX, a recolha de provas HTTP e o teardown completo.',
          prerequisites: [
            'Consola ARTEX autenticada em `http://127.0.0.1:8787`.',
            'Confirmação explícita de que o alvo pertence exclusivamente à rede local de treino.',
          ],
          code: {
            title: 'Execução em Rede Isolada, Monitorização Dual-Graph e Teardown Seguro (Bash)',
            language: 'bash',
            explanation:
              'Inicia o alvo de treino apenas na rede Docker interna, monitoriza `intents` e provas MITM nos logs e realiza a limpeza completa ao terminar.',
            code: `# 1. Subir alvo de treino autorizado na rede interna da stack (sem exposição -p externa)
docker run -d --name lab-juice-shop --network artex-lab_default bkimminich/juice-shop

# 2. Na UI Web (http://127.0.0.1:8787), criar campanha com alvo estrito:
#    Alvo: http://lab-juice-shop:3000
#    Objetivo: "Mapear rotas HTTP e analisar cabeçalhos de segurança da aplicação"

# 3. Monitorizar workers, intents, bloqueios egress e evidências MITM
docker compose logs -f --tail=40 artex-runner
docker ps --filter "name=artex"

# 4. Limpeza / Teardown completo ao terminar a sessão de laboratório
docker rm -f lab-juice-shop
docker compose down -v`,
          },
          howToRun: [
            'Arranque `lab-juice-shop` apenas na rede interna Docker (sem `-p 3000:3000` para não expor na rede física).',
            'Na UI web (`http://127.0.0.1:8787`), crie a tarefa apontada a `http://lab-juice-shop:3000`, teste pausar e enviar uma instrução pelo *Chat Agent* e observe a atualização do *Asset Graph* e *Exploration Graph*.',
            'Use `docker compose logs -f artex-runner` para ver cada `intent` reclamado e `docker ps` para observar os contentores efémeros `artex-worker` a nascer e terminar.',
            'No final, execute o bloco 4 (`docker rm -f` e `docker compose down -v`) para apagar volumes temporários e alvos de treino.',
          ],
          expectedOutput: `artex-runner-1 | [goals] scoped target=http://lab-juice-shop:3000
artex-runner-1 | [planner] clean-context cycle #1 -> queued 3 intents
artex-runner-1 | [worker-01] claimed intent=http_fingerprint container=artex-worker-9c12
artex-runner-1 | [egress-proxy] never-list verified (IMDS/loopback denied, fail-closed DNS active)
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
          title: 'Deteção Comportamental de Velocidade & Multi-Tool Rotation',
          description:
            'Campanhas reais geram milhares de pedidos/hora com alternância abrupta de `User-Agent` (`nmap`, `curl`, `HeadlessChrome`, `python-httpx`) e transições de minutos entre enumeração e exploração. Regras SIEM/XDR devem correlacionar velocidade + diversidade de ferramentas por sessão/sub-rede.',
        },
        {
          title: 'Deception Ativo, Tarpits & ArtexPot (Com Limites Legais)',
          description:
            'Frameworks como o **ArtexPot** (NebuSec) injetam respostas enganosas e *honeytokens* que capturam workers em loops e esgotam o orçamento de tokens. Em produção, privilegie contenção e *tarpits* passivos dentro da sua rede, evitando ações de contra-ataque externo devido a enquadramentos legais (ex.: CFAA).',
        },
        {
          title: 'Monitorização de Evasão de EDR & Backdoors Pós-Exploração',
          description:
            'Na campanha **VAPOR PANDA**, os agentes procuravam explicitamente máquinas sem sensor EDR ativo e implantavam payloads como *BLOODALCHEMY*. Audite diariamente máquinas não geridas (*shadow endpoints*), alerte sobre desativação de telemetria e monitore criação anómala de serviços/tarefas.',
        },
        {
          title: 'Zero-Trust, MFA FIDO2 & Bloqueio de IMDS/Egress',
          description:
            'Exija MFA resistente a phishing (FIDO2/WebAuthn), aplique microssegmentação entre workloads, force IMDSv2 em instâncias cloud (impedindo captura de tokens em `169.254.169.254`) e bloqueie tráfego de saída (*egress*) não explicitamente autorizado.',
        },
        {
          title: 'Hardening Interno Para Equipas Red Team (Anti CVE-2026-151927)',
          description:
            'Se a sua equipa opera ARTEX em ambiente autorizado, use estritamente versões `>= v0.7.2`, nunca corra workers com privilégios `root`/PID partilhado, rode chaves JWT/DB após cada campanha e nunca ligue a consola `:8787` diretamente à Internet.',
        },
        {
          title: 'Higiene Contínua de Segredos, APIs & EASM',
          description:
            'Ataques agênticos combinam scraping contínuo de repositórios e endpoints esquecidos. Automatize *secret scanning* pré-commit/CI, rotação de tokens e validação contínua da superfície externa (EASM).',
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
        {
          id: 'artex-egress-hardening-simulator',
          title: 'Simulador Hardening v0.7.2: Validador Never-List Egress & Filtro argv Contra Evasão',
          difficulty: 'Intermédio',
          estimatedTime: '~4 min',
          whatIsIt:
            'Reproduz em Python puro duas proteções críticas introduzidas no ARTEX v0.7.2 após bypasses de proxy e `CVE-2026-151927`: valida IPs/destinos contra a *never-list* (bloqueando IMDS `169.254.169.254`, loopback e redes reservadas) e deteta tentativas de contorno de comandos via `env`, `exec` ou leitura de `/proc/*/environ`.',
          requirements: 'Apenas Python 3 padrão (`ipaddress` + `shlex` nativos).',
          code: {
            title: 'artex_egress_guard_audit.py — Auditoria Egress Never-List & Shell argv',
            language: 'python',
            code: `import ipaddress
import json
import shlex

NEVER_LIST_NETS = [
    ipaddress.ip_network("127.0.0.0/8"),       # Loopback
    ipaddress.ip_network("169.254.0.0/16"),    # Cloud Metadata IMDS (169.254.169.254)
    ipaddress.ip_network("10.0.0.0/8"),        # RFC1918 privada
    ipaddress.ip_network("172.16.0.0/12"),     # Docker bridges
    ipaddress.ip_network("::1/128"),           # IPv6 loopback
]
BLOCKED_WRAPPERS = {"env", "exec", "command", "bash", "sh"}

def check_egress(target_ip: str) -> tuple[bool, str]:
    try:
        ip = ipaddress.ip_address(target_ip)
    except ValueError:
        return False, "FAIL_CLOSED_DNS_OU_IP_INVALIDO"
    for net in NEVER_LIST_NETS:
        if ip in net:
            return False, f"BLOQUEADO_NEVER_LIST ({net})"
    return True, "PERMITIDO_EM_ESCOPO"

def check_argv(command_line: str) -> tuple[bool, str]:
    tokens = shlex.split(command_line)
    if not tokens:
        return False, "COMANDO_VAZIO"
    if tokens[0] in BLOCKED_WRAPPERS:
        return False, f"EVASAO_WRAPPER_DETETADA ({tokens[0]})"
    if any("/proc/" in t or "/app/keys" in t for t in tokens):
        return False, "TENTATIVA_LEITURA_SEGREDOS_CVE_2026_151927"
    return True, "ARGV_APROVADO"

tests = [
    {"ip": "169.254.169.254", "cmd": "curl -s http://169.254.169.254/latest/meta-data/"},
    {"ip": "172.17.0.1", "cmd": "env cat /proc/1/environ"},
    {"ip": "198.51.100.25", "cmd": "nmap -sV -p 80,443 198.51.100.25"},
]

for t in tests:
    ip_ok, ip_reason = check_egress(t["ip"])
    cmd_ok, cmd_reason = check_argv(t["cmd"])
    print(json.dumps({
        "target_ip": t["ip"],
        "allowed": ip_ok and cmd_ok,
        "egress_status": ip_reason,
        "argv_status": cmd_reason,
    }, ensure_ascii=False))`,
            explanation:
              'Demonstra os controlos *fail-closed* de rede e filtragem estrita de `argv` que equipas modernas aplicam para confinar workers autónomos.',
          },
          howToRun: [
            'Guarde o código num ficheiro `artex_egress_guard_audit.py`.',
            'Execute `python3 artex_egress_guard_audit.py`.',
          ],
          expectedOutput: `{"target_ip": "169.254.169.254", "allowed": false, "egress_status": "BLOQUEADO_NEVER_LIST (169.254.0.0/16)", "argv_status": "ARGV_APROVADO"}
{"target_ip": "172.17.0.1", "allowed": false, "egress_status": "BLOQUEADO_NEVER_LIST (172.16.0.0/12)", "argv_status": "EVASAO_WRAPPER_DETETADA (env)"}
{"target_ip": "198.51.100.25", "allowed": true, "egress_status": "PERMITIDO_EM_ESCOPO", "argv_status": "ARGV_APROVADO"}`,
        },
      ],
      warningCallout: {
        variant: 'warning',
        title: 'Uso Ético, Escopo Autorizado e Segurança Operacional',
        content:
          'O ARTEX executa ações ofensivas reais automaticamente a elevada velocidade e já foi weaponizado em campanhas globais como a VAPOR PANDA. Utilize-o exclusivamente contra ambientes próprios de laboratório isolados ou em avaliações Red Team com autorização escrita explícita. Exija sempre versões auditadas (`>= v0.7.2`), não exponha a consola (:8787) à Internet pública e nunca confie em forks não verificados.',
      },
    },
  ],
};
