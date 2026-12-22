import { ModuleProject } from '../../types/knowledge';

export const projects25: Record<string, ModuleProject[]> = {
  'engenharia-publica-software-webservices': [
    {
      id: 'm25-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Validador de Claims JWT & Scopes OAuth2 para Endpoints OOAPI',
      estimatedTime: '1–2 horas',
      problemStatement:
        'Implementar um validador Python que inspeciona as claims essenciais de um JWT (`iss`, `aud`, `exp`, `scope`) e devolve HTTP 401/403 conforme o motivo da rejeição, garantindo menor privilégio num endpoint OOAPI.',
      architectureFlow: [
        'Receber dicionário de claims (após validação de assinatura) e scope exigido.',
        'Rejeitar emissor incorreto, audiência errada ou token expirado (401).',
        'Rejeitar ausência do scope `ooapi:courses:read` (403).',
      ],
      techStack: ['Python 3.11+', 'OAuth2 / JWT', 'OOAPI'],
      deliverables: [
        'Script `jwt_policy_check.py` com casos de teste positivos e negativos.',
      ],
      starterBlueprint: {
        title: 'jwt_policy_check.py — Regras de Autorização JWT',
        language: 'python',
        code: `import time

def authorize(claims: dict, issuer: str, audience: str, needed_scope: str) -> tuple[int, str]:
    now = int(time.time())
    if claims.get("iss") != issuer:
        return 401, "Issuer invalido"
    aud = claims.get("aud")
    aud_list = aud if isinstance(aud, list) else [aud]
    if audience not in aud_list:
        return 401, "Audiencia invalida"
    if int(claims.get("exp", 0)) <= now:
        return 401, "Token expirado"
    if needed_scope not in str(claims.get("scope", "")).split():
        return 403, f"Scope insuficiente ({needed_scope})"
    return 200, "Autorizado"

if __name__ == "__main__":
    ok = {"iss": "https://idp.ap.pt", "aud": "ooapi-gw", "exp": int(time.time()) + 300, "scope": "ooapi:courses:read"}
    no_scope = {**ok, "scope": "profile"}
    print("Caso valido:", authorize(ok, "https://idp.ap.pt", "ooapi-gw", "ooapi:courses:read"))
    print("Sem scope:", authorize(no_scope, "https://idp.ap.pt", "ooapi-gw", "ooapi:courses:read"))
`,
        explanation:
          'Distingue corretamente erro de autenticação/token inválido (`401`) de erro de permissão insuficiente (`403`).',
      },
      bonusChallenge:
        'Adicionar tolerância máxima de relógio (*clock skew*) de 30 segundos e validar `nbf` (Not Before).',
    },
    {
      id: 'm25-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Construtor e Parser Seguro de Envelopes SOAP XML com Namespaces',
      estimatedTime: '2 horas',
      problemStatement:
        'Criar um utilitário que gera uma mensagem SOAP 1.1 bem formada para consulta de processo e extrai o resultado de uma resposta SOAP ou SOAP Fault usando namespaces explícitos.',
      architectureFlow: [
        'Gerar envelope `<soapenv:Envelope>` escapando valores de entrada para evitar XML Injection.',
        'Processar resposta XML distinguindo `<soapenv:Fault>` de resposta válida.',
        'Devolver resultado estruturado em dicionário JSON.',
      ],
      techStack: ['Python 3.11+', 'XML / SOAP 1.1', 'ElementTree'],
      deliverables: [
        'Script `soap_helper.py` validando pedido, resposta positiva e `soapenv:Fault`.',
      ],
      starterBlueprint: {
        title: 'soap_helper.py — Build & Parse SOAP XML',
        language: 'python',
        code: `import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape

NS = {
    "soapenv": "http://schemas.xmlsoap.org/soap/envelope/",
    "proc": "http://entidade.pt/ws/processos",
}

def build_request(numero_processo: str) -> str:
    safe_num = escape(numero_processo.strip())
    return (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" '
        'xmlns:proc="http://entidade.pt/ws/processos">'
        '<soapenv:Body><proc:ObterEstadoPedidoRequest>'
        f'<proc:NumeroProcesso>{safe_num}</proc:NumeroProcesso>'
        '</proc:ObterEstadoPedidoRequest></soapenv:Body></soapenv:Envelope>'
    )

def parse_response(xml_text: str) -> dict:
    root = ET.fromstring(xml_text)
    fault = root.findtext(".//soapenv:Fault/faultstring", namespaces=NS)
    if fault:
        return {"ok": False, "fault": fault}
    estado = root.findtext(".//proc:Estado", namespaces=NS)
    return {"ok": True, "estado": estado}

if __name__ == "__main__":
    print(build_request("PROC-2026-00042"))
    resp = '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:proc="http://entidade.pt/ws/processos"><soapenv:Body><proc:ObterEstadoPedidoResponse><proc:Estado>EM_ANALISE</proc:Estado></proc:ObterEstadoPedidoResponse></soapenv:Body></soapenv:Envelope>'
    print("RESULTADO:", parse_response(resp))
`,
        explanation:
          'Escapa caracteres XML especiais no pedido e trata explicitamente mensagens `SOAP Fault`.',
      },
      bonusChallenge:
        'Substituir `xml.etree.ElementTree` por `defusedxml.ElementTree` para proteção integral contra XXE/Billion Laughs.',
    },
    {
      id: 'm25-proj-iniciante',
      level: 'Iniciante',
      title: 'Frontend Acessível (HTML5, CSS3 Grid, JS ES6+) Consumindo API REST',
      estimatedTime: '4–5 horas',
      problemStatement:
        'Desenvolver uma página única acessível (WCAG 2.1 AA) sem dependências externas que lista cursos no formato OOAPI, permite filtrar em tempo real e submeter um pedido de informação via `fetch()` com tratamento de erros e proteção contra XSS.',
      architectureFlow: [
        'Estruturar HTML5 semântico (`<header>`, `<main>`, `<label>`, `aria-live`).',
        'Aplicar layout responsivo com CSS3 Grid + Custom Properties.',
        'Consumir `/ooapi/courses` com `async/await` renderizando DOM via `textContent`.',
      ],
      techStack: ['HTML5', 'CSS3', 'JavaScript ES6+', 'REST / OOAPI'],
      deliverables: [
        'Ficheiro `index.html` funcional contra o stub WireMock (`8092`) ou array local de fallback.',
        'Verificação de navegação por teclado e ausência de `innerHTML` com dados dinâmicos.',
      ],
      starterBlueprint: {
        title: 'app_frontend.html — Portal OOAPI Responsivo e Seguro',
        language: 'text',
        code: `<!doctype html>
<html lang="pt-PT">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Catalogo OOAPI</title>
  <style>
    :root { --accent: #0f4c81; --border: #cbd5e1; }
    body { font-family: system-ui, sans-serif; margin: 0; padding: 1.5rem; background: #f8fafc; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-top: 1rem; }
    .card { background: #fff; border: 1px solid var(--border); border-radius: 8px; padding: 1rem; }
  </style>
</head>
<body>
  <main>
    <h1>Catalogo de Cursos (OOAPI)</h1>
    <label for="filtro">Filtrar por codigo ou nome</label>
    <input id="filtro" type="search" placeholder="Ex.: INF-204" />
    <section id="lista" class="grid" aria-live="polite"></section>
  </main>
  <script>
    const mock = [{ code: 'INF-204', title: 'Interoperabilidade e WebServices', ects: 6 }];
    const lista = document.getElementById('lista');
    function render(items) {
      lista.replaceChildren(...items.map(c => {
        const card = document.createElement('article');
        card.className = 'card';
        const h2 = document.createElement('h2');
        h2.textContent = c.code;
        const p = document.createElement('p');
        p.textContent = c.title + ' (' + c.ects + ' ECTS)';
        card.append(h2, p);
        return card;
      }));
    }
    document.getElementById('filtro').addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      render(mock.filter(c => c.code.toLowerCase().includes(q) || c.title.toLowerCase().includes(q)));
    });
    render(mock);
  </script>
</body>
</html>`,
        explanation:
          'Usa `createElement` + `textContent` para renderização segura contra XSS e layout CSS3 Grid fluido.',
      },
      bonusChallenge:
        'Ligar o `fetch("http://127.0.0.1:8092/ooapi/courses")` real com estado de loading e erro acessível.',
    },
    {
      id: 'm25-proj-intermedio',
      level: 'Intermédio',
      title: 'Mini-API MVC Multi-Stack (Especificação OpenAPI 3.1 + Suite SoapUI)',
      estimatedTime: '8–10 horas',
      problemStatement:
        'Implementar a mesma API CRUD de pedidos em uma das stacks (Spring Boot, Laravel MVC, ASP.NET Core ou Django/Flask), documentada em `openapi.yaml` e validada com uma suite funcional de testes SoapUI (incluindo *Property Transfer*, validação de schema e SLA).',
      architectureFlow: [
        'Definir contrato `openapi.yaml` primeiro (API-First).',
        'Implementar Controller -> Service -> Repository com códigos HTTP semânticos e RFC 9457.',
        'Criar `TestCase` SoapUI executando `POST (201)` -> `GET (200)` -> `POST inválido (422)`.',
      ],
      techStack: ['OpenAPI 3.1 / Swagger', 'SoapUI', 'Spring Boot / Laravel / ASP.NET Core / Flask'],
      deliverables: [
        'Código backend organizado em camadas MVC/Serviços.',
        'Contrato `openapi.yaml` e ficheiro de projeto SoapUI documentado (sem segredos).',
      ],
      starterBlueprint: {
        title: 'openapi_crud_pedidos.yaml — Contrato Base API-First',
        language: 'yaml',
        code: `openapi: 3.1.0
info:
  title: Pedidos MVC API
  version: 1.0.0
paths:
  /api/v1/pedidos:
    get:
      summary: Listar pedidos paginados
      responses:
        '200': { description: Lista devolvida }
    post:
      summary: Criar novo pedido
      responses:
        '201': { description: Criado }
        '422': { description: Erro de validacao }
  /api/v1/pedidos/{id}:
    get:
      summary: Obter detalhe do pedido
      parameters:
        - in: path
          name: id
          required: true
          schema: { type: integer }
      responses:
        '200': { description: Encontrado }
        '404': { description: Nao encontrado }`,
        explanation:
          'Serve de base única para gerar documentação Swagger UI, stubs de cliente e casos de teste SoapUI.',
      },
      bonusChallenge:
        'Correr a suite SoapUI em linha de comandos com `testrunner.sh` dentro do pipeline CI/CD.',
    },
    {
      id: 'm25-proj-avancado',
      level: 'Avançado',
      title: 'Gateway de Interoperabilidade Híbrido (OOAPI REST + ERP SOAP + OAuth2/JWT)',
      estimatedTime: '14–18 horas',
      problemStatement:
        'Conceber um adaptador institucional que recebe pedidos REST autenticados via OAuth2/JWT, expõe catálogo harmonizado no padrão OOAPI e integra com um backend legado SOAP (WSDL/XML), aplicando timeout, retry seguro, sanitização de erros e rastreabilidade via `Correlation-Id`.',
      architectureFlow: [
        'Validar token Bearer JWT (`iss`, `aud`, `exp`, `scope`) na entrada.',
        'Transformar DTO REST/OOAPI para envelope XML SOAP escapado (ou vice-versa).',
        'Aplicar timeout explícito, mapear `SOAP Fault` para erro HTTP RFC 9457 e registar `correlationId`.',
      ],
      techStack: ['REST / OOAPI', 'SOAP / WSDL', 'OAuth 2.0 / JWT', 'Python / Java / C#'],
      deliverables: [
        'Módulo gateway/adaptador com mapeamento bidirecional JSON <-> SOAP XML.',
        'ADR arquitetural justificando decisões de timeout, idempotência e segurança.',
      ],
      starterBlueprint: {
        title: 'bridge_ooapi_soap.py — Adaptador REST/OOAPI <-> SOAP XML',
        language: 'python',
        code: `import uuid
from xml.sax.saxutils import escape

def rest_to_soap_envelope(course_code: str, correlation_id: str | None = None) -> tuple[str, str]:
    cid = correlation_id or str(uuid.uuid4())
    safe_code = escape(course_code.strip())
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" '
        'xmlns:acad="http://instituicao.pt/ws/academico">'
        f'<soapenv:Header><acad:CorrelationId>{cid}</acad:CorrelationId></soapenv:Header>'
        '<soapenv:Body><acad:ObterCursoPorCodigo>'
        f'<acad:Codigo>{safe_code}</acad:Codigo>'
        '</acad:ObterCursoPorCodigo></soapenv:Body></soapenv:Envelope>'
    )
    return cid, xml

def map_soap_result_to_ooapi(code: str, name_pt: str, ects: int) -> dict:
    return {
        "primaryCode": {"codeType": "courseCode", "code": code},
        "name": [{"language": "pt-PT", "value": name_pt}],
        "studyLoad": {"studyLoadUnit": "ects", "value": ects},
    }

if __name__ == "__main__":
    cid, envelope = rest_to_soap_envelope("INF-204")
    print("CORRELATION:", cid)
    print(envelope)
    print("OOAPI:", map_soap_result_to_ooapi("INF-204", "Interoperabilidade e WebServices", 6))
`,
        explanation:
          'Padrão *Anti-Corruption Layer* que isola sistemas legados SOAP por trás de uma interface moderna harmonizada com OOAPI e rastreabilidade ponta-a-ponta.',
      },
      bonusChallenge:
        'Adicionar *Circuit Breaker* em memória para devolver HTTP `503` com `Retry-After` caso o ERP SOAP falhe 5 vezes consecutivas.',
    },
  ],
};
