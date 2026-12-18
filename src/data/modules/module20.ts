import { ModuleData } from '../../types/knowledge';

export const module20: ModuleData = {
  id: 'ai-products-engineering-hub',
  number: '20',
  slug: 'ai-products-frameworks-arquitetura-ai-first-engineering',
  title: 'Engenharia de AI Products, Frameworks do Hub & AI-First Engineering',
  shortTitle: 'AI Products & Frameworks',
  domain: 'engenharia-software',
  domainLabel: 'Engenharia de Software',
  iconName: 'BrainCircuit',
  description:
    'Desenvolvimento de AI Products reutilizáveis end-to-end e frameworks internas de Hub: componentes partilhados para inferência, serving, agentes, avaliação e integração de modelos; arquitetura Full Stack e integração com sistemas corporativos em colaboração com AI Development; soluções escaláveis, resilientes e observáveis; excelência de software engineering aplicada a AI (testes automatizados, qualidade, segurança, evolução contínua do Hub) e cultura AI-First Engineering orientada à automação, produtividade e replicabilidade.',
  objectives: [
    'Conceber componentes e frameworks reutilizáveis do Hub para inferência, serving, agentes, avaliação contínua e integração padronizada de modelos.',
    'Construir produtos de AI end-to-end tirando partido de Full Stack Engineering (streaming SSE no frontend, BFFs seguros, workers assíncronos e persistência vetorial/relacional).',
    'Colaborar com equipas de AI Development para arquitetar e integrar modelos, aplicações e sistemas corporativos (IAM/OIDC, ERP/CRM, event-driven) com escalabilidade, resiliência e observabilidade.',
    'Aplicar excelência de engenharia (testes determinísticos, Eval Gates em CI/CD, segurança e evolução SemVer do Hub) e impulsionar AI-First Engineering para elevar produtividade e replicabilidade.',
  ],
  chapters: [
    {
      id: 'mod20-cap01',
      number: '01',
      title: 'Componentes Reutilizáveis & SDK Interno para Múltiplos AI Products',
      subtitle: 'Abstração de fornecedores, Prompt Registry versionado, Structured Outputs tipados e blocos partilhados multi-produto.',
      definition: [
        'Quando uma organização constrói múltiplos produtos de IA (copilotos internos, triagem documental, pesquisa semântica, agentes operacionais) sem uma camada comum, cada equipa reinventa clientes HTTP, parsers de JSON frágeis, gestão de prompts em strings soltas e controlos de PII. Construir componentes reutilizáveis e um SDK interno do Hub elimina essa duplicação e acelera novos produtos de meses para semanas.',
      ],
      theory: [
        'O princípio central de plataformas internas de AI é oferecer **blocos composáveis com contratos fortes**: um cliente unificado de LLMs (suportando OpenAI, Anthropic, Gemini e modelos locais vLLM atrás da mesma interface), um **Prompt Registry** com versionamento semântico (`prompt@1.4.0`), validadores declarativos via JSON Schema / Pydantic e conectores RAG reutilizáveis.',
        'Separar a *especificação do comportamento* (prompts, schemas de resposta, políticas de guardrail) do *código de negócio* permite iterar modelos e instruções com rollback imediato e compatibilidade cruzada entre todos os produtos do Hub.',
      ],
      technicalDetails: [
        {
          id: 'mod20-cap01-sub01',
          title: 'SDK Interno & Abstração Agnóstica de Providers (Gateway / Adapter)',
          content: [
            'Em vez de importar diretamente SDKs específicos espalhados por 15 repositórios, os produtos consomem um único wrapper (`hub_ai_sdk`) que normaliza mensagens, tool calls, uso de tokens, headers de correlação (`trace_id`, `tenant_id`, `product_id`) e tratamento de erros HTTP 429/503.',
            'Trocar de `gpt-4o` para `gemini-2.5-flash` ou para um modelo self-hosted em vLLM passa a ser uma alteração de configuração declarativa por ambiente.',
          ],
        },
        {
          id: 'mod20-cap01-sub02',
          title: 'Prompt Registry Versionado (Prompts-as-Code + SemVer)',
          content: [
            'Prompts em produção são código crítico: devem residir em ficheiros versionados (YAML/Jinja2 com schema de variáveis obrigatórias e metadados de modelo alvo), acompanhados de changelog, hash imutável e testes associados.',
            'Qualquer alteração num template partilhado gera uma nova versão minor/major, impedindo que uma mudança para o Produto A quebre silenciosamente o Produto B.',
          ],
        },
        {
          id: 'mod20-cap01-sub03',
          title: 'Structured Outputs & Contratos Tipados (Pydantic / Zod)',
          content: [
            'Aplicações corporativas raramente consomem texto livre sem estrutura; precisam de classificações, extrações e planos de ação fiáveis em JSON.',
            'Os componentes partilhados do Hub geram automaticamente o JSON Schema estrito a partir de modelos Pydantic/Zod e validam a saída antes de a entregar à camada de negócio ou frontend.',
          ],
        },
        {
          id: 'mod20-cap01-sub04',
          title: 'Biblioteca Partilhada de Ingestion, Chunking & Conectores RAG',
          content: [
            'Em vez de cada produto reescrever extratores de PDF/DOCX/SharePoint, o Hub disponibiliza pipelines modulares de parsing documental, chunking semântico preservando cabeçalhos/tabelas, cálculo de embeddings em lote e upsert idempotente em pgvector/Qdrant.',
          ],
        },
      ],
      architecture: {
        description: [
          'Visão completa da plataforma de AI Products do Hub unindo Frontend/BFF Full Stack, frameworks reutilizáveis centrais e sistemas empresariais.',
        ],
        diagramId: 'ai-product-hub-platform',
        components: [
          {
            name: 'Hub Core SDK & Prompt Registry',
            role: 'Interface unificada para LLMs, templates versionados e parsers estruturados.',
            details: 'Garante consistência de contratos, telemetria e segurança em todos os produtos.',
          },
          {
            name: 'Frameworks Modulares (Serving / Agents / Evals)',
            role: 'Capacidades especializadas prontas a plugar via configuração ou herança.',
            details: 'Reduz tempo de desenvolvimento de novos produtos em 60–75%.',
          },
          {
            name: 'Camada Enterprise & Dados',
            role: 'Conectores padronizados para IAM corporativo, Vector DB e APIs internas.',
            details: 'Centraliza autenticação, propagação de ACLs e auditoria.',
          },
        ],
      },
      usageExamples: [
        'Criar um novo assistente de análise de contratos em 5 dias reutilizando os componentes de RAG, Prompt Registry e Streaming UI do Hub.',
      ],
      codeExamples: [
        {
          title: 'Componente Reutilizável de Structured Output com Validação Pydantic (Python)',
          language: 'python',
          explanation:
            'Contrato partilhado no SDK do Hub que impõe esquema estrito, regista metadados de custo/latência e garante resposta tipada para qualquer AI Product.',
          code: `from typing import Literal, Type, TypeVar
from pydantic import BaseModel

T = TypeVar("T", bound=BaseModel)

class TicketClassification(BaseModel):
    category: Literal["billing", "technical", "security", "access"]
    priority: Literal["P1", "P2", "P3"]
    summary: str
    confidence: float

class HubModelClient:
    def __init__(self, router):
        self.router = router

    def generate_structured(self, prompt_id: str, variables: dict, schema: Type[T], tenant_id: str) -> T:
        raw_json = self.router.invoke_json(
            prompt_id=prompt_id,
            variables=variables,
            json_schema=schema.model_json_schema(),
            metadata={"tenant_id": tenant_id},
        )
        return schema.model_validate_json(raw_json)`,
        },
        {
          title: 'Definição Declarativa no Prompt Registry do Hub (YAML)',
          language: 'yaml',
          explanation:
            'Prompt versionado com contrato explícito de variáveis, modelo preferencial, fallback e política de guardrail associada.',
          code: `id: support.ticket.classifier
version: 2.1.0
owner: ai-platform-hub
model_policy:
  primary: gemini-2.5-flash
  fallback: llama-3.3-70b-vllm
  temperature: 0.0
  max_tokens: 450
input_schema:
  required: [ticket_subject, ticket_body]
guardrails:
  pii_redaction: true
  injection_shield: strict
template: |
  Classifica o pedido corporativo abaixo devolvendo apenas JSON valido.
  Assunto: {{ ticket_subject }}
  Descricao: {{ ticket_body }}`,
        },
        {
          title: 'Contrato Partilhado TypeScript (Zod) para BFF & Frontend React',
          language: 'text',
          explanation:
            'Partilhar schemas entre backend e UI assegura type-safety ponta-a-ponta nas respostas e citações emitidas pelos produtos de IA.',
          code: `import { z } from "zod";

export const CitationSchema = z.object({
  docId: z.string(),
  title: z.string(),
  snippet: z.string(),
  score: z.number().min(0).max(1),
});

export const AiAnswerEventSchema = z.object({
  traceId: z.string(),
  delta: z.string().optional(),
  citations: z.array(CitationSchema).optional(),
  done: z.boolean(),
});`,
        },
      ],
      comparisonTable: {
        title: 'Desenvolvimento em Silos vs. Plataforma de Componentes do Hub',
        headers: ['Capacidade', 'Sem Componentes Partilhados', 'Com Frameworks Reutilizáveis do Hub'],
        rows: [
          ['Troca de Modelo / Provider', 'Refatorar chamadas em cada repositório', 'Mudança centralizada de policy no AI Router'],
          ['Qualidade & Eval', 'Testes manuais ad-hoc antes de demo', 'Suite automática partilhada (LLM-as-a-Judge + CI Gate)'],
          ['Segurança & Observabilidade', 'Logs inconsistentes, risco de fuga PII', 'OTel traces + PII redaction automáticos no SDK'],
          ['Time-to-Market Novo Produto', '8–12 semanas de infraestrutura repetida', '1–3 semanas focado no domínio de negócio'],
        ],
      },
      advantages: [
        'Multiplica a capacidade de entrega da equipa mantendo um padrão elevado de segurança, custo e qualidade técnica em todos os produtos.',
      ],
      limitations: [
        'Abstrações excessivamente rígidas podem travar casos de uso experimentais; o SDK deve expor pontos de extensão claros (*escape hatches*).',
      ],
      bestPractices: [
        'Versionar componentes e prompts com SemVer estrito e publicar release notes claros para as equipas consumidoras.',
        'Só promover um componente para o Core do Hub após ser validado em pelo menos 2 casos de uso reais (*Rule of Three* adaptada).',
      ],
      enterpriseUseCases: [
        'AI Platforms internas que sustentam simultaneamente assistentes de suporte, extração financeira, copilotos de código e pesquisa corporativa.',
      ],
      relatedTechnologies: [
        { name: 'Pydantic v2 / Zod / JSON Schema', relationship: 'Garantia determinística de contratos de entrada e saída.' },
      ],
      summary: [
        'Componentes reutilizáveis (SDK agnóstico, Prompt Registry, Structured Outputs e conectores RAG) formam a espinha dorsal que escala múltiplos AI Products com baixo custo de manutenção.',
      ],
    },
    {
      id: 'mod20-cap02',
      number: '02',
      title: 'Frameworks de Inferência, Serving & Roteamento Multi-Modelo',
      subtitle: 'vLLM, Triton, LiteLLM Router, continuous batching, fallback automático, routing custo-latência e semantic caching.',
      definition: [
        'Servir modelos de IA em produção exige muito mais do que chamar um endpoint REST simples: envolve gerir memória GPU eficiente (KV-Cache / PagedAttention), otimizar débito sob picos concorrentes (*continuous batching*), encaminhar pedidos entre modelos leves e frontier models conforme a complexidade, e garantir disponibilidade contínua mesmo quando um provider externo degrada ou atinge rate limits.',
      ],
      theory: [
        'As frameworks internas de **Inference & Serving** do Hub atuam em duas camadas complementares: o **Model Serving Engine** (ex.: **vLLM**, **SGLang**, **TGI** ou **NVIDIA Triton** para modelos open-weights self-hosted/on-prem e embeddings/rerankers) e o **AI Inference Gateway / Router** (ex.: LiteLLM proxy ou gateway custom FastAPI/Go) que centraliza quotas, fallback multi-região, caching semântico e normalização OpenAI-compatible.',
        'Roteamento inteligente (*Model Cascading / Tiered Routing*) resolve um dos maiores desafios económicos em AI: enviar 80% das tarefas simples (classificação, extração direta, reescrita) para modelos rápidos de baixo custo e reservar modelos grandes/reasoning apenas para casos complexos ou quando a confiança é baixa.',
      ],
      technicalDetails: [
        {
          id: 'mod20-cap02-sub01',
          title: 'Serving de Alta Performance: PagedAttention, Continuous Batching & Quantização',
          content: [
            '**vLLM / SGLang**: eliminam fragmentação de memória do KV-Cache via *PagedAttention* e agrupam novos pedidos a cada token (*continuous batching*), multiplicando o throughput em 4x–10x em GPUs face a servidores Python ingénuos.',
            'Quantização calibrada (**FP8 / AWQ / GPTQ**) permite servir modelos de 32B–70B parâmetros com fração do custo de VRAM mantendo >98% da qualidade em tarefas corporativas.',
          ],
        },
        {
          id: 'mod20-cap02-sub02',
          title: 'AI Gateway & Roteamento Dinâmico (Latency / Cost / Fallback)',
          content: [
            'Uma framework de serving robusta implementa *health-checks* ativos por provider/região, *weighted routing*, *rate-limit awareness* (lendo headers `x-ratelimit-remaining`) e **failover transparente** para região secundária ou modelo alternativo em caso de HTTP 429/5xx ou timeout de TTFT.',
          ],
        },
        {
          id: 'mod20-cap02-sub03',
          title: 'Semantic Caching & Prefix Caching para Reduzir Latência e Custo',
          content: [
            '**Prompt / KV Prefix Caching**: reutiliza os cálculos iniciais do system prompt longo e contexto partilhado entre pedidos consecutivos, cortando latência TTFT e custo de tokens de entrada até 50–80%.',
            '**Semantic Cache (Redis Vector)**: perguntas semanticamente equivalentes (`cosine >= 0.96`) para FAQs ou políticas estáticas respondem em < 30 ms sem nova chamada ao LLM.',
          ],
        },
        {
          id: 'mod20-cap02-sub04',
          title: 'Serving de Modelos Especializados: Embeddings, Rerankers & Batch Inference',
          content: [
            'Nem tudo é geração de texto: modelos leves dedicados de Embeddings (`bge-m3`, `text-embedding-3`) e Cross-Encoder Rerankers (`bge-reranker-v2`) correm otimizados em ONNX/Triton com latência previsível (< 40 ms), enquanto jobs noturnos usam Batch APIs com 50% de redução de custo.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo de inferência empresarial desde o Gateway/Router com semantic cache e fallback até motores GPU (vLLM/Triton) e APIs geridas.',
        ],
        components: [
          {
            name: 'AI Serving Gateway (Router)',
            role: 'Autenticação por app/tenant, token budgets, semantic cache e failover.',
            details: 'Ponto único de governação de modelos externos e internos.',
          },
          {
            name: 'Self-Hosted Serving Cluster (vLLM / Triton)',
            role: 'Execução privada de LLMs open-weights, embeddings e rerankers com autoscaling.',
            details: 'Ideal para dados altamente confidenciais (RGPD/segredo industrial) e custos previsíveis.',
          },
          {
            name: 'Model Registry & Canary Splitter',
            role: 'Controlo de versões de modelos, A/B testing e shadow traffic em produção.',
            details: 'Permite comparar modelo candidato contra produção com 5% do tráfego real.',
          },
        ],
      },
      usageExamples: [
        'Configurar um router corporativo que distribui carga entre Azure OpenAI (EU), Vertex AI Gemini e cluster local vLLM com failover automático.',
      ],
      codeExamples: [
        {
          title: 'Configuração Declarativa de AI Serving Router com Fallback & Budgets (YAML)',
          language: 'yaml',
          explanation:
            'Define modelos primários, réplicas multi-região, fallback automático em erro/429 e limites por equipa consumidora.',
          code: `model_list:
  - model_name: hub-chat-fast
    litellm_params:
      model: gemini/gemini-2.5-flash
      rpm: 600
      timeout: 15
  - model_name: hub-chat-fast
    litellm_params:
      model: openai/llama-3.3-70b-instruct
      api_base: http://vllm-internal.hub.svc:8000/v1
      rpm: 300

router_settings:
  routing_strategy: latency-based-routing
  num_retries: 2
  allowed_fails: 3
  cooldown_time: 60
  fallbacks:
    - hub-chat-fast: [hub-chat-resilient]`,
        },
        {
          title: 'Deployment Produtivo de vLLM com Prefix Caching & Métricas Prometheus (Bash)',
          language: 'bash',
          explanation:
            'Arranque otimizado de servidor de inferência GPU compatível com API OpenAI ativando Prefix Caching e quantização FP8.',
          code: `python3 -m vllm.entrypoints.openai.api_server \\
  --model Qwen/Qwen2.5-32B-Instruct \\
  --enable-prefix-caching \\
  --gpu-memory-utilization 0.90 \\
  --max-model-len 16384 \\
  --quantization fp8 \\
  --port 8000`,
        },
        {
          title: 'Router de Tiering Custo-Complexidade + Fallback em Código (Python)',
          language: 'python',
          explanation:
            'Encaminha pedidos simples para modelos rápidos/baratos e escala automaticamente para modelos reasoning ou fallback em caso de falha.',
          code: `def route_inference(task_complexity: str, providers: dict):
    tier_order = (
        ["fast_local", "frontier_cloud"]
        if task_complexity == "low"
        else ["frontier_cloud", "reasoning_backup", "fast_local"]
    )
    last_err = None
    for tier in tier_order:
        try:
            return providers[tier].complete()
        except Exception as exc:
            last_err = exc
    raise RuntimeError(f"Todos os tiers de serving falharam: {last_err}")`,
        },
      ],
      comparisonTable: {
        title: 'Estratégias de Serving de Modelos no Hub',
        headers: ['Abordagem', 'Latência / Custo', 'Privacidade / Controlo', 'Caso de Uso Ideal'],
        rows: [
          ['APIs Frontier Geridas', 'Baixo setup; custo variável por token', 'Zero Data Retention via contrato Enterprise', 'Raciocínio complexo, multimodalidade, picos irregulares'],
          ['Self-Hosted (vLLM / Triton)', 'Custo fixo GPU; ótimo a alto volume', '100% dentro da VPC / On-Premises', 'Dados altamente sensíveis, alto volume constante, LoRA fine-tunes'],
          ['Híbrido via AI Router', 'Otimizado (80% fast + 20% frontier)', 'Políticas por classificação de dados', 'Arquitetura recomendada para Hubs multi-produto'],
        ],
      },
      advantages: [
        'Garante SLA de resposta estável, resiliência a falhas de fornecedores e otimização contínua da fatura de computação/tokens.',
      ],
      limitations: [
        'Operar GPUs self-hosted sub-utilizadas (< 30% carga média) sai frequentemente mais caro do que APIs serverless pay-per-token.',
      ],
      bestPractices: [
        'Medir sempre **TTFT (Time To First Token)** e **ITL (Inter-Token Latency)** separados da latência total para otimizar perceção do utilizador.',
        'Ativar sempre timeouts rigorosos por pedido e cancelamento de stream quando o cliente fecha a ligação HTTP.',
      ],
      enterpriseUseCases: [
        'Gateways centralizados servindo dezenas de microserviços e aplicações internas com governação unificada.',
      ],
      relatedTechnologies: [
        { name: 'vLLM / NVIDIA Triton / LiteLLM / Portkey', relationship: 'Motores e proxies líderes de serving e routing LLM.' },
      ],
      summary: [
        'Frameworks de inferência e serving transformam modelos brutos num serviço elástico, rápido, previsível no custo e tolerante a falhas.',
      ],
    },
    {
      id: 'mod20-cap03',
      number: '03',
      title: 'Frameworks de Agentes, Avaliação Contínua (Evals) & Integração de Modelos',
      subtitle: 'Grafos de estado determinísticos, Tool Registry tipado, Human-in-the-Loop, Golden Datasets e LLM-as-a-Judge.',
      definition: [
        'Construir agentes em produção não significa dar um ciclo infinito `while True` a um modelo autónomo: exige frameworks com grafos de estado previsíveis, limites explícitos de passos/orçamento, ferramentas tipadas com controlo de acesso e — acima de tudo — uma framework sistemática de **Avaliação (Evals)** capaz de medir se o sistema melhorou ou regrediu após cada alteração de prompt, retrieval ou modelo.',
      ],
      theory: [
        'No desenvolvimento tradicional determinístico, `assert x == 4` basta. Em produtos de IA probabilísticos, a qualidade mede-se sobre distribuições usando datasets curados (*Golden Datasets*) e avaliadores compostos: métricas determinísticas (JSON válido, tool chamada correta, tempo < 2s), métricas de retrieval (**Recall@K**, **MRR**) e avaliadores baseados em modelo (**LLM-as-a-Judge**) calibrados contra anotações humanas.',
        'Para agentes, o padrão vencedor na indústria combina **Workflows Estruturados + Agentes Controlados (ex.: LangGraph / State Machines)**: passos determinísticos onde a regra é conhecida e decisão agêntica limitada a nós bem delimitados com **Human-in-the-Loop (HITL)** antes de qualquer ação mutativa crítica.',
      ],
      technicalDetails: [
        {
          id: 'mod20-cap03-sub01',
          title: 'Agent Framework Interna: State Graphs, Checkpoints & Bound Loops',
          content: [
            'Cada execução de agente mantém um objeto de estado imutável/tipado com *checkpointing* em PostgreSQL/Redis, permitindo retomar após aprovações humanas ou falhas transitórias.',
            'Controlos obrigatórios da framework: `max_steps` (ex.: 8), `max_tool_calls`, `max_cost_usd` e deteção automática de ciclos repetitivos de erro.',
          ],
        },
        {
          id: 'mod20-cap03-sub02',
          title: 'Tool Registry Tipado & Integração Segura (MCP / Function Calling)',
          content: [
            'Ferramentas disponíveis para agentes registam-se com schema estrito, classificação de impacto (`read_only` vs `mutating`), timeout e propagação das permissões OIDC do utilizador final.',
            'A framework valida os argumentos da tool antes da execução e normaliza erros devolvendo mensagens acionáveis para o agente corrigir sem expor stack traces internos.',
          ],
        },
        {
          id: 'mod20-cap03-sub03',
          title: 'Framework de Avaliação (Evals): Golden Datasets, RAGAS & LLM-as-a-Judge',
          content: [
            '**Retrieval**: `Context Recall` e `Context Precision` verificam se o documento certo entrou no contexto.',
            '**Generation**: `Faithfulness / Groundedness` (não inventou factos fora do contexto), `Answer Relevance` e `Task Completion`.',
            'Cada incidente de produção ou resposta má reportada pelo utilizador alimenta automaticamente o *Golden Dataset* para nunca mais regredir.',
          ],
        },
        {
          id: 'mod20-cap03-sub04',
          title: 'Integração Contínua de Novos Modelos no Catálogo do Hub',
          content: [
            'Antes de homologar um novo modelo (ex.: nova versão Claude, Gemini ou Llama) para os produtos do Hub, corre-se automaticamente a **Suite Benchmark Corporativa** medindo qualidade, taxa de sucesso em JSON/Tool Calling, resistência a Prompt Injection, TTFT e custo por 1k pedidos.',
          ],
        },
      ],
      architecture: {
        description: [
          'Relação entre a máquina de estados do agente (com ferramentas tipadas e checkpoints) e o pipeline contínuo de avaliação com datasets reais.',
        ],
        components: [
          {
            name: 'Agent Runtime & State Checkpointer',
            role: 'Orquestra nós determinísticos/agênticos com limites de passos e HITL.',
            details: 'Suporta suspensão segura para aprovação humana em operações sensíveis.',
          },
          {
            name: 'Tool Gateway & Sandbox',
            role: 'Registo tipado de APIs corporativas e protocolos MCP com least-privilege.',
            details: 'Garante que o agente só age dentro do escopo autorizado ao utilizador.',
          },
          {
            name: 'Eval Engine (CI + Online Sampling)',
            role: 'Avalia Golden Datasets no CI e amostra tráfego real em produção.',
            details: 'Deteta drift de qualidade e valida novos modelos antes do rollout.',
          },
        ],
      },
      usageExamples: [
        'Validar automaticamente um agente de suporte técnico contra 120 casos históricos antes de promover um novo prompt para produção.',
      ],
      codeExamples: [
        {
          title: 'Definição de State Machine de Agente com Limite de Passos e HITL (Python)',
          language: 'python',
          explanation:
            'Padrão minimalista e previsível de framework de agentes garantindo limite máximo de iterações e pausa obrigatória para aprovação em ferramentas mutativas.',
          code: `from dataclasses import dataclass, field

@dataclass
class AgentState:
    goal: str
    step: int = 0
    max_steps: int = 5
    pending_approval: bool = False
    history: list[str] = field(default_factory=list)

def run_agent_loop(state: AgentState, planner, tools: dict) -> AgentState:
    while state.step < state.max_steps:
        state.step += 1
        decision = planner(state)
        if decision["action"] == "finish":
            state.history.append(f"DONE: {decision['answer']}")
            return state
        tool = tools[decision["tool"]]
        if tool.mutating and not decision.get("human_approved"):
            state.pending_approval = True
            state.history.append(f"WAIT_HITL: {decision['tool']}")
            return state
        obs = tool.execute(**decision["args"])
        state.history.append(f"TOOL({decision['tool']}): {obs}")
    raise RuntimeError("Max agent steps exceeded without completion")`,
        },
        {
          title: 'Avaliador Híbrido (Determinístico + Faithfulness) em Framework Eval (Python)',
          language: 'python',
          explanation:
            'Combina verificações exatas (schema, citação obrigatória, latência) com score de fidelidade ao contexto recuperado.',
          code: `def evaluate_rag_case(case: dict, output: dict) -> dict:
    has_citation = len(output.get("citations", [])) > 0
    within_sla = output["latency_ms"] <= case["max_latency_ms"]
    expected_terms = case["must_contain"]
    answer_lower = output["answer"].lower()
    term_recall = sum(1 for t in expected_terms if t.lower() in answer_lower) / len(expected_terms)
    passed = has_citation and within_sla and term_recall >= 0.8
    return {
        "case_id": case["id"],
        "passed": passed,
        "term_recall": round(term_recall, 2),
        "has_citation": has_citation,
    }`,
        },
        {
          title: 'Registo Declarativo de Benchmark para Integração de Novos Modelos (JSON)',
          language: 'json',
          explanation:
            'Matriz de homologação usada pela equipa do Hub para aprovar ou reprovar um modelo candidato em múltiplos critérios.',
          code: `{
  "candidate_model": "gemini-2.5-flash-preview",
  "benchmark_suite": "hub-corp-v3.2",
  "metrics": {
    "json_schema_compliance": 0.996,
    "tool_call_accuracy": 0.945,
    "rag_faithfulness": 0.920,
    "p95_ttft_ms": 410,
    "cost_per_1k_requests_usd": 0.84
  },
  "gate_status": "APPROVED_FOR_CANARY"
}`,
        },
      ],
      comparisonTable: {
        title: 'Níveis de Autonomia de Agentes & Controlo Recomendado',
        headers: ['Padrão', 'Controlo de Fluxo', 'Risco Operacional', 'Quando Usar em Produção'],
        rows: [
          ['Router / Chain Determinístico', 'Código explícito define todos os passos', 'Muito baixo', '80% dos casos: classificação, extração, RAG linear'],
          ['State Graph Híbrido (Workflow + Tools)', 'Transições limitadas + checkpoints + HITL', 'Controlado', 'Triagem multi-sistema, resolução guiada de tickets'],
          ['Agente Aberto Multi-Passo', 'LLM decide plano e ferramentas em loop', 'Médio/Alto', 'Pesquisa exploratória read-only com sandbox e budgets'],
        ],
      },
      advantages: [
        'Substitui ajustes baseados em "vibe checks" por evidência estatística objetiva e agentes previsíveis em produção.',
      ],
      limitations: [
        'LLM-as-a-Judge pode herdar vieses de verbosidade/posição; requer calibração regular contra revisão humana.',
      ],
      bestPractices: [
        'Nunca usar o mesmo modelo que gerou a resposta como único juiz de qualidade sem âncoras objetivas no dataset.',
        'Garantir idempotência em todas as ferramentas de escrita chamadas por agentes (retries não podem duplicar ordens/emails).',
      ],
      enterpriseUseCases: [
        'Sistemas de avaliação contínua em pipelines de MLOps/LLMOps e agentes de automatização de back-office auditáveis.',
      ],
      relatedTechnologies: [
        { name: 'LangGraph / PydanticAI / Promptfoo / Ragas / DeepEval', relationship: 'Referências open-source para orquestração controlada e avaliação sistemática.' },
      ],
      summary: [
        'Agentes confiáveis e integração segura de modelos dependem de máquinas de estado delimitadas, ferramentas tipadas e frameworks de avaliação contínua.',
      ],
    },
    {
      id: 'mod20-cap04',
      number: '04',
      title: 'Produtos de AI Reutilizáveis End-to-End com Full Stack Engineering',
      subtitle: 'Streaming SSE/WebSockets token-a-token no React/TypeScript, BFF FastAPI/Node, filas assíncronas, UX de confiança e pgvector.',
      definition: [
        'Um modelo de IA ou notebook Jupyter não é um produto. Construir produtos de AI reutilizáveis **end-to-end (end2end)** significa deter toda a experiência e engenharia: desde a interface React/TypeScript com streaming fluido e citações clicáveis, passando pelo Backend-for-Frontend (BFF) com autenticação e persistência relacional+vetorial, até workers assíncronos para processamento em massa e telemetria de feedback do utilizador.',
      ],
      theory: [
        'A engenharia Full Stack aplicada a AI tem padrões próprios distintos de aplicações CRUD clássicas: respostas podem demorar 2–15 segundos (exigindo **Server-Sent Events (SSE)** ou streaming estruturado com indicadores de progresso por etapa como *"A pesquisar documentos -> A validar fontes -> A gerar síntese"*), payloads evoluem incrementalmente e a UX deve sempre **expor evidências e permitir validação/correção humana** (citações, botões de thumbs up/down ligados ao `trace_id`, edição inline de drafts gerados).',
      ],
      technicalDetails: [
        {
          id: 'mod20-cap04-sub01',
          title: 'Frontend Full Stack para AI: Streaming SSE, Generative UI & Citations UX',
          content: [
            'Implementar consumo SSE robusto com `AbortController` (botão *Stop Generating* que cancela também o pedido GPU no backend), renderização incremental segura (sanitizada contra XSS) e painéis laterais sincronizados de fontes/citações.',
            'Componentes UI reutilizáveis do Hub (Chat/Copilot Shell, Citation Pill, Confidence Badge, Feedback Widget) aceleram todos os produtos internos com identidade visual consistente.',
          ],
        },
        {
          id: 'mod20-cap04-sub02',
          title: 'Camada BFF / API (FastAPI / NestJS / TypeScript) & Gestão de Estado',
          content: [
            'O BFF gere validação OIDC/JWT, contexto de sessão/histórico de conversa persistido em PostgreSQL, injeção de `tenant_id`/ACL do utilizador, rate limiting e streaming chunked de eventos (`thought`, `citation`, `token`, `done`, `error`).',
          ],
        },
        {
          id: 'mod20-cap04-sub03',
          title: 'Processamento Assíncrono & Filas para Tarefas Longas (Workers)',
          content: [
            'Ingestão de milhares de documentos, sínteses multi-ficheiro ou execuções batch não devem bloquear threads HTTP: usam filas dedicadas (Redis/BullMQ, Celery/Temporal, Kafka) com estado consultável por polling/WebSocket e idempotência por hash de ficheiro.',
          ],
        },
        {
          id: 'mod20-cap04-sub04',
          title: 'Modelo Híbrido de Dados: PostgreSQL + pgvector (Relacional + Vetorial)',
          content: [
            'Armazenar metadados transacionais, ACLs, sessões, auditoria e embeddings vetoriais na mesma base PostgreSQL (com `pgvector` + FTS `tsvector` para **Hybrid Search** BM25+Vector) simplifica backups, transações ACID e elimina dessincronização entre permissões e índice vetorial.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo end-to-end Full Stack de um produto de IA corporativo com streaming SSE, BFF seguro, pesquisa híbrida PostgreSQL+pgvector e feedback loop.',
        ],
        components: [
          {
            name: 'Reusable AI UI Kit (React + TS)',
            role: 'Streaming Markdown seguro, visualizador de citações e recolha de feedback.',
            details: 'Partilhado entre aplicações do Hub via pacote NPM privado.',
          },
          {
            name: 'BFF Streaming API + Auth Guard',
            role: 'Valida token corporativo, orquestra Hub SDK e emite fluxo SSE tipado.',
            details: 'Propaga abort signals do browser até à inferência para poupar recursos.',
          },
          {
            name: 'PostgreSQL + pgvector + Async Workers',
            role: 'Hybrid search (vetorial + texto) filtrado por ACL no mesmo SQL + ingestão background.',
            details: 'Zero fuga de dados entre tenants ou departamentos numa única query.',
          },
        ],
      },
      usageExamples: [
        'Entregar uma aplicação completa de pesquisa documental empresarial com upload assíncrono, streaming em < 500ms TTFT e feedback direto dos utilizadores.',
      ],
      codeExamples: [
        {
          title: 'Endpoint BFF Streaming SSE com Tratamento de Cancelamento (Python / FastAPI)',
          language: 'python',
          explanation:
            'Emite eventos estruturados (`status`, `token`, `citations`, `done`) via Server-Sent Events respeitando desconexão do cliente.',
          code: `import json
from typing import AsyncIterator

async def sse_event_stream(trace_id: str, chunks: AsyncIterator[dict], is_disconnected):
    yield f"data: {json.dumps({'type': 'status', 'traceId': trace_id, 'step': 'retrieving'})}\\n\\n"
    async for chunk in chunks:
        if await is_disconnected():
            break
        yield f"data: {json.dumps({'type': chunk['kind'], 'payload': chunk['value']})}\\n\\n"
    yield f"data: {json.dumps({'type': 'done', 'traceId': trace_id})}\\n\\n"`,
        },
        {
          title: 'Hybrid Search (Vector + Full-Text) com Filtro ACL no Mesmo SQL (PostgreSQL)',
          language: 'sql',
          explanation:
            'Combina similaridade cosseno (`pgvector`) e pesquisa lexical (`tsvector`) usando Reciprocal Rank Fusion (RRF), aplicando permissões do utilizador diretamente na query.',
          code: `WITH authorized_docs AS (
  SELECT id, title, content, embedding, tsv
  FROM knowledge_chunks
  WHERE tenant_id = $1 AND allowed_roles && $2::text[]
),
ranked AS (
  SELECT id, title, content,
    ROW_NUMBER() OVER (ORDER BY embedding <=> $3::vector) AS v_rank,
    ROW_NUMBER() OVER (ORDER BY ts_rank(tsv, plainto_tsquery('portuguese', $4)) DESC) AS t_rank
  FROM authorized_docs
)
SELECT id, title, content,
  (1.0 / (60 + v_rank)) + (1.0 / (60 + t_rank)) AS rrf_score
FROM ranked
ORDER BY rrf_score DESC
LIMIT 8;`,
        },
        {
          title: 'Hook Reutilizável React para Consumo SSE com AbortController (TypeScript)',
          language: 'text',
          explanation:
            'Componente Full Stack padrão do Hub para streaming token-a-token com suporte a cancelamento limpo pelo utilizador.',
          code: `export async function streamAiQuery(
  url: string,
  body: Record<string, unknown>,
  onEvent: (evt: { type: string; payload?: string }) => void,
  signal: AbortSignal
) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    for (const line of decoder.decode(value).split("\\n\\n")) {
      if (line.startsWith("data: ")) onEvent(JSON.parse(line.slice(6)));
    }
  }
}`,
        },
      ],
      advantages: [
        'Entrega valor tangível aos utilizadores finais com UX responsiva, transparência de fontes e integração limpa na arquitetura aplicacional.',
      ],
      limitations: [
        'Proxies corporativos e balanceadores de carga podem fazer *buffering* de streams SSE se não forem configurados com `X-Accel-Buffering: no`.',
      ],
      bestPractices: [
        'Associar sempre um `trace_id` único a cada resposta mostrada na UI para ligar instantaneamente o feedback do utilizador ao trace completo no backend.',
        'Filtrar permissões (ACL/RBAC) **antes ou durante** o retrieval vetorial, nunca apenas após recuperar os documentos.',
      ],
      enterpriseUseCases: [
        'Portais corporativos de Knowledge Discovery, copilotos integrados em back-office e plataformas multi-tenant SaaS.',
      ],
      relatedTechnologies: [
        { name: 'React / Next.js + FastAPI + PostgreSQL/pgvector + Temporal', relationship: 'Stack Full Stack produtiva para produtos AI end-to-end.' },
      ],
      summary: [
        'Full Stack Engineering transforma protótipos de modelos em produtos completos com streaming fluido, pesquisa híbrida segura e feedback mensurável.',
      ],
    },
    {
      id: 'mod20-cap05',
      number: '05',
      title: 'Arquitetura Técnica Colaborativa & Integração com Sistemas Corporativos',
      subtitle: 'Ponte entre AI Development e Engenharia de Produto, contratos API, IAM/OIDC, ERP/CRM e arquiteturas orientadas a eventos.',
      definition: [
        'Os projetos de IA falham raramente pela qualidade isolada do modelo em laboratório; falham na transição para produção (*last mile*): como ligar o pipeline de AI Development aos sistemas core da empresa (ERP, CRM, Service Desk, Data Warehouse, Active Directory/Entra ID) sem criar gargalos síncronos, falhas de segurança nem acoplamento frágil.',
      ],
      theory: [
        'A colaboração estreita entre **AI Engineering (Hub)** e **AI Development (Data Science / ML Scientists)** funciona melhor através de **contratos de interface claros**: AI Development foca-se em seleção/ajuste de modelos, heurísticas de retrieval e critérios de avaliação; AI Engineering desenha a arquitetura de sistema, escalabilidade, APIs, conectores corporativos e deploy produtivo, evitando reescritas completas do zero (*Hand-off -> Co-design*).',
      ],
      technicalDetails: [
        {
          id: 'mod20-cap05-sub01',
          title: 'Co-Design com AI Development: Do Notebook ao Serviço Produtivo',
          content: [
            'Definir juntos desde o início: SLA de latência (ex.: síncrono < 3s vs. assíncrono), formato do payload entrada/saída, estratégia de versionamento de modelo/índices e conjunto de métricas de aceitação antes de iniciar implementação.',
            'Empacotar lógica de inferência/pré-processamento em módulos Python testáveis (`src/`) desacoplados de UI ou notebooks.',
          ],
        },
        {
          id: 'mod20-cap05-sub02',
          title: 'Integração com Sistemas Corporativos: APIs, Webhooks & Event-Driven (Kafka)',
          content: [
            '**Padrão Síncrono (API Gateway / BFF)**: ideal para assistentes interativos onde o utilizador aguarda resposta.',
            '**Padrão Assíncrono (Event-Driven / CDC)**: quando um ticket abre no Jira/ServiceNow ou uma fatura entra no SAP, um evento Kafka dispara enriquecimento/classificação por IA devolvendo o resultado via API idempotente ou webhook autenticado.',
          ],
        },
        {
          id: 'mod20-cap05-sub03',
          title: 'Identidade Corporativa, Propagação OBO (On-Behalf-Of) & RBAC',
          content: [
            'Um modelo nunca deve correr com uma "super-conta de serviço" que lê toda a empresa para responder a qualquer utilizador. Utiliza-se **OAuth 2.0 On-Behalf-Of (OBO)** ou propagação de claims JWT/Entra ID para que cada consulta ao CRM/SharePoint/ERP execute exatamente com as permissões do utilizador invocador.',
          ],
        },
        {
          id: 'mod20-cap05-sub04',
          title: 'Anti-Corruption Layer (ACL) sobre Sistemas Legados',
          content: [
            'Sistemas corporativos legados (SOAP/XML, ERPs lentos, bases de dados com nomes obscuros) ficam isolados atrás de adaptadores limpos que expõem DTOs semânticos claros para os modelos e agentes — protegendo o domínio de IA contra mudanças nos sistemas de registo.',
          ],
        },
      ],
      architecture: {
        description: [
          'Padrões de integração empresarial (Síncrono OBO e Assíncrono Event-Driven) ligando modelos e frameworks do Hub aos sistemas de registo corporativos.',
        ],
        components: [
          {
            name: 'Enterprise IdP (Entra ID / OIDC)',
            role: 'Autentica utilizadores e emite tokens OBO com escopos limitados.',
            details: 'Impede escalamento horizontal ou vertical de acesso via AI.',
          },
          {
            name: 'Integration & Anti-Corruption Layer',
            role: 'Adapta APIs ERP/CRM/ITSM para ferramentas tipadas com caching e rate limits.',
            details: 'Protege sistemas legados contra rajadas de chamadas geradas por agentes.',
          },
          {
            name: 'Event Backbone (Kafka / RabbitMQ)',
            role: 'Processamento reativo de eventos corporativos (documentos, tickets, emails).',
            details: 'Desacopla picos de volume do tempo de resposta das aplicações core.',
          },
        ],
      },
      usageExamples: [
        'Integrar um agente de triagem com ServiceNow/SAP usando eventos Kafka e execução de consultas em nome do operador via OAuth OBO.',
      ],
      codeExamples: [
        {
          title: 'Fluxo Corporativo Event-Driven com Idempotência & Dead-Letter Queue (Python)',
          language: 'python',
          explanation:
            'Consumidor de eventos empresariais que evita reprocessamento duplicado de faturas/tickets e encaminha falhas persistentes para DLQ após retries.',
          code: `def handle_corporate_event(event: dict, seen_ids: set, ai_pipeline, erp_client, dlq):
    event_id = event["event_id"]
    if event_id in seen_ids:
        return "SKIPPED_DUPLICATE"
    try:
        enrichment = ai_pipeline.classify_and_extract(event["payload"])
        erp_client.patch_record(
            record_id=event["record_id"],
            data=enrichment,
            idempotency_key=event_id,
        )
        seen_ids.add(event_id)
        return "PROCESSED"
    except Exception as exc:
        dlq.publish({"event": event, "error": str(exc)})
        return "SENT_TO_DLQ"`,
        },
        {
          title: 'Propagação de Contexto de Identidade & Escopo em Tool Corporativa (YAML/OpenAPI)',
          language: 'yaml',
          explanation:
            'Especificação de contrato entre equipa de AI Development e Sistemas Corporativos impondo token OBO e timeout estrito.',
          code: `paths:
  /v1/connectors/crm/account-summary:
    post:
      summary: Consulta segura de resumo CRM respeitando RBAC do utilizador
      security:
        - OAuth2OBO: [crm.accounts.read]
      x-hub-resilience:
        timeout_ms: 2500
        circuit_breaker_failure_rate: 0.30
        cache_ttl_sec: 120`,
        },
        {
          title: 'RFC Template de Co-Design Arquitetural (AI Development + AI Engineering)',
          language: 'text',
          explanation:
            'Documento curto que alinha cientistas de dados/ML e engenheiros full-stack antes de escrever código produtivo.',
          code: `# RFC-014: Arquitetura de Produto AI — Copiloto de Compras
1. Objetivo & Dono: AI Dev (Qualidade/Retrieval) + Hub Eng (API/UI/Serving/Sec)
2. Fluxo: BFF (OIDC OBO) -> Hub Router (Gemini Flash / Fallback vLLM) -> SAP Adapter (Read-Only)
3. NFRs: TTFT p95 <= 800ms | Availability 99.9% | Cost Ceiling <= 0.015 EUR/sessao
4. Critérios Aceitacao: Faithfulness >= 0.90 no Golden Dataset (150 casos) + Zero bypass RBAC.`,
        },
      ],
      advantages: [
        'Elimina o fosso ("handoff wall") entre modelos experimentais e sistemas empresariais auditáveis, seguros e estáveis.',
      ],
      limitations: [
        'Integrar sistemas corporativos com latência alta (> 3s) degrada gravemente o loop de raciocínio de agentes se não houver caching ou pré-agregação.',
      ],
      bestPractices: [
        'Aplicar sempre **Circuit Breakers** e **Rate Limiters** à entrada de sistemas corporativos legados para que um loop de agente nunca faça DoS ao ERP.',
        'Usar idempotency keys em toda integração de escrita acionada por pipelines de IA.',
      ],
      enterpriseUseCases: [
        'Automação inteligente de processos financeiros, atendimento omnicanal integrado ao CRM e análise assistida em ITSM.',
      ],
      relatedTechnologies: [
        { name: 'Apache Kafka / Temporal / OpenAPI / OAuth 2.0 OBO', relationship: 'Padrões fundamentais de integração resiliente corporativa.' },
      ],
      summary: [
        'Arquitetura colaborativa com AI Development aliada a camadas anti-corrupção, eventos assíncronos e propagação OBO garante integração segura na empresa.',
      ],
    },
    {
      id: 'mod20-cap06',
      number: '06',
      title: 'Soluções Escaláveis, Resilientes & Observáveis em Produção',
      subtitle: 'Circuit breakers, retries com jitter, token budgets contra Denial of Wallet, OpenTelemetry GenAI traces e métricas p95/custo.',
      definition: [
        'Modelos de IA têm modos de falha únicos: latências variáveis de segundos, throttling súbito por tokens por minuto (TPM), respostas parcialmente degradadas e custos que podem escalar exponencialmente sob uso abusivo. Construir soluções **escaláveis, resilientes e observáveis** significa proteger o sistema em cascata enquanto se expõe visibilidade total de cada passo executado.',
      ],
      theory: [
        'A observabilidade tradicional (CPU, RAM, HTTP 200) é cega para IA: uma API pode devolver `HTTP 200 OK` e estar a produzir alucinações, latência TTFT de 12 segundos ou a gastar 10x o orçamento previsto. A instrumentação moderna adota **OpenTelemetry (GenAI Semantic Conventions)** registando spans separados para *Embedding*, *Vector Retrieval*, *Guardrail*, *LLM Inference* (com `gen_ai.usage.input_tokens`, `output_tokens`, `model`, `finish_reason`) e *Tool Execution*.',
      ],
      technicalDetails: [
        {
          id: 'mod20-cap06-sub01',
          title: 'Resiliência: Timeouts em Camada, Retries com Jitter & Circuit Breaker',
          content: [
            'Configurar **timeouts independentes** para conexão, Time-to-First-Token (TTFT) e conclusão total.',
            'Retries aplicam *Exponential Backoff + Full Jitter* apenas em erros transitórios (429/502/503), respeitando o header `Retry-After`. Se um modelo excede 50% de erros em 30s, o **Circuit Breaker** abre em < 1 ms desviando para o fallback.',
          ],
        },
        {
          id: 'mod20-cap06-sub02',
          title: 'Escalabilidade & Controlo Financeiro (Token Budgets & Rate Limiting)',
          content: [
            'Implementar rate limiting duplo: **RPM (Requests/min)** e **TPM (Tokens/min)** por utilizador e por tenant em Redis.',
            'Quotas diárias/mensais (*Token Budgets*) e truncagem inteligente de contexto previnem ataques de **Denial of Wallet (DoW)** e bugs recursivos.',
          ],
        },
        {
          id: 'mod20-cap06-sub03',
          title: 'Graceful Degradation (Degradação Elegante)',
          content: [
            'Se todos os LLMs estiverem indisponíveis ou em throttling severo, o produto não deve apresentar erro genérico 500: devolve diretamente os documentos relevantes da pesquisa híbrida (*Search Fallback*) ou uma resposta em cache/template com aviso claro ao utilizador.',
          ],
        },
        {
          id: 'mod20-cap06-sub04',
          title: 'Observabilidade OpenTelemetry GenAI, Custo por Produto & Drift',
          content: [
            'Correlacionar cada `trace_id` com custo calculado em tempo real, TTFT, tokens por segundo, taxa de fallback, ativações de guardrails e feedback explícito do utilizador (👍/👎) em dashboards Grafana / Langfuse / Phoenix.',
          ],
        },
      ],
      architecture: {
        description: [
          'Malha de resiliência e telemetria OpenTelemetry envolvendo chamadas LLM, budgets por tenant e degradação graciosa.',
        ],
        components: [
          {
            name: 'Token Rate Limiter & Cost Guard',
            role: 'Garante quotas RPM/TPM em Redis e bloqueia contextos descontrolados.',
            details: 'Protege contra Denial of Wallet e protege limites partilhados da conta cloud.',
          },
          {
            name: 'Resilience Middleware (CB + Retry + Fallback)',
            role: 'Isola falhas de providers com fail-fast, jitter e comutação para modelo reserva.',
            details: 'Mantém SLA aplicacional mesmo durante incidentes num fornecedor externo.',
          },
          {
            name: 'OTel Collector + AI Telemetry Store',
            role: 'Recolhe spans estruturados, custos, latência TTFT e sinais de qualidade.',
            details: 'Permite root-cause analysis imediato de lentidão ou degradação semântica.',
          },
        ],
      },
      usageExamples: [
        'Detetar em minutos que uma alteração de chunking duplicou os tokens de entrada e degradou o TTFT p95 de 600ms para 2.4s.',
      ],
      codeExamples: [
        {
          title: 'Instrumentação OpenTelemetry GenAI & Cálculo de Custo por Span (Python)',
          language: 'python',
          explanation:
            'Decorator/contexto padrão do Hub que regista métricas normalizadas OTel (modelo, tokens, latência e custo USD/EUR) em cada invocação.',
          code: `import time

PRICE_PER_1M = {
    "gemini-2.5-flash": {"in": 0.15, "out": 0.60},
    "gpt-4o": {"in": 2.50, "out": 10.00},
}

def record_llm_telemetry(model: str, in_tokens: int, out_tokens: int, started_at: float, tenant_id: str) -> dict:
    latency_ms = round((time.perf_counter() - started_at) * 1000, 1)
    prices = PRICE_PER_1M[model]
    cost = (in_tokens * prices["in"] + out_tokens * prices["out"]) / 1_000_000
    return {
        "span": "gen_ai.client.operation",
        "gen_ai.request.model": model,
        "gen_ai.usage.input_tokens": in_tokens,
        "gen_ai.usage.output_tokens": out_tokens,
        "hub.tenant_id": tenant_id,
        "latency_ms": latency_ms,
        "estimated_cost_usd": round(cost, 6),
    }`,
        },
        {
          title: 'Circuit Breaker Simples com Estados CLOSED / OPEN / HALF-OPEN (Python)',
          language: 'python',
          explanation:
            'Protege produtos de AI contra timeouts em cascata abrindo temporariamente após falhas consecutivas e encaminhando para fallback.',
          code: `class ProviderCircuitBreaker:
    def __init__(self, failure_threshold: int = 3):
        self.failures = 0
        self.threshold = failure_threshold
        self.state = "CLOSED"

    def call(self, primary_fn, fallback_fn):
        if self.state == "OPEN":
            return fallback_fn()
        try:
            res = primary_fn()
            self.failures = 0
            return res
        except Exception:
            self.failures += 1
            if self.failures >= self.threshold:
                self.state = "OPEN"
            return fallback_fn()`,
        },
        {
          title: 'Alertas PromQL para Degradação de Latência TTFT e Explosão de Custo (PromQL)',
          language: 'promql',
          explanation:
            'Regras de alerta operacional disparando quando o p95 de Time-to-First-Token excede 1.5s ou o gasto horário ultrapassa o limiar definido.',
          code: `# Alerta 1: TTFT p95 acima de 1.5 segundos durante 10 minutos
histogram_quantile(0.95, sum(rate(hub_llm_ttft_seconds_bucket[5m])) by (le, model)) > 1.5

# Alerta 2: Taxa horaria de custo LLM acima do orcamento por produto
sum(increase(hub_llm_cost_usd_total[1h])) by (product_id) > 25`,
        },
      ],
      comparisonTable: {
        title: 'Métricas Core de Observabilidade & Resiliência AI',
        headers: ['Indicador', 'Tipo', 'Alvo Recomendado', 'Sinal de Alerta'],
        rows: [
          ['TTFT (Time To First Token)', 'UX / Latência', '< 600–900 ms (streaming)', 'Degradação > 1.5s aciona fallback de modelo/região'],
          ['Token Budget Burn Rate', 'FinOps / Segurança', 'Previsível por tenant', 'Pico > 3x média horária indica loop ou Denial of Wallet'],
          ['Fallback Activation %', 'Resiliência', '< 1% em regime normal', 'Acima de 5% indica instabilidade no provider primário'],
          ['Guardrail Trigger Rate', 'Segurança / Qualidade', 'Monitorizado por regra', 'Subida súbita aponta tentativa de injection ou drift'],
        ],
      },
      advantages: [
        'Transforma aplicações baseadas em LLMs em serviços corporativos previsíveis com SLOs medidos e proteção financeira automática.',
      ],
      limitations: [
        'Registar prompts e respostas completos em traces exige mascaramento rigoroso de PII/segredos antes de gravar no coletor OTel.',
      ],
      bestPractices: [
        'Redigir sempre dados pessoais (PII) e credenciais antes de persistir payloads em plataformas externas de tracing.',
        'Separar limites (rate limits e budgets) entre tráfego interativo de utilizadores e jobs batch em segundo plano.',
      ],
      enterpriseUseCases: [
        'Operação 24/7 de múltiplos produtos AI críticos com dashboards unificados de SLO e chargeback/showback por área de negócio.',
      ],
      relatedTechnologies: [
        { name: 'OpenTelemetry GenAI / Langfuse / Arize Phoenix / Prometheus', relationship: 'Stack padrão de observabilidade para sistemas LLM e agentes.' },
      ],
      summary: [
        'Escalabilidade, resiliência (circuit breakers, budgets, graceful degradation) e observabilidade OTel são pré-requisitos inegociáveis para AI em produção.',
      ],
    },
    {
      id: 'mod20-cap07',
      number: '07',
      title: 'Excelência de Engenharia, Testes Automatizados, Segurança & Evolução do Hub',
      subtitle: 'Software Engineering aplicado a AI, testes determinísticos + Eval Gates em CI/CD, segurança OWASP LLM e governação InnerSource.',
      definition: [
        'Tratar desenvolvimento de IA com rigor de Engenharia de Software significa aplicar arquitetura limpa (Hexagonal/Ports & Adapters), tipagem estrita, testes automatizados em múltiplos níveis (unitários rápidos com mocks determinísticos + regressão de avaliação em CI), segurança em camadas e governação estruturada para fazer evoluir continuamente as frameworks internas do Hub sem partir os produtos que delas dependem.',
      ],
      theory: [
        'Um erro frequente é não escrever testes porque "a resposta do LLM varia". Pelo contrário: 85% do código de um AI Product (parsing, chunking, controlo ACL, máquinas de estado, circuit breakers, formatação SSE, guardrails) é **100% determinístico** e deve ter cobertura unitária clássica com zero chamadas externas em CI; os restantes 15% não-determinísticos são validados por **Eval Regression Gates** controlados sobre datasets fixos.',
      ],
      technicalDetails: [
        {
          id: 'mod20-cap07-sub01',
          title: 'Arquitetura Limpa & 12-Factor AI Apps',
          content: [
            'Isolar lógica de domínio atrás de *Ports* (`RetrieverPort`, `ModelPort`, `GuardrailPort`) permite testar regras de negócio instantaneamente em memória e evoluir frameworks internas sem acoplamento ao framework web ou provider.',
          ],
        },
        {
          id: 'mod20-cap07-sub02',
          title: 'Pirâmide de Testes em AI: Unitários Determinísticos, Replay/VCR & Eval Gates',
          content: [
            '**Camada 1 (Unit & Contract Tests < 5s)**: correm em cada commit usando *FakeModelProvider* ou gravações VCR deterministicas.',
            '**Camada 2 (Integration Tests)**: Testcontainers com PostgreSQL+pgvector real testando queries ACL e chunking.',
            '**Camada 3 (AI Eval Regression Gate)**: corre antes do merge/release medindo delta de qualidade (ex.: não permitir queda > 2% em Faithfulness ou JSON accuracy).',
          ],
        },
        {
          id: 'mod20-cap07-sub03',
          title: 'Segurança Aplicada no Hub: Guardrails, Redação PII & Red Teaming CI',
          content: [
            'Integrar automaticamente no pipeline do Hub deteção de Prompt Injection (direto/indireto), sanitização de output Markdown/HTML, redação automática de NIF/IBAN/tokens nos logs e varrimento contínuo contra regressões de segurança.',
          ],
        },
        {
          id: 'mod20-cap07-sub04',
          title: 'Evolução Contínua das Frameworks do Hub (InnerSource, RFCs & SemVer)',
          content: [
            'As frameworks do Hub evoluem via modelo **InnerSource**: qualquer equipa de produto pode abrir RFCs e Pull Requests para o Core; breaking changes seguem ciclo claro (*Deprecated warning -> Migration Guide / Codemod -> Removal* na próxima major release) acompanhados de documentação viva e exemplos executáveis.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo completo de Excelência de Engenharia e AI-First Engineering ligando desenvolvimento assistido por IA, testes determinísticos, Eval Gates e evolução contínua do Hub.',
        ],
        diagramId: 'ai-first-engineering-loop',
        components: [
          {
            name: 'Pirâmide de Testes Híbrida',
            role: 'Une testes unitários rápidos (< 5s), Testcontainers pgvector e Eval Gates.',
            details: 'Impede bugs de lógica e regressões semânticas antes da produção.',
          },
          {
            name: 'Security & Compliance Gate',
            role: 'Verificação automática de PII, secrets, SAST e red teaming prompt injection.',
            details: 'Segurança incorporada na framework e transparente para as equipas.',
          },
          {
            name: 'Hub Governance & InnerSource',
            role: 'RFCs leves, SemVer rigoroso, changelogs e guias de migração automatizados.',
            details: 'Mantém evolução rápida sem quebrar consumidores internos.',
          },
        ],
      },
      usageExamples: [
        'Bloquear automaticamente um Pull Request que otimizou um prompt para reduzir tokens mas baixou a taxa de citações válidas de 94% para 78%.',
      ],
      codeExamples: [
        {
          title: 'Teste Unitário Determinístico com Fake Provider (Pytest / Python)',
          language: 'python',
          explanation:
            'Testa o fluxo completo de orquestração, validação Pydantic e cálculo de fallback em milissegundos sem depender de rede nem gastar tokens.',
          code: `class FakeProvider:
    def __init__(self, payload: str):
        self.payload = payload

    def invoke_json(self, **kwargs) -> str:
        return self.payload

def test_classifier_rejects_invalid_schema_and_accepts_valid():
    ok_json = '{"category": "security", "priority": "P1", "summary": "Phishing report", "confidence": 0.96}'
    client = HubModelClient(FakeProvider(ok_json))
    res = client.generate_structured("support.ticket.classifier", {}, TicketClassification, "corp-pt")
    assert res.category == "security"
    assert res.priority == "P1"`,
        },
        {
          title: 'CI Eval Gate Bloqueando Regressão de Qualidade & Segurança (YAML)',
          language: 'yaml',
          explanation:
            'Pipeline GitHub Actions executando testes determinísticos + suite de avaliação mínima obrigatória em PRs de prompts ou frameworks.',
          code: `name: Hub Engineering & Eval Quality Gate
on: [pull_request]
jobs:
  unit-and-security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pytest tests/unit --cov=hub_sdk --cov-fail-under=85
      - run: ruff check . && mypy src/
  ai-eval-gate:
    needs: unit-and-security
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: python scripts/run_eval_gate.py --dataset tests/golden_v3.json --min-pass-rate 0.90`,
        },
        {
          title: 'Política de Depreciação Segura nas Frameworks do Hub (Python)',
          language: 'python',
          explanation:
            'Aviso estruturado emitido com antecedência quando uma API interna do Hub vai ser substituída numa versão major futura.',
          code: `import warnings

def legacy_embed_call(text: str):
    warnings.warn(
        "legacy_embed_call() sera removida na v3.0.0 do Hub SDK; migre para hub.embeddings.create(model='bge-m3').",
        DeprecationWarning,
        stacklevel=2,
    )
    return {"deprecated": True, "text_len": len(text)}`,
        },
      ],
      advantages: [
        'Assegura software sustentável a longo prazo onde equipas confiam nos deploys contínuos mesmo alterando prompts e modelos frequentemente.',
      ],
      limitations: [
        'Testes de avaliação com modelos reais em CI introduzem custo e latência (2–5 min); devem correr seletivamente quando código de IA/prompts muda.',
      ],
      bestPractices: [
        'Separar testes determinísticos obrigatórios a cada commit dos Eval Gates pagos executados em alterações de prompts, retrieval ou router.',
        'Tratar qualquer vulnerabilidade ou falha de segurança descoberta num produto como melhoria imediata no guardrail partilhado do Hub.',
      ],
      enterpriseUseCases: [
        'Equipas de plataforma que mantêm SDKs internos usados por dezenas de engenheiros em múltiplos produtos simultâneos.',
      ],
      relatedTechnologies: [
        { name: 'Pytest / Ruff / Mypy / Testcontainers / Promptfoo', relationship: 'Ferramental base para excelência de engenharia em Python/AI.' },
      ],
      summary: [
        'Excelência de engenharia em AI combina arquitetura limpa, testes determinísticos rigorosos, Eval Gates no CI, segurança por omissão e evolução SemVer disciplinada.',
      ],
    },
    {
      id: 'mod20-cap08',
      number: '08',
      title: 'AI-First Engineering: Produtividade, Automação & Replicabilidade',
      subtitle: 'AI-assisted development disciplinado (AGENTS.md, Spec-Driven Dev), Golden Paths, templates end-to-end e cultura de eficiência.',
      definition: [
        '**AI-First Engineering** vai muito além de usar autocompletar no IDE: consiste em redesenhar sistematicamente o ciclo de desenvolvimento da equipa — combinando **AI-assisted development**, **especificações estruturadas**, **templates reutilizáveis (Golden Paths)** e **automação contínua** — para multiplicar a produtividade mantendo a barra de arquitetura, segurança e replicabilidade cada vez mais alta.',
      ],
      theory: [
        'Dar coding agents a uma equipa sem padrões gera código duplicado e dívida técnica 5x mais depressa (*AI-slop*). O segredo de equipas AI-First de alta performance é inverter o fluxo: codificar **regras explícitas de arquitetura, convenções e exemplos canónicos** (`AGENTS.md`, `CLAUDE.md`, linters estritos, templates de projeto Hub) para que tanto humanos como agentes gerem código 100% alinhado com as frameworks internas.',
        'Ao mesmo tempo, cada solução bem-sucedida é imediatamente empacotada como **Golden Path / Blueprint replicável** (scaffolding CLI + infra + CI + observabilidade já ligados), transformando trabalho repetitivo em um comando de 30 segundos.',
      ],
      technicalDetails: [
        {
          id: 'mod20-cap08-sub01',
          title: 'Spec-Driven Development & Context Engineering para Coding Agents',
          content: [
            'Antes de gerar código, escreve-se uma especificação concisa (contratos API, modelo de dados, critérios de aceitação e casos extremos).',
            'Ficheiros `AGENTS.md` na raiz de cada repositório instruem os agentes sobre qual o SDK interno usar (em vez de inventar clientes novos), padrões de testes, regras de segurança e comandos exatos de validação.',
          ],
        },
        {
          id: 'mod20-cap08-sub02',
          title: 'Golden Paths & Templates Replicáveis End-to-End',
          content: [
            'Com `copier` / `cookiecutter` / CLI do Hub (`hub new ai-service`), qualquer engenheiro cria em minutos um repositório completo já com: FastAPI + Hub SDK + streaming SSE + OpenTelemetry + Dockerfile hardened + GitHub Actions CI + Eval Gate base.',
            'Reduz drasticamente o tempo de arranque e garante uniformidade operacional entre produtos.',
          ],
        },
        {
          id: 'mod20-cap08-sub03',
          title: 'Automação Inteligente do Ciclo SDLC (PRs, Testes, Migrações & Docs)',
          content: [
            'Aplicar agentes e workflows automáticos em tarefas de alto retorno: geração de testes de unidade/contrato para código legado, pré-revisão automática de Pull Requests validando arquitetura/segurança/anti-duplicação, atualização automática de changelogs e criação de codemods para migrar consumidores quando o Hub lança nova major.',
          ],
        },
        {
          id: 'mod20-cap08-sub04',
          title: 'Cultura Orientada a Métricas: Reutilização, DORA & Eficiência Real',
          content: [
            'Produtividade AI-First não se mede por "linhas de código geradas" (métrica tóxica), mas por: **Lead Time for Changes** (DORA), **Deployment Frequency**, **Change Failure Rate**, **Taxa de Reutilização dos Componentes Hub** e redução de código duplicado entre equipas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo cultural e técnico AI-First onde especificações claras, regras AGENTS.md, Golden Paths e automação SDLC maximizam replicabilidade.',
        ],
        components: [
          {
            name: 'AGENTS.md & Architectural Guardrails',
            role: 'Contexto vivo que orienta coding agents e revisores sobre padrões do Hub.',
            details: 'Evita geração de código fora das frameworks aprovadas.',
          },
          {
            name: 'Golden Path Templates (Scaffolding CLI)',
            role: 'Cria projetos end-to-end completos já instrumentados em < 1 minuto.',
            details: 'Garante replicabilidade imediata entre equipas e produtos.',
          },
          {
            name: 'AI-Assisted SDLC & DORA Telemetry',
            role: 'Automação de testes/reviews e medição objetiva de velocidade vs. estabilidade.',
            details: 'Comprova impacto real eliminando gargalos de engenharia.',
          },
        ],
      },
      usageExamples: [
        'Criar um novo microserviço AI a partir do Golden Path do Hub e usar spec-driven + coding agent com AGENTS.md para gerar endpoints, testes e evals conformes em horas.',
      ],
      codeExamples: [
        {
          title: 'Ficheiro AGENTS.md Padrão para Repositórios AI-First do Hub (Markdown)',
          language: 'text',
          explanation:
            'Instruções estruturadas lidas automaticamente por coding agents garantindo que todo código gerado reutiliza as frameworks internas e passa nos gates.',
          code: `# AGENTS.md — Padroes de Engenharia Hub AI
## Frameworks Obrigatorias
- NUNCA importar openai/anthropic diretamente; usar sempre \`hub_ai_sdk.HubModelClient\`.
- Todos os prompts residem em \`prompts/*.yaml\` com versao SemVer.
- Endpoints de streaming devem emitir SSE usando \`hub_ai_sdk.sse\`.

## Validacao Antes de Finalizar Tarefa
1. Correr \`pytest tests/unit\` (0 chamadas externas permitidas).
2. Correr \`ruff check . && mypy src/\`.
3. Adicionar caso no \`tests/golden_dataset.json\` para qualquer novo fluxo de prompt.`,
        },
        {
          title: 'Template Copier / Golden Path para Novo Produto AI Replicável (YAML)',
          language: 'yaml',
          explanation:
            'Perguntas declarativas que geram um repositório Full Stack + Hub SDK + Eval Gate pronto para produção.',
          code: `project_name:
  type: str
  help: Nome do novo AI Product (ex. legal-contract-copilot)
include_frontend_streaming:
  type: bool
  default: true
  help: Incluir shell React + TypeScript com SSE Streaming e UI de Citacoes?
rag_backend:
  type: str
  choices: [pgvector-hybrid, none]
  default: pgvector-hybrid
enable_eval_ci_gate:
  type: bool
  default: true`,
        },
        {
          title: 'Verificador Automático de Reutilização & Saúde AI-First (Python)',
          language: 'python',
          explanation:
            'Script de auditoria técnica que mede adoção das frameworks internas do Hub e sinaliza anti-padrões (imports diretos de providers fora do SDK).',
          code: `FORBIDDEN_DIRECT_IMPORTS = ("import openai", "from anthropic import", "import google.generativeai")

def audit_repo_compliance(files: dict[str, str]) -> dict:
    violations = []
    uses_hub_sdk = False
    for path, content in files.items():
        if "hub_ai_sdk" in content:
            uses_hub_sdk = True
        for bad in FORBIDDEN_DIRECT_IMPORTS:
            if bad in content:
                violations.append(f"{path}: import direto proibido ({bad})")
    return {"uses_hub_sdk": uses_hub_sdk, "violations": violations, "compliant": uses_hub_sdk and not violations}`,
        },
      ],
      comparisonTable: {
        title: 'Uso Ad-Hoc de IA no Código vs. AI-First Engineering Estruturado',
        headers: ['Prática', 'Uso Ad-Hoc ("Vibe Coding")', 'AI-First Engineering (Hub)'],
        rows: [
          ['Regras & Contexto', 'Cada dev pede algo diferente ao chat', '`AGENTS.md`, specs e exemplos canónicos no repo'],
          ['Reutilização', 'IA gera código boilerplate novo em cada app', 'IA instancia componentes do Hub SDK e Golden Paths'],
          ['Qualidade & Revisão', 'PRs gigantes com bugs subtis e mocks fracos', 'PRs pequenos validados por mypy, pytest e Eval Gate'],
          ['Métrica de Sucesso', 'Velocidade aparente inicial, manutenção caótica', 'Lead Time baixo + Change Failure Rate < 5% + alta adoção Hub'],
        ],
      },
      advantages: [
        'Combina a velocidade multiplicada da engenharia assistida por IA com consistência arquitetural, alta reutilização e baixíssima taxa de defeitos.',
      ],
      limitations: [
        'Exige investimento consciente em curadoria de `AGENTS.md`, manutenção de templates Golden Path e revisão crítica humana em decisões de arquitetura e segurança.',
      ],
      bestPractices: [
        'Tratar `AGENTS.md` e templates Golden Path como código vivo: sempre que um PR receber comentário repetido de revisão, adicionar a regra ao `AGENTS.md` ou ao linter.',
        'Realizar sessões internas regulares de demonstração (*AI-First Engineering Guild*) partilhando workflows que cortaram horas de trabalho repetitivo.',
      ],
      enterpriseUseCases: [
        'Centros de Excelência / AI Hubs que escalam a entrega de produtos de IA por toda a organização mantendo equipas enxutas de altíssimo impacto.',
      ],
      relatedTechnologies: [
        { name: 'Copier / Cookiecutter / GitHub Copilot / Cursor / Claude Code / Agents Specs', relationship: 'Ecossistema prático para scaffolding e engenharia assistida por IA.' },
      ],
      summary: [
        'AI-First Engineering transforma automação, templates Golden Path e desenvolvimento assistido por IA numa vantagem cultural mensurável de velocidade e replicabilidade.',
      ],
    },
  ],
};
