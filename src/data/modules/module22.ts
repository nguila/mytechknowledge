import { ModuleData } from '../../types/knowledge';

export const module22: ModuleData = {
  id: 'mlops-engenharia-ml-producao',
  number: '22',
  slug: 'mlops-ciclo-vida-machine-learning-serving-drift-llmops',
  title: 'MLOps: Ciclo de Vida de Machine Learning, Serving, Drift & LLMOps em Produção',
  shortTitle: 'MLOps & Ciclo de Vida ML',
  domain: 'engenharia-software',
  domainLabel: 'Engenharia de Software',
  iconName: 'GitBranch',
  description:
    'Engenharia e operação de sistemas de Machine Learning e LLMs em produção: níveis de maturidade MLOps (CI/CD/CT), versionamento de dados (DVC, LakeFS, Iceberg) e Feature Stores (Offline/Online anti-leakage); Experiment Tracking e orquestração (MLflow, Kubeflow, ZenML, Airflow); Model Registry e Quality Gates; arquiteturas de Serving (Triton, KServe, BentoML, vLLM) com Canary e Shadow deployment; monitorização de Data/Concept Drift (PSI, KS) com retreino automático; LLMOps, segurança (Safetensors/ModelScan), FinOps GPU e conformidade EU AI Act / ISO 42001.',
  objectives: [
    'Estruturar pipelines reprodutíveis CI/CD/CT integrando código, dados versionados (DVC/Iceberg) e artefactos de modelo com Experiment Tracking.',
    'Eliminar Training-Serving Skew e Data Leakage utilizando Feature Stores (Feast) com Offline/Online Store e Point-in-Time joins.',
    'Implementar Model Registry com Quality/Latency/Bias Gates e estratégias de rollout seguro (Canary, Shadow Mode, Blue/Green).',
    'Detetar Data Drift e Concept Drift (PSI, teste KS) acionando Continuous Training, gerir LLMOps, FinOps de GPUs e cumprir segurança (ModelScan/Safetensors) e ISO 42001.',
  ],
  chapters: [
    {
      id: 'mod22-cap01',
      number: '01',
      title: 'Fundamentos de MLOps, Níveis de Maturidade & Ciclo CI/CD/CT',
      subtitle: 'Porque ML em produção difere de software clássico (Código + Dados + Modelo), níveis Google MLOps 0/1/2 e prevenção de Training-Serving Skew.',
      definition: [
        '**MLOps (Machine Learning Operations)** é a disciplina que aplica princípios de Engenharia de Software, DevOps e Engenharia de Dados para construir, validar, implementar e monitorizar modelos de Machine Learning em produção de forma fiável, reprodutível e contínua.',
        'Ao contrário do software tradicional onde o comportamento depende apenas de **Código**, um sistema ML depende de três eixos acoplados: **Código + Dados + Modelo**. Mudar qualquer um deles altera o comportamento em produção e exige um ciclo próprio: **CI (Integração Contínua)**, **CD (Entrega Contínua do Serviço/Pipeline)** e **CT (Treino Contínuo / Continuous Training)**.',
      ],
      theory: [
        'A referência de maturidade MLOps divide-se em três patamares: **Nível 0 (Processo Manual)** — notebooks exploratórios e transferência manual de ficheiros `.pkl` sem monitorização; **Nível 1 (Automação de Treino / CT)** — pipelines automatizados de treino e Feature Store mantendo o modelo fresco com novos dados; **Nível 2 (CI/CD + CT Completo)** — alterações de código/features disparam automaticamente testes, treino em pipeline, validação no Model Registry e rollout Canary.',
        'O inimigo número um de sistemas ML em produção é o **Training-Serving Skew**: discrepância silenciosa entre como as features são calculadas ou transformadas no treino (notebook/Spark) versus na API em tempo real (Python/C++), destruindo a acurácia sem gerar erros HTTP.',
      ],
      technicalDetails: [
        {
          id: 'mod22-cap01-sub01',
          title: 'As Três Dimensões da Mudança: Code, Data & Model',
          content: [
            'Em DevOps clássico, `git commit` reproduz o binário exatamente. Em MLOps, reproduzir um modelo exige fixar o commit de **código**, o snapshot/hash exato dos **dados** de treino, as versões de bibliotecas e as **seeds** pseudo-aleatórias.',
          ],
        },
        {
          id: 'mod22-cap01-sub02',
          title: 'Training-Serving Skew: Causas e Prevenção Estrutural',
          content: [
            'Causas típicas: imputação de nulos diferente (`mean` calculada nos dados de treino vs. `0` em produção), codificações inconsistentes, fuso horário UTC vs. local ou fuga temporal.',
            'Solução: encapsular pré-processamento dentro do próprio pipeline do modelo (`scikit-learn Pipeline` / ONNX / TensorFlow Transform) ou centralizar na **Feature Store**.',
          ],
        },
        {
          id: 'mod22-cap01-sub03',
          title: 'Continuous Training (CT) vs. Continuous Deployment (CD)',
          content: [
            'Mesmo sem nenhuma alteração de código pelos engenheiros, o mundo real muda (sazonalidade, novos padrões de fraude, inflação). O **CT** automatiza o re-treino em infraestrutura efémera (GPUs sob demanda) sempre que chegam novos dados rotulados ou é detetado drift.',
          ],
        },
        {
          id: 'mod22-cap01-sub04',
          title: 'Anti-Padrões "Hidden Technical Debt in ML Systems"',
          content: [
            'Evitar *Glue Code* frágil entre scripts, *Pipeline Jungles* impossíveis de reproduzir e *Feedback Loops* diretos sem controlo (onde as próprias previsões do modelo contaminam os dados futuros de treino).',
          ],
        },
      ],
      architecture: {
        description: [
          'Visão completa do ciclo MLOps unindo CI de código/dados, pipelines de treino com Experiment Tracking, Model Registry com Quality Gates e Continuous Training desencadeado por drift.',
        ],
        diagramId: 'mlops-lifecycle-pipeline',
        components: [
          {
            name: 'Repositório Unificado (Git + Data Versioning)',
            role: 'Sincroniza código de treino/serving com hashes imutáveis de datasets.',
            details: 'Garante reprodutibilidade bit-a-bit de qualquer modelo histórico.',
          },
          {
            name: 'Training Pipeline & Model Registry',
            role: 'Executa treino reproduzível, regista métricas e aplica gates automáticos antes do deploy.',
            details: 'Impede que modelos piores que o Champion cheguem a produção.',
          },
          {
            name: 'Serving + Drift Monitor + CT Loop',
            role: 'Serve predições com baixo SLA e dispara retreino automático ao detetar degradação.',
            details: 'Fecha o ciclo contínuo sem intervenção manual repetitiva.',
          },
        ],
      },
      usageExamples: [
        'Transformar um modelo de deteção de fraude/churn criado num notebook num serviço reprodutível com retreino semanal e rollback em 1 minuto.',
      ],
      codeExamples: [
        {
          title: 'Pipeline Determinístico Encapsulando Pré-Processamento Anti-Skew (Python)',
          language: 'python',
          explanation:
            'Agrupa transformação (scaler/encoder) e estimador no mesmo artefacto versionado, garantindo transformações idênticas no treino e inferência.',
          code: `from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

def build_skew_free_pipeline(num_cols: list[str], cat_cols: list[str]) -> Pipeline:
    pre = ColumnTransformer([
        ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num_cols),
        ("cat", OneHotEncoder(handle_unknown="ignore"), cat_cols),
    ])
    return Pipeline([("preprocess", pre), ("clf", LogisticRegression(max_iter=500, random_state=42))])`,
        },
        {
          title: 'Workflow GitHub Actions MLOps CI/CD/CT (YAML)',
          language: 'yaml',
          explanation:
            'Pipeline que valida testes de código/dados no Pull Request e dispara treino + avaliação automatizada ao fazer merge na `main`.',
          code: `name: MLOps CI-CD Pipeline
on:
  push:
    branches: [main]
jobs:
  test-and-train:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pytest tests/unit tests/data_validation
      - run: dvc pull data/processed/train.parquet.dvc
      - run: python src/train.py --seed 42 --register-challenger
      - run: python src/quality_gate.py --promote-if-better`,
        },
        {
          title: 'Contrato de Metadados de Reprodutibilidade por Execução (JSON)',
          language: 'json',
          explanation:
            'Registo imutável de proveniência (*Lineage*) ligando o modelo publicado ao código, dados e ambiente exatos que o geraram.',
          code: `{
  "model_name": "fraud_scorer",
  "version": "14",
  "git_commit": "a7c91e2",
  "dataset_dvc_md5": "8f1d4e9a2c3b7a10",
  "python_version": "3.11.9",
  "random_seed": 42,
  "metrics": { "roc_auc": 0.942, "pr_auc": 0.818 }
}`,
        },
      ],
      comparisonTable: {
        title: 'Níveis de Maturidade MLOps',
        headers: ['Dimensão', 'Nível 0 (Manual / Notebook)', 'Nível 1 (CT Automatizado)', 'Nível 2 (CI/CD + CT Completo)'],
        rows: [
          ['Treino & Deploy', 'Script manual + ficheiro `.pkl` copiado', 'Pipeline automático (Kubeflow/Airflow)', 'Pipeline + CI/CD automático por PR/Trigger'],
          ['Gestão de Features', 'SQL ad-hoc diferente no treino e API', 'Feature Store partilhada (Offline/Online)', 'Feature Store versionada + testes de contrato'],
          ['Validação Pré-Produção', 'Métrica num notebook', 'Avaliação no fim da pipeline', 'Champion vs. Challenger + Bias + Latency Gate'],
          ['Monitorização', 'Reclamação de utilizadores meses depois', 'Logs de predição e métricas básicas', 'Drift (PSI/KS) + Retreino automático'],
        ],
      },
      advantages: [
        'Reduz o tempo entre experimentação e produção de meses para dias enquanto garante auditabilidade total e estabilidade operacional.',
      ],
      limitations: [
        'Implementar infraestrutura MLOps pesada (Kubernetes + Kubeflow + Feature Store) antes de validar valor de negócio do primeiro modelo gera sobre-engenharia.',
      ],
      bestPractices: [
        'Começar pelo **MLOps pragmático**: reprodutibilidade Git + tracking MLflow + API containerizada com testes de contrato, evoluindo para Feature Store e CT conforme escala.',
        'Fixar sempre `random_state` / seeds e versões exatas de dependências (`uv.lock` / `requirements.lock`).',
      ],
      enterpriseUseCases: [
        'Plataformas de risco de crédito, deteção de fraude em tempo real, previsão de procura e manutenção preditiva.',
      ],
      relatedTechnologies: [
        { name: 'MLflow / DVC / Feast / Kubeflow / BentoML', relationship: 'Componentes modulares centrais do ecossistema MLOps open-source.' },
      ],
      callouts: [
        {
          variant: 'best-practice',
          title: 'Regra de Ouro: Nunca sirva um modelo cujo pré-processamento esteja fora do artefacto',
          content: 'Se o código de normalização ou tratamento de nulos viver num microserviço separado do ficheiro do modelo, qualquer atualização assíncrona cria Training-Serving Skew silencioso.',
        },
      ],
      summary: [
        'MLOps gere o ciclo conjunto Código + Dados + Modelo (CI/CD/CT) eliminando trabalho manual frágil e discrepâncias entre treino e produção.',
      ],
    },
    {
      id: 'mod22-cap02',
      number: '02',
      title: 'Versionamento de Dados, Qualidade & Feature Stores (Offline vs. Online)',
      subtitle: 'DVC, LakeFS/Iceberg time-travel, validação de schemas (Pandera/Great Expectations) e Point-in-Time joins contra Data Leakage.',
      definition: [
        'O Git não escala para gigabytes ou terabytes de ficheiros binários de treino. Ferramentas como **DVC (Data Version Control)**, **LakeFS** e formatos de tabela **Apache Iceberg** dão aos dados semântica Git (*commit, branch, time-travel*) sem duplicar ficheiros grandes no repositório.',
        'Já uma **Feature Store** (ex.: **Feast**, **Tecton**, **Hopsworks**) atua como camada unificada de definição e armazenamento de variáveis (*features*), fornecendo histórico em lote para treino (**Offline Store**) e leitura em milissegundos para inferência em tempo real (**Online Store**).',
      ],
      theory: [
        'Um dos erros mais traiçoeiros em ML tabular é o **Temporal Data Leakage**: usar acidentalmente num treino histórico o valor futuro de uma variável (ex.: `saldo_medio_30d` calculado após a data da fraude). A Feature Store resolve isto nativamente usando **Point-in-Time Joins (`ASOF JOIN`)**, reconstituindo exatamente o que o modelo saberia no timestamp exato do evento.',
        'Antes de treinar ou inferir, frameworks de validação de dados (**Pandera**, **Great Expectations**) garantem contratos rígidos: intervalos numéricos, ausência de nulos inesperados, cardinalidade de categorias e tipos corretos.',
      ],
      technicalDetails: [
        {
          id: 'mod22-cap02-sub01',
          title: 'Versionamento de Datasets: DVC vs. LakeFS / Apache Iceberg',
          content: [
            '**DVC**: guarda pequenos ficheiros ponteiro `.dvc` (com hash MD5/SHA) no Git enquanto os dados reais residem em S3/MinIO/GCS; ideal para equipas ML Python.',
            '**Apache Iceberg / LakeFS**: ideal para grandes Data Lakes corporativos onde tabelas inteiras suportam *snapshots* imutáveis e *zero-copy branching* para experiências.',
          ],
        },
        {
          id: 'mod22-cap02-sub02',
          title: 'Arquitetura Dual da Feature Store: Offline vs. Online',
          content: [
            '**Offline Store** (Parquet, BigQuery, Snowflake, Iceberg): armazena séries temporais completas de features para gerar datasets de treino sem fugas temporais.',
            '**Online Store** (Redis, DynamoDB, PostgreSQL): guarda apenas o valor mais recente por entidade (`user_id`, `card_id`) com latência < 5 ms para APIs síncronas.',
          ],
        },
        {
          id: 'mod22-cap02-sub03',
          title: 'Point-in-Time Joins (ASOF Join) Anti-Leakage',
          content: [
            'Dado um evento de rótulo no instante `t_evento`, o join recupera exclusivamente o registo mais recente da feature onde `t_feature <= t_evento` (e dentro de um TTL válido), nunca valores posteriores a `t_evento`.',
          ],
        },
        {
          id: 'mod22-cap02-sub04',
          title: 'Data Quality Gates (Pandera / Great Expectations)',
          content: [
            'Falhar rapidamente (*Fail-Fast*) quando um pipeline upstream altera unidades (ex.: cêntimos para euros) ou introduz 40% de valores nulos evita corromper o próximo treino automático.',
          ],
        },
      ],
      architecture: {
        description: [
          'Separação limpa entre ingestão única de features, armazenamento histórico Offline (com Point-in-Time join) e cache Online em baixa latência.',
        ],
        components: [
          {
            name: 'Feature Registry & Transformations',
            role: 'Definição única declarativa (Python/SQL) partilhada entre Ciência de Dados e Engenharia.',
            details: 'Elimina duplicação de cálculos entre notebooks e APIs.',
          },
          {
            name: 'Offline Store + DVC/Iceberg',
            role: 'Histórico completo auditável para treino reprodutível com time-travel.',
            details: 'Impede vazamento temporal de informação futura.',
          },
          {
            name: 'Online Store (Redis) + Materialization Job',
            role: 'Sincroniza continuamente valores recentes do Offline/Streaming para lookups < 5 ms.',
            details: 'Suporta inferência em tempo real com features agregadas pesadas.',
          },
        ],
      },
      usageExamples: [
        'Servir agregados de 30 dias (`tx_count_30d`, `avg_amount_7d`) numa API de fraude em < 10 ms sem recalcular milhões de linhas durante o pedido HTTP.',
      ],
      codeExamples: [
        {
          title: 'Definição de FeatureView no Feast (Offline Parquet + Online Redis)',
          language: 'python',
          explanation:
            'Especifica entidade, TTL e schema de features partilhadas entre pipelines de treino e microserviços de inferência.',
          code: `from datetime import timedelta
from feast import Entity, FeatureView, Field, FileSource
from feast.types import Float32, Int64

customer = Entity(name="customer_id", join_keys=["customer_id"])
tx_source = FileSource(path="s3://ml-features/tx_stats.parquet", timestamp_field="event_timestamp")

customer_tx_stats = FeatureView(
    name="customer_tx_stats",
    entities=[customer],
    ttl=timedelta(days=30),
    schema=[
        Field(name="tx_count_7d", dtype=Int64),
        Field(name="avg_ticket_30d", dtype=Float32),
    ],
    online=True,
    source=tx_source,
)`,
        },
        {
          title: 'Point-in-Time Correctness Join em SQL Analítico (ASOF / Window)',
          language: 'sql',
          explanation:
            'Garante no treino que cada transação recebe apenas o estado das features calculado ANTES ou NO instante exato da transação (zero data leakage).',
          code: `SELECT l.tx_id, l.tx_timestamp, l.is_fraud, f.tx_count_7d
FROM labels AS l
LEFT JOIN LATERAL (
  SELECT tx_count_7d
  FROM feature_customer_tx_stats AS fs
  WHERE fs.customer_id = l.customer_id
    AND fs.feature_ts <= l.tx_timestamp
  ORDER BY fs.feature_ts DESC
  LIMIT 1
) AS f ON TRUE;`,
        },
        {
          title: 'Versionamento Reprodutível de Dataset com DVC + Git (Bash)',
          language: 'bash',
          explanation:
            'Associa exatamente uma versão do dataset em S3/MinIO ao commit Git do código de treino.',
          code: `dvc init
dvc remote add -d mlstore s3://mlops-bucket/dvc-cache
dvc add data/processed/fraud_v2.parquet
git add data/processed/fraud_v2.parquet.dvc .gitignore
git commit -m "data: snapshot imutavel fraud_v2 (1.2M registos)"
dvc push`,
        },
      ],
      comparisonTable: {
        title: 'Offline Store vs. Online Store numa Feature Store',
        headers: ['Propriedade', 'Offline Store (Treino / Batch)', 'Online Store (Serving Real-Time)'],
        rows: [
          ['Tecnologias Típicas', 'Parquet, Apache Iceberg, BigQuery, Snowflake', 'Redis, DynamoDB, PostgreSQL'],
          ['Latência Alvo', 'Segundos a minutos (alta largura de banda)', '< 5–15 milissegundos (chave-valor)'],
          ['Dados Armazenados', 'Série temporal histórica completa (anos)', 'Apenas estado mais recente por entidade'],
          ['Operação Principal', 'Point-in-Time Join para N milhões de linhas', '`get_online_features(entity_ids=[...])`'],
        ],
      },
      advantages: [
        'Reutiliza features validadas entre múltiplas equipas/modelos, evita data leakage e suporta previsões síncronas rápidas com histórico rico.',
      ],
      limitations: [
        'Introduz complexidade operacional de materialização contínua (Sync Offline -> Online) e monitorização de atraso (*freshness SLA*).',
      ],
      bestPractices: [
        'Monitorizar a frescura (*freshness*) dos jobs de materialização para a Online Store: features desatualizadas degradam a inferência silenciosamente.',
        'Armazenar metadados e regras de validação (Pandera) junto ao código da Feature Store em Git.',
      ],
      enterpriseUseCases: [
        'Sistemas financeiros de scoring em tempo real, motores de recomendação e deteção de anomalias em streaming.',
      ],
      relatedTechnologies: [
        { name: 'Feast / DVC / Apache Iceberg / Pandera', relationship: 'Padrões open-source para dados versionados e Feature Stores híbridas.' },
      ],
      summary: [
        'Versionar dados (DVC/Iceberg) e unificar Offline/Online Feature Stores com Point-in-Time joins assegura reprodutibilidade e elimina skew e leakage.',
      ],
    },
    {
      id: 'mod22-cap03',
      number: '03',
      title: 'Experiment Tracking, Pipelines de Treino & Orquestração',
      subtitle: 'MLflow Tracking, DAGs reproduzíveis (Kubeflow, ZenML, Airflow, Metaflow), Optuna e ambientes containerizados.',
      definition: [
        '**Experiment Tracking** regista sistematicamente cada corrida de treino: hiperparâmetros, métricas de validação (AUC, F1, RMSE, latência), gráficos de confusão, commit Git e ficheiros de modelo. Já a **Orquestração de Pipelines** transforma scripts soltos em grafos acíclicos dirigidos (**DAGs**) modulares (*Ingest -> Validate -> Split -> Train -> Evaluate -> Register*) executáveis de forma elástica em CPU/GPU.',
      ],
      theory: [
        'Sem tracking estruturado, cientistas de dados perdem semanas a tentar recordar que combinação de features e hiperparâmetros produziu o melhor resultado há 15 dias.',
        'Orquestradores modernos orientados a ML (**Kubeflow Pipelines**, **ZenML**, **Metaflow**) tratam cada passo como um contentor isolado com caching de outputs: se o passo de pré-processamento não mudou, apenas o passo de treino re-executa poupando horas de computação.',
      ],
      technicalDetails: [
        {
          id: 'mod22-cap03-sub01',
          title: 'MLflow Tracking Server: Runs, Params, Metrics & Artifacts',
          content: [
            'Arquitetura padrão: API MLflow + PostgreSQL (metadados de runs/experiências) + Object Storage S3/MinIO (artefactos pesados de modelos, gráficos e ambientes).',
            'Suporta *nested runs* para registar todas as tentativas de otimização de hiperparâmetros (Optuna) agrupadas sob o estudo pai.',
          ],
        },
        {
          id: 'mod22-cap03-sub02',
          title: 'Pipelines Modulares com Caching & Isolamento por Passo',
          content: [
            'Passos intensivos em I/O (ETL/Spark) correm em nós CPU baratos; o passo de treino corre em nós GPU Spot (`nvidia-t4` / `a10g`) que desligam logo após terminar — otimizando drasticamente custos.',
          ],
        },
        {
          id: 'mod22-cap03-sub03',
          title: 'Splits Sem Vazamento & Cross-Validation Temporal',
          content: [
            'Para dados temporais (fraude, vendas, logs), `train_test_split` aleatório vaza o futuro para o passado; usar sempre **TimeSeriesSplit / Out-of-Time (OOT) Validation** garantindo que o conjunto de teste é estritamente posterior ao treino.',
          ],
        },
        {
          id: 'mod22-cap03-sub04',
          title: 'Ambientes Determinísticos com Docker, uv & Conda Lockfiles',
          content: [
            'Gravar `conda.yaml` / `uv.lock` e imagem Docker base assinada por digest SHA-256 assegura que o treino pode ser re-executado identicamente daqui a 12 meses para auditoria.',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura de treino orquestrado ligando orquestrador DAG (Kubeflow/ZenML/Airflow), nós GPU elásticos e servidor centralizado MLflow + S3.',
        ],
        components: [
          {
            name: 'Pipeline Orchestrator (Kubeflow / ZenML / Airflow)',
            role: 'Agenda passos, gere dependências, caching de artefactos e retries.',
            details: 'Aloca CPU para ETL e GPU apenas no passo de treino.',
          },
          {
            name: 'MLflow Tracking + Metadata DB (PostgreSQL)',
            role: 'Indexa todas as experiências, métricas, tags Git e parâmetros para comparação.',
            details: 'Permite filtrar e comparar centenas de corridas num único ecrã.',
          },
          {
            name: 'Artifact Store (S3 / MinIO / Azure Blob)',
            role: 'Armazena pesos de modelos, assinaturas de schema, relatórios SHAP e lockfiles.',
            details: 'Imutável e acessível pelo serviço de deployment.',
          },
        ],
      },
      usageExamples: [
        'Executar uma pesquisa de 30 trials Optuna num pipeline agendado registando automaticamente apenas o melhor modelo no MLflow.',
      ],
      codeExamples: [
        {
          title: 'Treino Instrumentado com MLflow + Assinatura de Input/Output (Python)',
          language: 'python',
          explanation:
            'Regista parâmetros, métricas OOT e a assinatura exata de colunas (`infer_signature`) para impedir erros de tipo no serving.',
          code: `import mlflow
from mlflow.models import infer_signature

mlflow.set_tracking_uri("http://mlflow.internal:5000")
mlflow.set_experiment("fraud-detection-v2")

with mlflow.start_run(run_name="lgbm-oot-candidate"):
    mlflow.log_params({"max_depth": 6, "learning_rate": 0.05, "seed": 42})
    # ... treino do pipeline clf ...
    mlflow.log_metrics({"oot_pr_auc": 0.841, "oot_f1": 0.792})
    sig = infer_signature(X_train, clf.predict_proba(X_train))
    mlflow.sklearn.log_model(clf, artifact_path="model", signature=sig)`,
        },
        {
          title: 'Definição de Pipeline Modular com ZenML / Kubeflow Style (Python)',
          language: 'python',
          explanation:
            'Separa ingestão, treino e avaliação como passos testáveis isoladamente com passagem explícita de artefactos.',
          code: `from zenml import pipeline, step

@step
def load_validated_data() -> dict:
    return {"rows": 120000, "path": "s3://mlops/train.parquet"}

@step
def train_model(dataset: dict) -> dict:
    return {"model_uri": "runs:/abc123/model", "pr_auc": 0.841}

@pipeline
def continuous_training_pipeline():
    data = load_validated_data()
    train_model(data)`,
        },
        {
          title: 'Split Temporal Out-of-Time (OOT) Anti-Leakage (Python)',
          language: 'python',
          explanation:
            'Garante validação realista ordenando cronologicamente em vez de baralhar eventos futuros no conjunto de treino.',
          code: `def temporal_split(records: list[dict], cutoff_iso: str):
    train = [r for r in records if r["event_ts"] < cutoff_iso]
    oot_test = [r for r in records if r["event_ts"] >= cutoff_iso]
    return train, oot_test`,
        },
      ],
      comparisonTable: {
        title: 'Orquestradores de Pipelines ML',
        headers: ['Ferramenta', 'Abordagem', 'Ponto Forte', 'Melhor Cenário'],
        rows: [
          ['Kubeflow Pipelines', 'Kubernetes-native (Argo Workflows)', 'Isolamento total em contentores GPU', 'Equipas ML grandes sobre Kubernetes'],
          ['ZenML / Metaflow', 'Pythonic wrapper agnóstico', 'Fácil de correr local e escalar na cloud', 'Produtividade rápida sem lock-in'],
          ['Apache Airflow / Dagster', 'Orquestrador de Dados + DAGs', 'Integração nativa com ETL/Spark/dbt', 'Pipelines tabulares ligados ao Data Warehouse'],
          ['MLflow Projects / Tracking', 'Tracking + Registry universal', 'Padrão de facto para métricas e artefactos', 'Quase todas as stacks MLOps'],
        ],
      },
      advantages: [
        'Elimina perda de experiências, poupa custos de computação via step caching e separa infraestrutura de dados do algoritmo.',
      ],
      limitations: [
        'Manter Kubeflow completo exige competências sólidas de Kubernetes; equipas pequenas beneficiam mais de MLflow + Dagster/ZenML ou serviços geridos.',
      ],
      bestPractices: [
        'Registar sempre o `git_commit` e o hash do dataset como tags dentro de cada run MLflow.',
        'Garantir idempotência nos passos da pipeline para poder re-executar passos falhados com segurança.',
      ],
      enterpriseUseCases: [
        'Fábricas de modelos multi-região (ex.: um modelo por país ou categoria de produto treinados automaticamente em paralelo).',
      ],
      relatedTechnologies: [
        { name: 'Optuna / Weights & Biases / Ray Train', relationship: 'Alternativas e complementos para experiment tracking e tuning distribuído.' },
      ],
      summary: [
        'Experiment Tracking centralizado e pipelines DAG modulares são a base da repetibilidade científica e operacional em ML.',
      ],
    },
    {
      id: 'mod22-cap04',
      number: '04',
      title: 'Model Registry, Empacotamento & Quality Gates antes de Produção',
      subtitle: 'Aliases Champion/Challenger, formatos portáveis (ONNX, Safetensors), testes de slice, fairness e orçamento de latência p95.',
      definition: [
        'O **Model Registry** é o catálogo governado de modelos candidatos e produtivos: cada modelo aprovado num treino ganha uma versão incremental (`v14`), metadados completos, assinatura de entrada/saída e **Aliases** dinâmicos (`@challenger`, `@champion`, `@archived`).',
        'Antes de qualquer `@challenger` substituir o `@champion`, um **Quality Gate automatizado** executa uma bateria de provas determinísticas e estatísticas: acurácia global superior, ausência de regressão em segmentos críticos (*Slice Evaluation*), equidade (*Fairness*) e latência p95 dentro do SLA.',
      ],
      theory: [
        'Avaliar apenas uma média global (ex.: `Accuracy = 95%`) esconde falhas catastróficas em subgrupos minoritários (ex.: clientes móveis ou transações internacionais com apenas `62%`). Os **Behavioral & Slice Tests** validam o modelo em subconjuntos de negócio obrigatórios.',
        'No empacotamento, formatos portáveis livres de execução arbitrária de código — como **ONNX** (para tabulares/visão em C++/ONNX Runtime até 5x mais rápido) e **Safetensors** (para pesos PyTorch/LLM sem risco de RCE de `.pkl`) — são obrigatórios em arquiteturas maduras.',
      ],
      technicalDetails: [
        {
          id: 'mod22-cap04-sub01',
          title: 'Aliases Modernos (@champion / @challenger) vs. Stages Legados',
          content: [
            'No MLflow moderno, aliases mutáveis (`models:/fraud_scorer@champion`) substituíram os antigos estágios fixos (`Staging`/`Production`), permitindo apontar o serviço de inferência diretamente para `@champion` e fazer rollback instantâneo movendo o alias para `v13`.',
          ],
        },
        {
          id: 'mod22-cap04-sub02',
          title: 'Empacotamento Seguro & Portável: ONNX & Safetensors vs. Pickle',
          content: [
            'Ficheiros Python `pickle` / `.pt` legados executam código arbitrário durante `pickle.load()`, representando um vetor grave de RCE na cadeia de fornecimento.',
            '**ONNX** exporta o grafo computacional estático (acelerável por TensorRT/ONNX Runtime) e **Safetensors** armazena apenas tensores puros em memória mapeada *zero-copy*.',
          ],
        },
        {
          id: 'mod22-cap04-sub03',
          title: 'Quality Gate Multi-Critério (Métrica + Slice + Latência p95 + Tamanho)',
          content: [
            'Promoção automática só ocorre se: `challenger.pr_auc >= champion.pr_auc`, todas as fatias críticas (*slices*) cumprem o piso mínimo, e o benchmark de 1.000 inferências cumpre `p95_latency_ms <= sla_ms`.',
          ],
        },
        {
          id: 'mod22-cap04-sub04',
          title: 'Fairness Gate & Explicabilidade (SHAP) para Regulação',
          content: [
            'Em setores regulados (banca, saúde, RH), o gate valida disparidade máxima entre grupos protegidos (*Demographic Parity / Equalized Odds*) e gera valores SHAP médios para o **Model Card**.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo de promoção controlada no Model Registry com validação de assinatura, conversão ONNX/Safetensors e gate Champion vs. Challenger.',
        ],
        components: [
          {
            name: 'Model Registry (MLflow / HuggingFace Enterprise)',
            role: 'Armazena versões imutáveis e aliases mutáveis (@champion, @challenger).',
            details: 'Desacopla o treino da infraestrutura de serving.',
          },
          {
            name: 'Automated Evaluation & Stress Harness',
            role: 'Compara Champion vs. Challenger no mesmo Golden Holdout Test Set + mede latência p95.',
            details: 'Garante comparação justa e evita regressões de performance.',
          },
          {
            name: 'Model Card & Artifact Signer',
            role: 'Gera ficha técnica auditável e assina hashes SHA-256 / Sigstore do artefacto.',
            details: 'Assegura integridade entre o build CI e o cluster de produção.',
          },
        ],
      },
      usageExamples: [
        'Automatizar a promoção semanal de um modelo de previsão sem nunca degradar a latência da API nem quebrar um segmento regional.',
      ],
      codeExamples: [
        {
          title: 'Gate Automático Champion vs. Challenger com MLflow Aliases (Python)',
          language: 'python',
          explanation:
            'Compara métricas e latência p95 do modelo candidato contra o atual `@champion` e atualiza o alias apenas se todos os critérios passarem.',
          code: `def should_promote(champion: dict, challenger: dict, max_p95_ms: float = 25.0) -> tuple[bool, str]:
    if challenger["pr_auc"] < champion["pr_auc"] - 0.002:
        return False, "REPROVADO: regressao de PR-AUC"
    if challenger["min_slice_f1"] < 0.72:
        return False, "REPROVADO: slice critico abaixo de 0.72"
    if challenger["p95_latency_ms"] > max_p95_ms:
        return False, f"REPROVADO: latencia p95 {challenger['p95_latency_ms']}ms > {max_p95_ms}ms"
    return True, "APROVADO PARA PROMOCAO @champion"`,
        },
        {
          title: 'Exportação Segura para ONNX e Inferência Rápida com ONNX Runtime (Python)',
          language: 'python',
          explanation:
            'Converte um modelo scikit-learn para `.onnx`, removendo dependência de código Python arbitrário e reduzindo latência de inferência.',
          code: `from skl2onnx import convert_sklearn
from skl2onnx.common.data_types import FloatTensorType
import onnxruntime as rt

initial_type = [("float_input", FloatTensorType([None, 12]))]
onnx_model = convert_sklearn(pipeline, initial_types=initial_type)
with open("fraud_v14.onnx", "wb") as f:
    f.write(onnx_model.SerializeToString())

sess = rt.InferenceSession("fraud_v14.onnx", providers=["CPUExecutionProvider"])`,
        },
        {
          title: 'Promoção Programática de Alias & Model Tagging no MLflow (Python)',
          language: 'python',
          explanation:
            'Usa `MlflowClient` para mover o alias `@champion` de forma atómica após aprovação no Quality Gate.',
          code: `from mlflow import MlflowClient

client = MlflowClient()
client.set_model_version_tag("fraud_scorer", "14", "quality_gate", "passed")
client.set_registered_model_alias("fraud_scorer", "champion", "14")`,
        },
      ],
      advantages: [
        'Transforma a passagem a produção num processo determinístico e auditável, permitindo rollbacks instantâneos via mudança de alias.',
      ],
      limitations: [
        'Algumas bibliotecas customizadas com lógica complexa não convertem facilmente para ONNX, exigindo wrappers `pyfunc` containerizados.',
      ],
      bestPractices: [
        'Validar sempre o modelo candidato sobre o **mesmo** conjunto de teste holdout congelado usado para avaliar o `@champion` atual.',
        'Incluir pelo menos um teste de regressão *invariance/directional* (ex.: aumentar rendimento em modelo de crédito não pode piorar score se tudo o resto for igual).',
      ],
      enterpriseUseCases: [
        'Bancos, seguradoras e marketplaces com dezenas de releases de modelos por semana sob controlo de risco.',
      ],
      relatedTechnologies: [
        { name: 'ONNX Runtime / Safetensors / Sigstore Cosign', relationship: 'Padrões de portabilidade, aceleração e assinatura criptográfica de modelos.' },
      ],
      summary: [
        'Model Registry com aliases `@champion`/`@challenger`, formatos seguros (ONNX/Safetensors) e Quality Gates multi-critério blindam a entrada em produção.',
      ],
    },
    {
      id: 'mod22-cap05',
      number: '05',
      title: 'Arquiteturas de Model Serving & Estratégias de Deployment Seguro',
      subtitle: 'Batch vs. Real-Time (Triton, KServe, BentoML, Ray Serve) vs. Streaming, Canary, Shadow Mode e Autoscaling GPU.',
      definition: [
        '**Model Serving** disponibiliza um modelo empacotado para consumir dados reais e produzir previsões dentro dos SLAs de latência e débito do negócio. A escolha do padrão certo — **Batch Scoring**, **Online Real-Time (REST/gRPC)** ou **Streaming** — e da estratégia de rollout (**Canary**, **Shadow**, **Blue/Green**) determina custo de infraestrutura e segurança contra incidentes.',
      ],
      theory: [
        'Nem todo modelo precisa de uma API 24/7 com GPU dedicada: se o departamento de marketing usa previsões de churn uma vez por noite, **Batch Scoring** em Spark/Ray custa 10x menos.',
        'Para inferência síncrona (< 50 ms), motores especializados (**NVIDIA Triton**, **KServe**, **BentoML**, **Ray Serve**) implementam *Dynamic Batching* (agrupa múltiplos pedidos simultâneos para saturar a GPU eficientemente), carregamento multi-modelo e autoscaling baseado em fila ou métricas GPU (*DCGM*) em vez de apenas CPU.',
      ],
      technicalDetails: [
        {
          id: 'mod22-cap05-sub01',
          title: 'Batch vs. Real-Time REST/gRPC vs. Streaming (Kafka)',
          content: [
            '**Batch**: campanhas, scoring diário de risco, recomendações pré-calculadas para Redis.',
            '**Real-Time**: fraude em pagamentos, pricing dinâmico, pesquisa/LLM interativo.',
            '**Streaming (Kafka + Flink/BentoML)**: enriquecimento contínuo de telemetria IoT ou eventos SecOps em sub-segundo.',
          ],
        },
        {
          id: 'mod22-cap05-sub02',
          title: 'Motores Especializados: Triton Inference Server, KServe & BentoML',
          content: [
            '**NVIDIA Triton**: serve simultaneamente PyTorch, TensorRT, ONNX e Python backends em gRPC/HTTP com *dynamic batching* e instâncias concorrentes na mesma GPU.',
            '**KServe**: padrão Kubernetes sobre Knative/Istio permitindo *scale-to-zero* e traffic splitting declarativo; **BentoML**: empacotamento Python limpo com pipelines multi-modelo (*Runners*).',
          ],
        },
        {
          id: 'mod22-cap05-sub03',
          title: 'Shadow Deployment (Dark Launch) vs. Canary Rollout',
          content: [
            '**Shadow Mode**: duplica assincronamente 100% do tráfego real para o modelo `@challenger` sem mostrar a sua resposta ao utilizador; permite validar latência real, uso de memória e correlação de previsões com zero risco para o negócio.',
            '**Canary Rollout**: após passar no Shadow, desvia progressivamente 5% -> 25% -> 100% do tráfego real com rollback automático se p95 ou erro HTTP subir.',
          ],
        },
        {
          id: 'mod22-cap05-sub04',
          title: 'Logging Assíncrono de Predições (Payload Logging)',
          content: [
            'Cada predição em produção grava de forma assíncrona (sem bloquear a resposta HTTP) um registo estruturado `(prediction_id, timestamp, model_version, features, output, latency_ms)` para Kafka/S3 — matéria-prima indispensável para deteção de drift e avaliação com ground truth.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ligação entre Feature Store (zero skew), motores de serving Batch/Online com Shadow/Canary e pipeline de monitorização de drift.',
        ],
        diagramId: 'mlops-feature-serving-drift',
        components: [
          {
            name: 'Feature Store Client (Online Redis)',
            role: 'Enriquece o pedido HTTP mínimo (`user_id`) com dezenas de features em < 5 ms.',
            details: 'Mantém paridade exata com o treino Offline.',
          },
          {
            name: 'Model Server + Traffic Router (KServe / Triton / BentoML)',
            role: 'Executa dynamic batching e distribui tráfego entre Champion, Canary e Shadow.',
            details: 'Autoescala com base em profundidade de fila e utilização GPU.',
          },
          {
            name: 'Prediction Logger (Async Kafka -> Lake)',
            role: 'Captura inputs e outputs produtivos sem adicionar latência ao cliente.',
            details: 'Alimenta dashboards de Data Drift e futuros datasets de retreino.',
          },
        ],
      },
      usageExamples: [
        'Lançar um novo modelo de pricing em Shadow Mode durante 72h antes de começar a afetar preços reais para clientes em Canary 5%.',
      ],
      codeExamples: [
        {
          title: 'Serviço BentoML Multi-Modelo com Adaptive Batching (Python)',
          language: 'python',
          explanation:
            'Define um endpoint Python de produção com tipagem estrita e batching automático no runtime.',
          code: `import bentoml
import numpy as np

@bentoml.service(resources={"cpu": "2", "memory": "2Gi"}, traffic={"timeout": 5})
class FraudScoringService:
    bento_model = bentoml.models.get("fraud_scorer:champion")

    def __init__(self) -> None:
        self.model = self.bento_model.load_model()

    @bentoml.api(batchable=True, max_batch_size=32, max_latency_ms=20)
    def predict(self, features: np.ndarray) -> np.ndarray:
        return self.model.predict_proba(features)[:, 1]`,
        },
        {
          title: 'Deployment KServe com Canary Traffic Split 90/10 (YAML)',
          language: 'yaml',
          explanation:
            'Manifesto declarativo Kubernetes KServe encaminhando 90% para a revisão estável e 10% para a nova revisão candidata.',
          code: `apiVersion: serving.kserve.io/v1beta1
kind: InferenceService
metadata:
  name: fraud-scorer
spec:
  predictor:
    canaryTrafficPercent: 10
    model:
      modelFormat: { name: onnx }
      storageUri: s3://mlops-models/fraud_scorer/v14/
      resources:
        limits: { cpu: "2", memory: 4Gi }`,
        },
        {
          title: 'Router Shadow Mode Assíncrono em API FastAPI/Python (Python)',
          language: 'python',
          explanation:
            'Devolve ao cliente apenas a resposta síncrona do `@champion` enquanto dispara avaliação silenciosa do `@challenger` para auditoria comparativa.',
          code: `import asyncio

async def predict_with_shadow(payload: dict, champion, challenger, logger):
    champ_score = champion.predict(payload)
    async def run_shadow():
        try:
            shad_score = challenger.predict(payload)
            logger.info({"champ": champ_score, "shadow": shad_score})
        except Exception:
            pass
    asyncio.create_task(run_shadow())
    return {"score": champ_score, "model": "champion"}`,
        },
      ],
      comparisonTable: {
        title: 'Escolha da Estratégia de Deployment de Modelos',
        headers: ['Estratégia', 'Risco para Utilizador', 'Custo Extra Infra', 'Objetivo Principal'],
        rows: [
          ['Shadow Mode (Dark Launch)', 'Zero (resposta ignorada)', '2x inferência temporária', 'Validar latência, erros e comportamento em dados reais'],
          ['Canary (5% -> 25% -> 100%)', 'Limitado a % configurada', 'Mínimo (escala gradual)', 'Validar métricas de negócio reais com rollback rápido'],
          ['Blue / Green', 'Baixo (switch instantâneo)', '2x durante transição', 'Troca atómica com rollback imediato mantendo versão anterior'],
          ['Multi-Armed Bandit / A-B', 'Controlado por algoritmo', '1x (tráfego particionado)', 'Otimizar conversão/receita entre múltiplos modelos'],
        ],
      },
      advantages: [
        'Elimina deploys "big bang" arriscados e extrai máxima eficiência de CPUs/GPUs através de batching dinâmico.',
      ],
      limitations: [
        'Shadow Mode em modelos altamente mutativos (ou LLMs caros) duplica custos de tokens/GPU durante a janela de teste se aplicado a 100% do tráfego.',
      ],
      bestPractices: [
        'Aplicar **Shadow Sampling** (ex.: 10% do tráfego) em modelos pesados ou LLMs caros para validar comportamento sem duplicar toda a fatura.',
        'Garantir readiness/liveness probes que só marcam o pod como `Ready` depois de o modelo estar carregado em RAM/VRAM (evitando cold-start errors).',
      ],
      enterpriseUseCases: [
        'APIs de risco, recomendação em e-commerce e endpoints multi-modelo em Kubernetes com KServe/Triton.',
      ],
      relatedTechnologies: [
        { name: 'NVIDIA Triton / KServe / BentoML / Ray Serve / Istio', relationship: 'Motores padrão de serving escalável e roteamento Canary.' },
      ],
      summary: [
        'Escolher corretamente entre Batch e Real-Time e aplicar Shadow + Canary Rollouts reduz incidentes de produção a quase zero.',
      ],
    },
    {
      id: 'mod22-cap06',
      number: '06',
      title: 'Monitorização Contínua, Data Drift, Concept Drift & Retreino Automático (CT)',
      subtitle: 'Population Stability Index (PSI), teste Kolmogorov-Smirnov (KS), Prediction Drift, Delayed Labels e gatilhos de Continuous Training.',
      definition: [
        'Modelos de ML degradam silenciosamente ao longo do tempo (*Model Rot*): as distribuições dos dados de entrada mudam (**Data / Covariate Drift**) ou a relação entre esses dados e o resultado real altera-se (**Concept Drift** — ex.: novos hábitos de consumo ou novas táticas de fraude). Monitorização MLOps mede ambos continuamente e aciona pipelines de **Continuous Training (CT)** antes que o impacto financeiro ocorra.',
      ],
      theory: [
        'Distinguir os três tipos de desvio é essencial: **1) Data Drift (`P(X)`)** — as features de entrada mudaram (detetável de imediato sem precisar do rótulo verdadeiro!); **2) Prediction Drift (`P(Ŷ)`)** — o modelo começou a prever muito mais positivos ou negativos do que o habitual; **3) Concept Drift (`P(Y|X)`)** — a acurácia/F1 real caiu após comparar com os rótulos verdadeiros (*Ground Truth*) que muitas vezes chegam dias ou semanas depois (**Delayed Labels**).',
      ],
      technicalDetails: [
        {
          id: 'mod22-cap06-sub01',
          title: 'Métricas Estatísticas de Data Drift: PSI, KS Test & Jensen-Shannon',
          content: [
            '**PSI (Population Stability Index)**: métrica clássica da indústria financeira comparando proporções por *bucket/decil* entre treino (referência) e produção. Regra prática: `PSI < 0.10` estável; `0.10 <= PSI < 0.25` alerta moderado; `PSI >= 0.25` drift severo exigindo ação.',
            '**Teste Kolmogorov-Smirnov (KS)**: não-paramétrico para variáveis contínuas; **Qui-Quadrado / Jensen-Shannon** para categorias.',
          ],
        },
        {
          id: 'mod22-cap06-sub02',
          title: 'Concept Drift & Tratamento de Delayed Labels (Ground Truth Atrasado)',
          content: [
            'Em fraude ou incumprimento de crédito, o rótulo verdadeiro (`chargeback` ou `default`) só aparece 30–90 dias depois. O sistema deve ingerir rótulos retroativos por `prediction_id`, calcular métricas em janelas móveis e usar Data/Prediction Drift como indicadores precoces enquanto os rótulos não chegam.',
          ],
        },
        {
          id: 'mod22-cap06-sub03',
          title: 'Políticas de Retreino Automático (Scheduled vs. Drift-Triggered CT)',
          content: [
            'Combinar retreino periódico seguro (ex.: semanal com janela deslizante de 6 meses) com gatilhos baseados em eventos (quando `PSI >= 0.25` em 2+ features principais durante 48h consecutivas ou quando F1 cai abaixo do limiar).',
            'Incluir *cooldown* e alerta humano para evitar loops infinitos de retreino caso a origem seja um bug de ingestão de dados.',
          ],
        },
        {
          id: 'mod22-cap06-sub04',
          title: 'Distinguir Bug de Dados de Drift Real de Negócio',
          content: [
            'Se 80% das features mostrarem drift exatamente às 02:00 após um deploy de ETL, não é comportamento do cliente — é um bug de schema/pipeline! Validar primeiro a integridade dos dados antes de lançar um retreino cego que aprenderia lixo.',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura de observabilidade ML ligando logs de predição e rótulos tardios a motores de cálculo PSI/KS e ao trigger de Continuous Training.',
        ],
        components: [
          {
            name: 'Reference vs. Current Window Comparator',
            role: 'Compara distribuição de features em produção contra baseline congelada do treino.',
            details: 'Calcula PSI, KS e taxa de valores nulos/fora de gama por feature.',
          },
          {
            name: 'Ground Truth Joiner (Delayed Labels)',
            role: 'Associa resultados reais tardios às predições históricas via `prediction_id`.',
            details: 'Expõe degradação real de AUC/Precision/Recall no tempo.',
          },
          {
            name: 'Alerting & CT Orchestrator Trigger',
            role: 'Verifica se não há falha de pipeline e dispara retreino ou recalibração.',
            details: 'Aplica cooldown e envia relatório para aprovação/Canary.',
          },
        ],
      },
      usageExamples: [
        'Detetar em 24 horas que uma campanha promocional alterou o perfil dos pedidos de crédito (`PSI = 0.31`) e disparar retreino validado.',
      ],
      codeExamples: [
        {
          title: 'Cálculo Exato do Population Stability Index (PSI) para Data Drift (Python)',
          language: 'python',
          explanation:
            'Implementação transparente e determinística do PSI comparando proporções por bin entre dataset de referência e janela atual.',
          code: `import math

def calculate_psi(expected_pcts: list[float], actual_pcts: list[float], eps: float = 1e-6) -> float:
    psi = 0.0
    for e, a in zip(expected_pcts, actual_pcts):
        e_c = max(e, eps)
        a_c = max(a, eps)
        psi += (a_c - e_c) * math.log(a_c / e_c)
    return round(psi, 4)

psi_val = calculate_psi([0.25, 0.25, 0.25, 0.25], [0.10, 0.20, 0.30, 0.40])
print(f"PSI={psi_val} -> {'DRIFT SEVERO' if psi_val >= 0.25 else 'ESTAVEL'}")`,
        },
        {
          title: 'Relatório de Data Drift Automatizado com Evidently AI (Python)',
          language: 'python',
          explanation:
            'Gera em poucas linhas métricas de drift por coluna e resumo JSON pronto para alimentar alertas Prometheus ou triggers de pipeline.',
          code: `from evidently.report import Report
from evidently.metric_preset import DataDriftPreset

report = Report(metrics=[DataDriftPreset()])
report.run(reference_data=ref_df, current_data=prod_df)
summary = report.as_dict()
drift_detected = summary["metrics"][0]["result"]["dataset_drift"]`,
        },
        {
          title: 'Política de Gatilho Continuous Training com Proteção Anti-Bug (YAML)',
          language: 'yaml',
          explanation:
            'Regras declarativas garantindo que o retreino automático só dispara se a qualidade de dados passar e o cooldown estiver respeitado.',
          code: `continuous_training:
  cooldown_hours: 72
  preconditions:
    - "null_rate_delta < 0.05"
    - "schema_check == 'PASS'"
  triggers:
    - metric: max_feature_psi
      threshold: 0.25
      consecutive_windows: 2
    - metric: rolling_7d_pr_auc
      below: 0.78`,
        },
      ],
      comparisonTable: {
        title: 'Tipos de Drift & Como Medir',
        headers: ['Tipo de Desvio', 'O que Muda', 'Precisa Ground Truth?', 'Métrica / Remédio'],
        rows: [
          ['Data / Covariate Drift', 'Distribuição dos inputs `P(X)`', 'Não (imediato)', 'PSI, KS Test, JS Divergence -> investigar ETL ou retreinar'],
          ['Prediction Drift', 'Distribuição das saídas `P(Ŷ)`', 'Não (imediato)', 'PSI sobre scores preditos -> alerta precoce de anomalia'],
          ['Concept Drift', 'Relação real `P(Y|X)`', 'Sim (Delayed Labels)', 'Queda de F1/AUC/MAE -> retreino obrigatório com novos rótulos'],
        ],
      },
      advantages: [
        'Prolonga o ROI dos modelos em produção e substitui reações tardias a prejuízos por manutenção preditiva automatizada.',
      ],
      limitations: [
        'Testes estatísticos simples como KS em amostras enormes (> 1M linhas) tornam-se hipersensíveis e sinalizam falsos desvios irrelevantes; usar distâncias de efeito como PSI ou Wasserstein.',
      ],
      bestPractices: [
        'Ponderar o alerta de drift pela **importância da feature (SHAP/Feature Importance)**: drift numa feature irrelevante não exige retreino urgente.',
        'Manter sempre uma janela de referência recente + conjunto baseline histórico para distinguir choques sazonais esperados (Black Friday) de degradação estrutural.',
      ],
      enterpriseUseCases: [
        'Monitorização contínua de modelos de risco de crédito, churn, deteção de anomalias e previsão de procura.',
      ],
      relatedTechnologies: [
        { name: 'Evidently AI / NannyML / Arize / WhyLabs', relationship: 'Plataformas líderes para deteção de Data/Concept Drift e estimação de performance sem rótulos.' },
      ],
      summary: [
        'Combinar monitorização imediata de Data/Prediction Drift (PSI/KS) com reconciliação de Delayed Labels garante que o Continuous Training atua no momento certo.',
      ],
    },
    {
      id: 'mod22-cap07',
      number: '07',
      title: 'LLMOps & FMOps: Adaptação da Stack MLOps para Modelos Generativos',
      subtitle: 'Prompt & RAG Registry, Evals contínuos em vez de F1/RMSE, LoRA/QLoRA fine-tuning, KV-Cache serving (vLLM) e gestão de tokens.',
      definition: [
        '**LLMOps (Large Language Model Operations)** estende os princípios de MLOps para modelos fundacionais e pipelines generativos/RAG. Enquanto no MLOps clássico o foco é treinar modelos tabulares do zero e vigiar `PSI/F1`, em LLMOps raramente se treina o modelo base: gere-se o ciclo de **Prompts**, **Índices Vetoriais/RAG**, **Fine-Tuning ligeiro (LoRA/QLoRA)**, **Avaliações Semânticas (Evals)**, **Guardrails** e **Serving otimizado de memória GPU**.',
      ],
      theory: [
        'Em LLMOps, o "modelo em produção" é na verdade um **sistema composto**: `Modelo Base + System Prompt + Chunking/Embeddings + Retriever/Reranker + Guardrails`. Alterar o chunk size ou o modelo de embeddings pode impactar a qualidade tanto quanto trocar o próprio LLM — logo todo o grafo composto precisa de versionamento e avaliação em conjunto.',
      ],
      technicalDetails: [
        {
          id: 'mod22-cap07-sub01',
          title: 'Versionamento Composto: Prompt + Modelo + Índice RAG + Parâmetros',
          content: [
            'Registar em MLflow/Langfuse não apenas pesos, mas o *bundle* completo: `prompt_version`, `base_model`, `temperature`, `embedding_model`, `chunk_size` e `top_k`.',
          ],
        },
        {
          id: 'mod22-cap07-sub02',
          title: 'Avaliação em LLMOps vs. MLOps Clássico',
          content: [
            'Saídas abertas de texto não têm um único valor escalar exato; combinam-se verificações estruturais (JSON Schema válido, presença de citações) com **LLM-as-a-Judge** (Faithfulness, Context Recall, Answer Relevance) e revisão humana amostral.',
          ],
        },
        {
          id: 'mod22-cap07-sub03',
          title: 'Fine-Tuning Eficiente (PEFT / LoRA / QLoRA) & Alinhamento (DPO)',
          content: [
            'Em vez de treinar todos os biliões de parâmetros (*Full Fine-Tuning*), técnicas **LoRA / QLoRA** ajustam adaptadores leves (< 1–2% dos pesos) em 4-bit numa única GPU A100/H100, podendo servir múltiplos adaptadores LoRA por cliente no mesmo servidor **vLLM** (*Multi-LoRA Serving*).',
          ],
        },
        {
          id: 'mod22-cap07-sub04',
          title: 'Otimização de Inferência Generativa: TTFT, Batching & Semantic Caching',
          content: [
            'A inferência LLM é limitada por largura de banda de memória HBM no *decode*. Serving com **PagedAttention (vLLM/SGLang)**, **Prefix Caching** e **Speculative Decoding** reduz TTFT e duplica o throughput por GPU.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo LLMOps conectando curadoria de datasets/feedback, fine-tuning LoRA opcional, Prompt/RAG Registry, Evaluation Harness e serving otimizado vLLM com tracing.',
        ],
        components: [
          {
            name: 'Prompt, Index & LoRA Registry',
            role: 'Versiona prompts, configurações RAG e adaptadores LoRA como unidade testável.',
            details: 'Permite A/B testing entre variantes sem redeploy de código.',
          },
          {
            name: 'Eval & Safety Harness (CI + Online)',
            role: 'Avalia Faithfulness, latência TTFT e resistência a Prompt Injection antes de promover.',
            details: 'Transforma feedback negativo dos utilizadores em novos testes Golden Dataset.',
          },
          {
            name: 'vLLM Multi-LoRA & Telemetry Collector',
            role: 'Serve múltiplos casos de uso na mesma GPU e regista spans OTel de tokens/custo.',
            details: 'Maximiza utilização de hardware e visibilidade FinOps.',
          },
        ],
      },
      usageExamples: [
        'Avaliar se um modelo Llama 32B com adaptador QLoRA interno iguala a qualidade de um modelo API externo em classificação jurídica com 60% menos custo.',
      ],
      codeExamples: [
        {
          title: 'Configuração Declarativa de Fine-Tuning QLoRA Reprodutível (YAML)',
          language: 'yaml',
          explanation:
            'Parametrização típica de treino eficiente de adaptador LoRA em 4-bit registável como artefacto versionado no MLflow.',
          code: `base_model: Qwen/Qwen2.5-14B-Instruct
quantization: nf4_4bit
lora:
  r: 16
  lora_alpha: 32
  target_modules: [q_proj, k_proj, v_proj, o_proj]
  lora_dropout: 0.05
training:
  seed: 42
  epochs: 3
  learning_rate: 2.0e-4
  max_seq_len: 4096`,
        },
        {
          title: 'Registo de Sistema RAG Composto no MLflow / Trace Store (Python)',
          language: 'python',
          explanation:
            'Agrupa versão de prompt, modelo, retriever e scores de avaliação numa única execução rastreável.',
          code: `def log_llmops_bundle(tracker, cfg: dict, eval_scores: dict):
    tracker.log_params({
        "llm_model": cfg["model"],
        "prompt_version": cfg["prompt_v"],
        "embedding_model": cfg["embed_model"],
        "chunk_size": cfg["chunk_size"],
        "top_k": cfg["top_k"],
    })
    tracker.log_metrics({
        "faithfulness": eval_scores["faithfulness"],
        "context_recall": eval_scores["context_recall"],
        "p95_ttft_ms": eval_scores["p95_ttft_ms"],
    })`,
        },
        {
          title: 'vLLM Servindo Modelo Base + Múltiplos Adaptadores LoRA por Domínio (Bash)',
          language: 'bash',
          explanation:
            'Permite servir o modelo base partilhando a VRAM entre múltiplos adaptadores especializados (`--lora-modules`) selecionáveis por pedido.',
          code: `python3 -m vllm.entrypoints.openai.api_server \\
  --model Qwen/Qwen2.5-14B-Instruct \\
  --enable-lora \\
  --lora-modules legal-pt=/models/lora/legal_v3 support-pt=/models/lora/support_v2 \\
  --enable-prefix-caching \\
  --port 8000`,
        },
      ],
      comparisonTable: {
        title: 'MLOps Clássico vs. LLMOps / FMOps',
        headers: ['Dimensão', 'MLOps Clássico (Tabular / Visão)', 'LLMOps / FMOps (Generativo / RAG)'],
        rows: [
          ['Artefacto Principal', 'Modelo treinado + pipeline pré-processamento', 'Modelo Base/LoRA + Prompt + Índice Vetorial + Guardrails'],
          ['Adaptação ao Domínio', 'Treino completo de pesos desde zero/árvores', 'Prompt Engineering -> RAG -> Fine-Tuning LoRA/DPO'],
          ['Métricas de Avaliação', 'AUC, F1, RMSE, MAE (determinísticas)', 'Faithfulness, Relevance, JSON Compliance, Toxicity, TTFT'],
          ['Gargalo de Serving', 'Feature lookup + inferência CPU/GPU leve', 'Memória VRAM (KV-Cache), largura de banda e custo/token'],
        ],
      },
      advantages: [
        'Aplica o mesmo rigor de versionamento, reprodutibilidade e avaliação contínua do MLOps ao mundo generativo.',
      ],
      limitations: [
        'Não tentar fine-tuning para ensinar factos dinâmicos (usar RAG); reservar LoRA apenas para estilo, formato, vocabulário técnico ou raciocínio específico.',
      ],
      bestPractices: [
        'Seguir a escada de complexidade: **Prompting -> RAG Híbrido -> Fine-Tuning LoRA**, só subindo de degrau com evidência do Eval Dataset.',
        'Monitorizar custos e feedback negativo por versão de prompt para capturar regressões subtis de tom ou alucinação.',
      ],
      enterpriseUseCases: [
        'Equipas que operam simultaneamente modelos preditivos clássicos (churn/fraude) e plataformas RAG/agentes corporativos na mesma stack governada.',
      ],
      relatedTechnologies: [
        { name: 'vLLM / HuggingFace PEFT / Langfuse / MLflow GenAI', relationship: 'Ferramentas centrais da convergência MLOps + LLMOps.' },
      ],
      summary: [
        'LLMOps estende MLOps ao versionamento composto (Prompt+RAG+LoRA), avaliações semânticas e serving GPU eficiente com KV-Cache.',
      ],
    },
    {
      id: 'mod22-cap08',
      number: '08',
      title: 'Segurança, Governação, FinOps & Conformidade em MLOps (EU AI Act & ISO 42001)',
      subtitle: 'Supply chain segura (Safetensors/ModelScan), defesas contra Poisoning/Extraction, Model Cards, ISO/IEC 42001 e FinOps GPU.',
      definition: [
        'Levar ML para escala empresarial implica três responsabilidades críticas de engenharia: **1) Segurança da cadeia de fornecimento ML** (evitar RCE em pesos de modelos e envenenamento de datasets), **2) Governação e Conformidade** (**EU AI Act**, **ISO/IEC 42001** — Sistema de Gestão de IA, Model Cards, rastreabilidade e supervisão humana) e **3) FinOps** para controlar custos elevados de treino e clusters GPU 24/7.',
      ],
      theory: [
        'Mais de 40% dos incidentes de custos em MLOps vêm de GPUs provisionadas e esquecidas ociosas (< 10% de utilização) ou treinos mal configurados sem *early stopping*.',
        'Do lado regulatório e de segurança, descarregar modelos públicos em formato `.pkl`/`.bin` sem validação equivale a executar código não auditado de estranhos dentro do cluster corporativo — exigindo pipelines automáticos com **ModelScan**, **Safetensors** e **AIBOM (CycloneDX)**.',
      ],
      technicalDetails: [
        {
          id: 'mod22-cap08-sub01',
          title: 'Segurança da Supply Chain ML: ModelScan, Safetensors & AIBOM',
          content: [
            'Bloquear ficheiros `pickle` no Model Registry usando **ModelScan** no CI e exigindo **Safetensors** ou **ONNX** assinados criptograficamente; gerar **AIBOM** listando modelo base, licença (Apache-2.0 vs. restritiva), dataset e dependências.',
          ],
        },
        {
          id: 'mod22-cap08-sub02',
          title: 'Ameaças Específicas a Modelos: Data Poisoning & Model Extraction',
          content: [
            '**Data Poisoning**: validar integridade e proveniência de datasets curados e proteger feeds de feedback contra manipulação em massa por utilizadores.',
            '**Model Extraction / Inversion**: aplicar rate limiting e retornar apenas a classe/score arredondado em vez de vetores completos de probabilidades quando exposto externamente.',
          ],
        },
        {
          id: 'mod22-cap08-sub03',
          title: 'Conformidade EU AI Act & ISO/IEC 42001 (AIMS)',
          content: [
            'Sistemas de **Alto Risco** (recrutamento, crédito, infraestrutura crítica, saúde) exigem obrigatoriamente: **Gestão de Riscos documentada**, **Data Governance** (deteção de vieses), **Logs automáticos imutáveis** de decisões, **Model Cards** transparentes e **Supervisão Humana (Human Oversight)**.',
          ],
        },
        {
          id: 'mod22-cap08-sub04',
          title: 'FinOps em MLOps: Spot Instances, Autoscale-to-Zero & MIG / Quantização',
          content: [
            'Usar **Spot / Preemptible GPUs** com *checkpointing* periódico para treinos (60–75% desconto); particionar GPUs grandes (**NVIDIA MIG**) para servir múltiplos modelos pequenos; aplicar *scale-to-zero* em ambientes de dev/staging à noite e fins de semana.',
          ],
        },
      ],
      architecture: {
        description: [
          'Controlos transversais de governação envolvendo todo o ciclo MLOps: scanning de supply chain, Model Cards ISO 42001, proteção da API e FinOps GPU.',
        ],
        components: [
          {
            name: 'Model Supply Chain Scanner (ModelScan + AIBOM)',
            role: 'Audita artefactos e licenças antes de entrar no Model Registry privado.',
            details: 'Impede desserialização insegura Pickle RCE e risco legal de licenças.',
          },
          {
            name: 'Governance & Audit Vault (ISO 42001 / EU AI Act)',
            role: 'Gera Model Cards, histórico de bias/fairness e logs imutáveis de decisões.',
            details: 'Fornece provas diretas para reguladores e auditores internos.',
          },
          {
            name: 'GPU FinOps Controller (Karpenter / Spot / Scale-to-Zero)',
            role: 'Monitoriza utilização real de VRAM/SM e desliga nós ociosos fora de horas.',
            details: 'Reduz desperdiço de cloud GPU mantendo capacidade elástica.',
          },
        ],
      },
      usageExamples: [
        'Passar numa auditoria ISO 42001 / EU AI Act exibindo automaticamente o lineage completo, Model Card, testes de viés e scan de segurança de cada modelo em produção.',
      ],
      codeExamples: [
        {
          title: 'Validação Automática de Supply Chain ML com ModelScan & Verificação Safetensors (Bash)',
          language: 'bash',
          explanation:
            'Passo obrigatório no pipeline CI que rejeita artefactos inseguros ou pesos sem formato seguro antes de registar no Registry corporativo.',
          code: `#!/usr/bin/env bash
set -euo pipefail
modelscan -p ./artifacts/candidate_model/
# Falhar se existir algum ficheiro pickle legado nao autorizado
if find ./artifacts/candidate_model -name "*.pkl" -o -name "*.pickle" | grep -q .; then
  echo "ERRO DE SEGURANCA: Formatos pickle proibidos. Converta para ONNX ou Safetensors."
  exit 1
fi`,
        },
        {
          title: 'Template Estruturado de Model Card Auditável (ISO 42001 / EU AI Act) (YAML)',
          language: 'yaml',
          explanation:
            'Metadados padronizados versionados junto ao modelo documentando uso previsto, limitações, avaliação de viés e supervisor humano.',
          code: `model_card:
  name: credit-risk-scorer-v14
  eu_ai_act_risk_tier: high_risk
  intended_use: Apoio a decisao de credito retalho (com revisao humana obrigatoria abaixo de limiar).
  out_of_scope_uses: [Decisoes totalmente autonomas sem recurso, clientes empresariais]
  training_data: "snapshot dvc://credit_2024_2026 (1.8M linhas, balanceado)"
  fairness_evaluation:
    protected_groups_tested: [age_band, gender_proxy]
    max_disparate_impact_ratio: 0.94
  human_oversight: Analista de risco reexamina casos com score entre 0.40 e 0.60`,
        },
        {
          title: 'Política Automática FinOps de Scale-Down para Ambientes Dev/Staging GPU (Python)',
          language: 'python',
          explanation:
            'Identifica instâncias/deployments GPU ociosos ou sem tráfego para poupar orçamento cloud fora do horário laboral.',
          code: `def evaluate_gpu_finops(deployments: list[dict], idle_threshold_pct: float = 10.0) -> list[str]:
    actions = []
    for d in deployments:
        if d["env"] != "prod" and d["gpu_util_pct"] < idle_threshold_pct and d["idle_hours"] >= 2:
            actions.append(f"SCALE_TO_ZERO: {d['name']} ({d['env']}) -> poupanca ~{d['hourly_usd'] * 12:.0f} USD/dia")
    return actions`,
        },
      ],
      comparisonTable: {
        title: 'Controlos Obrigatórios por Tier de Risco (Governação MLOps)',
        headers: ['Controlo', 'Risco Baixo / Interno', 'Alto Risco (EU AI Act / Regulado)'],
        rows: [
          ['Lineage & Versionamento', 'Git + MLflow Tracking', 'Git + DVC/Iceberg imutável + AIBOM assinado'],
          ['Avaliação Pré-Deploy', 'Métricas técnicas (F1/AUC/Latência)', 'Métricas + Slice Tests + Fairness/Bias Gate + Explainability'],
          ['Segurança Artefacto', 'Scan dependências + sem secrets', 'Proibição Pickle + ModelScan + Assinatura Cosign + Isolation'],
          ['Operação & Logs', 'Métricas básicas + Drift alert', 'Logging imutável decisões + Model Card + Human Oversight'],
        ],
      },
      advantages: [
        'Alinha velocidade de inovação em ML com conformidade legal (EU AI Act/ISO 42001), proteção contra ataques à cadeia de fornecimento e eficiência financeira.',
      ],
      limitations: [
        'Documentação manual de Model Cards torna-se obsoleta rapidamente; deve ser gerada parcialmente a partir do MLflow/CI em cada release.',
      ],
      bestPractices: [
        'Automatizar a geração e atualização do Model Card dentro da pipeline CI usando métricas reais do último run aprovado.',
        'Ativar alertas de billing e dashboards de **Custo por 1.000 Predições** para ligar engenharia diretamente ao impacto financeiro.',
      ],
      enterpriseUseCases: [
        'Organizações financeiras, saúde, setor público e plataformas SaaS europeias sujeitas ao EU AI Act e certificação ISO/IEC 42001.',
      ],
      relatedTechnologies: [
        { name: 'ModelScan / CycloneDX AIBOM / Fairlearn / Karpenter', relationship: 'Ferramentas práticas para segurança ML, justiça algorítmica e FinOps GPU.' },
      ],
      summary: [
        'Segurança da supply chain (Safetensors/ModelScan), governação ISO 42001/EU AI Act e FinOps de GPUs completam a maturidade MLOps enterprise.',
      ],
    },
  ],
};
