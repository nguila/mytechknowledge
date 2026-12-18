import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuide20: Record<string, ModuleSetupGuide> = {
  'ai-products-engineering-hub': {
    title: 'Laboratório Prático: AI Product Hub SDK, Golden Path, Eval Gate & Observabilidade Local',
    summary:
      'Configure um projeto Full Stack baseado num Golden Path reutilizável com FastAPI + Pydantic + OpenTelemetry + Promptfoo Eval Gate, e execute localmente 3 laboratórios em Python puro para validar Router com Circuit Breaker, State Graph de Agente com HITL e Eval Regression + Auditoria AI-First.',
    overviewExplanation:
      'A excelência de engenharia em AI começa no ambiente local: contratos tipados, testes determinísticos instantâneos, gateways de avaliação contínua e observabilidade estruturada antes do deploy.',
    applications: [
      'Python 3.11+ (FastAPI / Pydantic / OpenTelemetry)',
      'Node.js 20+ (Promptfoo Eval Gate & Frontend React)',
      'Python 3 Stdlib (3 Laboratórios Locais Offline)',
    ],
    environmentNotes:
      'Os passos 1–3 mostram o setup padrão de um serviço do Hub. Os 3 laboratórios práticos em `localExamples` correm 100% offline apenas com Python 3.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Stack Base AI Engineering Hub',
        title: 'Criar ambiente isolado com FastAPI, Pydantic, OTel e Promptfoo',
        whatIsIt:
          'Dependências centrais usadas na construção de frameworks internas, APIs SSE e gates automatizados de avaliação.',
        description:
          'Inicializa um ambiente Python para backend/framework e instala a CLI do Promptfoo para avaliação de regressão.',
        prerequisites: ['Python 3.11+ e Node.js 20+ instalados.'],
        code: {
          title: 'Setup Ambiente SDK + Eval CLI (Bash)',
          language: 'bash',
          code: `python3 -m venv .venv-hub
source .venv-hub/bin/activate
pip install --upgrade pip
pip install fastapi uvicorn pydantic opentelemetry-api opentelemetry-sdk pytest ruff mypy
npx promptfoo@latest --version`,
          explanation:
            'Prepara validação estática (ruff/mypy), testes (pytest), traces OTel e Eval Gate CLI.',
        },
        howToRun: ['Execute os comandos na raiz do projeto.'],
        expectedOutput: `Successfully installed fastapi uvicorn pydantic opentelemetry-api opentelemetry-sdk pytest ruff mypy
0.x.x`,
        verificationCriteria: [
          '`pytest --version` e `npx promptfoo --version` respondem sem erros.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'AGENTS.md + Golden Path Prompts & Eval Config',
        title: 'Definir regras AI-First (`AGENTS.md`) e configuração do Eval Gate',
        whatIsIt:
          'Artefactos de padronização que orientam tanto programadores como coding agents e validam prompts em CI.',
        description:
          'Cria `AGENTS.md` com as regras arquiteturais do Hub e um `promptfooconfig.yaml` com casos de teste.',
        code: {
          title: 'Criar AGENTS.md e promptfooconfig.yaml (Bash)',
          language: 'bash',
          code: `cat <<'EOF' > AGENTS.md
# Regras Hub AI Engineering
- Usar sempre \`hub_ai_sdk\` para chamadas LLM (proibido importar SDKs diretos nos servicos).
- Todo o endpoint de resposta longa deve usar streaming SSE com \`trace_id\`.
- Executar \`pytest && ruff check .\` antes de finalizar qualquer tarefa.
EOF

cat <<'EOF' > promptfooconfig.yaml
prompts:
  - "Classifica este pedido em JSON {category, priority}: {{ticket}}"
tests:
  - vars: { ticket: "Utilizador reporta email suspeito com link de login falso" }
    assert:
      - type: is-json
      - type: icontains
        value: "security"
EOF`,
          explanation:
            'Define simultaneamente governação para AI-assisted coding e avaliação automática.',
        },
        howToRun: ['Execute o script para gerar ambos os ficheiros na raiz do repositório.'],
        expectedOutput: `Ficheiros AGENTS.md e promptfooconfig.yaml criados.`,
        verificationCriteria: ['Ambos os ficheiros existem e contêm as regras e asserções esperadas.'],
      },
      {
        phase: 'Testar',
        appName: 'Quality Gate Local + Testes Determinísticos',
        title: 'Executar linting, type-check, testes unitários e dry-run de avaliação',
        whatIsIt:
          'Sequência obrigatória executada antes de abrir Pull Request em repositórios de excelência de engenharia.',
        description:
          'Valida qualidade de código, tipagem estrita e estrutura da suite de avaliação.',
        code: {
          title: 'Rodar Quality Gate Completo (Bash)',
          language: 'bash',
          code: `ruff check .
mypy .
pytest -q
npx promptfoo@latest validate -c promptfooconfig.yaml`,
          explanation:
            'Apanha desvios de contrato, erros de tipos e problemas na especificação de evals antes do CI.',
        },
        howToRun: ['Execute dentro do ambiente `.venv-hub`.'],
        expectedOutput: `All checks passed!
Success: no issues found
Configuration is valid`,
        verificationCriteria: ['Todos os comandos terminam com código de saída 0.'],
      },
    ],
    localExamples: [
      {
        id: 'mod20-local-router-cb',
        title: 'AI Inference Router com Tiering Custo-Complexidade, Circuit Breaker & OTel Span',
        difficulty: 'Iniciante',
        estimatedTime: '15 min',
        whatIsIt:
          'Simulador da camada core de serving do Hub: escolhe modelo por complexidade, abre Circuit Breaker após falhas consecutivas e calcula custo exato em USD.',
        requirements: 'Python 3.10+ (apenas biblioteca padrão).',
        code: {
          title: 'hub_router_cb.py',
          language: 'python',
          code: `PRICES = {
    "fast-flash": {"in": 0.15, "out": 0.60},
    "local-vllm-70b": {"in": 0.05, "out": 0.10},
    "frontier-pro": {"in": 2.50, "out": 10.00},
}

class Router:
    def __init__(self, fail_limit: int = 2):
        self.failures = {}
        self.fail_limit = fail_limit

    def dispatch(self, req_id: str, complexity: str, force_down: set[str]):
        chain = ["fast-flash", "local-vllm-70b"] if complexity == "low" else ["frontier-pro", "local-vllm-70b"]
        for model in chain:
            if self.failures.get(model, 0) >= self.fail_limit:
                continue
            if model in force_down:
                self.failures[model] = self.failures.get(model, 0) + 1
                continue
            self.failures[model] = 0
            in_tok, out_tok = (800, 180)
            p = PRICES[model]
            cost = (in_tok * p["in"] + out_tok * p["out"]) / 1_000_000
            return f"{req_id}: served_by={model} cost_usd={cost:.6f} cb_failures={dict(self.failures)}"
        return f"{req_id}: GRACEFUL_DEGRADATION -> search_fallback"

r = Router(fail_limit=2)
print(r.dispatch("req-1", "low", set()))
print(r.dispatch("req-2", "high", {"frontier-pro"}))
print(r.dispatch("req-3", "high", {"frontier-pro"}))
print(r.dispatch("req-4", "high", set()))`,
          explanation:
            'Mostra como `frontier-pro` entra em Circuit Breaker OPEN após 2 falhas consecutivas na req-2 e req-3, protegendo req-4.',
        },
        howToRun: ['Guarde como `hub_router_cb.py` e execute `python3 hub_router_cb.py`.'],
        expectedOutput: `req-1: served_by=fast-flash cost_usd=0.000228 cb_failures={'fast-flash': 0}
req-2: served_by=local-vllm-70b cost_usd=0.000058 cb_failures={'fast-flash': 0, 'frontier-pro': 1, 'local-vllm-70b': 0}
req-3: served_by=local-vllm-70b cost_usd=0.000058 cb_failures={'fast-flash': 0, 'frontier-pro': 2, 'local-vllm-70b': 0}
req-4: served_by=local-vllm-70b cost_usd=0.000058 cb_failures={'fast-flash': 0, 'frontier-pro': 2, 'local-vllm-70b': 0}`,
      },
      {
        id: 'mod20-local-agent-hitl',
        title: 'Framework de Agente com State Machine, Limite de Passos & Human-in-the-Loop',
        difficulty: 'Intermédio',
        estimatedTime: '20 min',
        whatIsIt:
          'Executa um grafo de estados controlado para um agente corporativo que consulta inventário (read-only) e pausa para aprovação humana antes de executar uma ação mutativa no ERP.',
        requirements: 'Python 3.10+ (apenas biblioteca padrão).',
        code: {
          title: 'hub_agent_state.py',
          language: 'python',
          code: `TOOLS = {
    "lookup_invoice": {"mutating": False},
    "approve_refund": {"mutating": True},
}

PLAN = [
    {"action": "tool", "name": "lookup_invoice", "arg": "INV-884"},
    {"action": "tool", "name": "approve_refund", "arg": "INV-884"},
]

def run_state_machine(max_steps: int = 4, human_approved: bool = False):
    state = {"step": 0, "status": "RUNNING", "trace": []}
    for step_idx, intent in enumerate(PLAN, start=1):
        if step_idx > max_steps:
            state["status"] = "ABORTED_MAX_STEPS"
            break
        state["step"] = step_idx
        tname = intent["name"]
        if TOOLS[tname]["mutating"] and not human_approved:
            state["status"] = f"PAUSED_HITL({tname})"
            state["trace"].append(f"step={step_idx}: awaiting approval for {tname}({intent['arg']})")
            return state
        state["trace"].append(f"step={step_idx}: executed {tname}({intent['arg']})")
    state["status"] = "COMPLETED"
    return state

print("Execucao 1 (Sem aprovacao):", run_state_machine(human_approved=False))
print("Execucao 2 (Com aprovacao):", run_state_machine(human_approved=True))`,
          explanation:
            'Ilustra o princípio de segurança e previsibilidade exigido em frameworks de agentes corporativas.',
        },
        howToRun: ['Guarde como `hub_agent_state.py` e execute `python3 hub_agent_state.py`.'],
        expectedOutput: `Execucao 1 (Sem aprovacao): {'step': 2, 'status': 'PAUSED_HITL(approve_refund)', 'trace': ['step=1: executed lookup_invoice(INV-884)', 'step=2: awaiting approval for approve_refund(INV-884)']}
Execucao 2 (Com aprovacao): {'step': 2, 'status': 'COMPLETED', 'trace': ['step=1: executed lookup_invoice(INV-884)', 'step=2: executed approve_refund(INV-884)']}`,
      },
      {
        id: 'mod20-local-eval-aifirst',
        title: 'Gate Combinado: Eval Regression Dataset + Auditoria AI-First de Repositório',
        difficulty: 'Intermédio',
        estimatedTime: '20 min',
        whatIsIt:
          'Simula o CI/CD Gate completo do Hub: valida taxa de aprovação num Golden Dataset (citação, SLA, termos obrigatórios) e audita conformidade dos ficheiros com o SDK interno.',
        requirements: 'Python 3.10+ (apenas biblioteca padrão).',
        code: {
          title: 'hub_ci_eval_audit.py',
          language: 'python',
          code: `GOLDEN_CASES = [
    {"id": "c1", "must": ["iso 27001", "anexo a"], "ans": "Segundo a ISO 27001 Anexo A.8.8...", "cited": True, "ms": 420},
    {"id": "c2", "must": ["rpo", "imutavel"], "ans": "Backup imutavel garante RPO reduzido.", "cited": True, "ms": 510},
    {"id": "c3", "must": ["oidc", "rbac"], "ans": "Usar apenas password simples.", "cited": False, "ms": 380},
]

passed = 0
for c in GOLDEN_CASES:
    low = c["ans"].lower()
    ok = c["cited"] and c["ms"] <= 1000 and all(m in low for m in c["must"])
    if ok:
        passed += 1
    print(f"Eval {c['id']}: {'PASS' if ok else 'FAIL'}")

pass_rate = passed / len(GOLDEN_CASES)
print(f"Eval Pass Rate = {pass_rate:.2%} (Gate >= 80%: {'APROVADO' if pass_rate >= 0.8 else 'BLOQUEADO'})")

REPO_FILES = {
    "src/service.py": "from hub_ai_sdk import HubModelClient",
    "src/legacy_script.py": "import openai  # bypass proibido",
}
violations = [p for p, code in REPO_FILES.items() if "import openai" in code]
print("Violacoes AI-First SDK:", violations)`,
          explanation:
            'Combina num único script de pipeline a proteção contra regressões de qualidade IA e desvios arquiteturais.',
        },
        howToRun: ['Guarde como `hub_ci_eval_audit.py` e execute `python3 hub_ci_eval_audit.py`.'],
        expectedOutput: `Eval c1: PASS
Eval c2: PASS
Eval c3: FAIL
Eval Pass Rate = 66.67% (Gate >= 80%: BLOQUEADO)
Violacoes AI-First SDK: ['src/legacy_script.py']`,
      },
    ],
  },
};
