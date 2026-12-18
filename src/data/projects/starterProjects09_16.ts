import { ModuleProject } from '../../types/knowledge';

export const starterProjects09_16: Record<string, ModuleProject[]> = {
  docker: [
    {
      id: 'm09-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeiro Contentor Web Python em 5 Linhas de Dockerfile',
      estimatedTime: '20 min',
      problemStatement:
        'Construir a primeira imagem Docker minimalista e servir uma página HTML simples em `http://localhost:8080` sem escrever código backend complexo.',
      architectureFlow: [
        'Criar uma página `index.html` simples numa pasta vazia.',
        'Escrever um `Dockerfile` usando `python:3.12-slim` e utilizador não-root.',
        'Construir (`docker build`) e correr (`docker run -p 8080:8080`) validando no browser.',
      ],
      techStack: ['Docker', 'Dockerfile', 'Python HTTP Server'],
      deliverables: [
        'Ficheiro `Dockerfile` funcional executando como utilizador sem privilégios.',
        'Página acessível em `http://localhost:8080`.',
      ],
      starterBlueprint: {
        title: 'Dockerfile — Contentor Estático Minimalista',
        language: 'dockerfile',
        code: `FROM python:3.12-slim
WORKDIR /app
RUN echo "<h1>Ola Docker! Primeiro Teste OK</h1>" > index.html
USER nobody
EXPOSE 8080
CMD ["python3", "-m", "http.server", "8080"]`,
        explanation:
          'Ensina camadas base, `WORKDIR`, segurança com `USER nobody` e mapeamento de portas em menos de 5 minutos.',
      },
      bonusChallenge:
        'Medir o tamanho da imagem com `docker images` e adicionar um `.dockerignore`.',
    },
    {
      id: 'm09-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Experiência de Persistência: Dados que Sobrevivem ao `docker rm`',
      estimatedTime: '25 min',
      problemStatement:
        'Comprovar na prática a diferença entre a camada efémera do contentor e um Docker Volume persistente.',
      architectureFlow: [
        'Criar um volume nomeado `meu_teste_vol`.',
        'Arrancar um contentor Alpine escrevendo uma mensagem em `/dados/nota.txt` e removê-lo (`--rm`).',
        'Arrancar um segundo contentor montando o mesmo volume e comprovar que a nota continua lá.',
      ],
      techStack: ['Docker CLI', 'Docker Volumes', 'Alpine Linux'],
      deliverables: [
        'Sequência de 3 comandos comprovando persistência após destruição do contentor.',
      ],
      starterBlueprint: {
        title: 'teste_volume.sh — Persistência Entre Contentores',
        language: 'bash',
        code: `docker volume create meu_teste_vol
docker run --rm -v meu_teste_vol:/dados alpine sh -c "echo 'Dado persistido' > /dados/nota.txt"
docker run --rm -v meu_teste_vol:/dados alpine cat /dados/nota.txt`,
        explanation:
          'Fixa o conceito mais importante para bases de dados e logs em contentores.',
      },
      bonusChallenge:
        'Inspecionar onde o Docker armazena esse volume no host com `docker volume inspect meu_teste_vol`.',
    },
  ],

  kubernetes: [
    {
      id: 'm10-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeiro Manifesto YAML: Pod Nginx + ConfigMap Personalizado',
      estimatedTime: '20 min',
      problemStatement:
        'Fazer o primeiro deploy no Kubernetes (`minikube`, `kind` ou Docker Desktop) servindo uma mensagem própria sem construir nenhuma imagem Docker.',
      architectureFlow: [
        'Criar um `ConfigMap` com um pequeno ficheiro `index.html`.',
        'Lançar um `Pod` Nginx montando esse ConfigMap em `/usr/share/nginx/html`.',
        'Testar com `kubectl port-forward pod/hello-web 8080:80`.',
      ],
      techStack: ['Kubernetes YAML', 'kubectl', 'Nginx'],
      deliverables: [
        'Manifesto único `hello-pod.yaml` aplicado com `kubectl apply -f`.',
      ],
      starterBlueprint: {
        title: 'hello-pod.yaml — Primeiro ConfigMap + Pod',
        language: 'yaml',
        code: `apiVersion: v1
kind: ConfigMap
metadata: { name: hello-html }
data:
  index.html: "<h1>Primeiro Pod Kubernetes OK!</h1>"
---
apiVersion: v1
kind: Pod
metadata: { name: hello-web }
spec:
  containers:
    - name: nginx
      image: nginx:1.27-alpine
      volumeMounts: [{ name: html, mountPath: /usr/share/nginx/html }]
  volumes:
    - name: html
      configMap: { name: hello-html }`,
        explanation:
          'Desmistifica `ConfigMap`, montagem de volumes e `kubectl port-forward` em poucos segundos.',
      },
      bonusChallenge:
        'Alterar o texto no `ConfigMap`, aplicar novamente e verificar os logs com `kubectl logs hello-web`.',
    },
    {
      id: 'm10-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Deployment com 2 Réplicas, Auto-Recuperação & Teste de Apagar Pod',
      estimatedTime: '30 min',
      problemStatement:
        'Testar na prática a auto-cura (*Self-Healing*) do Kubernetes vendo um `Deployment` recriar imediatamente um Pod apagado manualmente.',
      architectureFlow: [
        'Criar um `Deployment` com `replicas: 2` e limites simples de CPU/memória.',
        'Listar os Pods ativos e apagar um deles com `kubectl delete pod <nome>`.',
        'Confirmar com `kubectl get pods` que um novo Pod arrancou automaticamente mantendo 2 réplicas.',
      ],
      techStack: ['Kubernetes Deployment', 'kubectl'],
      deliverables: [
        'Manifesto `mini-deploy.yaml` com pedidos/limites de recursos definidos.',
      ],
      starterBlueprint: {
        title: 'mini-deploy.yaml — Deployment Resiliente Simples',
        language: 'yaml',
        code: `apiVersion: apps/v1
kind: Deployment
metadata: { name: web-demo }
spec:
  replicas: 2
  selector: { matchLabels: { app: web-demo } }
  template:
    metadata: { labels: { app: web-demo } }
    spec:
      containers:
        - name: web
          image: nginx:1.27-alpine
          resources:
            requests: { cpu: "50m", memory: "64Mi" }
            limits: { cpu: "100m", memory: "128Mi" }`,
        explanation:
          'Mostra a diferença entre um `Pod` isolado (morre para sempre) e um `Deployment` com réplicas auto-geridas.',
      },
      bonusChallenge:
        'Escalar para 4 réplicas usando `kubectl scale deployment web-demo --replicas=4`.',
    },
  ],

  'devops-cicd': [
    {
      id: 'm11-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeiro Workflow GitHub Actions: Executar Testes Automáticos por Push',
      estimatedTime: '20 min',
      problemStatement:
        'Configurar em 15 linhas o primeiro pipeline CI gratuito que executa testes unitários automaticamente a cada `git push`.',
      architectureFlow: [
        'Criar uma função simples `soma(a, b)` e um teste correspondente.',
        'Adicionar o ficheiro `.github/workflows/ci.yml`.',
        'Fazer push e ver o visto verde aparecer na aba Actions do GitHub.',
      ],
      techStack: ['GitHub Actions', 'YAML', 'Python unittest'],
      deliverables: [
        'Ficheiro `.github/workflows/ci.yml` funcional.',
      ],
      starterBlueprint: {
        title: '.github/workflows/ci.yml — Pipeline CI Minimalista',
        language: 'yaml',
        code: `name: Primeiro CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.12" }
      - run: python -m unittest discover -s tests`,
        explanation:
          'Introduz Integração Contínua automática sem exigir ferramentas pesadas ou runners próprios.',
      },
      bonusChallenge:
        'Introduzir um erro propositado num teste para confirmar que o pipeline fica vermelho e bloqueia o merge.',
    },
    {
      id: 'm11-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Detector Local Anti-Segredos Antes do `git commit`',
      estimatedTime: '25 min',
      problemStatement:
        'Criar um pequeno verificador local que analisa ficheiros alterados impedindo que chaves de API ou passwords sejam gravadas no Git por acidente.',
      architectureFlow: [
        'Definir 3 padrões simples de risco (`AWS_SECRET`, `BEGIN PRIVATE KEY`, `API_KEY=`).',
        'Correr um script Python sobre os ficheiros da pasta atual antes de cometer.',
        'Sair com código `1` se encontrar algum segredo em texto claro.',
      ],
      techStack: ['Python 3', 'Git Hooks / DevSecOps'],
      deliverables: [
        'Script `scan_secrets.py` pronto a ligar como hook `.git/hooks/pre-commit`.',
      ],
      starterBlueprint: {
        title: 'scan_secrets.py — Verificador Pré-Commit Simples',
        language: 'python',
        code: `import pathlib, sys

PADROES = ("API_KEY=", "PRIVATE KEY-----", "ghp_")
encontrados = []
for p in pathlib.Path(".").rglob("*.py"):
    txt = p.read_text(errors="ignore")
    if any(pat in txt for pat in PADROES):
        encontrados.append(str(p))

print("Segredos suspeitos em:", encontrados or "Nenhum")
sys.exit(1 if encontrados else 0)`,
        explanation:
          'Primeiro passo prático de DevSecOps Shift-Left diretamente no portátil do programador.',
      },
      bonusChallenge:
        'Instalar o script em `.git/hooks/pre-commit` com `chmod +x` para testar o bloqueio automático de commits.',
    },
  ],

  'desenvolvimento-software': [
    {
      id: 'm12-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeira API JSON com Endpoint `/health` & `/soma` em Python Puro',
      estimatedTime: '25 min',
      problemStatement:
        'Subir uma pequena API HTTP que responde JSON sem instalar frameworks pesados, testando códigos de estado HTTP e query params via `curl`.',
      architectureFlow: [
        'Criar handler HTTP herdando de `BaseHTTPRequestHandler`.',
        'Implementar rota `GET /health` devolvendo `{"status": "ok"}`.',
        'Testar no terminal com `curl -i http://localhost:8000/health`.',
      ],
      techStack: ['Python 3 (http.server, json)', 'curl'],
      deliverables: [
        'Ficheiro `mini_api.py` funcional sem `pip install`.',
      ],
      starterBlueprint: {
        title: 'mini_api.py — API HTTP Minimalista',
        language: 'python',
        code: `from http.server import BaseHTTPRequestHandler, HTTPServer
import json

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        body = json.dumps({"status": "ok", "path": self.path}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(body)

HTTPServer(("127.0.0.1", 8000), Handler).serve_forever()`,
        explanation:
          'Ajuda a compreender headers, códigos HTTP e serialização JSON abaixo da camada de frameworks.',
      },
      bonusChallenge:
        'Devolver código `404` quando `self.path` for diferente de `/health`.',
    },
    {
      id: 'm12-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Calculadora de Descontos com 3 Testes Unitários (TDD Simples)',
      estimatedTime: '25 min',
      problemStatement:
        'Praticar programação defensiva e testes automatizados com `unittest` validando casos normais e argumentos inválidos.',
      architectureFlow: [
        'Escrever função `aplicar_desconto(preco, pct)` lançando `ValueError` para percentagem negativa ou > 100.',
        'Criar classe `TestDesconto(unittest.TestCase)` cobrindo 3 cenários.',
        'Executar `python3 -m unittest` confirmando 3/3 testes a passar.',
      ],
      techStack: ['Python 3 (`unittest`)'],
      deliverables: [
        'Ficheiro único com regra de negócio pura + suite unitária executável.',
      ],
      starterBlueprint: {
        title: 'test_desconto.py — Função Pura + Testes Unitários',
        language: 'python',
        code: `import unittest

def aplicar_desconto(preco: float, pct: float) -> float:
    if not (0 <= pct <= 100) or preco < 0:
        raise ValueError("Parametros invalidos")
    return round(preco * (1 - pct / 100), 2)

class TestDesconto(unittest.TestCase):
    def test_normal(self): self.assertEqual(aplicar_desconto(100, 20), 80.0)
    def test_zero(self): self.assertEqual(aplicar_desconto(50, 0), 50.0)
    def test_invalido(self): self.assertRaises(ValueError, aplicar_desconto, 100, 150)

if __name__ == "__main__":
    unittest.main()`,
        explanation:
          'Mostra o ciclo rápido de validar regras de negócio puras isoladas de bases de dados e I/O.',
      },
      bonusChallenge:
        'Refatorizar o cálculo para aceitar também um código de cupão opcional mantendo os 3 testes verdes.',
    },
  ],

  'backup-protecao-dados': [
    {
      id: 'm13-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeiro Script de Backup Compactado + Verificação de Hash SHA-256',
      estimatedTime: '20 min',
      problemStatement:
        'Criar um backup automático datado de uma pasta de trabalho e gerar o seu selo criptográfico `.sha256` para provar que o arquivo não corrompeu.',
      architectureFlow: [
        'Criar uma pasta de teste `meus_docs/` com 2 ficheiros.',
        'Compactar com `tar -czf backup_<data>.tar.gz meus_docs`.',
        'Gerar e verificar integridade com `sha256sum -c`.',
      ],
      techStack: ['Bash', 'tar', 'sha256sum'],
      deliverables: [
        'Script `backup_simples.sh` criando arquivo comprimido e prova SHA-256.',
      ],
      starterBlueprint: {
        title: 'backup_simples.sh — Backup + Verificação de Integridade',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
mkdir -p meus_docs backups
echo "Contrato importante v1" > meus_docs/contrato.txt
ARQ="backups/docs_$(date +%Y%m%d_%H%M%S).tar.gz"
tar -czf "$ARQ" meus_docs
sha256sum "$ARQ" > "$ARQ.sha256"
sha256sum -c "$ARQ.sha256"`,
        explanation:
          'Ensina a regra essencial: backup sem verificação de integridade não é garantia de recuperação.',
      },
      bonusChallenge:
        'Adicionar `find backups/ -name "*.tar.gz" -mtime +7 -delete` para retenção automática de 7 dias.',
    },
    {
      id: 'm13-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Simulador de Restauro: Apagar Ficheiro e Comprovar Recuperação 3-2-1',
      estimatedTime: '25 min',
      problemStatement:
        'Treinar o reflexo mais esquecido em equipas de TI: testar efetivamente o restauro apagando dados de teste e recuperando da cópia secundária.',
      architectureFlow: [
        'Copiar ficheiros originais para `copia_local/` e `copia_offsite/` usando Python.',
        'Apagar intencionalmente um ficheiro da pasta original.',
        'Restaurar a partir da cópia secundária validando que o conteúdo voltou idêntico.',
      ],
      techStack: ['Python 3 (`shutil`, `pathlib`)'],
      deliverables: [
        'Script de drill simulando perda acidental e restauro validado.',
      ],
      starterBlueprint: {
        title: 'drill_restauro.py — Simulador Simples de Restore Test',
        language: 'python',
        code: `import pathlib, shutil

orig, bkp = pathlib.Path("demo_prod"), pathlib.Path("demo_bkp")
orig.mkdir(exist_ok=True); (orig / "db.txt").write_text("registos_criticos=100")
shutil.copytree(orig, bkp, dirs_exist_ok=True)
(orig / "db.txt").unlink()
print("Ficheiro existe apos incidente?", (orig / "db.txt").exists())
shutil.copy2(bkp / "db.txt", orig / "db.txt")
print("Restaurado com sucesso?", (orig / "db.txt").read_text())`,
        explanation:
          'Prova em 10 linhas a importância de validar regularmente o procedimento de *Restore*.',
      },
      bonusChallenge:
        'Calcular e comparar o SHA-256 antes do incidente e depois do restauro.',
    },
  ],

  'plataformas-backup-storage': [
    {
      id: 'm14-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeiro Simulador de Deduplicação por Blocos (Como Poupa Espaço um Repositório)',
      estimatedTime: '20 min',
      problemStatement:
        'Entender visualmente como plataformas como Veeam, Data Domain ou Kopia evitam gravar dados repetidos calculando hashes por bloco.',
      architectureFlow: [
        'Simular dois snapshots quase iguais de blocos de dados.',
        'Indexar cada bloco único pelo seu hash SHA-256 num dicionário de repositório.',
        'Calcular a taxa de redução de armazenamento obtida pela deduplicação.',
      ],
      techStack: ['Python 3 (`hashlib`)'],
      deliverables: [
        'Script mostrando total lógico vs. blocos únicos realmente gravados em disco.',
      ],
      starterBlueprint: {
        title: 'simulador_dedup.py — Deduplicação por Hash de Bloco',
        language: 'python',
        code: `import hashlib

blocos_snap1 = ["bloco_SO_win", "bloco_app_A", "bloco_dados_1"]
blocos_snap2 = ["bloco_SO_win", "bloco_app_A", "bloco_dados_2"]
store = {}

for b in blocos_snap1 + blocos_snap2:
    h = hashlib.sha256(b.encode()).hexdigest()[:12]
    store[h] = b

print(f"Blocos logicos totais: {len(blocos_snap1) + len(blocos_snap2)} | Unicos em disco: {len(store)}")`,
        explanation:
          'Torna intuitivo o conceito de *Deduplication Ratio* e *Block Cloning* em storage de backups.',
      },
      bonusChallenge:
        'Simular 5 snapshots diários com apenas 10% de alteração e imprimir a percentagem de espaço poupado.',
    },
    {
      id: 'm14-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Monitor de Idade de Backups & Alerta RPO Excedido',
      estimatedTime: '25 min',
      problemStatement:
        'Construir um pequeno verificador que lê os horários dos últimos backups de 3 servidores e sinaliza imediatamente qual ultrapassou 24 horas.',
      architectureFlow: [
        'Definir um catálogo JSON simples com `servidor` e `horas_desde_ultimo_backup`.',
        'Aplicar regra: `OK` (<= 24h), `AVISO` (24–48h) ou `CRITICO` (> 48h).',
        'Imprimir resumo de conformidade dos repositórios.',
      ],
      techStack: ['Python 3 (Stdlib)'],
      deliverables: [
        'Script `audit_snapshots.py` pronto a integrar em cron.',
      ],
      starterBlueprint: {
        title: 'audit_snapshots.py — Auditoria Rápida de Frescura de Backups',
        language: 'python',
        code: `jobs = [{"vm": "ERP-DB", "idade_h": 6}, {"vm": "FILE-SRV", "idade_h": 30}, {"vm": "AD-DC01", "idade_h": 52}]
for j in jobs:
    estado = "CRITICO" if j["idade_h"] > 48 else ("AVISO" if j["idade_h"] > 24 else "OK")
    print(f"[{estado}] {j['vm']} -> ultimo backup ha {j['idade_h']}h")`,
        explanation:
          'Reproduz em escala simples a lógica de verificação automática de RPO usada em consolas de monitorização.',
      },
      bonusChallenge:
        'Ler diretamente ficheiros reais numa pasta local usando `os.path.getmtime()` para calcular a idade real em horas.',
    },
  ],

  'continuidade-negocio-dr': [
    {
      id: 'm15-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeira Calculadora de RPO/RTO & Impacto BIA por Serviço',
      estimatedTime: '20 min',
      problemStatement:
        'Classificar rapidamente 4 sistemas da empresa (Tier 1 a Tier 3) comparando o RTO prometido no plano DR contra o tempo medido num exercício.',
      architectureFlow: [
        'Listar serviços com `rto_alvo_min`, `rto_medido_min` e `custo_paragem_hora`.',
        'Calcular desvio de SLA e prejuízo estimado por hora de falha.',
        'Sinalizar serviços fora de conformidade antes da auditoria.',
      ],
      techStack: ['Python 3 (Stdlib)'],
      deliverables: [
        'Script `bia_rto_check.py` com saída ordenada por criticidade.',
      ],
      starterBlueprint: {
        title: 'bia_rto_check.py — Verificador Simples de SLA DR',
        language: 'python',
        code: `servicos = [
    {"nome": "Pagamentos", "rto_alvo": 15, "rto_real": 12, "custo_h": 5000},
    {"nome": "Portal RH", "rto_alvo": 120, "rto_real": 185, "custo_h": 400},
]
for s in servicos:
    ok = s["rto_real"] <= s["rto_alvo"]
    print(f"{s['nome']}: {'CONFORME' if ok else 'FALHOU RTO'} ({s['rto_real']}m / alvo {s['rto_alvo']}m)")`,
        explanation:
          'Traduz conceitos de BIA, RPO e RTO para métricas objetivas fáceis de validar em reuniões de continuidade.',
      },
      bonusChallenge:
        'Ordenar a lista automaticamente por maior impacto financeiro (`custo_h`) definindo a ordem de recuperação.',
    },
    {
      id: 'm15-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Simulador de Failover Automático (Primário -> Secundário)',
      estimatedTime: '25 min',
      problemStatement:
        'Simular em código como um balanceador ou script de DR verifica a saúde do site primário e comuta tráfego para o site secundário em caso de falha.',
      architectureFlow: [
        'Definir dois endpoints simulados (`primary`: offline, `secondary`: online).',
        'Executar função `health_probe()` com timeout.',
        'Comutar o ponteiro ativo para `secondary` e registar evento de failover.',
      ],
      techStack: ['Python 3 (Stdlib)'],
      deliverables: [
        'Simulador com registo cronológico de deteção de falha e comutação.',
      ],
      starterBlueprint: {
        title: 'simulador_failover.py — Comutação Ativo-Passivo',
        language: 'python',
        code: `sites = {"primary": False, "secondary": True}
ativo = "primary" if sites["primary"] else ("secondary" if sites["secondary"] else "OUTAGE")
print("Estado -> primary:", sites["primary"], "| secondary:", sites["secondary"])
print("Trafego encaminhado para:", ativo)`,
        explanation:
          'Ilustra o princípio de Health Probe -> Decisão -> Failover em arquiteturas Active-Passive.',
      },
      bonusChallenge:
        'Exigir 3 falhas consecutivas antes de acionar failover para evitar trocas desnecessárias (*flapping*).',
    },
  ],

  'ciberseguranca-sgsi-iso27001': [
    {
      id: 'm16-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeira Matriz Simples de Risco ISO 27001 (Probabilidade x Impacto)',
      estimatedTime: '20 min',
      problemStatement:
        'Calcular o nível de risco (`Baixo`, `Médio`, `Alto`, `Crítico`) de 4 ameaças reais e gerar o plano prioritário de tratamento.',
      architectureFlow: [
        'Listar 4 cenários com `probabilidade` (1–5) e `impacto` (1–5).',
        'Calcular `score = probabilidade * impacto` e atribuir classificação.',
        'Exibir apenas riscos >= 12 que exigem ação obrigatória de mitigação.',
      ],
      techStack: ['Python 3 (Stdlib)', 'ISO/IEC 27005'],
      deliverables: [
        'Script `matriz_risco.py` ordenando riscos do mais grave para o menor.',
      ],
      starterBlueprint: {
        title: 'matriz_risco.py — Avaliação Simples de Riscos SGSI',
        language: 'python',
        code: `riscos = [
    {"cenario": "Conta Admin sem MFA", "prob": 4, "imp": 5},
    {"cenario": "Backup sem teste trimestral", "prob": 3, "imp": 4},
    {"cenario": "Impressora guest sem VLAN", "prob": 2, "imp": 2},
]
for r in sorted(riscos, key=lambda x: x["prob"] * x["imp"], reverse=True):
    s = r["prob"] * r["imp"]
    nivel = "CRITICO" if s >= 16 else ("ALTO" if s >= 10 else "BAIXO")
    print(f"[{nivel} | {s}] {r['cenario']}")`,
        explanation:
          'Torna prática a avaliação quantitativa simples exigida pela Cláusula 6.1 da ISO/IEC 27001.',
      },
      bonusChallenge:
        'Calcular o risco residual após aplicar um controlo que reduz a probabilidade em 2 pontos.',
    },
    {
      id: 'm16-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Checklist Auditável de Controlos Annex A (YAML -> Score %)',
      estimatedTime: '25 min',
      problemStatement:
        'Acompanhar rapidamente o estado de implementação de controlos chave da ISO 27001:2022 calculando automaticamente a percentagem de conformidade.',
      architectureFlow: [
        'Definir lista com 6 controlos essenciais (A.5.15 Controlo de Acesso, A.8.13 Backups, A.8.24 Criptografia, etc.).',
        'Marcar cada controlo como `implementado`, `parcial` ou `pendente`.',
        'Calcular score global de maturidade e listar lacunas.',
      ],
      techStack: ['Python 3 (Stdlib)', 'ISO 27001:2022'],
      deliverables: [
        'Mini-auditor gerando relatório percentual no terminal.',
      ],
      starterBlueprint: {
        title: 'check_annex_a.py — Painel Rápido ISO 27001:2022',
        language: 'python',
        code: `controlos = [
    ("A.5.15 Controlo Acesso", 1.0),
    ("A.8.7 Protecao Malware", 1.0),
    ("A.8.13 Copias Seguranca", 0.5),
    ("A.8.16 Monitorizacao Logs", 0.0),
]
score = sum(v for _, v in controlos) / len(controlos) * 100
print(f"Conformidade Global Annex A: {score:.1f}%")
print("Lacunas prioritarias:", [c for c, v in controlos if v < 1.0])`,
        explanation:
          'Ajuda iniciantes em GRC a acompanhar lacunas de conformidade de forma estruturada e mensurável.',
      },
      bonusChallenge:
        'Agrupar a média por tema (`Organizacional` A.5 vs. `Tecnológico` A.8).',
    },
  ],
};
