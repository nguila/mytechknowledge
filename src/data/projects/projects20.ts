import { ModuleProject } from '../../types/knowledge';

export const projects20: Record<string, ModuleProject[]> = {
  'ai-products-engineering-hub': [
    {
      id: 'm20-proj-iniciante',
      level: 'Iniciante',
      title: 'Hub Core AI SDK & Prompt Registry Versionado com Testes Determinísticos',
      estimatedTime: '4–6 horas',
      problemStatement:
        'Eliminar chamadas dispersas e prompts hardcoded construindo um pacote Python reutilizável (`hub-ai-sdk`) com cliente unificado de modelos, Prompt Registry em YAML (SemVer), validação estrita Pydantic e suite de testes determinísticos com FakeProvider.',
      architectureFlow: [
        'Criar pacote estruturado com `ModelPort` (abstração), `OpenAIAdapter`/`GeminiAdapter` e `PromptRegistry` em YAML.',
        'Implementar método `generate_structured(prompt_id, vars, schema)` garantindo JSON Schema válido.',
        'Escrever testes Pytest com `FakeModelProvider` atingindo > 90% de cobertura em < 2 segundos offline.',
      ],
      techStack: ['Python 3.11+', 'Pydantic v2', 'PyYAML', 'Pytest + Ruff + Mypy'],
      deliverables: [
        'Pacote instalável `hub_ai_sdk` com documentação e 3 templates versionados.',
        'Pipeline CI executando linting, type checking e unit tests sem chaves de API.',
      ],
      starterBlueprint: {
        title: 'hub_ai_sdk/client.py — Contrato Unificado + Prompt Registry',
        language: 'python',
        code: `from typing import Protocol, Type, TypeVar
from pydantic import BaseModel

T = TypeVar("T", bound=BaseModel)

class ModelPort(Protocol):
    def complete_json(self, prompt: str, schema: dict) -> str: ...

class HubClient:
    def __init__(self, adapter: ModelPort, registry: dict):
        self.adapter = adapter
        self.registry = registry

    def run_structured(self, prompt_key: str, variables: dict, schema: Type[T]) -> T:
        rendered = self.registry[prompt_key].format(**variables)
        raw = self.adapter.complete_json(rendered, schema.model_json_schema())
        return schema.model_validate_json(raw)`,
        explanation:
          'Permite trocar providers e testar toda a lógica de produto sem dependência de APIs externas.',
      },
      bonusChallenge:
        'Adicionar suporte a OpenTelemetry spans registando automaticamente `prompt_id`, versão, latência e estimativa de custo.',
    },
    {
      id: 'm20-proj-intermedio',
      level: 'Intermédio',
      title: 'Produto Full Stack End-to-End com Streaming SSE, Hybrid Search (pgvector) & Eval Gate CI',
      estimatedTime: '10–14 horas',
      problemStatement:
        'Construir um assistente corporativo de pesquisa documental de ponta a ponta: frontend React/TypeScript com streaming SSE e citações clicáveis, BFF FastAPI com autenticação/ACL por tenant, PostgreSQL+pgvector Hybrid Search e Eval Regression Gate automático no CI.',
      architectureFlow: [
        'Subir PostgreSQL com extensão `pgvector` via Docker Compose criando índice vetorial HNSW + índice GIN `tsvector`.',
        'Construir BFF FastAPI expondo `POST /api/chat/stream` com SSE (`status`, `citations`, `token`, `done`) respeitando `allowed_roles`.',
        'Criar UI React com `AbortController` (botão Parar), visualização lateral de citações e widget 👍/👎 ligado ao `trace_id` + Eval Gate em CI.',
      ],
      techStack: ['React + TypeScript', 'FastAPI (SSE)', 'PostgreSQL + pgvector', 'Promptfoo / Ragas'],
      deliverables: [
        'Aplicação Full Stack funcional demonstrando cancelamento limpo de stream e filtragem estrita por tenant/ACL.',
        'Golden Dataset com 25+ perguntas garantindo Precision/Faithfulness mínima antes de cada release.',
      ],
      starterBlueprint: {
        title: 'docker-compose.yml — PostgreSQL pgvector + Redis Cache',
        language: 'yaml',
        code: `services:
  postgres:
    image: pgvector/pgvector:pg17
    environment:
      POSTGRES_DB: hub_ai_product
      POSTGRES_USER: hub
      POSTGRES_PASSWORD: hub_dev_password
    ports: ["5432:5432"]
  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]`,
        explanation:
          'Infraestrutura local leve para persistência híbrida (relacional + vetorial) e rate limiting/caching.',
      },
      bonusChallenge:
        'Integrar Semantic Caching em Redis reduzindo latência TTFT de perguntas repetidas para < 35 ms.',
    },
    {
      id: 'm20-proj-avancado',
      level: 'Avançado',
      title: 'Golden Path AI Platform do Hub: Router Multi-Modelo, Agent Framework HITL, OTel & AGENTS.md',
      estimatedTime: '16–22 horas',
      problemStatement:
        'Projetar uma plataforma completa e replicável para múltiplos AI Products: AI Gateway com routing por complexidade/circuit breaker/token budget, framework de agentes com estado persistente e Human-in-the-Loop ligada a sistemas corporativos simulados (ERP/ITSM), observabilidade OTel e template Golden Path (`copier`) com `AGENTS.md` AI-First.',
      architectureFlow: [
        'Implementar AI Serving Gateway com routing `low/high`, Circuit Breaker, Token Budget por tenant em Redis e fallback local vLLM/Ollama.',
        'Construir Agent Runtime com grafo de estados checkpointed em PostgreSQL e pausa HITL antes de mutações no conector ERP.',
        'Instrumentar OpenTelemetry (TTFT, tokens, custo) para Grafana/Phoenix e empacotar o repositório como Golden Path `copier` com `AGENTS.md` e auditoria automática.',
      ],
      techStack: ['FastAPI / LangGraph-style Engine', 'LiteLLM / Ollama / vLLM', 'OpenTelemetry + Prometheus', 'Copier + AGENTS.md'],
      deliverables: [
        'Gateway + Agent Platform testados sob falha simulada de provider (comprovando failover automático e proteção contra Denial of Wallet).',
        'Template Golden Path capaz de gerar um novo produto AI completo, observável e compatível com AI-assisted coding em < 60 segundos.',
      ],
      starterBlueprint: {
        title: 'telemetry_budget_middleware.py — Token Budget Guard + Span OTel',
        language: 'python',
        code: `def enforce_tenant_budget(tenant_id: str, used_tokens: int, limit: int, estimated_tokens: int) -> None:
    if used_tokens + estimated_tokens > limit:
        raise PermissionError(
            f"Token budget excedido para tenant={tenant_id}: {used_tokens}/{limit}"
        )`,
        explanation:
          'Garante previsibilidade financeira e proteção multi-tenant centralizada na camada de plataforma do Hub.',
      },
      bonusChallenge:
        'Implementar um workflow CI AI-First que verifica automaticamente se novos PRs seguem o `AGENTS.md` (sem imports diretos de providers nem falta de testes).',
    },
  ],
};
