import { ModuleProject } from '../../types/knowledge';

export const projects24: Record<string, ModuleProject[]> = {
  'engenharia-publica-db-devops-seg-ai': [
    {
      id: 'm24-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Sanitizador RGPD de PII para Logs e Prompts de IA na Administração Pública',
      estimatedTime: '1–2 horas',
      problemStatement:
        'Criar um utilitário Python sem dependências externas que deteta e mascara NIF, email, telefone e IBAN português antes de gravar logs aplicacionais ou enviar pedidos para uma API de IA.',
      architectureFlow: [
        'Receber texto livre de pedido de cidadão ou linha de log.',
        'Aplicar expressões regulares determinísticas para NIF, email, telemóvel e IBAN PT50.',
        'Devolver texto sanitizado e contagem agregada de campos mascarados para auditoria.',
      ],
      techStack: ['Python 3.11+', 'Regex', 'RGPD (Minimização)'],
      deliverables: [
        'Script `rgpd_sanitizer.py` funcional com testes de exemplo integrados.',
        'Relatório JSON de contagem de entidades mascaradas sem registar o valor original.',
      ],
      starterBlueprint: {
        title: 'rgpd_sanitizer.py — Mascaramento Determinístico PII',
        language: 'python',
        code: `import re

PATTERNS = {
    "IBAN_PT": re.compile(r"\\bPT50(?:\\s?\\d{4}){5}\\s?\\d\\b", re.IGNORECASE),
    "EMAIL": re.compile(r"\\b[\\w.-]+@[\\w.-]+\\.\\w+\\b"),
    "NIF": re.compile(r"\\b[1235689]\\d{8}\\b"),
    "TELEFONE_PT": re.compile(r"(?:\\+351\\s?)?9[1236]\\d{7}\\b"),
}

def sanitize_text(text: str) -> tuple[str, dict[str, int]]:
    counts: dict[str, int] = {}
    output = text
    for label, pattern in PATTERNS.items():
        matches = pattern.findall(output)
        if matches:
            counts[label] = len(matches)
            output = pattern.sub(f"[{label}_MASKED]", output)
    return output, counts

if __name__ == "__main__":
    sample = "Cidadao NIF 234567890, email ana@exemplo.pt, tel 912345678, IBAN PT50000201231234567890154."
    clean, stats = sanitize_text(sample)
    print("SANITIZADO:", clean)
    print("CONTAGENS:", stats)
`,
        explanation:
          'Garante minimização automática de dados pessoais (RGPD) antes de persistir logs ou invocar modelos LLM externos.',
      },
      bonusChallenge:
        'Adicionar suporte a reversão temporária apenas em memória local através de mapa efémero por `request_id`.',
    },
    {
      id: 'm24-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Otimização SQL SARGable & Índice Composto em Pedidos de Cidadão',
      estimatedTime: '2 horas',
      problemStatement:
        'Reescrever uma consulta lenta não-SARGable (com `YEAR(criado_em)` e `SELECT *`) para intervalo temporal indexável e criar o índice composto correto em PostgreSQL, MySQL ou SQL Server.',
      architectureFlow: [
        'Reproduzir a query lenta sobre tabela de pedidos com 50 000+ linhas.',
        'Substituir funções sobre a coluna indexada por predicado de intervalo (`>=` e `<`).',
        'Criar índice composto seguindo a regra Igualdade -> Ordenação/Intervalo e comparar `EXPLAIN`.',
      ],
      techStack: ['PostgreSQL / MySQL / SQL Server', 'SQL', 'EXPLAIN ANALYZE'],
      deliverables: [
        'Script `otimizacao_sql.sql` com query antes/depois e criação do índice.',
        'Evidência de melhoria no plano de execução (redução de leituras e latência).',
      ],
      starterBlueprint: {
        title: 'otimizacao_sql.sql — Reescrita SARGable e Índice Composto',
        language: 'sql',
        code: `-- ANTES (nao-SARGable: impede uso direto de indice na data)
-- SELECT * FROM pedido_cidadao
-- WHERE estado = 'EM_ANALISE' AND EXTRACT(YEAR FROM criado_em) = 2026;

-- DEPOIS (SARGable + apenas colunas necessarias)
SELECT pedido_id, numero_processo, servico_codigo, criado_em
FROM pedido_cidadao
WHERE unidade_id = 4
  AND estado = 'EM_ANALISE'
  AND criado_em >= '2026-01-01'
  AND criado_em <  '2027-01-01'
ORDER BY criado_em DESC
LIMIT 50;

CREATE INDEX idx_pedido_unidade_estado_data
  ON pedido_cidadao (unidade_id, estado, criado_em DESC);`,
        explanation:
          'Permite ao otimizador efetuar Index Seek/Scan direto eliminando leitura integral da tabela.',
      },
      bonusChallenge:
        'Comparar impacto de `INCLUDE` (SQL Server/PostgreSQL) para eliminar Bookmark/Heap Lookups.',
    },
    {
      id: 'm24-proj-iniciante',
      level: 'Iniciante',
      title: 'Pipeline Azure DevOps + Dockerfile Multi-Stage Não-Root para Serviço Público',
      estimatedTime: '4–5 horas',
      problemStatement:
        'Construir um `Dockerfile` multi-stage seguro (utilizador não-root e imagem slim) acompanhado de `azure-pipelines.yml` com build, testes, tag imutável e gate de aprovação para produção.',
      architectureFlow: [
        'Separar fase de build/instalação da fase mínima de runtime no `Dockerfile`.',
        'Configurar utilizador sem privilégios (`appuser`) e `HEALTHCHECK` HTTP.',
        'Definir stages CI/CD no Azure DevOps com ambiente protegido para deployment.',
      ],
      techStack: ['Docker', 'Azure DevOps YAML', 'Git'],
      deliverables: [
        '`Dockerfile` multi-stage validado com imagem final reduzida e utilizador não-root.',
        '`azure-pipelines.yml` com 3 stages (Qualidade, Build Docker, Deploy com aprovação).',
      ],
      starterBlueprint: {
        title: 'Dockerfile — Multi-Stage Python Não-Root',
        language: 'dockerfile',
        code: `FROM python:3.12-slim AS builder
WORKDIR /build
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

FROM python:3.12-slim AS runtime
RUN useradd --create-home --shell /usr/sbin/nologin appuser
WORKDIR /app
COPY --from=builder /install /usr/local
COPY --chown=appuser:appuser src/ ./src/
USER appuser
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD python3 -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8080/health')" || exit 1
CMD ["python3", "-m", "src.main"]`,
        explanation:
          'Reduz superfície de ataque ao excluir compiladores/caches da imagem final e correr sempre sem privilégios de `root`.',
      },
      bonusChallenge:
        'Adicionar passo `trivy image --exit-code 1 --severity CRITICAL` no stage de Build Docker.',
    },
    {
      id: 'm24-proj-intermedio',
      level: 'Intermédio',
      title: 'Automação de Deployment Híbrido: VM Hyper-V Gen 2 + Linux systemd & Windows IIS',
      estimatedTime: '8–10 horas',
      problemStatement:
        'Documentar e automatizar o provisionamento padronizado de uma VM Hyper-V (Geração 2) e respetivos templates de deployment de serviços em Linux (`systemd` com hardening) e Windows Server (`IIS App Pool`).',
      architectureFlow: [
        'Provisionar VM Hyper-V Gen 2 com Dynamic Memory limitada e vSwitch segregado.',
        'Preparar unidade `systemd` isolada (`ProtectSystem=strict`, `NoNewPrivileges=yes`) para o serviço Linux.',
        'Configurar App Pool IIS dedicado e binding HTTPS/TLS para o serviço Windows Server.',
      ],
      techStack: ['Hyper-V', 'PowerShell', 'Linux systemd', 'Windows Server IIS'],
      deliverables: [
        'Script `provision_vm_hyperv.ps1` com validação prévia (`-WhatIf`).',
        'Checklist operacional de patching, backups e monitorização de disco/CPU/TLS.',
      ],
      starterBlueprint: {
        title: 'provision_vm_hyperv.ps1 — Provisionamento Seguro de VM Gen 2',
        language: 'powershell',
        code: `param(
    [string]$VmName = "VM-AP-API-01",
    [string]$SwitchName = "vSwitch-Interno",
    [int64]$StartupRAM = 4GB
)

if (-not (Get-VM -Name $VmName -ErrorAction SilentlyContinue)) {
    New-VM -Name $VmName -Generation 2 -MemoryStartupBytes $StartupRAM -SwitchName $SwitchName -NewVHDPath "D:\\HyperV\\$VmName.vhdx" -NewVHDSizeBytes 60GB
    Set-VM -Name $VmName -ProcessorCount 2 -DynamicMemory -MemoryMinimumBytes 2GB -MemoryMaximumBytes 8GB -AutomaticStopAction ShutDown
    Set-VMFirmware -VMName $VmName -EnableSecureBoot On
    Write-Host "VM $VmName provisionada em modo Gen 2 com Secure Boot ativo."
} else {
    Write-Host "VM $VmName ja existe — nenhuma alteracao efetuada."
}`,
        explanation:
          'Garante criação idempotente de VM Hyper-V Gen 2 com Secure Boot, memória controlada e paragem limpa do sistema convidado.',
      },
      bonusChallenge:
        'Adicionar validação automática pós-deploy que verifica porta TLS ativa e expiração do certificado.',
    },
    {
      id: 'm24-proj-avancado',
      level: 'Avançado',
      title: 'Gateway de IA para Administração Pública (Triagem, RAG, Apoio à Decisão & Previsão)',
      estimatedTime: '14–18 horas',
      problemStatement:
        'Implementar um protótipo de gateway institucional em Python que orquestra os 4 casos de uso de IA na AP: (i) automatização/triagem JSON, (ii) assistente virtual com citação obrigatória de norma, (iii) apoio à decisão com revisão humana obrigatória e (iv) previsão simples de picos de procura, tudo protegido por sanitização RGPD e log de auditoria.',
      architectureFlow: [
        'Sanitizar input do cidadão (NIF, email, IBAN) antes de qualquer chamada externa.',
        'Classificar assunto e gerar proposta JSON estrita com nível de confiança e fontes RAG citadas.',
        'Bloquear emissão automática de decisão administrativa, encaminhando sempre para revisão humana e gravando registo auditável.',
      ],
      techStack: ['Python 3.11+', 'RAG / JSON Schema', 'RGPD Audit Log', 'Análise Preditiva'],
      deliverables: [
        'Módulo `ap_ai_gateway.py` demonstrando os 4 cenários end-to-end com dados sintéticos.',
        'Log JSONL de auditoria contendo timestamp, hash do input, versão do modelo, citações e flag `revisao_humana_obrigatoria`.',
      ],
      starterBlueprint: {
        title: 'ap_ai_gateway.py — Orquestrador Auditável para AP',
        language: 'python',
        code: `import hashlib
import json
import re
from datetime import datetime, timezone

def mask_pii(text: str) -> str:
    text = re.sub(r"\\b\\d{9}\\b", "[NIF]", text)
    return re.sub(r"[\\w.-]+@[\\w.-]+\\.\\w+", "[EMAIL]", text)

def route_public_request(raw_text: str, historical_volume: list[int]) -> dict:
    clean = mask_pii(raw_text)
    lower = clean.lower()
    if "licen" in lower or "obra" in lower:
        categoria, fonte = "URBANISMO", "RJUE_Art_14_Guia_2026"
    elif "atestad" in lower or "certid" in lower:
        categoria, fonte = "CERTIDOES", "Portal_Servicos_Doc_09"
    else:
        categoria, fonte = "GERAL", "FAQ_Atendimento_AP_v4"

    avg_peak = round(sum(historical_volume[-4:]) / max(len(historical_volume[-4:]), 1), 1)
    return {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "input_sha256": hashlib.sha256(clean.encode("utf-8")).hexdigest()[:16],
        "sanitized_excerpt": clean[:120],
        "triagem_automatica": categoria,
        "rag_source": fonte,
        "apoio_decisao_nota": f"Proposta baseada em {fonte}; requer validacao tecnica.",
        "revisao_humana_obrigatoria": True,
        "previsao_procura_prox_semana": round(avg_peak * 1.1, 1),
    }

if __name__ == "__main__":
    res = route_public_request(
        "Pedido de licenca de obra - NIF 123456789, email cidadao@exemplo.pt",
        [120, 135, 140, 155],
    )
    print(json.dumps(res, indent=2, ensure_ascii=False))
`,
        explanation:
          'Combina sanitização RGPD, triagem estruturada, citação documental, revisão humana obrigatória e previsão de carga num único fluxo auditável.',
      },
      bonusChallenge:
        'Adicionar deteção de Prompt Injection no texto submetido e escalamento imediato para fila manual sem invocar o LLM.',
    },
  ],
};
