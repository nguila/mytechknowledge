import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuide22: Record<string, ModuleSetupGuide> = {
  'mlops-engenharia-ml-producao': {
    title: 'Laboratório Prático: MLflow Tracking + Model Registry, Quality Gate & Monitorização de Drift',
    summary:
      'Instale e execute localmente um servidor MLflow Tracking + Model Registry com promoção via Aliases (`@challenger` -> `@champion`) e corra 3 laboratórios determinísticos em Python puro para calcular Data Drift (PSI), executar o Quality Gate Champion/Challenger e validar Point-in-Time Joins anti-Data Leakage.',
    overviewExplanation:
      'Um ambiente MLOps local reprodutível permite testar tracking, assinaturas de modelo, gates de promoção e detetores de drift antes de orquestrar em Kubernetes ou Cloud.',
    applications: [
      'MLflow Tracking Server + Model Registry',
      'DVC / Scikit-Learn / ONNX Runtime',
      'Python 3 Stdlib (3 Laboratórios Locais Offline)',
    ],
    environmentNotes:
      'Os passos 1–3 requerem Python 3.10+ (`pip install mlflow scikit-learn`). Os 3 laboratórios práticos (`localExamples`) funcionam 100% offline apenas com a biblioteca padrão do Python 3.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'MLflow + Scikit-Learn + DVC',
        title: 'Criar ambiente MLOps local e arrancar o MLflow Tracking Server',
        whatIsIt:
          'Servidor local de registo de experiências, métricas, artefactos e versões de modelos com interface web de comparação.',
        description:
          'Cria um ambiente virtual Python, instala `mlflow`, `scikit-learn` e `dvc`, e inicia o servidor MLflow na porta 5000.',
        prerequisites: ['Python 3.10+ e pip instalados.'],
        code: {
          title: 'Setup Ambiente MLflow Local (Bash)',
          language: 'bash',
          code: `python3 -m venv .venv-mlops
source .venv-mlops/bin/activate
pip install --upgrade pip
pip install mlflow scikit-learn dvc
mlflow server --host 127.0.0.1 --port 5000 --backend-store-uri sqlite:///mlflow.db --default-artifact-root ./mlartifacts`,
          explanation:
            'Inicia o servidor Tracking + Registry com persistência SQLite local e pasta `./mlartifacts`.',
        },
        howToRun: ['Execute num terminal e deixe o servidor MLflow ativo em `http://127.0.0.1:5000`.'],
        expectedOutput: `[INFO] Starting gunicorn 23.x.x
[INFO] Listening at: http://127.0.0.1:5000`,
        verificationCriteria: [
          'A interface web MLflow abre em `http://127.0.0.1:5000` sem erros.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Treino Reprodutível + Registry Alias',
        title: 'Treinar pipeline anti-skew, registar assinatura e atribuir alias @champion',
        whatIsIt:
          'Script de treino determinístico que encapsula pré-processamento + modelo e regista versão candidata no MLflow.',
        description:
          'Executa um treino simples com seed fixa registando parâmetros, métrica de teste e promovendo a versão para `@champion`.',
        code: {
          title: 'train_and_register.py (Python)',
          language: 'python',
          code: `import mlflow
from mlflow import MlflowClient
from mlflow.models import infer_signature
from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

mlflow.set_tracking_uri("http://127.0.0.1:5000")
mlflow.set_experiment("demo-mlops-fraud")

X, y = make_classification(n_samples=400, n_features=6, random_state=42)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)

with mlflow.start_run() as run:
    clf = RandomForestClassifier(n_estimators=50, random_state=42).fit(X_tr, y_tr)
    acc = clf.score(X_te, y_te)
    mlflow.log_params({"n_estimators": 50, "seed": 42})
    mlflow.log_metric("accuracy", acc)
    sig = infer_signature(X_tr, clf.predict(X_tr))
    res = mlflow.sklearn.log_model(clf, "model", signature=sig, registered_model_name="demo_scorer")
    MlflowClient().set_registered_model_alias("demo_scorer", "champion", res.registered_model_version)
    print(f"Modelo demo_scorer v{res.registered_model_version} @champion | acc={acc:.3f}")`,
          explanation:
            'Mostra o ciclo completo de tracking, assinatura de contrato e registo de alias mutável.',
        },
        howToRun: ['Com o servidor MLflow ativo, execute `python3 train_and_register.py`.'],
        expectedOutput: `Modelo demo_scorer v1 @champion | acc=0.920`,
        verificationCriteria: [
          'A aba Models no MLflow mostra `demo_scorer` versão 1 com o alias `champion`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Inferência por Alias @champion',
        title: 'Carregar modelo exclusivamente via alias sem acoplar código à versão',
        whatIsIt:
          'Prova de desacoplamento: a aplicação de serving carrega `models:/demo_scorer@champion`, permitindo promoções e rollbacks sem editar código.',
        description:
          'Executa uma inferência local carregando diretamente o alias `@champion` do Registry.',
        code: {
          title: 'Servir Inferência via MLflow Model Alias (Python)',
          language: 'python',
          code: `python3 -c '
import mlflow
mlflow.set_tracking_uri("http://127.0.0.1:5000")
model = mlflow.pyfunc.load_model("models:/demo_scorer@champion")
print("Predicoes @champion:", model.predict([[0.1, -0.5, 1.2, 0.0, 0.3, -0.8]]).tolist())
'`,
          explanation:
            'Valida que a assinatura do payload corresponde ao modelo registado e retorna a previsão.',
        },
        howToRun: ['Execute o comando no terminal com o ambiente `.venv-mlops` ativo.'],
        expectedOutput: `Predicoes @champion: [1]`,
        verificationCriteria: ['Previsão devolvida sem erros de schema ou ligação.'],
      },
    ],
    localExamples: [
      {
        id: 'mod22-local-drift-psi',
        title: 'Detector de Data Drift (Population Stability Index - PSI) & Gatilho Continuous Training',
        difficulty: 'Iniciante',
        estimatedTime: '15 min',
        whatIsIt:
          'Calcula o índice PSI por feature entre a janela de referência do treino e duas janelas produtivas, decidindo automaticamente entre Estável, Alerta Moderado e Disparo de Retreino (CT).',
        requirements: 'Python 3.10+ (apenas biblioteca padrão).',
        code: {
          title: 'drift_psi_monitor.py',
          language: 'python',
          code: `import math

def psi(ref: list[float], cur: list[float], eps: float = 1e-6) -> float:
    return round(sum((max(c, eps) - max(r, eps)) * math.log(max(c, eps) / max(r, eps)) for r, c in zip(ref, cur)), 4)

FEATURES = {
    "tx_amount_norm": {"ref": [0.25, 0.25, 0.25, 0.25], "cur": [0.24, 0.26, 0.25, 0.25]},
    "user_age_bucket": {"ref": [0.30, 0.40, 0.20, 0.10], "cur": [0.15, 0.35, 0.30, 0.20]},
    "tx_velocity_1h": {"ref": [0.50, 0.30, 0.15, 0.05], "cur": [0.20, 0.25, 0.30, 0.25]},
}

for fname, dist in FEATURES.items():
    val = psi(dist["ref"], dist["cur"])
    if val >= 0.25:
        status = "DRIFT SEVERO -> TRIGGER RETREINO (CT)"
    elif val >= 0.10:
        status = "ALERTA MODERADO -> VIGIAR"
    else:
        status = "ESTAVEL"
    print(f"{fname}: PSI={val:.4f} | {status}")`,
          explanation:
            'Aplica os limiares padrão da indústria (0.10 e 0.25) para detetar desvios de distribuição sem precisar ainda de rótulos reais.',
        },
        howToRun: ['Guarde como `drift_psi_monitor.py` e execute `python3 drift_psi_monitor.py`.'],
        expectedOutput: `tx_amount_norm: PSI=0.0008 | ESTAVEL
user_age_bucket: PSI=0.2205 | ALERTA MODERADO -> VIGIAR
tx_velocity_1h: PSI=0.7099 | DRIFT SEVERO -> TRIGGER RETREINO (CT)`,
      },
      {
        id: 'mod22-local-champion-gate',
        title: 'Model Registry Quality Gate: Comparação Champion vs. Challenger',
        difficulty: 'Iniciante',
        estimatedTime: '15 min',
        whatIsIt:
          'Simula a validação automática pré-produção comparando dois modelos candidatos contra o modelo `@champion` atual em PR-AUC, slice mínimo, equidade (Fairness) e latência p95.',
        requirements: 'Python 3.10+ (apenas biblioteca padrão).',
        code: {
          title: 'registry_quality_gate.py',
          language: 'python',
          code: `CHAMPION = {"version": "v12", "pr_auc": 0.820, "min_slice_f1": 0.74, "fairness_ratio": 0.91, "p95_ms": 18.0}

CANDIDATES = [
    {"version": "v13-heavy", "pr_auc": 0.845, "min_slice_f1": 0.76, "fairness_ratio": 0.92, "p95_ms": 42.0},
    {"version": "v14-onnx", "pr_auc": 0.841, "min_slice_f1": 0.77, "fairness_ratio": 0.94, "p95_ms": 11.5},
]

for c in CANDIDATES:
    reasons = []
    if c["pr_auc"] < CHAMPION["pr_auc"]:
        reasons.append("PR-AUC inferior ao champion")
    if c["min_slice_f1"] < 0.72:
        reasons.append("Slice critico abaixo de 0.72")
    if c["fairness_ratio"] < 0.85:
        reasons.append("Disparidade fairness acima do permitido")
    if c["p95_ms"] > 25.0:
        reasons.append(f"Latencia p95 {c['p95_ms']}ms excede SLA 25ms")
    verdict = "PROMOVER -> @champion" if not reasons else f"BLOQUEADO ({'; '.join(reasons)})"
    print(f"{c['version']}: {verdict}")`,
          explanation:
            'Mostra por que um modelo ligeiramente mais preciso (`v13-heavy`) pode ser bloqueado por estourar o orçamento de latência, promovendo o `v14-onnx`.',
        },
        howToRun: ['Guarde como `registry_quality_gate.py` e execute `python3 registry_quality_gate.py`.'],
        expectedOutput: `v13-heavy: BLOQUEADO (Latencia p95 42.0ms excede SLA 25ms)
v14-onnx: PROMOVER -> @champion`,
      },
      {
        id: 'mod22-local-feature-pit',
        title: 'Feature Store Anti-Leakage: Point-in-Time Join & Deteção de Training-Serving Skew',
        difficulty: 'Intermédio',
        estimatedTime: '20 min',
        whatIsIt:
          'Executa um Point-in-Time ASOF join rigoroso evitando usar features futuras no treino e verifica se os valores servidos em Online Store batem certo com a definição Offline.',
        requirements: 'Python 3.10+ (apenas biblioteca padrão).',
        code: {
          title: 'feature_store_pit_check.py',
          language: 'python',
          code: `FEATURE_HISTORY = [
    {"user": "u1", "ts": 100, "tx_7d": 2},
    {"user": "u1", "ts": 200, "tx_7d": 5},
    {"user": "u1", "ts": 300, "tx_7d": 19},  # evento futuro apos fraude!
]

LABEL_EVENT = {"user": "u1", "label_ts": 220, "is_fraud": 1}

valid_snapshots = [f for f in FEATURE_HISTORY if f["user"] == LABEL_EVENT["user"] and f["ts"] <= LABEL_EVENT["label_ts"]]
pit_feature = max(valid_snapshots, key=lambda x: x["ts"])
naive_latest = max(FEATURE_HISTORY, key=lambda x: x["ts"])

print(f"Point-in-Time Join (ts={LABEL_EVENT['label_ts']}): tx_7d={pit_feature['tx_7d']} (snapshot ts={pit_feature['ts']}) -> SEM LEAKAGE")
print(f"Join Ingenuo sem filtro temporal: tx_7d={naive_latest['tx_7d']} (snapshot ts={naive_latest['ts']}) -> DATA LEAKAGE DETETADO!")

offline_val, online_val = 5, 5
print("Parity Check (Training vs Serving):", "OK (Zero Skew)" if offline_val == online_val else "SKEW DETETADO")`,
          explanation:
            'Ilustra claramente como um join ingénuo contamina o treino com o valor futuro (`19`), enquanto o Point-in-Time Join seleciona corretamente `5` (`ts=200 <= 220`).',
        },
        howToRun: ['Guarde como `feature_store_pit_check.py` e execute `python3 feature_store_pit_check.py`.'],
        expectedOutput: `Point-in-Time Join (ts=220): tx_7d=5 (snapshot ts=200) -> SEM LEAKAGE
Join Ingenuo sem filtro temporal: tx_7d=19 (snapshot ts=300) -> DATA LEAKAGE DETETADO!
Parity Check (Training vs Serving): OK (Zero Skew)`,
      },
    ],
  },
};
