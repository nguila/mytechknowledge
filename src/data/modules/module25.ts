import { ModuleData } from '../../types/knowledge';

export const module25: ModuleData = {
  id: 'engenharia-publica-software-webservices',
  number: '25',
  slug: 'concecao-desenvolvimento-software-webservices-integracao-sistemas',
  title: 'Conceção e Desenvolvimento de Software, WebServices & Integração de Sistemas',
  shortTitle: 'Software & WebServices',
  domain: 'engenharia-software',
  domainLabel: 'Engenharia de Software',
  iconName: 'Code2',
  description:
    'Guia completo e estruturado por sub-tópico para engenharia de aplicações e interoperabilidade: planeamento e conceção técnica; backend em Java (Spring Boot), PHP (MVC tradicional e Laravel), C# (ASP.NET MVC e ASP.NET Core) e Python (Django/Flask); frontend com JavaScript (ES6+), HTML5, CSS3 e frameworks JS; WebServices REST e SOAP (WSDL/XML) como produtor e consumidor; testes com SoapUI; contratos OpenAPI/Swagger; interoperabilidade pública (OOAPI); e segurança com JWT e OAuth2.',
  objectives: [
    'Planear, conceber tecnicamente e desenvolver aplicações de apoio à atividade com arquitetura limpa, requisitos rastreáveis e manutenção sustentável.',
    'Dominar o padrão MVC/camadas em quatro ecossistemas backend (Spring Boot, PHP/Laravel, ASP.NET Core e Django/Flask) e fundamentos frontend modernos (ES6+, HTML5, CSS3 e frameworks JS).',
    'Conceber, produzir e consumir WebServices REST e SOAP (WSDL/XML), validar contratos com OpenAPI/Swagger e automatizar testes funcionais e de integração no SoapUI.',
    'Implementar interoperabilidade com plataformas públicas (incluindo OOAPI no ensino superior e padrões europeus) e proteger APIs com JWT e OAuth2.',
  ],
  chapters: [
    {
      id: 'mod25-cap01',
      number: '01',
      title: '1.a) Planeamento, Conceção Técnica e Desenvolvimento de Aplicações',
      subtitle:
        'Da recolha de requisitos ao desenho arquitetural, prototipagem, estimativa, testes e entrega de aplicações de apoio à atividade.',
      definition: [
        'A **conceção e desenvolvimento de software de apoio à atividade** transforma necessidades operacionais concretas (gestão de processos, pedidos, reservas, relatórios, portal do cidadão ou backoffice interno) em sistemas fiáveis, fáceis de manter e auditáveis.',
        'Uma execução rigorosa evita *rework* caro: começa pela clarificação do problema e dos perfis de utilizador, passa pela definição formal da arquitetura e do modelo de dados/contratos, e conclui-se com implementação incremental, testes automatizados e documentação operacional.',
      ],
      theory: [
        'Antes de escrever código, o planeamento técnico responde a quatro perguntas essenciais: **quem** utiliza o sistema (perfis e acessos), **que regras de negócio** são imutáveis, **com que sistemas externos** troca informação e **quais os requisitos não funcionais** (disponibilidade, desempenho, acessibilidade WCAG 2.1 AA, proteção de dados RGPD e auditoria).',
        'A separação em camadas (**Apresentação -> Aplicação/Serviços -> Domínio -> Infraestrutura/Persistência**) ou arquitetura hexagonal (*Ports & Adapters*) isola as regras de negócio do framework, do SGBD e dos protocolos externos, facilitando evolução futura e testes unitários isolados.',
      ],
      technicalDetails: [
        {
          id: 'mod25-cap01-sub01',
          title: 'Levantamento de Requisitos, User Stories & Critérios de Aceitação',
          content: [
            '**Requisitos Funcionais vs. Não Funcionais:** Registe requisitos funcionais como *User Stories* verificáveis (`Como <perfil>, quero <ação>, para <valor>`) com critérios de aceitação em formato **Given / When / Then**. Os requisitos não funcionais devem ser mensuráveis (ex.: latência P95 < 400 ms, disponibilidade 99,5%, conformidade RGPD e acessibilidade WCAG 2.1 AA).',
            '**Priorização MoSCoW:** Separe o essencial do MVP (*Must have*) do evolutivo (*Should/Could/Won\'t have*) para entregar valor real em ciclos curtos (Sprints de 2 semanas) sem comprometer qualidade.',
            '**Matriz de Rastreabilidade:** Ligue cada requisito -> caso de teste -> endpoint/ecrã -> entrega em produção, fundamental em projetos institucionais e auditorias públicas.',
          ],
        },
        {
          id: 'mod25-cap01-sub02',
          title: 'Conceção Técnica: C4 Model, ADRs & Modelo de Domínio',
          content: [
            '**Modelo C4:** Documente a arquitetura em níveis progressivos — **Contexto** (sistema e atores externos), **Contentores** (webapp, API, BD, fila), **Componentes** (controladores, serviços, repositórios) e **Código** (apenas para fluxos críticos).',
            '**Architecture Decision Records (ADRs):** Registe decisões técnicas relevantes (ex.: escolha de PostgreSQL vs. SQL Server, REST vs. SOAP, estratégia de autenticação) num ficheiro Markdown curto com Contexto, Decisão, Alternativas e Consequências.',
            '**Contratos First:** Defina primeiro o esquema da base de dados, o modelo de estados (ex.: `RASCUNHO -> SUBMETIDO -> EM_ANALISE -> CONCLUIDO`) e o contrato OpenAPI/WSDL, permitindo que equipas de backend, frontend e integração avancem em paralelo.',
          ],
        },
        {
          id: 'mod25-cap01-sub03',
          title: 'Ciclo de Desenvolvimento, Qualidade & Manutenibilidade',
          content: [
            '**SOLID, Clean Code & DRY com bom senso:** Métodos curtos com responsabilidade única, validação rigorosa na fronteira (*fail fast*), tratamento consistente de erros (ex.: **RFC 9457 Problem Details**) e ausência de valores mágicos hardcoded.',
            '**Pirâmide de Testes:** Muitos testes unitários rápidos sobre regras de domínio, testes de integração sobre BD/APIs reais (Testcontainers / mocks controlados) e poucos testes end-to-end (E2E) nos fluxos críticos de negócio.',
            '**Observabilidade desde o dia 1:** Logs estruturados em JSON com `correlation_id`, endpoints `/health/live` e `/health/ready`, métricas de latência/erro e documentação de operação (*Runbook*).',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura em camadas / hexagonal para aplicações de apoio à atividade, isolando regras de domínio das interfaces web, bases de dados e serviços externos.',
        ],
        diagramId: 'software-hexagonal-rest',
        components: [
          {
            name: 'Camada de Apresentação / API',
            role: 'Controllers REST/SOAP, páginas MVC e validação sintática de entrada.',
            details: 'Não contém lógica de negócio complexa; delega casos de uso para a camada de aplicação.',
          },
          {
            name: 'Domínio & Serviços de Aplicação',
            role: 'Regras de negócio puras, máquinas de estado e orquestração transacional.',
            details: 'Testável com unit tests em milissegundos sem depender de HTTP nem de BD.',
          },
          {
            name: 'Adaptadores / Infraestrutura',
            role: 'Repositórios SQL, clientes REST/SOAP externos, ficheiros e envio de email.',
            details: 'Substituíveis através de interfaces sem reescrever o núcleo funcional.',
          },
        ],
      },
      usageExamples: [
        'Conceção técnica de uma aplicação de gestão de requisições internas (workflow de aprovação, anexos, notificações e auditoria de estados).',
        'Substituição gradual de folha de cálculo partilhada por aplicação web com perfis RBAC, validação de regras e exportação PDF/CSV.',
      ],
      codeExamples: [
        {
          title: 'ADR-001 — Template de Decisão Arquitetural em Repositório Git',
          language: 'text',
          explanation:
            'Modelo leve e versionado junto ao código para justificar escolhas técnicas em auditorias e onboarding de novos elementos.',
          code: `# ADR-001: Adotar Arquitetura em Camadas com API REST + OpenAPI 3.1
Estado: Aceite | Data: 2026-12-22

## Contexto
Necessidade de substituir processo manual em folhas de calculo por aplicacao web
auditavel, com integracao futura a sistemas academicos e ERP financeiro.

## Decisao
Separar backend API (RESTful com contrato OpenAPI 3.1) do frontend SPA/MVC,
persistindo registos e historico de estados em base relacional ACID.

## Consequencias
+ Facilita testes automatizados e consumo por multiplos clientes.
+ Contratos claros reduzem risco de regressao entre equipas.
- Exige gestao de versionamento (/api/v1) e autenticacao JWT/OAuth2.`,
        },
        {
          title: 'Formato Padrão de Erro API (RFC 9457 Problem Details — JSON)',
          language: 'json',
          explanation:
            'Garante respostas de erro consistentes, legíveis por máquinas e humanos, sem expor stack traces internos.',
          code: `{
  "type": "https://api.entidade.pt/erros/validacao-processo",
  "title": "Dados invalidos no pedido",
  "status": 422,
  "detail": "O campo numeroProcesso deve obedecer ao formato PROC-AAAA-NNNNN.",
  "instance": "/api/v1/pedidos",
  "correlationId": "b3f7a2c1-8e4d-4d21-9b10-0f1a2b3c4d5e",
  "errors": [
    { "field": "numeroProcesso", "message": "Formato invalido" }
  ]
}`,
        },
      ],
      comparisonTable: {
        title: 'Escolha de Arquitetura por Dimensão da Aplicação',
        headers: ['Tipo de Aplicação', 'Arquitetura Recomendada', 'Justificação'],
        rows: [
          ['Backoffice interno simples', 'Monólito Modular MVC', 'Baixo custo operacional, entrega rápida e transações ACID simples.'],
          ['Portal multi-cliente / mobile', 'API REST (OpenAPI) + Frontend SPA', 'Contrato único consumido por web, mobile e parceiros externos.'],
          ['Ecossistema heterogéneo institucional', 'API Gateway + Serviços integradores (REST/SOAP)', 'Isola sistemas legados e centraliza OAuth2, logs e rate limiting.'],
        ],
      },
      advantages: [
        'Reduz retrabalho, falhas em produção e dependências de pessoas-chave através de documentação curta (C4 + ADRs).',
        'Aumenta testabilidade e previsibilidade de prazos com entregas incrementais.',
      ],
      limitations: [
        'Planeamento excessivo (*Big Design Up Front*) sem protótipo atrasa validação com utilizadores reais.',
        'Microsserviços prematuros aumentam complexidade de rede, observabilidade e transações distribuídas.',
      ],
      bestPractices: [
        'Comece por um **Monólito Modular** bem separado antes de dividir em microsserviços.',
        'Defina critérios de aceitação testáveis e inclua segurança e RGPD desde a fase de conceção (*Security & Privacy by Design*).',
      ],
      enterpriseUseCases: [
        'Portais internos de gestão documental, helpdesk, requisições, inventário e marcações institucionais.',
        'Modernização de sistemas departamentais legados para aplicações web suportadas e documentadas.',
      ],
      relatedTechnologies: [
        { name: 'C4 Model & Mermaid', relationship: 'Diagramas arquiteturais versionados em texto no repositório Git.' },
        { name: 'Git / Azure Boards / Jira', relationship: 'Gestão de backlog, user stories e rastreabilidade até aos commits.' },
      ],
      callouts: [
        {
          variant: 'best-practice',
          title: 'Definition of Done (DoD) técnica antes de fechar qualquer User Story',
          content:
            'Uma tarefa só está concluída quando tem: critérios de aceitação testados, revisão de código (PR aprovado), zero erros de lint/build, logs sem dados pessoais (RGPD), documentação OpenAPI/ADR atualizada e plano de rollback claro.',
        },
        {
          variant: 'warning',
          title: 'Evite microsserviços prematuros em equipas pequenas',
          content:
            'Comece por um **Monólito Modular** com fronteiras claras por domínio. Partir em dezenas de microsserviços no início introduz latência de rede, consistência eventual e overhead operacional difícil de sustentar.',
        },
      ],
      summary: [
        'Planear bem requisitos, modelo de domínio, contratos e decisões arquiteturais é o maior multiplicador de qualidade e velocidade no desenvolvimento de software.',
      ],
    },
    {
      id: 'mod25-cap02',
      number: '02',
      title: '1.b) Desenvolvimento Backend: Java, PHP, C# e Python (MVC & APIs)',
      subtitle:
        'Análise individual e comparativa dos quatro ecossistemas backend: Spring Boot, PHP MVC/Laravel, ASP.NET MVC/Core e Django/Flask.',
      definition: [
        'A camada **backend** executa regras de negócio, gere autenticação e autorização, valida integridade de dados, comunica com bases de dados relacionais e expõe páginas HTML (MVC server-side) ou serviços API (REST/SOAP) para clientes web e integrações.',
        'Embora **Java**, **PHP**, **C#** e **Python** utilizem sintaxes e runtimes diferentes, todos convergem no mesmo padrão estrutural **MVC / Camadas** (*Model* para dados/domínio, *View* para resposta HTML/JSON, *Controller* para orquestração HTTP).',
      ],
      theory: [
        'Em aplicações empresariais e públicas, a escolha da stack backend depende do parque tecnológico instalado, competências da equipa, requisitos de desempenho/tipagem e integração com ecossistemas existentes (ex.: Active Directory/Windows em ASP.NET Core, grandes sistemas transacionais em Java Spring Boot, portais web rápidos em PHP/Laravel, ou serviços de dados e IA em Python Django/Flask).',
        'Boas práticas transversais a todos: injeção de dependências (DI), ORM com proteção contra *SQL Injection* (consultas parametrizadas), validação declarativa de DTOs, tratamento global de exceções, migrações de BD versionadas e configuração externalizada via variáveis de ambiente.',
      ],
      technicalDetails: [
        {
          id: 'mod25-cap02-sub01',
          title: 'i. Java (Spring Boot)',
          content: [
            '**Ecossistema:** Padrão de referência para sistemas críticos e de grande escala. **Spring Boot** reduz configuração XML legada através de *auto-configuration*, servidor embutido (Tomcat/Netty) e *starters* (`spring-boot-starter-web`, `data-jpa`, `security`, `validation`, `actuator`).',
            '**Padrão de Camadas:** `@RestController` / `@Controller` (entrada HTTP e validação `@Valid`) -> `@Service` (regras e transações `@Transactional`) -> `JpaRepository` (persistência Hibernate/JPA + Flyway/Liquibase para migrações).',
            '**Pontos Fortes:** Tipagem forte, desempenho elevado na JVM (Java 17/21 LTS com *Virtual Threads*), maturidade empresarial em Spring Security (OAuth2/JWT) e excelente suporte a REST e SOAP (Spring-WS / Apache CXF).',
          ],
        },
        {
          id: 'mod25-cap02-sub02',
          title: 'ii. PHP com MVC Tradicional e Frameworks PHP (Laravel MVC)',
          content: [
            '**PHP MVC Tradicional (sem framework ou legado):** Separa manualmente o ponto único de entrada (`public/index.php` — *Front Controller*), um *Router*, controladores que carregam *Models* com **PDO** (*prepared statements* obrigatórios para evitar SQLi) e *Views* PHP escapadas com `htmlspecialchars()` contra XSS.',
            '**Laravel MVC (Framework Moderno):** Eleva produtividade e segurança mantendo MVC claro: `routes/web.php` e `api.php`, **Controllers** com *Form Requests* (validação), **Eloquent ORM** (proteção mass-assignment via `$fillable`), templates **Blade** (escape XSS automático `{{ }}`), **Migrations/Seeders**, filas (Queues) e autenticação via **Sanctum / Passport (OAuth2)**.',
            '**Cuidados em Produção:** Utilize PHP 8.2/8.3+ com `OPcache` ativado, `APP_DEBUG=false`, gestão de dependências com **Composer** (`composer.lock` commitado) e nunca concatene variáveis SQL em `PDO::query()`.',
          ],
        },
        {
          id: 'mod25-cap02-sub03',
          title: 'iii. C#, ASP.NET MVC e ASP.NET Core (Valorizado)',
          content: [
            '**Evolução ASP.NET MVC -> ASP.NET Core:** O **ASP.NET MVC** clássico (.NET Framework) corre exclusivamente em Windows/IIS; o **ASP.NET Core** (.NET 8/9 LTS) é multiplataforma (Linux, Docker, Windows/IIS), significativamente mais rápido e unifica MVC (Razor Views), Razor Pages, Web APIs e Minimal APIs no mesmo pipeline de middleware.',
            '**Arquitetura e Funcionalidades:** Injeção de dependências nativa (`builder.Services.AddScoped<...>`), **Entity Framework Core** com migrações *Code-First*, validação por *Data Annotations* / FluentValidation, **Swagger/OpenAPI** nativo, e integração de primeira classe com **Windows Auth, Entra ID, OAuth2/JWT e SQL Server**.',
            '**SOAP e Legado:** Pode consumir serviços WSDL legados via `dotnet-svcutil` / `System.ServiceModel` e expor SOAP quando necessário através de **CoreWCF**.',
          ],
        },
        {
          id: 'mod25-cap02-sub04',
          title: 'iv. Python com Frameworks MVC (Django / Flask em padrão MVC)',
          content: [
            '**Django (arquitetura MTV = MVC):** O Django chama **MTV** (*Model-Template-View*) ao mesmo conceito MVC: o **Model** (Django ORM + migrações automáticas) é o *Model*, o **Template** (DTL com auto-escape XSS) é a *View*, e a **View** (função/classe) atua como *Controller*! Traz painel administrativo automático (`/admin`), proteção CSRF/SQLi/Clickjacking de série e **Django REST Framework (DRF)** para APIs profissionais.',
            '**Flask em Padrão MVC:** Micro-framework flexível ideal para APIs leves e serviços de integração/IA. Organiza-se em padrão MVC através de **Blueprints** (Controllers/rotas), **SQLAlchemy** (Models), **Jinja2** (Views HTML) e **Pydantic / Marshmallow** para validação estrita de JSON.',
            '**Execução em Produção:** Nunca use o servidor de desenvolvimento (`runserver` / `flask run`) em produção; utilize **Gunicorn / Uvicorn** atrás de Nginx/reverse proxy.',
          ],
        },
      ],
      architecture: {
        description: [
          'Comparação do fluxo MVC/Camadas partilhado entre Java Spring Boot, PHP/Laravel, C# ASP.NET Core e Python Django/Flask.',
        ],
        diagramId: 'software-hexagonal-rest',
        components: [
          { name: 'Java (Spring Boot)', role: 'JVM LTS, ecossistema empresarial completo.', details: '@RestController + @Service + Spring Data JPA + Spring Security.' },
          { name: 'PHP (MVC / Laravel)', role: 'Web ágil, backoffice e portais institucionais.', details: 'Router + Controller + Eloquent/PDO + Blade Views.' },
          { name: 'C# (ASP.NET Core)', role: 'Multiplataforma de alta performance e ecossistema Microsoft.', details: 'Controllers/Minimal API + DI nativo + EF Core + CoreWCF.' },
          { name: 'Python (Django / Flask)', role: 'Desenvolvimento rápido, APIs, dados e integração IA.', details: 'MTV/Blueprints + ORM/SQLAlchemy + DRF/Pydantic.' },
        ],
      },
      usageExamples: [
        'Implementação do mesmo endpoint de consulta/criação de pedidos de apoio em Spring Boot, Laravel, ASP.NET Core e Django/Flask.',
        'Manutenção evolutiva de aplicação legada PHP MVC tradicional preparando migração gradual para Laravel ou API REST.',
      ],
      codeExamples: [
        {
          title: 'i. Java (Spring Boot) — Controller REST + Validação e Service',
          language: 'java',
          explanation:
            'Exemplo canónico Spring Boot 3 com injeção via construtor, validação declarativa e código HTTP 201 Created.',
          code: `@RestController
@RequestMapping("/api/v1/pedidos")
public class PedidoController {
    private final PedidoService service;

    public PedidoController(PedidoService service) {
        this.service = service;
    }

    @GetMapping("/{id}")
    public ResponseEntity<PedidoDto> obter(@PathVariable Long id) {
        return service.procurarPorId(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<PedidoDto> criar(@Valid @RequestBody CriarPedidoRequest req) {
        PedidoDto criado = service.registar(req);
        return ResponseEntity.status(HttpStatus.CREATED).body(criado);
    }
}`,
        },
        {
          title: 'ii. PHP — Comparação MVC Tradicional (PDO) vs. Laravel MVC',
          language: 'text',
          explanation:
            'Mostra o uso obrigatório de prepared statements no PHP MVC tradicional e a elegância declarativa equivalente em Laravel.',
          code: `<?php
// --- A) PHP MVC Tradicional (Model com PDO parametrizado) ---
class PedidoModel {
    public function __construct(private PDO $pdo) {}

    public function criar(string $numero, string $servico): int {
        $stmt = $this->pdo->prepare(
            'INSERT INTO pedidos (numero_processo, servico, estado) VALUES (:num, :srv, :est)'
        );
        $stmt->execute([':num' => $numero, ':srv' => $servico, ':est' => 'SUBMETIDO']);
        return (int) $this->pdo->lastInsertId();
    }
}

// --- B) Laravel MVC (Controller + Validacao + Eloquent ORM) ---
class PedidoController extends Controller {
    public function store(Request $request) {
        $dados = $request->validate([
            'numero_processo' => ['required', 'string', 'max:32', 'unique:pedidos'],
            'servico'         => ['required', 'string', 'max:60'],
        ]);
        $pedido = Pedido::create($dados + ['estado' => 'SUBMETIDO']);
        return response()->json($pedido, 201);
    }
}`,
        },
        {
          title: 'iii. C# (ASP.NET Core Web API / MVC) — Controller Tipado',
          language: 'text',
          explanation:
            'Controller assíncrono em ASP.NET Core com injeção de dependências nativa e códigos HTTP semânticos.',
          code: `[ApiController]
[Route("api/v1/pedidos")]
public class PedidosController : ControllerBase
{
    private readonly IPedidoService _service;

    public PedidosController(IPedidoService service) => _service = service;

    [HttpGet("{id:long}")]
    public async Task<ActionResult<PedidoDto>> GetById(long id, CancellationToken ct)
    {
        var pedido = await _service.ObterAsync(id, ct);
        return pedido is null ? NotFound() : Ok(pedido);
    }

    [HttpPost]
    public async Task<ActionResult<PedidoDto>> Create([FromBody] CriarPedidoDto dto, CancellationToken ct)
    {
        var criado = await _service.CriarAsync(dto, ct);
        return CreatedAtAction(nameof(GetById), new { id = criado.Id }, criado);
    }
}`,
        },
        {
          title: 'iv. Python (Flask em Padrão MVC com Blueprint)',
          language: 'python',
          explanation:
            'Estrutura limpa de Controller Flask separando validação de payload, serviço de negócio e resposta JSON padronizada.',
          code: `from flask import Blueprint, jsonify, request

pedidos_bp = Blueprint("pedidos", __name__, url_prefix="/api/v1/pedidos")

# Simulacao simples de camada Model/Service em memoria
_PEDIDOS: dict[int, dict] = {}
_NEXT_ID = 1

@pedidos_bp.get("/<int:pedido_id>")
def obter_pedido(pedido_id: int):
    pedido = _PEDIDOS.get(pedido_id)
    if not pedido:
        return jsonify({"title": "Pedido nao encontrado", "status": 404}), 404
    return jsonify(pedido), 200

@pedidos_bp.post("/")
def criar_pedido():
    global _NEXT_ID
    payload = request.get_json(silent=True) or {}
    numero = str(payload.get("numero_processo", "")).strip()
    if not numero:
        return jsonify({"title": "numero_processo obrigatorio", "status": 422}), 422
    pedido = {"id": _NEXT_ID, "numero_processo": numero, "estado": "SUBMETIDO"}
    _PEDIDOS[_NEXT_ID] = pedido
    _NEXT_ID += 1
    return jsonify(pedido), 201`,
        },
        {
          title: 'iv-b. Python (Django MTV = MVC) — Model, Serializer e View REST',
          language: 'python',
          explanation:
            'Mostra o padrão MTV do Django (Model -> View/Controller -> Template/JSON) com ORM seguro e validação automática via Django REST Framework.',
          code: `# models.py (Model)
from django.db import models

class Pedido(models.Model):
    numero_processo = models.CharField(max_length=32, unique=True)
    servico = models.CharField(max_length=60)
    estado = models.CharField(max_length=20, default="SUBMETIDO")
    criado_em = models.DateTimeField(auto_now_add=True)

# views.py (Controller no padrao MVC)
# from rest_framework.decorators import api_view
# from rest_framework.response import Response
# @api_view(["POST"])
# def criar_pedido(request):
#     serializer = PedidoSerializer(data=request.data)
#     serializer.is_valid(raise_exception=True)
#     serializer.save()
#     return Response(serializer.data, status=201)`,
        },
      ],
      comparisonTable: {
        title: 'Comparativo Técnico dos 4 Ecossistemas Backend',
        headers: ['Critério', 'Java (Spring Boot)', 'PHP (MVC / Laravel)', 'C# (ASP.NET Core)', 'Python (Django / Flask)'],
        rows: [
          ['Padrão Principal', 'MVC / Camadas', 'MVC clássico / Laravel MVC', 'MVC / Web API / Minimal', 'MTV (Django) / MVC Blueprints (Flask)'],
          ['ORM Habitual', 'Hibernate / Spring Data JPA', 'PDO / Eloquent ORM', 'Entity Framework Core', 'Django ORM / SQLAlchemy'],
          ['Migrações BD', 'Flyway / Liquibase', 'Laravel Migrations', 'EF Core Migrations', 'Django Migrations / Alembic'],
          ['Ideal para', 'Enterprise crítico, SOAP+REST', 'Portais web, CMS, entrega ágil', 'Ambientes Windows/Azure/SQL Server', 'APIs rápidas, ciência de dados, IA'],
        ],
      },
      advantages: [
        'Conhecer os equivalentes entre stacks permite manter sistemas legados e modernizar serviços sem ficar refém de uma única tecnologia.',
      ],
      limitations: [
        'Misturar lógica SQL/HTML diretamente em ficheiros de rota ou templates gera código frágil e vulnerável a SQLi/XSS.',
      ],
      bestPractices: [
        'Utilize sempre queries parametrizadas/ORM, validação de entrada no servidor e escape automático nas views HTML.',
        'Ative *logging* estruturado e gestão centralizada de exceções em todas as stacks.',
      ],
      enterpriseUseCases: [
        'Serviços web académicos, portais de gestão interna, backoffices financeiros e integrações SOAP/REST multi-stack.',
      ],
      relatedTechnologies: [
        { name: 'Maven / Composer / NuGet / uv-pip', relationship: 'Gestores de dependências e ficheiros de lock reprodutíveis.' },
        { name: 'Flyway / Alembic / EF Migrations', relationship: 'Evolução versionada e auditável de esquemas de base de dados.' },
      ],
      callouts: [
        {
          variant: 'warning',
          title: 'Nunca exponha Entidades ORM diretamente nem ative DEBUG em produção',
          content:
            'Use sempre **DTOs / ViewModels / Serializers** explícitos para evitar *Mass Assignment* (ex.: utilizador enviar `"role":"ADMIN"` no JSON) e fuga acidental de colunas internas. Garanta `APP_DEBUG=false` (Laravel), `DEBUG=False` (Django) e `ASPNETCORE_ENVIRONMENT=Production`.',
        },
        {
          variant: 'best-practice',
          title: 'Mesma disciplina de segurança em todas as linguagens',
          content:
            'Queries parametrizadas (JPA/EF Core/PDO prepared/Django ORM), validação de entrada no servidor, timeout nas chamadas externas e migrações versionadas aplicam-se igualmente em Java, PHP, C# e Python.',
        },
      ],
      summary: [
        'O padrão MVC/Camadas é universal: dominar o seu equivalente em Java, PHP/Laravel, C#/ASP.NET Core e Python (Django/Flask) permite conceber e manter qualquer backend institucional.',
      ],
    },
    {
      id: 'mod25-cap03',
      number: '03',
      title: '1.c) Desenvolvimento Frontend: JavaScript (ES6+), HTML5, CSS3 & Frameworks JS',
      subtitle:
        'Interfaces acessíveis, responsivas e seguras com HTML5 semântico, CSS3 moderno, JavaScript ES6+ e frameworks/bibliotecas JS.',
      definition: [
        'O **desenvolvimento frontend** constrói a camada visual e interativa da aplicação no navegador, garantindo usabilidade, responsividade em vários ecrãs, acessibilidade universal (WCAG 2.1 AA) e comunicação segura com APIs backend.',
        'Uma base sólida em **HTML5 semântico**, **CSS3 moderno** e **JavaScript (ES6+)** é indispensável antes e durante o uso de qualquer framework (**React**, **Vue** ou **Angular**).',
      ],
      theory: [
        'Padrões modernos privilegiam *Progressive Enhancement*, separação clara entre estrutura (HTML5), apresentação (CSS3) e comportamento (JS/TS), e nunca confiam apenas na validação do browser: toda validação de negócio e autorização é obrigatoriamente repetida no backend.',
        'Na Administração Pública e no ensino superior europeu, a **acessibilidade digital** (navegação por teclado, atributos ARIA apenas quando necessários, contraste mínimo 4.5:1, etiquetas `<label>` associadas e texto alternativo em imagens) é um requisito legal e de qualidade.',
      ],
      technicalDetails: [
        {
          id: 'mod25-cap03-sub01',
          title: 'i. JavaScript Moderno (ES6+)',
          content: [
            '**Sintaxe e Scope:** Prefira `const` (por omissão) e `let` em vez de `var`; domine *arrow functions*, *destructuring*, *template literals*, *spread/rest* (`...`), *optional chaining* (`?.`), *nullish coalescing* (`??`) e **Módulos ES** (`import` / `export`).',
            '**Assincronismo & APIs:** Utilize `async/await` com `fetch()`, tratando explicitamente `!res.ok` (o `fetch` não rejeita promessas em HTTP 404/500!) e `try/catch/finally` para estados de carregamento e erro.',
            '**Segurança no Cliente (DOM & XSS):** Evite `innerHTML` com dados externos ou do utilizador — use `textContent` / `createElement()` para neutralizar *Cross-Site Scripting (XSS)*. Nunca guarde segredos ou chaves privadas no código frontend.',
          ],
        },
        {
          id: 'mod25-cap03-sub02',
          title: 'ii. HTML5 Semântico & CSS3 Moderno',
          content: [
            '**HTML5 Semântico:** Estruture páginas com `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`, botões reais (`<button type="button|submit">`) e formulários nativos com `<label for="...">`, `required`, `type="email"` e `aria-live` para mensagens de erro.',
            '**CSS3 Moderno:** Utilize **Flexbox** (layouts 1D — barras, alinhamentos), **CSS Grid** (layouts 2D — dashboards e cartões responsivos), **Custom Properties** (`--color-primary`), `clamp()` para tipografia fluida e *Media Queries* mobile-first (`@media (min-width: 768px)`).',
            '**Performance Visual:** Dimensione imagens (`width`/`height` ou `aspect-ratio` para evitar *Cumulative Layout Shift*), use `loading="lazy"` abaixo da dobra e minimize folhas de estilo não utilizadas.',
          ],
        },
        {
          id: 'mod25-cap03-sub03',
          title: 'iii. Frameworks e Bibliotecas JS (Valorizado: React, Vue, Angular)',
          content: [
            '**Quando usar um Framework JS:** Quando a aplicação tem estado interativo complexo (filtros combinados, tabelas dinâmicas, wizards multi-passo, atualizações em tempo real). Para portais de conteúdo simples ou formulários clássicos, HTML5 + MVC server-side + JS leve pode ser mais simples e rápido.',
            '**React:** Biblioteca centrada em componentes funcionais e estado reativo (`useState`, `useEffect`), tipicamente emparelhada com **TypeScript** e **Vite**; enorme ecossistema e flexibilidade.',
            '**Vue 3:** Curva de aprendizagem suave, *Single File Components* (`.vue`), ótima opção para equipas vindas de PHP/Laravel ou Python.',
            '**Angular:** Framework completo *"batteries-included"* (roteamento, formulários reativos, DI, RxJS, TypeScript obrigatório), muito adotado em grandes organizações e projetos enterprise Java/.NET.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo de interação frontend seguro: HTML5 semântico + CSS3 responsivo + JS ES6+ / Componentes SPA consumindo APIs REST com tratamento de loading, erro e proteção contra XSS.',
        ],
        diagramId: 'software-hexagonal-rest',
        components: [
          { name: 'HTML5 Semântico', role: 'Estrutura acessível e compatível com leitores de ecrã.', details: 'Landmarks, formulários nativos, foco por teclado e WCAG 2.1 AA.' },
          { name: 'CSS3 (Grid / Flex / Tokens)', role: 'Layout responsivo e sistema visual consistente.', details: 'Variáveis CSS, mobile-first, contraste >= 4.5:1.' },
          { name: 'JavaScript ES6+ / SPA', role: 'Interatividade, gestão de estado e consumo HTTP.', details: 'fetch + async/await, textContent seguro, React/Vue/Angular.' },
        ],
      },
      usageExamples: [
        'Formulário acessível de submissão de pedido com validação imediata no cliente, estado de envio e feedback claro de erro devolvido pela API.',
        'Dashboard SPA de listagem e filtragem de processos em React/TypeScript consumindo `/api/v1/pedidos`.',
      ],
      codeExamples: [
        {
          title: 'HTML5 Semântico + CSS3 Grid/Flex Responsivo',
          language: 'text',
          explanation:
            'Esqueleto acessível mobile-first com formulário corretamente rotulado e tokens CSS.',
          code: `<style>
  :root { --cor-primaria: #1d4ed8; --cor-fundo: #f8fafc; --raio: 8px; }
  body { margin: 0; font-family: system-ui, sans-serif; background: var(--cor-fundo); }
  .layout { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; padding: 1.5rem; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: var(--raio); padding: 1.25rem; }
  label { display: block; font-weight: 600; margin-bottom: .35rem; }
  input { width: 100%; padding: .6rem; border: 1px solid #cbd5e1; border-radius: 6px; box-sizing: border-box; }
  button { margin-top: .75rem; background: var(--cor-primaria); color: #fff; border: 0; padding: .65rem 1.2rem; border-radius: 6px; cursor: pointer; }
</style>

<main class="layout">
  <section class="card" aria-labelledby="titulo-form">
    <h2 id="titulo-form">Novo Pedido de Apoio</h2>
    <form id="form-pedido">
      <label for="numero">Numero do Processo</label>
      <input id="numero" name="numero_processo" required placeholder="PROC-2026-00012" />
      <button type="submit">Submeter</button>
    </form>
    <p id="estado" role="status" aria-live="polite"></p>
  </section>
</main>`,
        },
        {
          title: 'JavaScript (ES6+) — Consumo Seguro de API com fetch e async/await',
          language: 'text',
          explanation:
            'Trata corretamente respostas HTTP de erro, evita XSS usando `textContent` e atualiza a interface de forma acessível.',
          code: `export async function submeterPedido(numeroProcesso, tokenJwt) {
  const res = await fetch('/api/v1/pedidos', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: \`Bearer \${tokenJwt}\`,
    },
    body: JSON.stringify({ numero_processo: numeroProcesso }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? \`Erro HTTP \${res.status}\`);
  }
  return res.json();
}

// Renderizacao segura (evita XSS vs innerHTML)
export function mostrarMensagem(elemento, texto) {
  elemento.textContent = texto;
}`,
        },
        {
          title: 'iii. React + TypeScript — Componente com Estados Loading, Erro & Vazio',
          language: 'text',
          explanation:
            'Exemplo idiomático de componente SPA moderno consumindo `/ooapi/courses` com cancelamento (`AbortController`), tipagem estrita e acessibilidade (`role="alert"` / `aria-busy`).',
          code: `import { useEffect, useState } from 'react';

interface Course { courseId: string; code: string; name: string; ects: number; }

export function CourseCatalog() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/ooapi/courses', { signal: controller.signal })
      .then((res) => { if (!res.ok) throw new Error(\`HTTP \${res.status}\`); return res.json(); })
      .then((data) => setCourses(data.items ?? []))
      .catch((err) => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  if (loading) return <p aria-busy="true">A carregar cursos...</p>;
  if (error) return <p role="alert">Erro ao carregar: {error}</p>;
  if (courses.length === 0) return <p>Sem cursos disponiveis.</p>;

  return (
    <ul>
      {courses.map((c) => <li key={c.courseId}>{c.code} — {c.name} ({c.ects} ECTS)</li>)}
    </ul>
  );
}`,
        },
      ],
      comparisonTable: {
        title: 'Comparação Prática: Vanilla JS vs. React vs. Vue vs. Angular',
        headers: ['Tecnologia', 'Curva Aprendizagem', 'Estrutura', 'Cenário Ideal'],
        rows: [
          ['HTML5/CSS3 + ES6+', 'Baixa', 'Leve (sem build step)', 'Páginas MVC server-side com interatividade pontual.'],
          ['React (+ TypeScript)', 'Média', 'Biblioteca flexível', 'SPAs e dashboards ricos com ecossistema vasto.'],
          ['Vue 3', 'Baixa–Média', 'Progressivo (SFC)', 'Equipas pequenas/médias, integração rápida com Laravel/Django.'],
          ['Angular', 'Média–Alta', 'Framework completo', 'Portais corporativos extensos com equipas grandes (Java/.NET).'],
        ],
      },
      advantages: [
        'HTML5/CSS3 semântico e ES6+ limpo garantem acessibilidade, rapidez e compatibilidade transversal.',
        'Frameworks baseados em componentes aceleram reutilização e manutenção em interfaces complexas.',
      ],
      limitations: [
        'Validações só no cliente podem ser facilmente contornadas — a segurança real reside sempre no backend.',
        'SPAs mal configuradas prejudicam SEO, carregamento inicial e acessibilidade de foco.',
      ],
      bestPractices: [
        'Teste navegação completa apenas com teclado (`Tab`, `Enter`, `Esc`) e contraste de cores antes de publicar.',
        'Evite `innerHTML` com strings dinâmicas e configure *Content Security Policy (CSP)* no servidor.',
      ],
      enterpriseUseCases: [
        'Portais do cidadão, balcões únicos académicos e backoffices administrativos acessíveis em desktop e telemóvel.',
      ],
      relatedTechnologies: [
        { name: 'TypeScript & Vite', relationship: 'Tipagem estática sobre ES6+ e build rápido de aplicações frontend.' },
        { name: 'WCAG 2.1 AA / Lighthouse', relationship: 'Auditorias de acessibilidade, desempenho e boas práticas web.' },
      ],
      callouts: [
        {
          variant: 'warning',
          title: 'XSS no Frontend: evite `innerHTML` e `dangerouslySetInnerHTML`',
          content:
            'Inserir strings não sanitizadas no DOM abre a porta a roubo de sessão e alteração da página. Prefira `textContent`, escape nativo de templates (React/Vue/Blade/Jinja2) e um cabeçalho **Content-Security-Policy (CSP)** restritivo.',
        },
        {
          variant: 'note',
          title: 'Acessibilidade é obrigatória em portais públicos (WCAG 2.1 AA)',
          content:
            'Assegure contraste >= 4.5:1, etiquetas `<label>` associadas a cada input, foco visível por teclado e mensagens de estado com `aria-live="polite"` / `role="alert"`.',
        },
      ],
      summary: [
        'Dominar HTML5 semântico, CSS3 Grid/Flex e JS ES6+ com fetch seguro prepara a base sólida para tirar máximo partido de React, Vue ou Angular.',
      ],
    },
    {
      id: 'mod25-cap04',
      number: '04',
      title: '2.a) WebServices (Produtor e Consumidor): REST e SOAP (WSDL/XML)',
      subtitle:
        'Conceção, exposição (produtor) e integração (consumidor) de serviços RESTful JSON e serviços SOAP baseados em WSDL e mensagens XML.',
      definition: [
        'Um **WebService** permite a comunicação estruturada entre sistemas distintos sobre HTTP/HTTPS, independentemente da linguagem de programação ou sistema operativo. Uma aplicação atua como **produtor** (*provider*) quando expõe operações e como **consumidor** (*client*) quando invoca serviços de terceiros.',
        'Os dois estilos mais comuns em Administração Pública e integração institucional são **REST** (leve, centrado em recursos e JSON) e **SOAP** (baseado em contrato rígido WSDL e envelopes XML, muito presente em sistemas bancários, fiscais, saúde e legados).',
      ],
      theory: [
        'No **REST**, cada recurso é identificado por um URI (`/api/v1/estudantes/123`), manipulado por verbos HTTP com semântica clara (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), usando códigos de estado (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `422`, `500`) e operação *stateless*.',
        'No **SOAP**, toda mensagem viaja tipicamente por `HTTP POST` dentro de um **SOAP Envelope** XML (`Header` + `Body` + `Fault` em caso de erro). O ficheiro **WSDL** descreve formalmente operações, tipos de dados (XML Schema **XSD**) e endereço (*endpoint*), permitindo gerar clientes fortemente tipados automaticamente.',
      ],
      technicalDetails: [
        {
          id: 'mod25-cap04-sub01',
          title: 'i. REST — Produtor & Consumidor Resiliente',
          content: [
            '**Como Produtor:** Utilize substantivos no plural (`/api/v1/pedidos`), versionamento na URL ou header (`/api/v1`), paginação (`?page=1&size=20`), idempotência em operações críticas (`Idempotency-Key` em pagamentos/submissões) e cabeçalhos `Content-Type: application/json`.',
            '**Como Consumidor:** Configure sempre **timeout explícito** (ex.: ligação 3 s, leitura 10 s), *retry* com *exponential backoff + jitter* apenas em operações idempotentes/erros transitórios (`502/503/504`) e **Circuit Breaker** para não colapsar o sistema quando o serviço remoto estiver indisponível.',
          ],
        },
        {
          id: 'mod25-cap04-sub02',
          title: 'ii. SOAP — WSDL, XSD, Envelope XML e SOAP Fault',
          content: [
            '**Anatomia da Mensagem SOAP:** Um envelope `<soap:Envelope>` contém `<soap:Header>` (autenticação WS-Security, tokens, correlation IDs) e `<soap:Body>` (pedido ou resposta tipada). Em caso de erro funcional/técnico, o produtor devolve `<soap:Fault>` com código e detalhe.',
            '**Estrutura do WSDL:** Composto por `types` (XSDs dos campos), `message` (inputs/outputs), `portType` / `interface` (operações), `binding` (protocolo SOAP/HTTP e estilo `document/literal`) e `service` (URL final do endpoint).',
            '**Produtor & Consumidor:** Em Java usa-se **JAX-WS / Spring-WS / Apache CXF**; em C# **WCF / CoreWCF / dotnet-svcutil**; em Python **Zeep** (consumidor) ou **Spyne**; em PHP a extensão nativa **`SoapClient` / `SoapServer`**. Valide sempre XML com parser seguro (*disable XXE / external entities!*).',
          ],
        },
      ],
      architecture: {
        description: [
          'Padrão de integração resiliente para consumo de serviços REST/SOAP externos com timeouts, retries controlados, circuit breaker e tratamento explícito de falhas.',
        ],
        diagramId: 'resilience-circuit-breaker',
        components: [
          { name: 'Produtor REST', role: 'Expõe recursos JSON com verbos e códigos HTTP semânticos.', details: 'Ideal para web, mobile, parceiros modernos e OpenAPI.' },
          { name: 'Produtor SOAP (WSDL)', role: 'Expõe operações tipadas em envelopes XML com XSD.', details: 'Comum em plataformas fiscais, justiça, saúde e ERP legados.' },
          { name: 'Cliente Resiliente', role: 'Consome serviços remotos com timeout, retry e XXE desativado.', details: 'Isola falhas de rede e regista correlationId.' },
        ],
      },
      usageExamples: [
        'Expor API REST de consulta de processos para portal web enquanto se consome um WebService SOAP legado do ERP financeiro para validar faturas.',
      ],
      codeExamples: [
        {
          title: 'SOAP — Mensagem XML de Pedido (Envelope + Header + Body)',
          language: 'text',
          explanation:
            'Exemplo de envelope SOAP 1.1 enviado via `POST` com namespace explícito e cabeçalho `SOAPAction`.',
          code: `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:proc="http://entidade.pt/ws/processos">
  <soapenv:Header>
    <proc:AuditHeader>
      <proc:CorrelationId>8d2c1b70-45aa-4c11-90ef</proc:CorrelationId>
    </proc:AuditHeader>
  </soapenv:Header>
  <soapenv:Body>
    <proc:ObterEstadoPedidoRequest>
      <proc:NumeroProcesso>PROC-2026-00042</proc:NumeroProcesso>
    </proc:ObterEstadoPedidoRequest>
  </soapenv:Body>
</soapenv:Envelope>`,
        },
        {
          title: 'Python — Consumidor REST Seguro com Timeout e Tratamento de Erros',
          language: 'python',
          explanation:
            'Usa `urllib` padrão (sem dependências externas) com timeout explícito e tratamento de erros HTTP e de rede.',
          code: `import json
import urllib.error
import urllib.request

def consultar_pedido_rest(base_url: str, pedido_id: int, token: str, timeout_s: float = 5.0) -> dict:
    url = f"{base_url.rstrip('/')}/api/v1/pedidos/{pedido_id}"
    req = urllib.request.Request(
        url,
        headers={"Accept": "application/json", "Authorization": f"Bearer {token}"},
        method="GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout_s) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"API respondeu HTTP {exc.code}: {exc.reason}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Falha de ligacao ao servico: {exc.reason}") from exc`,
        },
        {
          title: 'SOAP — Estrutura de `SOAP Fault` e Contrato WSDL/XSD Mínimo',
          language: 'text',
          explanation:
            'Mostra como o produtor SOAP comunica um erro estruturado (`Fault`) e os blocos essenciais de um ficheiro WSDL (`types`, `message`, `portType`, `binding`, `service`).',
          code: `<!-- Resposta de erro padronizada SOAP 1.1 Fault (HTTP 500) -->
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">
  <soapenv:Body>
    <soapenv:Fault>
      <faultcode>soapenv:Client</faultcode>
      <faultstring>Numero de processo invalido</faultstring>
      <detail><codigoErro>PROC_422</codigoErro></detail>
    </soapenv:Fault>
  </soapenv:Body>
</soapenv:Envelope>

<!-- Blocos estruturais de um WSDL (contrato formal) -->
<!-- <types>    : schema XSD dos pedidos e respostas         -->
<!-- <message>  : associacao de mensagens Input / Output      -->
<!-- <portType> : operacoes expostas pelo servico             -->
<!-- <binding>  : protocolo HTTP + estilo document/literal    -->
<!-- <service>  : URL final (soap:address location="...")     -->`,
        },
      ],
      comparisonTable: {
        title: 'REST (JSON) vs. SOAP (WSDL/XML)',
        headers: ['Dimensão', 'REST', 'SOAP'],
        rows: [
          ['Formato', 'JSON (mais comum), XML, texto', 'Exclusivamente XML (Envelope)'],
          ['Contrato formal', 'OpenAPI / Swagger (opcional, recomendado)', 'WSDL + XSD (obrigatório)'],
          ['Overhead / Velocidade', 'Baixo (ideal para web/mobile)', 'Mais elevado (XML verboso)'],
          ['Segurança avançada', 'TLS + OAuth2 / JWT / mTLS', 'TLS + WS-Security (assinatura/cifra XML)'],
          ['Erros', 'Códigos HTTP + RFC 9457 JSON', 'HTTP 500 + `<soap:Fault>`'],
        ],
      },
      advantages: [
        'REST simplifica integração web/mobile e caching HTTP nativo.',
        'SOAP oferece contratos XSD extremamente rigorosos e WS-Security em ambientes regulados.',
      ],
      limitations: [
        'SOAP exige mais esforço de leitura e parsing XML (com atenção crítica a vulnerabilidades **XXE**).',
        'REST sem OpenAPI desvia facilmente da especificação acordada entre equipas.',
      ],
      bestPractices: [
        'Desative sempre resolução de entidades externas XML (**XXE**) ao consumir SOAP ou XML de terceiros.',
        'Configure timeouts explícitos em **todas** as chamadas externas REST/SOAP.',
      ],
      enterpriseUseCases: [
        'Integração híbrida entre plataformas académicas REST modernas e sistemas financeiros/estatais SOAP.',
      ],
      relatedTechnologies: [
        { name: 'Zeep / SoapClient / Apache CXF / CoreWCF', relationship: 'Bibliotecas padrão para consumir/produzir SOAP com WSDL.' },
        { name: 'HTTPX / RestClient / HttpClient', relationship: 'Clientes REST modernos com suporte a timeouts e pooling.' },
      ],
      callouts: [
        {
          variant: 'warning',
          title: 'Vulnerabilidade crítica em XML/SOAP: XXE (XML External Entity)',
          content:
            'Parsers XML mal configurados permitem ler ficheiros locais do servidor (`/etc/passwd`) ou efetuar SSRF. Desative DTDs e entidades externas sempre (`defusedxml` em Python, `DtdProcessing.Prohibit` em .NET, `disallow-doctype-decl` em Java).',
        },
        {
          variant: 'best-practice',
          title: 'Idempotência em integrações críticas',
          content:
            'Em operações de submissão/pagamento, exija o cabeçalho `Idempotency-Key` no REST ou chave única de negócio no SOAP para que um *retry* automático após timeout nunca duplique o registo.',
        },
      ],
      summary: [
        'Um integrador eficaz produz e consome tanto APIs RESTful leves como serviços SOAP baseados em WSDL/XSD com resiliência e proteção contra XXE.',
      ],
    },
    {
      id: 'mod25-cap05',
      number: '05',
      title: '2.b) Testes com SoapUI & 2.c) Contratos RESTful com OpenAPI/Swagger',
      subtitle:
        'Especificação formal de APIs REST com OpenAPI 3.1/Swagger e validação funcional e de integração automatizada com SoapUI.',
      definition: [
        'A especificação **OpenAPI (anteriormente Swagger)** define num ficheiro YAML/JSON legível por máquinas e humanos todos os endpoints, parâmetros, schemas de request/response, códigos de erro e esquemas de segurança (JWT/OAuth2) de uma API RESTful.',
        'O **SoapUI** é a ferramenta clássica de testes funcionais, regressão e integração para serviços **SOAP (via importação direta do WSDL)** e também **REST (via OpenAPI/Swagger)**, permitindo criar *TestSuites*, *Assertions* e serviços simulados (*MockServices*).',
      ],
      theory: [
        'Num fluxo profissional **API-First**, o contrato OpenAPI ou WSDL nasce *antes* da implementação: gera documentação interativa (**Swagger UI**), clientes/stubs tipados, validação automática de payloads e mocks para o frontend começar a desenvolver sem esperar pelo backend.',
        'Com **SoapUI**, em vez de enviar pedidos manuais isolados, organizam-se casos de teste repetíveis que validam status HTTP, schema XML/JSON, ausência de SOAP Fault inesperado, latência máxima (SLA) e valores dinâmicos extraídos com *XPath / JSONPath* (ex.: criar um recurso no passo 1, guardar o `id` via *Property Transfer* e consultá-lo no passo 2).',
      ],
      technicalDetails: [
        {
          id: 'mod25-cap05-sub01',
          title: '2.b) Testes Funcionais e de Integração com SoapUI',
          content: [
            '**Importação WSDL / OpenAPI:** Crie um projeto SOAP apontando ao URL `?wsdl` (o SoapUI gera automaticamente pedidos XML de exemplo para cada operação) ou projeto REST a partir do ficheiro `openapi.yaml`.',
            '**Hierarquia de Testes:** `Project` -> `TestSuite` -> `TestCase` -> `TestSteps` (SOAP Request, REST Request, Property Transfer, Groovy Script, Delay).',
            '**Assertions Essenciais:** *Contains / Not Contains*, *SOAP Response / Valid HTTP Status Codes*, *Schema Compliance* (valida contra XSD/OpenAPI), *XPath Match / JSONPath Match* e *Response SLA* (ex.: < 1000 ms).',
            '**MockServices & CI:** Permitem simular parceiros externos ainda indisponíveis ou cenários de erro (`500`, `timeout`). No pipeline CI/CD correm-se suites via CLI (`testrunner.sh`).',
          ],
        },
        {
          id: 'mod25-cap05-sub02',
          title: '2.c) Especificação OpenAPI 3.1 / Swagger',
          content: [
            '**Secções Obrigatórias:** `openapi`, `info` (título, versão, contacto), `servers` (ambientes Dev/QA/Prod), `paths` (endpoints e operações), `components/schemas` (reutilização de DTOs), `components/securitySchemes` (`bearerAuth` / `oauth2`) e `responses` padronizadas (`400`, `401`, `403`, `404`, `422`).',
            '**Qualidade do Contrato:** Inclua exemplos realistas (sem dados pessoais reais!), restrições (`minLength`, `pattern`, `enum`, `format: date-time`) e `operationId` único por endpoint para geração limpa de SDKs.',
            '**Linting em CI:** Valide alterações ao contrato com ferramentas como **Spectral** ou **Redocly CLI** para impedir *breaking changes* acidentais em produção.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo contínuo de contrato e verificação: OpenAPI/WSDL -> geração de docs e mocks -> implementação -> testes funcionais/integração no SoapUI em pipeline CI/CD.',
        ],
        diagramId: 'cicd-gitops-pipeline',
        components: [
          { name: 'OpenAPI 3.1 / Swagger UI', role: 'Fonte única da verdade para APIs RESTful.', details: 'Schemas reutilizáveis, securitySchemes JWT/OAuth2 e exemplos.' },
          { name: 'SoapUI TestSuites', role: 'Testes funcionais, regressão e integração SOAP/REST.', details: 'Assertions XPath/JSONPath, SLA, Property Transfer e MockServices.' },
          { name: 'Spectral / CI Runner', role: 'Garante conformidade automática antes do merge.', details: 'Deteta contratos inválidos ou quebras de compatibilidade.' },
        ],
      },
      usageExamples: [
        'Validar ponta-a-ponta o serviço de criação e consulta de pedidos encadeando `POST` -> `Property Transfer (id)` -> `GET` -> `Assertion SLA < 800 ms` no SoapUI.',
      ],
      codeExamples: [
        {
          title: 'openapi.yaml — Contrato RESTful OpenAPI 3.1 com JWT Bearer',
          language: 'yaml',
          explanation:
            'Especificação completa mínima com reutilização de schemas, códigos HTTP e esquema de segurança `bearerAuth`.',
          code: `openapi: 3.1.0
info:
  title: API de Gestao de Pedidos Institucionais
  version: 1.0.0
  description: Contrato oficial RESTful para submissao e consulta de pedidos.
servers:
  - url: https://api-qa.entidade.pt
    description: Ambiente de Qualidade
security:
  - bearerAuth: []
paths:
  /api/v1/pedidos:
    post:
      operationId: criarPedido
      summary: Registar novo pedido
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CriarPedido'
      responses:
        '201':
          description: Pedido criado com sucesso
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Pedido'
        '401':
          description: Token JWT ausente ou invalido
        '422':
          description: Erro de validacao dos campos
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
        - $ref: '#/components/schemas/CriarPedido'
        - type: object
          required: [id, estado]
          properties:
            id:
              type: integer
              example: 42
            estado:
              type: string
              enum: [SUBMETIDO, EM_ANALISE, APROVADO, REJEITADO]`,
        },
        {
          title: 'Assertions de Exemplo no SoapUI (XPath / JSONPath)',
          language: 'text',
          explanation:
            'Critérios típicos aplicados após executar um pedido SOAP ou REST numa TestSuite SoapUI.',
          code: `# 1) Para resposta SOAP (XPath Match)
Declare namespace proc='http://entidade.pt/ws/processos';
//proc:ObterEstadoPedidoResponse/proc:Estado/text()
-> Expected Result: EM_ANALISE

# 2) Para resposta REST (JSONPath Match)
$.estado
-> Expected Result: SUBMETIDO

# 3) Response SLA (tempo maximo)
-> Maximum Response Time (ms): 800

# 4) Property Transfer (REST -> passo seguinte)
Source: $.id   -->   Target: TestCase Property "pedidoId"`,
        },
        {
          title: 'Executar Suite SoapUI em CI & Validar Contrato OpenAPI (Spectral)',
          language: 'bash',
          explanation:
            'Automatiza a validação do contrato OpenAPI antes do build e executa uma `TestSuite` SoapUI em modo headless gerando relatórios JUnit XML.',
          code: `# 1) Lint ao contrato OpenAPI 3.1 (deteta erros e desvios de estilo)
npx --yes @stoplight/spectral-cli lint openapi.yaml

# 2) Executar projeto SoapUI em CI (gerar relatorio JUnit XML)
# testrunner.sh -s"SuitePedidos" -r -j -f ./reports/soapui pedidos-soapui-project.xml`,
        },
      ],
      comparisonTable: {
        title: 'SoapUI vs. Postman vs. Bruno / Swagger UI',
        headers: ['Ferramenta', 'SOAP / WSDL nativo', 'OpenAPI / REST', 'Destaque'],
        rows: [
          ['SoapUI', 'Excelente (padrão de indústria)', 'Bom', 'Assertions XSD/XPath e MockServices SOAP robustos.'],
          ['Postman', 'Limitado', 'Excelente', 'Coleções colaborativas e Newman em CI.'],
          ['Swagger UI', 'Não', 'Excelente (nativo)', 'Documentação viva publicada diretamente da API.'],
        ],
      },
      advantages: [
        'Reduz falhas de integração entre equipas ao validar contratos antes de entrar em produção.',
        'SoapUI facilita testes de regressão em sistemas legados SOAP difíceis de testar em ferramentas apenas REST.',
      ],
      limitations: [
        'Contratos OpenAPI escritos à mão e desconectados do código ficam desatualizados se não forem validados em CI.',
      ],
      bestPractices: [
        'Trate o ficheiro `openapi.yaml` como artefacto de primeira classe em Git e publique Swagger UI apenas autenticado em ambientes sensíveis.',
        'Nunca inclua tokens ou dados reais de cidadãos dentro de ficheiros de projeto SoapUI versionados em Git.',
      ],
      enterpriseUseCases: [
        'Testes automatizados de aceitação de integrações académicas, fiscais e ERP antes de cada release.',
      ],
      relatedTechnologies: [
        { name: 'Spectral / Redocly', relationship: 'Linting automático de especificações OpenAPI.' },
        { name: 'Swagger UI / Springdoc / Swashbuckle', relationship: 'Geração de documentação interativa em Java, .NET e Python.' },
      ],
      callouts: [
        {
          variant: 'best-practice',
          title: 'Use MockServices no SoapUI/WireMock desde o primeiro sprint',
          content:
            'Simular os endpoints a partir do WSDL ou `openapi.yaml` permite à equipa frontend/consumidora desenvolver e testar cenários de erro (`422`, `500`, `timeout`) sem esperar pela conclusão do backend parceiro.',
        },
        {
          variant: 'warning',
          title: 'Higiene de projetos SoapUI no Git',
          content:
            'Nunca grave passwords, tokens `Bearer` ou NIFs reais dentro dos ficheiros `*-soapui-project.xml`. Utilize propriedades externas injetadas por variáveis de ambiente no pipeline CI.',
        },
      ],
      summary: [
        'OpenAPI/Swagger garante clareza contratual em APIs RESTful; SoapUI assegura validação funcional, de schema e de integração em SOAP e REST.',
      ],
    },
    {
      id: 'mod25-cap06',
      number: '06',
      title: '2.d) Interoperabilidade Pública (OOAPI) & 2.e) Segurança (JWT, OAuth2)',
      subtitle:
        'Integração padronizada com plataformas públicas e académicas (OOAPI, iAP) protegida com fluxos modernos OAuth 2.0 / OIDC e tokens JWT.',
      definition: [
        '**Interoperabilidade** é a capacidade de sistemas de diferentes entidades partilharem informação de forma padronizada, segura e reutilizável — evitando silos de dados e respeitando o princípio europeu **Once-Only** (o cidadão/estudante não deve submeter a mesma informação várias vezes).',
        'No ensino superior europeu destaca-se a **OOAPI (Open Education API)**, especificação aberta RESTful que uniformiza a troca de dados sobre instituições, cursos, unidades curriculares, ofertas formativas, salas, horários e matrículas. Na segurança dessas APIs, **OAuth 2.0** delega autorização e **JWT (JSON Web Token)** transporta *claims* assinadas criptograficamente.',
      ],
      theory: [
        'A **OOAPI** segue um modelo de dados harmonizado e um contrato OpenAPI público: instituições expõem endpoints padronizados (`/education-specifications`, `/programs`, `/courses`, `/offerings`, `/academic-sessions`) para que portais nacionais, redes inter-universitárias e apps móveis consumam informação sem criar integradores à medida para cada universidade.',
        'Na segurança aplicacional moderna nunca se envia utilizador/password em cada chamada de API nem se constroem tokens caseiros: usa-se **OAuth 2.0 / OpenID Connect** (ex.: Keycloak, Microsoft Entra ID, Autenticação.Gov) com fluxo **Authorization Code + PKCE** para utilizadores finais e **Client Credentials** para comunicação sistema-a-sistema (*M2M*).',
      ],
      technicalDetails: [
        {
          id: 'mod25-cap06-sub01',
          title: '2.d) Interoperabilidade com Plataformas Públicas (ex.: OOAPI)',
          content: [
            '**Princípios de Interoperabilidade:** Contratos abertos (OpenAPI/JSON ou WSDL/XML), identificadores globais persistentes (UUID/URI), paginação padronizada (`pageSize`, `pageNumber`, `hasNextPage`), códigos internacionais (ISO 639-1 idiomas, ISO 8601 datas, ECTS) e gestão explícita de versões.',
            '**OOAPI no Ensino Superior:** Permite publicar catálogos de cursos, planos de estudo, ofertas (`offerings`), grupos e inscrições através de um único padrão RESTful, interoperando também com iniciativas europeias como **EMREX**, **EDSSI** e **European Digital Credentials (EDC)**.',
            '**Plataformas Públicas Nacionais:** Em Portugal, a **iAP (Interoperabilidade na Administração Pública)** e **Autenticação.Gov / Chave Móvel Digital (CMD)** aplicam os mesmos princípios — ligação segura via TLS/mTLS, OAuth2/SAML2 e rastreabilidade por entidade.',
          ],
        },
        {
          id: 'mod25-cap06-sub02',
          title: '2.e) Segurança de APIs: OAuth 2.0 & JWT',
          content: [
            '**Fluxos OAuth 2.0 Corretos:** (1) **Authorization Code + PKCE** para SPAs, apps móveis e portais web com login de utilizador; (2) **Client Credentials** para integrações backend-to-backend sem utilizador humano. Os fluxos antigos *Implicit* e *Password Grant (ROPC)* estão **obsoletos e proibidos**.',
            '**Estrutura e Validação Rigorosa do JWT:** Composto por `Header.Payload.Signature` em Base64URL. **ATENÇÃO:** o payload JWT é **assinado, não cifrado** — nunca coloque passwords, NIF ou dados pessoais sensíveis num JWT! No backend valide sempre: **assinatura criptográfica** (via `JWKS` do *Issuer*, nunca aceitando `alg: none`), **`exp`** (expiração curta: 5–15 min), **`nbf`**, **`iss`** (emissor exato), **`aud`** (audiência destinada à sua API) e **`scope`/roles** (*least privilege*).',
            '**Refresh Tokens & Revogação:** Guarde *access tokens* de curta duração apenas em memória ou cookie `HttpOnly + Secure + SameSite=Lax|Strict` e aplique *refresh token rotation* para minimizar impacto de roubo.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo de segurança OAuth 2.0 + OIDC com PKCE emitindo Access Token JWT assinado, validado pela API OOAPI/institucional via endpoint JWKS.',
        ],
        diagramId: 'oauth2-oidc-pkce-flow',
        components: [
          { name: 'Authorization Server (IdP)', role: 'Autentica utilizador/serviço e emite JWTs.', details: 'Keycloak, Entra ID ou Autenticação.Gov expondo /.well-known/openid-configuration.' },
          { name: 'API Produtora (ex.: OOAPI)', role: 'Valida assinatura JWT, iss, aud, exp e scopes.', details: 'Devolve 401 se inválido e 403 se faltar permissão.' },
          { name: 'Cliente / Consumidor', role: 'Obtém token via Auth Code + PKCE ou Client Credentials.', details: 'Envia Authorization: Bearer <jwt> sobre TLS 1.3.' },
        ],
      },
      usageExamples: [
        'Exposição de endpoint OOAPI `/courses` em modo leitura com scope `ooapi:courses:read` consumido por portal inter-institucional através de Client Credentials OAuth2.',
      ],
      codeExamples: [
        {
          title: 'Resposta JSON Simplificada Alinhada ao Padrão OOAPI (/courses)',
          language: 'json',
          explanation:
            'Mostra estrutura padronizada com paginação explícita, UUIDs, ECTS e suporte multilingue (ISO 639-1).',
          code: `{
  "pageSize": 20,
  "pageNumber": 1,
  "hasPreviousPage": false,
  "hasNextPage": false,
  "totalPages": 1,
  "items": [
    {
      "courseId": "123e4567-e89b-42d3-a456-426614174000",
      "primaryCode": { "codeType": "courseCode", "code": "INF-204" },
      "name": [
        { "language": "pt-PT", "value": "Interoperabilidade e WebServices" },
        { "language": "en-GB", "value": "Interoperability and WebServices" }
      ],
      "studyLoad": { "studyLoadUnit": "ects", "value": 6 },
      "modeOfDelivery": ["on campus"],
      "level": "bachelor"
    }
  ]
}`,
        },
        {
          title: 'Python — Verificação de Claims Essenciais de JWT (Simulação Didática)',
          language: 'python',
          explanation:
            'Ilustra a lógica de validação obrigatória de `exp`, `iss`, `aud` e `scope` (em produção combine SEMPRE com verificação criptográfica da assinatura RS256/ES256 via JWKS!).',
          code: `import time

def validate_jwt_claims(claims: dict, expected_iss: str, expected_aud: str, required_scope: str) -> None:
    now = int(time.time())
    if claims.get("iss") != expected_iss:
        raise PermissionError("Issuer invalido")
    if expected_aud not in (claims.get("aud") if isinstance(claims.get("aud"), list) else [claims.get("aud")]):
        raise PermissionError("Audiencia invalida")
    if int(claims.get("exp", 0)) <= now:
        raise PermissionError("Token expirado")
    scopes = set(str(claims.get("scope", "")).split())
    if required_scope not in scopes:
        raise PermissionError(f"Scope em falta: {required_scope}")

if __name__ == "__main__":
    sample = {
        "iss": "https://idp.entidade.pt/realms/ap",
        "aud": "ooapi-gateway",
        "exp": int(time.time()) + 300,
        "scope": "ooapi:courses:read",
    }
    validate_jwt_claims(sample, "https://idp.entidade.pt/realms/ap", "ooapi-gateway", "ooapi:courses:read")
    print("Claims JWT validas com sucesso.")`,
        },
        {
          title: 'OAuth 2.0 Client Credentials (M2M) — Obter Access Token para OOAPI',
          language: 'bash',
          explanation:
            'Exemplo padrão para comunicação servidor-a-servidor sem utilizador humano: autentica o cliente no IdP (Keycloak/Entra ID) e invoca a API OOAPI com o token recebido.',
          code: `# 1) Pedir access_token ao Authorization Server (variaveis fora do Git!)
TOKEN=$(curl -sS -X POST "$IDP_TOKEN_URL" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "grant_type=client_credentials" \\
  -d "client_id=$OAUTH_CLIENT_ID" \\
  -d "client_secret=$OAUTH_CLIENT_SECRET" \\
  -d "scope=ooapi:courses:read" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

# 2) Invocar endpoint protegido OOAPI com o JWT Bearer
curl -sS -H "Authorization: Bearer $TOKEN" "$OOAPI_BASE_URL/courses?pageSize=20&pageNumber=1"`,
        },
      ],
      comparisonTable: {
        title: 'Escolha de Fluxo OAuth 2.0 por Cenário',
        headers: ['Cenário', 'Fluxo Recomendado', 'Motivo'],
        rows: [
          ['Portal web / SPA / App mobile', 'Authorization Code + PKCE', 'Evita exposição de client_secret no dispositivo do utilizador.'],
          ['Integração servidor-para-servidor (OOAPI)', 'Client Credentials (+ mTLS opcional)', 'Não existe utilizador interativo; acesso controlado por scopes.'],
          ['Fluxos obsoletos (Implicit / Password)', 'NÃO UTILIZAR', 'Risco elevado de fuga de tokens e credenciais.'],
        ],
      },
      advantages: [
        'Padrões abertos (OOAPI, OpenAPI) evitam *vendor lock-in* e reduzem custos de integração entre entidades públicas.',
        'OAuth 2.0 + JWT centraliza autenticação, suporta revogação/MFA e impõe princípio do menor privilégio por *scope*.',
      ],
      limitations: [
        'Tokens JWT stateless não são revogados instantaneamente antes do `exp` — por isso mantenha validade curta (5–15 min).',
      ],
      bestPractices: [
        'Use bibliotecas maduras (`Spring Security`, `Microsoft.AspNetCore.Authentication.JwtBearer`, `PyJWT`/`authlib`, `Laravel Passport`) — nunca implemente validação criptográfica JWT à mão.',
        'Enforce `HTTPS/TLS 1.2+` em 100% dos endpoints OAuth2/OOAPI e nunca coloque segredos ou tokens em URLs/logs.',
      ],
      enterpriseUseCases: [
        'Integração de catálogos e matrículas OOAPI entre universidades europeias e plataformas públicas nacionais com autenticação centralizada Keycloak/Entra ID/Autenticação.Gov.',
      ],
      relatedTechnologies: [
        { name: 'Keycloak / Microsoft Entra ID / Autenticação.Gov', relationship: 'Provedores OAuth 2.0 / OIDC / SAML2 para identidade institucional.' },
        { name: 'OpenAPI 3.1 + OOAPI Specification', relationship: 'Modelos oficiais de contratos para interoperabilidade aberta.' },
      ],
      callouts: [
        {
          variant: 'warning',
          title: 'O Payload JWT NÃO é cifrado (apenas assinado)',
          content:
            'Qualquer pessoa que intercebe um JWT pode descodificar o Base64URL e ler o conteúdo. **Nunca** inclua passwords, segredos, NIF ou dados clínicos nas claims; guarde apenas identificadores internos, `iss`, `aud`, `exp`, `roles` e `scope`.',
        },
        {
          variant: 'best-practice',
          title: 'Validação completa de assinatura via JWKS',
          content:
            'Em produção, obtenha e faça cache das chaves públicas em `/.well-known/openid-configuration` -> `jwks_uri`, fixe algoritmos permitidos (`RS256`/`ES256`) e rejeite imediatamente tokens com `alg: none` ou expirados.',
        },
      ],
      summary: [
        'Combinar padrões abertos de interoperabilidade (como OOAPI e OpenAPI) com autorização OAuth 2.0 e validação rigorosa de JWT garante integrações públicas seguras, escaláveis e sustentáveis.',
      ],
    },
  ],
};
