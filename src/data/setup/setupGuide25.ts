import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuide25: Record<string, ModuleSetupGuide> = {
  'engenharia-publica-software-webservices': {
    title: 'Instalar, Configurar e Testar — Software, MVC, WebServices, OpenAPI, SoapUI & OAuth2',
    summary:
      'Laboratório local com Swagger UI (contrato OpenAPI 3.1), servidor de eco/mock SOAP + REST, cliente Python para validação WSDL/XML e validação de tokens JWT/OOAPI.',
    overviewExplanation:
      'Permite experimentar na prática o ciclo API-First: publicar um contrato OpenAPI/Swagger local, simular serviços REST e SOAP (WSDL/XML), importar nos testes funcionais do SoapUI e testar validação de claims JWT/OAuth2 sem depender de serviços externos.',
    applications: [
      'Docker Engine 24+ & Docker Compose v2',
      'SoapUI Open Source (desktop ou testrunner CLI)',
      'Python 3.11+ / Java 17+ / PHP 8.2+ / .NET 8 (conforme a stack escolhida)',
      'Swagger UI (via Docker Compose)',
    ],
    environmentNotes:
      'O Swagger UI e o Mockoon/WireMock correm apenas em `127.0.0.1`. Nunca coloque `client_secret` reais ou dados pessoais de cidadãos em coleções Postman/SoapUI versionadas em Git.',
    downloadableAssets: [
      {
        id: 'm25-docker-compose',
        filename: 'docker-compose.yaml',
        label: 'Docker Compose (Swagger UI + Mock Server REST/SOAP)',
        category: 'Docker Compose',
        description:
          'Arranca Swagger UI servindo o ficheiro `openapi.yaml` local e um servidor de simulação WireMock para responder a pedidos REST e SOAP/XML.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  swagger-ui:
    image: swaggerapi/swagger-ui:v5.17.14
    container_name: m25-swagger-ui
    environment:
      SWAGGER_JSON: /spec/openapi.yaml
    volumes:
      - ./openapi.yaml:/spec/openapi.yaml:ro
    ports:
      - "127.0.0.1:8090:8080"
    networks:
      - m25_ws_net

  wiremock-lab:
    image: wiremock/wiremock:3.9.2
    container_name: m25-wiremock
    ports:
      - "127.0.0.1:8092:8080"
    networks:
      - m25_ws_net

networks:
  m25_ws_net:
    driver: bridge
`,
      },
      {
        id: 'm25-openapi-yaml',
        filename: 'openapi.yaml',
        label: 'Contrato OpenAPI 3.1 (Pedidos & OOAPI Example)',
        category: 'Configuração',
        description:
          'Especificação OpenAPI 3.1 pronta a visualizar no Swagger UI e importar no SoapUI para testes funcionais.',
        language: 'yaml',
        runHint: 'Abra http://localhost:8090 após iniciar o Docker Compose.',
        content: `openapi: 3.1.0
info:
  title: API Interoperabilidade & Pedidos (Lab Modulo 25)
  version: 1.0.0
  description: Contrato RESTful com exemplo alinhado a OOAPI e seguranca Bearer JWT.
servers:
  - url: http://127.0.0.1:8092
    description: Servidor Mock Local (WireMock)
security:
  - bearerAuth: []
paths:
  /api/v1/pedidos:
    post:
      operationId: criarPedido
      summary: Submeter pedido institucional
      requestBody:
        required: true
        content:
          application/json:
            schema:
              \$ref: '#/components/schemas/CriarPedido'
      responses:
        '201':
          description: Criado
          content:
            application/json:
              schema:
                \$ref: '#/components/schemas/Pedido'
        '422':
          description: Payload invalido
  /ooapi/courses:
    get:
      operationId: listarCursosOoapi
      summary: Listar unidades curriculares no formato OOAPI
      responses:
        '200':
          description: Lista paginada de cursos
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
  schemas:
    CriarPedido:
      type: object
      required: [numero_processo, servico]
      properties:
        numero_processo:
          type: string
          pattern: '^PROC-[0-9]{4}-[0-9]{5}$'
          example: PROC-2026-00042
        servico:
          type: string
          example: CERTIFICADO_MATRICULA
    Pedido:
      allOf:
        - \$ref: '#/components/schemas/CriarPedido'
        - type: object
          required: [id, estado]
          properties:
            id:
              type: integer
              example: 42
            estado:
              type: string
              enum: [SUBMETIDO, EM_ANALISE, APROVADO, REJEITADO]
`,
      },
      {
        id: 'm25-soap-request',
        filename: 'pedido_soap_exemplo.xml',
        label: 'Envelope SOAP 1.1 de Exemplo (XML)',
        category: 'Teste & Validação',
        description:
          'Mensagem SOAP pronta a importar/enviar via SoapUI ou `curl` para validar estrutura Header/Body.',
        language: 'text',
        runHint: 'Envie via SoapUI ou curl -H "Content-Type: text/xml; charset=utf-8" --data @pedido_soap_exemplo.xml',
        content: `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:proc="http://entidade.pt/ws/processos">
  <soapenv:Header>
    <proc:CorrelationId>8d2c1b70-45aa-4c11-90ef</proc:CorrelationId>
  </soapenv:Header>
  <soapenv:Body>
    <proc:ObterEstadoPedidoRequest>
      <proc:NumeroProcesso>PROC-2026-00042</proc:NumeroProcesso>
    </proc:ObterEstadoPedidoRequest>
  </soapenv:Body>
</soapenv:Envelope>
`,
      },
      {
        id: 'm25-verify-sh',
        filename: 'verify-mod25-lab.sh',
        label: 'Script de Validação do Lab Módulo 25',
        category: 'Teste & Validação',
        description:
          'Confirma sintaxe do Compose, presença do contrato `openapi.yaml`, acessibilidade do Swagger UI e validação básica XML SOAP.',
        language: 'bash',
        runHint: 'chmod +x verify-mod25-lab.sh && ./verify-mod25-lab.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail

echo "[1/3] Validar docker-compose.yaml..."
docker compose -f docker-compose.yaml config --quiet
echo "OK: docker-compose.yaml valido."

echo "[2/3] Validar estrutura XML do envelope SOAP..."
python3 -c "import xml.etree.ElementTree as ET; ET.parse('pedido_soap_exemplo.xml'); print('OK: XML SOAP bem formado.')"

echo "[3/3] Verificar Swagger UI (se ativo)..."
if curl -fsS http://127.0.0.1:8090/ >/dev/null 2>&1; then
  echo "OK: Swagger UI acessivel em http://127.0.0.1:8090"
else
  echo "INFO: Swagger UI nao esta ativo (execute docker compose up -d)."
fi
`,
      },
    ],
    steps: [
      {
        phase: 'Instalar',
        appName: 'Swagger UI & WireMock (Docker)',
        title: 'Arrancar ambiente local OpenAPI e Mock REST/SOAP',
        whatIsIt: 'Sobe Swagger UI (`8090`) com o contrato `openapi.yaml` e WireMock (`8092`) para simular endpoints REST/SOAP.',
        description:
          'Guarde os artefactos descarregados em `~/labs/mod25-software-ws` e execute o arranque abaixo.',
        prerequisites: [
          'Docker Engine 24+ e Docker Compose v2',
          'Python 3.11+ para validação rápida de XML e JWT',
        ],
        code: {
          title: 'Arrancar Laboratório Módulo 25 (Bash)',
          language: 'bash',
          code: `mkdir -p ~/labs/mod25-software-ws && cd ~/labs/mod25-software-ws
docker compose -f docker-compose.yaml up -d
docker compose -f docker-compose.yaml ps`,
          explanation:
            'Disponibiliza documentação interativa OpenAPI 3.1 em `http://127.0.0.1:8090` e servidor mock em `http://127.0.0.1:8092`.',
        },
        commandDetails: [
          {
            command: 'docker compose -f docker-compose.yaml up -d',
            executionMode: 'Terminal Bash/WSL2 dentro de ~/labs/mod25-software-ws',
            purpose: 'Arranca os contentores m25-swagger-ui e m25-wiremock ligados apenas a 127.0.0.1.',
            expectedResult: 'Ambos os serviços em estado Up nas portas 8090 e 8092.',
          },
        ],
        howToRun: [
          'Coloque `docker-compose.yaml`, `openapi.yaml`, `pedido_soap_exemplo.xml` e `verify-mod25-lab.sh` na mesma pasta.',
          'Execute o comando `up -d` e abra `http://127.0.0.1:8090` no navegador.',
        ],
        expectedOutput: `NAME             IMAGE                           STATUS
m25-swagger-ui   swaggerapi/swagger-ui:v5.17.14  Up 6 seconds
m25-wiremock     wiremock/wiremock:3.9.2         Up 6 seconds`,
        verificationCriteria: [
          'Swagger UI abre exibindo `/api/v1/pedidos` e `/ooapi/courses`.',
          'Esquema `bearerAuth` visível no botão Authorize.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'WireMock & SoapUI',
        title: 'Registar stub REST/OOAPI no WireMock e validar XML SOAP',
        whatIsIt: 'Configura uma resposta stub `/ooapi/courses` no WireMock para testar clientes e o SoapUI.',
        description:
          'Permite simular imediatamente um endpoint OOAPI compatível com o contrato OpenAPI antes de desenvolver o backend.',
        code: {
          title: 'Criar Stub OOAPI no WireMock (Bash)',
          language: 'bash',
          code: `curl -sS -X POST http://127.0.0.1:8092/__admin/mappings \\
  -H "Content-Type: application/json" \\
  -d '{
    "request": { "method": "GET", "url": "/ooapi/courses" },
    "response": {
      "status": 200,
      "headers": { "Content-Type": "application/json" },
      "jsonBody": { "pageSize": 20, "pageNumber": 1, "items": [{"code": "INF-204", "ects": 6}] }
    }
  }' | head -n 5
bash verify-mod25-lab.sh`,
          explanation:
            'Regista dinamicamente um endpoint REST OOAPI no WireMock e executa o script de validação geral.',
        },
        commandDetails: [
          {
            command: 'curl -sS -X POST http://127.0.0.1:8092/__admin/mappings ...',
            executionMode: 'Execução HTTP local contra API de administração do WireMock',
            purpose: 'Cria o mock `/ooapi/courses` devolvendo JSON paginado.',
            expectedResult: 'Resposta JSON contendo o id do mapping criado.',
          },
          {
            command: 'bash verify-mod25-lab.sh',
            executionMode: 'Shell local dentro de ~/labs/mod25-software-ws',
            purpose: 'Confirma Compose, XML SOAP bem formado e saúde do Swagger UI.',
            expectedResult: 'Todas as 3 verificações imprimem OK.',
          },
        ],
        howToRun: [
          'Garanta que `m25-wiremock` está em execução.',
          'Corra o comando `curl` acima e em seguida execute `bash verify-mod25-lab.sh`.',
        ],
        expectedOutput: `{
  "id" : "...",
  "request" : { ... }
[1/3] Validar docker-compose.yaml...
OK: docker-compose.yaml valido.
[2/3] Validar estrutura XML do envelope SOAP...
OK: XML SOAP bem formado.
[3/3] Verificar Swagger UI (se ativo)...
OK: Swagger UI acessivel em http://127.0.0.1:8090`,
        verificationCriteria: [
          'O endpoint `http://127.0.0.1:8092/ooapi/courses` devolve HTTP 200 e JSON válido.',
          'Envelope SOAP passa validação XML sem erros.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Consumo REST & Validação JWT',
        title: 'Testar endpoint OOAPI e validar claims JWT',
        whatIsIt: 'Consulta o stub OOAPI e verifica regras de expiração, emissor (`iss`), audiência (`aud`) e `scope`.',
        description:
          'Este teste simula o comportamento esperado de um consumidor e de um middleware de autorização OAuth2/JWT.',
        code: {
          title: 'Testar Stub OOAPI + Regras JWT (Bash/Python)',
          language: 'bash',
          code: `curl -sS http://127.0.0.1:8092/ooapi/courses && echo ""
python3 - <<'PY'
import time
claims = {"iss": "https://idp.entidade.pt", "aud": "ooapi-api", "exp": int(time.time()) + 300, "scope": "ooapi:courses:read"}
assert claims["iss"] == "https://idp.entidade.pt"
assert claims["aud"] == "ooapi-api"
assert claims["exp"] > int(time.time())
assert "ooapi:courses:read" in claims["scope"].split()
print("VALIDACAO JWT CLAIMS OK")
PY`,
          explanation:
            'Comprova o resposta do serviço simulado e valida todas as claims obrigatórias (combine sempre com verificação criptográfica RS256/ES256 em produção).',
        },
        commandDetails: [
          {
            command: 'curl -sS http://127.0.0.1:8092/ooapi/courses',
            executionMode: 'Cliente HTTP local',
            purpose: 'Obtém a lista paginada OOAPI a partir do WireMock.',
            expectedResult: 'JSON contendo items com INF-204 e ects 6.',
          },
          {
            command: 'python3 - <<\'PY\' ... PY',
            executionMode: 'Python 3 local',
            purpose: 'Testa assertions de segurança JWT (iss, aud, exp, scope).',
            expectedResult: 'Linha final VALIDACAO JWT CLAIMS OK.',
          },
        ],
        howToRun: [
          'Execute o bloco no terminal após concluir a fase Configurar.',
          'Importe também `openapi.yaml` no SoapUI e execute um *TestCase* com *Assertion* `$.items[0].code = INF-204`.',
        ],
        expectedOutput: `{"pageSize":20,"pageNumber":1,"items":[{"code":"INF-204","ects":6}]}
VALIDACAO JWT CLAIMS OK`,
        verificationCriteria: [
          'Payload OOAPI devolvido com código 200.',
          'Asserção de claims JWT concluída sem erro.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'm25-lab-soap-xml',
        title: 'Parsear e Validar Namespace de Envelope SOAP em Python',
        difficulty: 'Iniciante',
        estimatedTime: '15 min',
        whatIsIt: 'Extrai o campo `NumeroProcesso` de uma mensagem SOAP XML utilizando namespaces explícitos.',
        requirements: 'Python 3.11+ (sem dependências externas).',
        code: {
          title: 'Extração Segura de XML SOAP (Python)',
          language: 'python',
          code: `import xml.etree.ElementTree as ET

soap_xml = """<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:proc="http://entidade.pt/ws/processos">
  <soapenv:Body>
    <proc:ObterEstadoPedidoRequest>
      <proc:NumeroProcesso>PROC-2026-00042</proc:NumeroProcesso>
    </proc:ObterEstadoPedidoRequest>
  </soapenv:Body>
</soapenv:Envelope>"""

ns = {
    "soapenv": "http://schemas.xmlsoap.org/soap/envelope/",
    "proc": "http://entidade.pt/ws/processos",
}
root = ET.fromstring(soap_xml)
num = root.findtext(".//proc:NumeroProcesso", namespaces=ns)
print("Numero do Processo extraido:", num)`,
          explanation:
            'Demonstra consulta XPath básica com mapa de namespaces explícito em mensagens SOAP.',
        },
        howToRun: ['Guarde como `parse_soap.py` e execute `python3 parse_soap.py`.'],
        expectedOutput: `Numero do Processo extraido: PROC-2026-00042`,
      },
      {
        id: 'm25-lab-resilient-rest',
        title: 'Simular Cliente REST com Idempotency-Key e Retry Exponencial',
        difficulty: 'Intermédio',
        estimatedTime: '20 min',
        whatIsIt: 'Demonstra lógica de repetição segura (*exponential backoff*) para erros transitórios HTTP `503` sem reenviar em erros de cliente (`422`).',
        requirements: 'Python 3.11+ (sem dependências externas).',
        code: {
          title: 'retry_rest_demo.py — Retry Controlado & Idempotency-Key',
          language: 'python',
          code: `import uuid

def enviar_com_retry(sim_statuses: list[int], max_tentativas: int = 3) -> dict:
    idempotency_key = str(uuid.uuid4())
    for tentativa in range(1, max_tentativas + 1):
        status = sim_statuses[min(tentativa - 1, len(sim_statuses) - 1)]
        espera_s = 0.2 * (2 ** (tentativa - 1))
        print(f"Tentativa {tentativa} [Idempotency-Key={idempotency_key[:8]}] -> HTTP {status}")
        if 200 <= status < 300:
            return {"ok": True, "tentativas": tentativa, "idempotency_key": idempotency_key}
        if 400 <= status < 500:
            return {"ok": False, "erro": "Erro de cliente (nao repetir)", "status": status}
        if tentativa < max_tentativas:
            print(f"  Erro transitorio; aguardaria {espera_s:.1f}s antes de repetir...")
    return {"ok": False, "erro": "Limite de tentativas excedido"}

print("Cenario 503->201:", enviar_com_retry([503, 201]))
print("Cenario 422:", enviar_com_retry([422, 201]))`,
          explanation:
            'Mostra porque nunca se deve repetir automaticamente pedidos `4xx` e como a `Idempotency-Key` evita registos duplicados em retries de `503`/timeout.',
        },
        howToRun: [
          'Guarde como `retry_rest_demo.py` e execute `python3 retry_rest_demo.py`.',
        ],
        expectedOutput: `Tentativa 1 [Idempotency-Key=...] -> HTTP 503
  Erro transitorio; aguardaria 0.2s antes de repetir...
Tentativa 2 [Idempotency-Key=...] -> HTTP 201
Cenario 503->201: {'ok': True, 'tentativas': 2, ...}
Tentativa 1 [Idempotency-Key=...] -> HTTP 422
Cenario 422: {'ok': False, 'erro': 'Erro de cliente (nao repetir)', 'status': 422}`,
      },
    ],
  },
};
