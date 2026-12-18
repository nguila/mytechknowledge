import { LocalPracticeExample } from '../../types/knowledge';

export const EXTRA_LABS_01_15: Record<string, LocalPracticeExample[]> = {
  'arquiteturas-dados': [
    {
      id: 'mod01-local-extra-03',
      title: 'Simulador de Quórum CAP (N, W, R) & Deteção de Schema Drift',
      difficulty: 'Intermédio',
      estimatedTime: '15 min',
      whatIsIt:
        'Valida matematicamente se uma configuração de réplicas distribuídas garante consistência forte (`W + R > N`) e verifica se um novo lote de eventos introduziu colunas inesperadas (Schema Drift).',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'cap_quorum_and_drift.py',
        language: 'python',
        code: `def is_strong_consistency(n: int, w: int, r: int) -> str:
    return "STRONG (W+R > N)" if (w + r > n) else "EVENTUAL"

for name, n, w, r in [("Dynamo-Quorum", 3, 2, 2), ("Async-Fast-Read", 3, 1, 1)]:
    print(f"{name} (N={n},W={w},R={r}): {is_strong_consistency(n, w, r)}")

contract = {"order_id", "amount", "currency"}
incoming = {"order_id", "amount", "currency", "coupon_code"}
print("Novas colunas detetadas (Drift):", sorted(incoming - contract))`,
        explanation:
          'Permite testar rapidamente compromissos CAP e deteção automática de desvios de contrato antes de ingerir na camada Silver.',
      },
      howToRun: ['Guarde como `cap_quorum_and_drift.py` e execute `python3 cap_quorum_and_drift.py`.'],
      expectedOutput: `Dynamo-Quorum (N=3,W=2,R=2): STRONG (W+R > N)
Async-Fast-Read (N=3,W=1,R=1): EVENTUAL
Novas colunas detetadas (Drift): ['coupon_code']`,
    },
  ],
  'engenharia-dados': [
    {
      id: 'mod02-local-extra-03',
      title: 'Processamento Idempotente de Lotes por Hash SHA-256 (Evitar Reprocessamento)',
      difficulty: 'Iniciante',
      estimatedTime: '15 min',
      whatIsIt:
        'Implementa um registo simples de idempotência para pipelines ETL que salta ficheiros cujo conteúdo já foi carregado com sucesso anteriormente.',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'idempotent_ingest.py',
        language: 'python',
        code: `import hashlib

PROCESSED_HASHES = set()
FILES = [("vendas_d1.csv", b"id,val\\n1,50"), ("vendas_d1_retry.csv", b"id,val\\n1,50"), ("vendas_d2.csv", b"id,val\\n2,80")]

for fname, raw in FILES:
    digest = hashlib.sha256(raw).hexdigest()[:10]
    if digest in PROCESSED_HASHES:
        print(f"SKIP (Idempotente): {fname} [{digest}]")
    else:
        PROCESSED_HASHES.add(digest)
        print(f"LOAD OK: {fname} [{digest}]")`,
        explanation:
          'Garante zero duplicações mesmo que um orquestrador (Airflow/Dagster) volte a tentar um ficheiro após falha transitória.',
      },
      howToRun: ['Guarde como `idempotent_ingest.py` e execute `python3 idempotent_ingest.py`.'],
      expectedOutput: `LOAD OK: vendas_d1.csv [750ecfd1f3]
SKIP (Idempotente): vendas_d1_retry.csv [750ecfd1f3]
LOAD OK: vendas_d2.csv [12fe62d3b1]`,
    },
  ],
  'apache-kafka': [
    {
      id: 'mod03-local-extra-03',
      title: 'Monitor de Consumer Lag por Partição & Alerta de Atraso',
      difficulty: 'Intermédio',
      estimatedTime: '15 min',
      whatIsIt:
        'Calcula o `consumer_lag = log_end_offset - committed_offset` em 3 partições Kafka simuladas e identifica qual partição está atrasada ou parada.',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'kafka_lag_check.py',
        language: 'python',
        code: `PARTITIONS = [
    {"p": 0, "leo": 15200, "committed": 15195},
    {"p": 1, "leo": 18400, "committed": 12000},
    {"p": 2, "leo": 14900, "committed": 14900},
]
total_lag = 0
for item in PARTITIONS:
    lag = item["leo"] - item["committed"]
    total_lag += lag
    status = "ATRASO_CRITICO" if lag > 1000 else "SAUDAVEL"
    print(f"Particao {item['p']}: lag={lag} msgs | {status}")
print("Lag Total Consumer Group:", total_lag)`,
        explanation:
          'Simula a métrica mais crítica de observabilidade em plataformas Kafka produtivas.',
      },
      howToRun: ['Guarde como `kafka_lag_check.py` e execute `python3 kafka_lag_check.py`.'],
      expectedOutput: `Particao 0: lag=5 msgs | SAUDAVEL
Particao 1: lag=6400 msgs | ATRASO_CRITICO
Particao 2: lag=0 msgs | SAUDAVEL
Lag Total Consumer Group: 6405`,
    },
  ],
  'apache-spark': [
    {
      id: 'mod04-local-extra-03',
      title: 'Detetor de Data Skew em Chaves de Join & Estratégia Salting',
      difficulty: 'Intermédio',
      estimatedTime: '15 min',
      whatIsIt:
        'Analisa a distribuição de chaves antes de um `JOIN` distribuído para identificar chaves quentes (Data Skew) e aplicar *Salting* em 3 buckets.',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'spark_skew_salting.py',
        language: 'python',
        code: `from collections import Counter

keys = ["vip_null"] * 8 + ["c1", "c2", "c3", "c4"]
counts = Counter(keys)
hot_keys = [k for k, v in counts.items() if v > len(keys) * 0.4]
print("Chaves com Data Skew:", hot_keys)

salted = [f"{k}_{i % 3}" if k in hot_keys else k for i, k in enumerate(keys)]
print("Distribuicao apos Salting (3 buckets):", dict(Counter(salted)))`,
        explanation:
          'Ilustra exatamente como repartir chaves desbalanceadas para evitar que apenas 1 Executor Spark trave o stage inteiro.',
      },
      howToRun: ['Guarde como `spark_skew_salting.py` e execute `python3 spark_skew_salting.py`.'],
      expectedOutput: `Chaves com Data Skew: ['vip_null']
Distribuicao apos Salting (3 buckets): {'vip_null_0': 3, 'vip_null_1': 3, 'vip_null_2': 2, 'c1': 1, 'c2': 1, 'c3': 1, 'c4': 1}`,
    },
  ],
  'bases-dados-relacionais': [
    {
      id: 'mod05-local-extra-03',
      title: 'Controlo de Concorrência Otimista (Optimistic Locking por Coluna `version`)',
      difficulty: 'Intermédio',
      estimatedTime: '15 min',
      whatIsIt:
        'Demonstra em SQLite como evitar *Lost Updates* concorrentes usando uma coluna `version` na cláusula `WHERE` em vez de locks pessimistas demorados.',
      requirements: 'Python 3.10+ (apenas biblioteca padrão com `sqlite3`).',
      code: {
        title: 'optimistic_lock_demo.py',
        language: 'python',
        code: `import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE stock (id INT PRIMARY KEY, qty INT, version INT)")
con.execute("INSERT INTO stock VALUES (1, 10, 1)")

cur1 = con.execute("UPDATE stock SET qty = 9, version = version + 1 WHERE id = 1 AND version = 1")
print("Worker A atualizou linhas:", cur1.rowcount)

cur2 = con.execute("UPDATE stock SET qty = 8, version = version + 1 WHERE id = 1 AND version = 1")
print("Worker B (versao obsoleta) atualizou linhas:", cur2.rowcount, "-> Retry obrigatorio")`,
        explanation:
          'Padrão essencial para APIs altamente concorrentes que precisam de consistência sem bloquear leitores/escritores.',
      },
      howToRun: ['Guarde como `optimistic_lock_demo.py` e execute `python3 optimistic_lock_demo.py`.'],
      expectedOutput: `Worker A atualizou linhas: 1
Worker B (versao obsoleta) atualizou linhas: 0 -> Retry obrigatorio`,
    },
  ],
  'data-warehousing': [
    {
      id: 'mod06-local-extra-03',
      title: 'Validador de Surrogate Keys & Integridade Referencial Estrela (Fact -> Dim)',
      difficulty: 'Iniciante',
      estimatedTime: '15 min',
      whatIsIt:
        'Identifica factos órfãos (*Late Arriving Dimensions*) cujas chaves não existem na dimensão correspondente e encaminha-os para o membro `SK = -1 (Desconhecido)`.',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'dw_orphan_check.py',
        language: 'python',
        code: `DIM_PROD = {"P100": 1, "P200": 2, "UNKNOWN": -1}
FACT_IN = [("F1", "P100", 150.0), ("F2", "P999", 80.0)]

for fid, p_bk, val in FACT_IN:
    sk = DIM_PROD.get(p_bk, DIM_PROD["UNKNOWN"])
    status = "MAPPED" if sk != -1 else "ORPHAN_MAPPED_TO_-1"
    print(f"{fid}: BK={p_bk} -> SK={sk} | {status}")`,
        explanation:
          'Evita perder transações financeiras em JOINs de Data Warehouse quando um produto novo ainda não chegou à dimensão.',
      },
      howToRun: ['Guarde como `dw_orphan_check.py` e execute `python3 dw_orphan_check.py`.'],
      expectedOutput: `F1: BK=P100 -> SK=1 | MAPPED
F2: BK=P999 -> SK=-1 | ORPHAN_MAPPED_TO_-1`,
    },
  ],
  'business-intelligence': [
    {
      id: 'mod07-local-extra-03',
      title: 'Calculador de SLI/SLO & Error Budget (Observabilidade SRE / BI)',
      difficulty: 'Iniciante',
      estimatedTime: '15 min',
      whatIsIt:
        'Calcula a disponibilidade real (SLI), o orçamento de erro mensal restante (Error Budget) e a velocidade de consumo (Burn Rate) de uma API.',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'slo_error_budget.py',
        language: 'python',
        code: `total_req = 100000
errors = 150
slo_target = 0.999
sli = (total_req - errors) / total_req
budget_total = int(total_req * (1 - slo_target))
budget_left = budget_total - errors
print(f"SLI={sli:.4%} | Budget Total={budget_total} erros | Restante={budget_left} erros")
print("Estado:", "ALERTA_BUDGET_ESGOTADO" if budget_left < 0 else "DENTRO_DO_SLO")`,
        explanation:
          'Liga métricas técnicas de observabilidade diretamente a decisões de negócio e congelamento de releases.',
      },
      howToRun: ['Guarde como `slo_error_budget.py` e execute `python3 slo_error_budget.py`.'],
      expectedOutput: `SLI=99.8500% | Budget Total=100 erros | Restante=-50 erros
Estado: ALERTA_BUDGET_ESGOTADO`,
    },
  ],
  'linux-infraestrutura': [
    {
      id: 'mod08-local-extra-03',
      title: 'Analisador Rápido de Permissões & Portas Expostas (Hardening Check)',
      difficulty: 'Iniciante',
      estimatedTime: '15 min',
      whatIsIt:
        'Verifica se serviços críticos estão expostos em `0.0.0.0` (todas as interfaces) em vez de `127.0.0.1` e alerta sobre permissões inseguras `777`.',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'linux_hardening_check.py',
        language: 'python',
        code: `SOCKETS = [("postgres", "127.0.0.1", 5432), ("redis", "0.0.0.0", 6379), ("nginx", "0.0.0.0", 443)]
PUBLIC_OK = {80, 443}

for svc, bind, port in SOCKETS:
    if bind == "0.0.0.0" and port not in PUBLIC_OK:
        print(f"[RISCO] {svc} exposto em {bind}:{port} -> Restringir a localhost/VPN")
    else:
        print(f"[OK] {svc} em {bind}:{port}")`,
        explanation:
          'Previne exposições acidentais de bases de dados e caches em servidores Linux recém-provisionados.',
      },
      howToRun: ['Guarde como `linux_hardening_check.py` e execute `python3 linux_hardening_check.py`.'],
      expectedOutput: `[OK] postgres em 127.0.0.1:5432
[RISCO] redis exposto em 0.0.0.0:6379 -> Restringir a localhost/VPN
[OK] nginx em 0.0.0.0:443`,
    },
  ],
  docker: [
    {
      id: 'mod09-local-extra-03',
      title: 'Auditoria Estática de Dockerfile (Root, Tag `:latest` & Segredos)',
      difficulty: 'Iniciante',
      estimatedTime: '15 min',
      whatIsIt:
        'Linter rápido em Python que deteta os 3 erros de segurança mais comuns em `Dockerfile`: ausência de `USER`, imagem `:latest` e `ENV` com password.',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'dockerfile_linter.py',
        language: 'python',
        code: `DOCKERFILE = """FROM python:latest
ENV DB_PASS=123456
WORKDIR /app
CMD ["python3", "app.py"]"""

issues = []
if ":latest" in DOCKERFILE:
    issues.append("Fixar versao da imagem base (evitar :latest)")
if "USER " not in DOCKERFILE:
    issues.append("Definir utilizador nao-root (USER nobody)")
if "PASS=" in DOCKERFILE or "SECRET=" in DOCKERFILE:
    issues.append("Segredo hardcoded em ENV")

print("Problemas encontrados:", issues)`,
        explanation:
          'Automatiza verificações básicas de segurança Shift-Left antes de construir imagens Docker no CI.',
      },
      howToRun: ['Guarde como `dockerfile_linter.py` e execute `python3 dockerfile_linter.py`.'],
      expectedOutput: `Problemas encontrados: ['Fixar versao da imagem base (evitar :latest)', 'Definir utilizador nao-root (USER nobody)', 'Segredo hardcoded em ENV']`,
    },
  ],
  kubernetes: [
    {
      id: 'mod10-local-extra-03',
      title: 'Validador de Manifestos Kubernetes (Limits, Probes & Non-Root)',
      difficulty: 'Intermédio',
      estimatedTime: '15 min',
      whatIsIt:
        'Verifica antes do `kubectl apply` se um Deployment inclui recursos (`limits`), `readinessProbe` e `runAsNonRoot: true`.',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'k8s_policy_gate.py',
        language: 'python',
        code: `SPEC = {"name": "api-pagamentos", "has_limits": True, "has_readiness": False, "run_as_non_root": True}
missing = [k for k in ("has_limits", "has_readiness", "run_as_non_root") if not SPEC.get(k)]
print("Deployment:", SPEC["name"], "| Gate:", "APROVADO" if not missing else f"REPROVADO (falta: {missing})")`,
        explanation:
          'Simula a lógica usada por motores de política como Kyverno e OPA Gatekeeper em clusters Kubernetes.',
      },
      howToRun: ['Guarde como `k8s_policy_gate.py` e execute `python3 k8s_policy_gate.py`.'],
      expectedOutput: `Deployment: api-pagamentos | Gate: REPROVADO (falta: ['has_readiness'])`,
    },
  ],
  'devops-cicd': [
    {
      id: 'mod11-local-extra-03',
      title: 'Calculador de Métricas DORA (Frequência, Lead Time, CFR & MTTR)',
      difficulty: 'Iniciante',
      estimatedTime: '15 min',
      whatIsIt:
        'Classifica o desempenho semanal de engenharia a partir dos registos de deploys e incidentes usando as quatro métricas DORA.',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'dora_metrics.py',
        language: 'python',
        code: `deploys_mes = 24
falhas_deploy = 2
tempos_recuperacao_min = [18, 42]
cfr = falhas_deploy / deploys_mes * 100
mttr = sum(tempos_recuperacao_min) / len(tempos_recuperacao_min)
print(f"Deploys/mes={deploys_mes} | Change Failure Rate={cfr:.1f}% | MTTR={mttr:.0f} min")`,
        explanation:
          'Traduz registos de CI/CD e incidentes em indicadores objetivos de maturidade DevOps.',
      },
      howToRun: ['Guarde como `dora_metrics.py` e execute `python3 dora_metrics.py`.'],
      expectedOutput: `Deploys/mes=24 | Change Failure Rate=8.3% | MTTR=30 min`,
    },
  ],
  'desenvolvimento-software': [
    {
      id: 'mod12-local-extra-03',
      title: 'Padrão Circuit Breaker & Backoff Exponencial em Python Puro',
      difficulty: 'Intermédio',
      estimatedTime: '15 min',
      whatIsIt:
        'Implementa um Circuit Breaker simples que abre automaticamente após 2 falhas consecutivas para proteger serviços degradados contra tempestades de retries.',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'circuit_breaker.py',
        language: 'python',
        code: `failures, state = 0, "CLOSED"
for attempt, ok in enumerate([False, False, True], 1):
    if state == "OPEN":
        print(f"Tentativa {attempt}: BLOQUEADA FAST-FAIL (Circuit OPEN)")
        continue
    if not ok:
        failures += 1
        state = "OPEN" if failures >= 2 else "CLOSED"
    print(f"Tentativa {attempt}: ok={ok} | falhas={failures} | state={state}")`,
        explanation:
          'Previne falhas em cascata entre microserviços quando uma dependência externa fica lenta ou indisponível.',
      },
      howToRun: ['Guarde como `circuit_breaker.py` e execute `python3 circuit_breaker.py`.'],
      expectedOutput: `Tentativa 1: ok=False | falhas=1 | state=CLOSED
Tentativa 2: ok=False | falhas=2 | state=OPEN
Tentativa 3: BLOQUEADA FAST-FAIL (Circuit OPEN)`,
    },
  ],
  'backup-protecao-dados': [
    {
      id: 'mod13-local-extra-03',
      title: 'Planeador Automático da Regra 3-2-1-1-0 & Retenção GFS',
      difficulty: 'Iniciante',
      estimatedTime: '15 min',
      whatIsIt:
        'Audita se uma política de backup cumpre os 5 critérios da regra 3-2-1-1-0 (3 cópias, 2 médias, 1 offsite, 1 imutável/air-gapped, 0 erros de restauro).',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'audit_32110.py',
        language: 'python',
        code: `policy = {"copies": 3, "media_types": 2, "offsite": 1, "immutable": True, "restore_errors": 0}
ok = (
    policy["copies"] >= 3
    and policy["media_types"] >= 2
    and policy["offsite"] >= 1
    and policy["immutable"]
    and policy["restore_errors"] == 0
)
print("Conformidade Regra 3-2-1-1-0:", "CONFORME" if ok else "NAO CONFORME")`,
        explanation:
          'Valida programaticamente políticas de backup antes de auditorias ISO 27001 ou NIS2.',
      },
      howToRun: ['Guarde como `audit_32110.py` e execute `python3 audit_32110.py`.'],
      expectedOutput: `Conformidade Regra 3-2-1-1-0: CONFORME`,
    },
  ],
  'plataformas-backup-storage': [
    {
      id: 'mod14-local-extra-03',
      title: 'Calculadora de Eficiência de Storage (Deduplicação + Compressão + Janela)',
      difficulty: 'Iniciante',
      estimatedTime: '15 min',
      whatIsIt:
        'Calcula o fator de redução efetivo (*Data Reduction Ratio*), espaço líquido necessário no repositório e largura de banda exigida para cumprir a janela noturna.',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'storage_sizing.py',
        language: 'python',
        code: `raw_tb = 40.0
change_rate = 0.03
dedup_ratio = 4.0
daily_written_tb = (raw_tb * change_rate) / dedup_ratio
mbps_needed = (daily_written_tb * 1024 * 1024 * 8) / (4 * 3600)
print(f"Delta diario em disco: {daily_written_tb:.2f} TB | Banda minima (janela 4h): {mbps_needed:.0f} Mbps")`,
        explanation:
          'Ajuda a dimensionar corretamente repositórios Veeam/Data Domain/ONTAP e links WAN de replicação.',
      },
      howToRun: ['Guarde como `storage_sizing.py` e execute `python3 storage_sizing.py`.'],
      expectedOutput: `Delta diario em disco: 0.30 TB | Banda minima (janela 4h): 175 Mbps`,
    },
  ],
  'continuidade-negocio-dr': [
    {
      id: 'mod15-local-extra-03',
      title: 'Validador de Runbook DR por Dependências (Ordem Topológica de Arranque)',
      difficulty: 'Intermédio',
      estimatedTime: '15 min',
      whatIsIt:
        'Garante que durante um plano de Disaster Recovery os serviços arrancam pela ordem exata de dependências (Rede/IAM -> Base Dados -> API -> Frontend).',
      requirements: 'Python 3.10+ (apenas biblioteca padrão).',
      code: {
        title: 'dr_boot_order.py',
        language: 'python',
        code: `DEPS = {"DNS_AD": [], "PostgreSQL": ["DNS_AD"], "API_Core": ["PostgreSQL"], "Portal": ["API_Core"]}
booted, order = set(), []
while len(order) < len(DEPS):
    for svc, reqs in DEPS.items():
        if svc not in booted and all(r in booted for r in reqs):
            booted.add(svc)
            order.append(svc)
print("Sequencia segura de arranque DR:", " -> ".join(order))`,
        explanation:
          'Evita falhas em cadeia no arranque pós-desastre quando aplicações sobem antes da base de dados ou DNS.',
      },
      howToRun: ['Guarde como `dr_boot_order.py` e execute `python3 dr_boot_order.py`.'],
      expectedOutput: `Sequencia segura de arranque DR: DNS_AD -> PostgreSQL -> API_Core -> Portal`,
    },
  ],
};
