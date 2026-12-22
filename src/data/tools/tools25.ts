import { ModuleToolsGuide } from '../../types/knowledge';

export const TOOLS_GUIDE_25: Record<string, ModuleToolsGuide> = {
  'engenharia-publica-software-webservices': {
    title: 'Ferramentas Essenciais — Desenvolvimento MVC, Frontend, OpenAPI, SoapUI & OAuth2',
    subtitle:
      'Referência rápida dos SDKs, ferramentas de contrato, testes de WebServices e identidade usados na engenharia de software e integração.',
    overviewExplanation:
      'Agrupa as principais ferramentas para produzir/consumir APIs REST e SOAP, validar contratos OpenAPI 3.1, executar suites SoapUI e inspecionar fluxos OAuth 2.0 / JWT.',
    tools: [
      {
        id: 'm25-backend-sdks',
        name: 'Ecossistemas Backend MVC (Java, PHP, C#, Python)',
        tagline: 'Ferramentas oficiais de build, gestão de dependências e scaffolds MVC.',
        category: 'Desenvolvimento Backend',
        badge: 'Spring Boot · Laravel · ASP.NET Core · Django/Flask',
        whatIsIt:
          'Cada linguagem dispõe de CLI e gestor de pacotes maduro para garantir builds reprodutíveis e atualizações seguras de dependências.',
        overviewParagraphs: [
          'Mantenha sempre o ficheiro de lock (`composer.lock`, `requirements.lock`/`uv.lock`, `packages.lock.json` ou versões pinadas em `pom.xml`) sob controlo de versões Git.',
        ],
        howItWorks: [
          { title: 'Java (Spring Boot)', role: 'Maven (`mvn`) ou Gradle + Spring Initializr.', details: 'Springdoc gera `/swagger-ui.html` automaticamente.' },
          { title: 'PHP (Laravel / MVC)', role: 'Composer + Artisan CLI.', details: '`php artisan route:list` inspeciona todas as rotas MVC e API.' },
          { title: 'C# (ASP.NET Core)', role: '.NET CLI (`dotnet`) + NuGet.', details: '`dotnet new webapi` inclui OpenAPI/Swagger de série.' },
          { title: 'Python (Django / Flask)', role: '`uv`/`pip` + `manage.py` / `flask`.', details: 'FastAPI/DRF geram schemas OpenAPI nativamente.' },
        ],
        installAndUsageSteps: [
          {
            phase: 'Instalar',
            appName: 'Verificação de Runtimes Locais',
            title: 'Inspecionar versões instaladas na estação de desenvolvimento',
            whatIsIt: 'Verifica rapidamente quais os runtimes disponíveis localmente.',
            description: 'Não necessita de todos simultaneamente — use apenas a stack do projeto.',
            code: {
              title: 'Inspeção de SDKs (Bash)',
              language: 'bash',
              code: `for cmd in java php dotnet python3 node; do
  if command -v "$cmd" >/dev/null 2>&1; then
    echo "OK: $cmd -> $($cmd --version 2>&1 | head -n 1)"
  else
    echo "INFO: $cmd nao instalado localmente"
  fi
done`,
              explanation: 'Lista versões ativas de Java, PHP, .NET, Python e Node.js.',
            },
            howToRun: ['Execute num terminal Linux, WSL2 ou macOS.'],
            expectedOutput: `OK: python3 -> Python 3.12.x
OK: node -> v22.x`,
            verificationCriteria: ['Runtime do projeto alvo identificado na versão LTS recomendada.'],
          },
        ],
        defensiveCountermeasures: [
          {
            title: 'Lockfiles e Auditoria de Dependências',
            description:
              'Corra `composer audit`, `pip-audit`, `dotnet list package --vulnerable` ou OWASP Dependency-Check no CI.',
          },
        ],
      },
      {
        id: 'm25-soapui-openapi',
        name: 'SoapUI, OpenAPI / Swagger & Spectral',
        tagline: 'Conceção API-First, documentação viva e testes funcionais/integração SOAP e REST.',
        category: 'WebServices & Testes',
        badge: 'SoapUI · OpenAPI 3.1 · WSDL/XSD',
        whatIsIt:
          'O **SoapUI** importa WSDLs e ficheiros OpenAPI para criar *TestSuites* automatizadas com assertions XPath/JSONPath, SLA e *MockServices*. O **Swagger UI / Spectral** publica e valida contratos REST.',
        overviewParagraphs: [
          'Combine testes manuais exploratórios no Swagger UI/SoapUI com suites automatizadas em CI antes de promover alterações para Qualidade ou Produção.',
        ],
        howItWorks: [
          { title: 'Contrato OpenAPI / WSDL', role: 'Define schemas, tipos, códigos HTTP/Fault e segurança.', details: 'Fonte única da verdade entre produtor e consumidor.' },
          { title: 'Assertions & Property Transfer', role: 'Encadeia operações (`POST` -> `GET` -> `DELETE`) com validação automática.', details: 'Impede regressões silenciosas em integrações críticas.' },
        ],
        installAndUsageSteps: [
          {
            phase: 'Testar',
            appName: 'Smoke Test REST via cURL',
            title: 'Testar contrato HTTP e código de resposta diretamente no terminal',
            whatIsIt: 'Complementa o SoapUI para verificações rápidas em scripts CI.',
            description: 'Mostra headers, status HTTP e tempo de resposta.',
            code: {
              title: 'Smoke Test REST + SLA (Bash)',
              language: 'bash',
              code: `curl -sS -o /dev/null -w "HTTP=%{http_code} TEMPO=%{time_total}s\\n" http://127.0.0.1:8092/ooapi/courses`,
              explanation: 'Permite validar disponibilidade e latência num único comando em pipelines CI.',
            },
            howToRun: ['Execute após arrancar o WireMock e registar o stub OOAPI.'],
            expectedOutput: `HTTP=200 TEMPO=0.012s`,
            verificationCriteria: ['Código HTTP igual a `200` e tempo abaixo do SLA definido.'],
          },
        ],
        defensiveCountermeasures: [
          {
            title: 'Proteção Contra XXE em XML/SOAP',
            description:
              'Desative resolução de DTDs e entidades externas nos parsers XML de todas as linguagens (`defusedxml` em Python, `FEATURE_SECURE_PROCESSING` em Java, `DtdProcessing.Prohibit` em .NET).',
          },
        ],
      },
      {
        id: 'm25-oauth2-jwt',
        name: 'OAuth 2.0 / OIDC & Inspeção Segura de JWT',
        tagline: 'Validação de tokens emitidos por Keycloak, Microsoft Entra ID ou Autenticação.Gov.',
        category: 'Identidade & Segurança de APIs',
        badge: 'OAuth 2.0 · PKCE · JWKS · OOAPI',
        whatIsIt:
          'Permite diagnosticar corretamente headers `Header.Payload.Signature`, verificar `iss`, `aud`, `exp` e `scope`, e validar descoberta automática via `/.well-known/openid-configuration`.',
        overviewParagraphs: [
          'Nunca cole tokens de produção (ativos) em sites públicos de terceiros para descodificação — descodifique localmente via CLI ou Python offline.',
        ],
        howItWorks: [
          { title: 'Descoberta OIDC', role: 'Publica URLs de autorização, token e chaves públicas `jwks_uri`.', details: 'Evita hardcoding de chaves públicas que rodam periodicamente.' },
          { title: 'Scopes por Recurso', role: 'Controla acesso granular (ex.: `ooapi:courses:read`).', details: 'Garante menor privilégio em integrações inter-institucionais.' },
        ],
        installAndUsageSteps: [
          {
            phase: 'Testar',
            appName: 'Descodificador Offline JWT (Python)',
            title: 'Inspecionar header e payload de um JWT localmente sem enviar para a internet',
            whatIsIt: 'Lê as duas primeiras partes Base64URL de um token de laboratório.',
            description: 'Não substitui a verificação criptográfica da assinatura!',
            code: {
              title: 'Inspeção Local Offline de JWT (Python)',
              language: 'python',
              code: `import base64, json

def decode_part(part: str) -> dict:
    padded = part + "=" * (-len(part) % 4)
    return json.loads(base64.urlsafe_b64decode(padded))

# Token apenas ilustrativo (sem assinatura real)
sample_jwt = "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwczovL2lkcC5lbnRpZGFkZS5wdCIsImF1ZCI6Im9vYXBpIn0.sig"
h, p, _ = sample_jwt.split(".")
print("HEADER:", decode_part(h))
print("PAYLOAD:", decode_part(p))`,
              explanation: 'Mostra porque nunca se deve guardar segredos ou dados pessoais sensíveis no payload de um JWT.',
            },
            howToRun: ['Execute localmente com `python3`.'],
            expectedOutput: `HEADER: {'alg': 'RS256', 'typ': 'JWT'}
PAYLOAD: {'iss': 'https://idp.entidade.pt', 'aud': 'ooapi'}`,
            verificationCriteria: ['Confirma leitura offline segura de `alg`, `iss` e `aud`.'],
          },
        ],
        defensiveCountermeasures: [
          {
            title: 'Nunca Aceitar `alg: none` nem Tokens Sem Verificar `aud`',
            description:
              'Fixe explicitamente os algoritmos permitidos (`RS256`/`ES256`) e valide sempre emissor (`iss`), audiência (`aud`) e expiração (`exp`).',
          },
        ],
      },
    ],
  },
};
