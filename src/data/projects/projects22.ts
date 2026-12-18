import { ModuleProject } from '../../types/knowledge';

export const projects22: Record<string, ModuleProject[]> = {
  'mlops-engenharia-ml-producao': [
    {
      id: 'm22-proj-iniciante',
      level: 'Iniciante',
      title: 'Pipeline Reprodutível com DVC, MLflow Tracking & API FastAPI Containerizada',
      estimatedTime: '4–6 horas',
      problemStatement:
        'Converter um modelo de classificação tabular de um notebook para uma pipeline reprodutível onde dados estão versionados em DVC, experiências e assinatura do modelo ficam no MLflow, e uma API FastAPI serve previsões com validação Pydantic e Docker.',
      architectureFlow: [
        'Versionar dataset CSV/Parquet com `dvc init && dvc add` associado a um commit Git.',
        'Encapsular pré-processamento (`ColumnTransformer` + modelo) num `Pipeline` scikit-learn e registar no MLflow com `infer_signature`.',
        'Construir API FastAPI carregando o modelo via alias `@champion` e empacotar tudo em `Dockerfile` leve + testes Pytest.',
      ],
      techStack: ['Python 3.11+', 'DVC', 'MLflow', 'Scikit-Learn', 'FastAPI + Docker'],
      deliverables: [
        'Repositório Git com `dvc.yaml` reproduzindo exatamente as métricas ao correr `dvc repro`.',
        'Endpoint `/predict` respondendo com latência < 20 ms e teste unitário validando ausência de skew.',
      ],
      starterBlueprint: {
        title: 'dvc.yaml — Pipeline Declarativa Versionada',
        language: 'yaml',
        code: `stages:
  prepare:
    cmd: python src/prepare.py
    deps: [data/raw/dataset.csv, src/prepare.py]
    outs: [data/processed/train.parquet, data/processed/test.parquet]
  train:
    cmd: python src/train.py --seed 42
    deps: [data/processed/train.parquet, src/train.py]
    metrics: [reports/metrics.json]`,
        explanation:
          'Garante que qualquer alteração nos dados ou código de preparação re-executa apenas as etapas necessárias.',
      },
      bonusChallenge:
        'Exportar o pipeline final para formato **ONNX** e comparar o ganho de velocidade no `/predict` usando `onnxruntime`.',
    },
    {
      id: 'm22-proj-intermedio',
      level: 'Intermédio',
      title: 'Feature Store (Feast) + Model Registry Quality Gate (Champion/Challenger) + Shadow Serving',
      estimatedTime: '8–12 horas',
      problemStatement:
        'Eliminar *Training-Serving Skew* implementando uma Feature Store local (Feast Offline Parquet + Online Redis), automatizando um Quality Gate que compara o `@challenger` contra o `@champion` e lançando o vencedor em Shadow Mode antes do rollout real.',
      architectureFlow: [
        'Subir Redis em Docker e configurar Feast (`feature_store.yaml`) com Point-in-Time join para treino e `materialize-incremental` para Online Store.',
        'Criar script CI/CD `quality_gate.py` bloqueando promoção se PR-AUC cair, slice f1 < 0.72 ou p95 > 25 ms.',
        'Implementar router FastAPI/BentoML que responde com `@champion` enquanto executa `@challenger` assincronamente em Shadow Mode registando divergências.',
      ],
      techStack: ['Feast Feature Store', 'Redis', 'MLflow Aliases', 'BentoML / FastAPI', 'Pytest'],
      deliverables: [
        'Prova de paridade de features Offline vs. Online sem Data Leakage.',
        'Logs comparativos Shadow Mode demonstrando latência e concordância entre versões antes do cutover.',
      ],
      starterBlueprint: {
        title: 'feature_store.yaml — Feast Offline File + Online Redis',
        language: 'yaml',
        code: `project: fraud_feature_hub
registry: data/registry.db
provider: local
offline_store:
  type: file
online_store:
  type: redis
  connection_string: "localhost:6379"
entity_key_serialization_version: 2`,
        explanation:
          'Configuração mínima produtiva para testar lookups de features em milissegundos mantendo consistência com datasets históricos.',
      },
      bonusChallenge:
        'Adicionar validação automática com **Pandera** rejeitando datasets de entrada com valores nulos ou fora de intervalo antes do treino.',
    },
    {
      id: 'm22-proj-avancado',
      level: 'Avançado',
      title: 'Plataforma MLOps CI/CD/CT com Monitorização Drift (PSI/Evidently), Retreino Automático & ModelScan',
      estimatedTime: '14–20 horas',
      problemStatement:
        'Construir o ciclo MLOps Nível 2 completo: servidor de inferência instrumentado com logging assíncrono, monitor contínuo de Data Drift (PSI + Evidently) que dispara Continuous Training automático com verificação ModelScan anti-pickle, Model Card auditável e promoção Canary automatizada.',
      architectureFlow: [
        'Configurar API de serving emitindo features + predições para armazenamento parquet/Postgres e dashboards Prometheus.',
        'Implementar job agendado de Drift (PSI + KS) que verifica qualidade de dados (distinguindo bug ETL de drift real) e dispara novo treino apenas se `PSI >= 0.25`.',
        'Integrar **ModelScan** + geração automática de Model Card YAML (ISO 42001) antes de promover `@champion` em Canary 10% -> 100%.',
      ],
      techStack: ['MLflow', 'Evidently AI / PSI', 'ModelScan / ONNX', 'Docker Compose / KServe', 'Prometheus + GitHub Actions'],
      deliverables: [
        'Simulador de Data Drift injetando alteração controlada de distribuição e provando deteção PSI -> disparo CT -> promoção segura.',
        'Pipeline CI com scan de segurança ModelScan e geração automática de Model Card e AIBOM.',
      ],
      starterBlueprint: {
        title: 'ct_drift_controller.py — Controlador de Retreino com Cooldown & Gate',
        language: 'python',
        code: `def decide_retrain(max_psi: float, null_delta: float, hours_since_last: int) -> str:
    if null_delta > 0.05:
        return "ABORT_ETL_BUG_DETECTED"
    if hours_since_last < 72:
        return "SKIP_COOLDOWN_ACTIVE"
    if max_psi >= 0.25:
        return "TRIGGER_CONTINUOUS_TRAINING"
    return "HEALTHY_NO_ACTION"`,
        explanation:
          'Evita retreinar sobre dados corrompidos por falhas de ETL ou entrar em ciclos contínuos de retreino sem cooldown.',
      },
      bonusChallenge:
        'Estender a plataforma com uma rota LLMOps servindo um pequeno modelo via vLLM/Ollama registando spans OpenTelemetry e eval score em Golden Dataset.',
    },
  ],
};
