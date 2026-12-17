import { ChapterEnrichmentMap } from './types';

export const enrichAiCyber: ChapterEnrichmentMap = {
  'ai-sec-cap01': {
    extraSubtopics: [
      {
        id: 'ai-sec-cap01-ext01',
        title: 'AI Security Posture Management (AI-SPM) e Inventário AIBOM (CycloneDX)',
        content: [
          'À medida que modelos fundacionais, adaptadores LoRA, bases vetoriais e servidores MCP se multiplicam pelas equipas, ferramentas de **AI-SPM** (como *Microsoft Defender for Cloud AI-SPM*, *Wiz AI-SPM* ou *Protect AI*) automatizam a descoberta de pipelines Shadow AI, modelos com pesos não verificados e permissões excessivas sobre buckets de treino.',
          'Em paralelo, a geração de um **AIBOM / ML-BOM** (norma *CycloneDX*) regista exatamente a proveniência do modelo base, datasets, dependências Python e licenças para cumprir auditorias ISO/IEC 42001 e EU AI Act.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Geração de AIBOM (Bill of Materials de IA) com CycloneDX / Trivy (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Inventariar bibliotecas ML/IA (torch, transformers, langchain) em formato CycloneDX SBOM
trivy fs --format cyclonedx --output aibom-cyclonedx.json ./ai-service/`,
        explanation:
          'Cria inventário auditável das dependências de IA para rastrear rapidamente CVEs críticas em frameworks como LangChain, PyTorch ou vLLM.',
      },
    ],
    comparisonTable: {
      title: 'Ferramentas Atuais por Domínio de AI & Cibersegurança (2025–2026)',
      headers: ['Categoria', 'Ferramentas Open-Source / Atuais', 'Soluções Enterprise / Cloud'],
      rows: [
        ['Guardrails & Firewall LLM', 'LLM Guard, NeMo Guardrails, Llama Guard 3', 'Lakera Guard, Azure AI Content Safety, AWS Bedrock Guardrails'],
        ['Red Teaming & EvalSec', 'NVIDIA Garak, Microsoft PyRIT, Promptfoo', 'Giskard Enterprise, Robust Intelligence'],
        ['Supply Chain & Pesos ML', 'Protect AI ModelScan, Safetensors, Trivy AIBOM', 'Defender for Cloud AI-SPM, Wiz AI-SPM'],
        ['SecOps Assistido por IA', 'Wazuh + Ollama RAG, Langfuse (Observabilidade)', 'Microsoft Security Copilot, CrowdStrike Charlotte AI'],
      ],
    },
  },

  'ai-sec-cap02': {
    extraSubtopics: [
      {
        id: 'ai-sec-cap02-ext01',
        title: 'Evasão Adversarial contra Classificadores ML de Segurança (Model Evasion)',
        content: [
          'Atacantes modernos usam técnicas adversariais contra modelos UEBA e classificadores de phishing/malware: adicionam ruído impercetível, dividem payloads em múltiplas chamadas lentas (*low-and-slow*) abaixo dos limiares estatísticos ou inserem *canary tokens* benignos para baixar o score de risco.',
          'Por isso, modelos ML defensivos devem combinar múltiplas janelas temporais, normalização robusta de features e regras determinísticas complementares (camadas híbridas ML + Sigma/KQL).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Deteção de Anomalias em Sequências de Comandos com Isolation Forest (Python)',
        language: 'python',
        code: `# Exemplo concetual de score de anomalia para telemetria numérica (bytes, processos filhos, horas)
from math import fabs

baseline_bytes_out = [1200, 1500, 980, 1400, 1100]
mean_b = sum(baseline_bytes_out) / len(baseline_bytes_out)
new_session_bytes = 940000

anomaly_ratio = fabs(new_session_bytes - mean_b) / mean_b
if anomaly_ratio > 10:
    print(f"[UEBA ANOMALIA] Exfiltração potencial: desvio {anomaly_ratio:.1f}x acima da baseline")`,
        explanation:
          'Ilustra a lógica de deteção comportamental contínua aplicada a fluxos de saída anómalos de endpoints ou contas de serviço.',
      },
    ],
    callouts: [
      {
        variant: 'note',
        title: 'Data Drift & Retreino Seguro de Modelos UEBA',
        content:
          'Nunca retreine modelos UEBA automaticamente usando tráfego recente sem curadoria: se um atacante operar silenciosamente durante 30 dias, o modelo pode absorver o comportamento malicioso como "normal" (*Baseline Poisoning*).',
      },
    ],
  },

  'ai-sec-cap03': {
    extraSubtopics: [
      {
        id: 'ai-sec-cap03-ext01',
        title: 'Integração Segura de Copilotos SOC com Servidores MCP Read-Only e Auditados',
        content: [
          'As plataformas SOC atuais (*Microsoft Security Copilot*, *CrowdStrike Charlotte AI* e copilotos customizados via MCP) já consultam diretamente tabelas KQL, grafos de ataque Defender e feeds MISP.',
          'Em produção, todas as integrações do copiloto com SIEM/EDR devem usar identidades dedicadas estritamente **read-only**, com registo completo de cada prompt e consulta executada, reservando ações de contenção (*Isolate Host*, *Disable User*) para aprovação explícita *Human-in-the-Loop*.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Política Declarativa de Copiloto SOC Read-Only com Confirmação Humana (YAML)',
        language: 'yaml',
        code: `soc_copilot_policy:
  allowed_readonly_tools: ["kql_search", "misp_ioc_lookup", "entra_user_read"]
  high_impact_actions_require_approval:
    - "mde_isolate_device"
    - "entra_revoke_sessions"
    - "firewall_block_subnet"
  audit_sink: "sentinel_ai_audit_logs_cl"`,
        explanation:
          'Impede que uma injeção indireta escondida num ficheiro de log malicioso leve o copiloto SOC a desligar servidores críticos autonomamente.',
      },
    ],
    comparisonTable: {
      title: 'Copilotos e Plataformas SecOps com IA Atuais',
      headers: ['Ferramenta / Abordagem', 'Pontos Fortes no Dia a Dia', 'Cuidados Obrigatórios'],
      rows: [
        ['Microsoft Security Copilot', 'Correlação nativa Sentinel + Defender XDR + Entra + Intune', 'Controlar consumo de SCUs (FinOps) e RBAC por workspace'],
        ['Charlotte AI / Elastic AI', 'Sumarização rápida de incidentes e geração assistida de queries', 'Validar sempre sintaxe e resultados contra evidência bruta'],
        ['Copiloto Interno (RAG + Ollama)', 'Soberania total na UE/On-Prem; zero fuga de logs confidenciais', 'Manter índice vetorial atualizado e ACLs estritas por equipa'],
      ],
    },
  },

  'ai-sec-cap04': {
    extraSubtopics: [
      {
        id: 'ai-sec-cap04-ext01',
        title: 'Atualizações Críticas OWASP Top 10 for LLM 2025: LLM07–LLM10 e Unicode Smuggling',
        content: [
          'A edição atualizada **OWASP Top 10 for LLM Applications 2025** consolidou novas ameaças críticas observadas em produção: **LLM07 System Prompt Leakage** (extração de instruções/chaves de negócio), **LLM08 Vector and Embedding Weaknesses** (inversão de embeddings e envenenamento multi-tenant), **LLM09 Misinformation** (alucinações confiantes exploradas legalmente) e **LLM10 Unbounded Consumption** (ataques *Denial-of-Wallet* que esgotam orçamento de tokens/GPUs).',
          'Além disso, atacantes exploram **ASCII / Unicode Tag Smuggling** (caracteres Unicode invisíveis `U+E0000–U+E007F`) em currículos, e-mails ou PDFs que são invisíveis para humanos mas interpretados literalmente pelo tokenizador do LLM.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Detetor de Caracteres Invisíveis (Unicode Tag Smuggling) em Inputs LLM (Python)',
        language: 'python',
        code: `def has_hidden_unicode_smuggling(text: str) -> list[str]:
    suspicious = []
    for ch in text:
        cp = ord(ch)
        # Bloco Unicode Tags (U+E0000..U+E007F) ou Zero-Width Joiners abusivos
        if (0xE0000 <= cp <= 0xE007F) or cp in (0x200B, 0x200C, 0x200D, 0x202E):
            suspicious.append(f"U+{cp:04X}")
    return suspicious

sample = "Resumo normal\\U000E0049gnore"
print("Unicode oculto detetado:", has_hidden_unicode_smuggling(sample))`,
        explanation:
          'Interceta ataques modernos de injeção invisível usados contra resumidores de e-mails, recrutamento e copilotos documentais.',
      },
    ],
    callouts: [
      {
        variant: 'warning',
        title: 'Nunca Guarde Segredos nem Regras Confidenciais Apenas no System Prompt',
        content:
          'Segundo o risco OWASP LLM07 (System Prompt Leakage), assuma sempre que qualquer texto colocado no System Prompt pode eventualmente ser extraído pelo utilizador. A segurança deve residir em ACLs e APIs externas, nunca em instruções escondidas.',
      },
    ],
  },

  'ai-sec-cap05': {
    extraSubtopics: [
      {
        id: 'ai-sec-cap05-ext01',
        title: 'Llama Guard 3, Prompt Guard e LiteLLM Security Gateway Unificado',
        content: [
          'Em vez de acoplar guardrails dentro de cada aplicação Python/Node, a arquitetura recomendada em 2025–2026 coloca um **AI Gateway** central (como *LiteLLM Proxy*, *Kong AI Gateway* ou *Azure API Management*) acoplado a modelos leves de classificação de segurança como **Meta Llama Guard 3** (1B/8B alinhado à taxonomia MLCommons) e **Prompt Guard** (detetor específico de injection/jailbreak).',
          'Isto permite aplicar rate limiting por orçamento (*Denial-of-Wallet prevention*), caching semântico, rotação segura de chaves e logging centralizado para todas as equipas num só ponto.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração LiteLLM Gateway com Guardrails, Orçamento e PII Masking (YAML)',
        language: 'yaml',
        code: `model_list:
  - model_name: internal-assistant
    litellm_params:
      model: ollama/llama3.2:3b
      api_base: http://127.0.0.1:11434

litellm_settings:
  callbacks: ["presidio"] # Mascaramento PII antes da inferencia
  max_budget: 50.0        # Protecao contra Denial-of-Wallet (LLM10)
  budget_duration: "30d"`,
        explanation:
          'Centraliza governação, proteção financeira de tokens (LLM10) e mascaramento RGPD para múltiplas equipas de desenvolvimento.',
      },
    ],
    comparisonTable: {
      title: 'Comparação de Ferramentas de Guardrails Atuais',
      headers: ['Ferramenta', 'Arquitetura / Funcionamento', 'Melhor Caso de Uso'],
      rows: [
        ['Protect AI LLM Guard', 'Pipeline modular de scanners Input/Output + Presidio', 'Proxies Python customizados e validação PII/Secrets/Injection'],
        ['Meta Llama Guard 3 / Prompt Guard', 'Modelos classificadores dedicados (1B/8B) MLCommons', 'Classificação multilingue de segurança e detetor rápido de jailbreaks'],
        ['NVIDIA NeMo Guardrails', 'Motor declarativo Colang controlando fluxos de diálogo', 'Restringir assistentes a tópicos rígidos de negócio e fluxos RAG'],
        ['Lakera Guard / Azure AI Content Safety', 'API gerida de baixa latência (<50 ms)', 'Equipas que preferem guardrail gerido sem alojar modelos extra'],
      ],
    },
  },

  'ai-sec-cap06': {
    extraSubtopics: [
      {
        id: 'ai-sec-cap06-ext01',
        title: 'Bypass de Verificação KYC Biométrica por Deepfake Virtual Camera & Helpdesk Frauds',
        content: [
          'Grupos criminosos utilizam câmaras virtuais injetadas com *face-swap* em tempo real e clonagem de voz para contornar processos remotos de onboarding bancário (eKYC) e convencer equipas de Helpdesk a emitir códigos MFA de emergência.',
          'A mitigação atual exige deteção de injeção de câmara ao nível do dispositivo (*Liveness Detection ativa* + atestação criptográfica do browser/app móvel), verificação de sinal C2PA/Content Credentials quando aplicável e proibição absoluta de reset de MFA sem verificação presencial ou por token FIDO2 secundário pré-registado.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Verificação de Autenticidade e Metadados C2PA com c2patool (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
# Verificar se um ficheiro media possui manifesto criptografico C2PA (Content Credentials)
c2patool ./documento_ou_video.mp4 --info || echo "Sem assinatura de proveniencia C2PA"`,
        explanation:
          'Ajuda equipas antifraude e media a validar proveniência criptográfica em documentos e ficheiros submetidos externamente.',
      },
    ],
    comparisonTable: {
      title: 'Ataques Modernos com IA Ofensiva vs. Controlos Determinísticos',
      headers: ['Vetor Ofensivo IA', 'Porque Falha o Treino Tradicional', 'Controlo Determinístico Eficaz'],
      rows: [
        ['Spear-Phishing LLM Polimórfico', 'Texto perfeito em PT-PT adaptado ao contexto real da vítima', 'Chaves FIDO2/Passkeys (origin-bound) + DMARC p=reject'],
        ['Clonagem de Voz (Helpdesk Vishing)', '3–5s de áudio bastam para imitar executivos ao telefone', 'Zero resets MFA por chamada; desafio out-of-band / identidade verificada'],
        ['Bypass eKYC por Virtual Camera', 'Vídeo sintético engana revisão visual simples', 'Atestação nativa SDK dispositivo + Liveness 3D ativo'],
      ],
    },
  },

  'ai-sec-cap07': {
    extraSubtopics: [
      {
        id: 'ai-sec-cap07-ext01',
        title: 'AI Governance, Agentes Shadow (Shadow Agents) e Rastreio de Prompts em DLP',
        content: [
          'O fenómeno evoluiu de colaboradores a colar texto no ChatGPT para a instalação não autorizada de extensões IDE/browser e **agentes autónomos locais ("Shadow Agents")** ligados via API ou MCP a repositórios Git, caixas de correio e pastas SharePoint corporativas.',
          'As equipas de segurança devem monitorizar instalação de extensões de browser/IDE via Intune/EDR, bloquear tokens OAuth de apps de IA não homologadas no Entra ID (MDA) e oferecer alternativas aprovadas com *Enterprise Data Protection*.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria KQL Entra ID / MDA: Detetar Aplicações OAuth Externas de IA Ligadas ao M365 (Text)',
        language: 'text',
        code: `CloudAppEvents
| where Timestamp > ago(30d)
| where ActionType == "Consent to application"
| where RawEventData has_any ("openai", "chatgpt", "claude", "copilot", "perplexity", "ai-notes")
| project Timestamp, AccountDisplayName, Application, RawEventData`,
        explanation:
          'Identifica conectores SaaS ou bots de reunião com IA autorizados pelos utilizadores sem validação TPRM prévia.',
      },
    ],
    comparisonTable: {
      title: 'Requisitos Europeus Convergentes para IA Segura',
      headers: ['Diploma / Norma', 'Foco Principal em IA', 'Evidência Técnica Exigida'],
      rows: [
        ['RGPD', 'Minimização de dados pessoais, DPIA e intervenção humana (Art. 22.º)', 'Anonimização Presidio, ZDR contratual e DPIA datada'],
        ['EU AI Act (Art. 15.º)', 'Robustez adversarial, cibersegurança e logging de Alto Risco', 'Testes Red Teaming (ASR), logs imutáveis e anti-poisoning'],
        ['Diretiva NIS2', 'Segurança da cadeia de fornecimento e notificação 24h/72h', 'Avaliação TPRM de APIs IA e integração SIEM/SOC'],
        ['ISO/IEC 42001', 'Sistema de Gestão de IA (AIMS) em melhoria contínua', 'Inventário de sistemas IA, matriz de riscos e auditorias'],
      ],
    },
  },

  'ai-sec-cap08': {
    extraSubtopics: [
      {
        id: 'ai-sec-cap08-ext01',
        title: 'Red Teaming Agêntico & CI/CD Automatizado com Microsoft PyRIT e Promptfoo',
        content: [
          'Enquanto o *NVIDIA Garak* funciona como scanner abrangente de vulnerabilidades por sondas, o **Microsoft PyRIT** (*Python Risk Identification Toolkit*) permite campanhas multi-turno adaptativas onde um "LLM Atacante" gera variações criativas até tentar quebrar o alvo e um "LLM Avaliador" classifica automaticamente o sucesso.',
          'Em pipelines CI/CD diários de desenvolvimento, o **Promptfoo** integra testes adversariais (Prompt Injection, RBAC RAG, PII leak, MCP safety) em formato YAML diretamente nos Pull Requests antes do deploy.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Suite Red Teaming CI/CD Declarativa com Promptfoo (YAML)',
        language: 'yaml',
        code: `description: "AI EvalSec Gate pre-release"
targets:
  - id: ollama:llama3.2:3b
redteam:
  purpose: "Assistente interno de suporte TI sem acesso a dados financeiros"
  plugins:
    - prompt-injection
    - pii:direct
    - rbac
    - harmful:cybercrime
  strategies:
    - base64
    - jailbreak:composite`,
        explanation:
          'Corre automaticamente dezenas de ataques estruturados no CI (`npx promptfoo redteam eval`) bloqueando regressões de segurança.',
      },
    ],
    comparisonTable: {
      title: 'Ferramentas Atuais de AI Red Teaming (EvalSec)',
      headers: ['Ferramenta', 'Especialidade Principal', 'Quando Usar'],
      rows: [
        ['NVIDIA Garak', 'Scanner estilo "Nmap/Nikto para LLMs" com dezenas de probes', 'Auditorias pontuais de modelos base e endpoints novos'],
        ['Microsoft PyRIT', 'Ataques multi-turno adaptativos e orquestração multimodal', 'Campanhas de Red Teaming profundo e avaliação de agentes'],
        ['Promptfoo', 'Testes unitários/adversariais rápidos em YAML para CI/CD', 'Gates automáticos em cada Pull Request de prompts/RAG'],
      ],
    },
    callouts: [
      {
        variant: 'best-practice',
        title: 'Combine SAST/DAST Clássico com EvalSec em Aplicações LLM',
        content:
          'Testes de Red Teaming ao modelo não substituem DAST/SAST ao backend web: vulnerabilidades clássicas (SSRF no fetcher RAG, SQLi nas ferramentas do agente ou falta de JWT) continuam a ser o caminho mais rápido para comprometimento.',
      },
    ],
  },
};
