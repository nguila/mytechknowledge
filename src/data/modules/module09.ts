import { ModuleData } from '../../types/knowledge';

export const module09: ModuleData = {
  id: 'docker',
  number: '09',
  slug: 'docker',
  title: 'Docker e Contentorização',
  shortTitle: 'Docker',
  domain: 'infraestrutura-cloud',
  domainLabel: 'Infraestrutura & Cloud',
  iconName: 'Box',
  description:
    'Fundamentos de contentores (namespaces, cgroups, OverlayFS), Imagens e Contentores, Dockerfiles multi-stage, Docker Compose, Volumes, Redes Docker, deploy, segurança e runtime.',
  objectives: [
    'Explicar a arquitetura interna dos contentores Linux (namespaces, cgroups, UnionFS) vs. máquinas virtuais.',
    'Construir Dockerfiles otimizados com Multi-Stage Builds, ordenação de cache e `.dockerignore`.',
    'Orquestrar ambientes multi-serviço com Docker Compose, volumes persistentes e redes isoladas.',
    'Aplicar boas práticas de segurança (non-root, distroless, image scanning) e limites de recursos em produção.',
  ],
  chapters: [
    {
      id: 'mod09-cap01',
      number: '01',
      title: 'Conceitos de Contentores',
      subtitle: 'Contentores vs. Máquinas Virtuais, Linux Namespaces, cgroups e Union File Systems (OverlayFS).',
      definition: [
        'Um contentor é um processo (ou grupo de processos) isolado em espaço de utilizador que partilha o mesmo kernel do sistema operativo anfitrião (host), mas dispõe da sua própria visão isolada do sistema de ficheiros, rede, árvore de processos e limites de hardware.',
      ],
      theory: [
        'Enquanto uma Máquina Virtual (VM) virtualiza hardware completo através de um Hypervisor e executa um sistema operativo convidado inteiro (incluindo o seu próprio kernel, consumindo gigabytes de RAM e dezenas de segundos no boot), um contentor utiliza primitivas nativas do kernel Linux para arrancar em milissegundos com overhead mínimo.',
        'O isolamento assenta em três pilares do kernel: Namespaces (isolam o que o processo consegue VER: `pid` para processos, `net` para interfaces/portas, `mnt` para pontos de montagem, `uts` para hostname, `ipc` e `user`), cgroups / Control Groups (limitam quanto o processo consegue CONSUMIR de CPU, RAM e I/O) e OverlayFS (sistema de ficheiros em camadas com Copy-on-Write).',
      ],
      technicalDetails: [
        {
          id: 'mod09-cap01-sub01',
          title: 'Pilha de Execução OCI (`dockerd` -> `containerd` -> `runc`)',
          content: [
            'O Docker Engine moderno segue especificações abertas OCI (Open Container Initiative): o daemon `dockerd` delega gestão de ciclo de vida ao `containerd`, que invoca o runtime de baixo nível `runc` para configurar namespaces/cgroups e lançar o processo do contentor.',
          ],
        },
      ],
      architecture: {
        description: [
          'Comparação arquitetural entre virtualização por Hypervisor (kernel separado por VM) e contentorização partilhando o mesmo Host Kernel via namespaces e cgroups.',
        ],
        components: [
          {
            name: 'Linux Namespaces',
            role: 'Isolamento de visibilidade (`pid`, `net`, `mnt`, `ipc`, `uts`, `user`).',
            details: 'Dentro do contentor, a aplicação corre como `PID 1`, mas no host é apenas um processo normal.',
          },
          {
            name: 'cgroups v2',
            role: 'Quotas estritas de CPU, memória e I/O impedindo que um contentor esgote o servidor.',
            details: 'Exceder `memory` aciona o OOM Killer apenas dentro do cgroup do contentor.',
          },
        ],
      },
      usageExamples: [
        'Empacotamento portátil de serviços com todas as dependências garantindo paridade exata entre desenvolvimento, CI e produção.',
      ],
      codeExamples: [
        {
          title: 'Inspeção de Namespaces e Cgroups de um Contentor em Execução (Bash)',
          language: 'bash',
          explanation:
            'Demonstra que um contentor é um processo Linux comum no host, inspecionando o seu PID real no host e os namespaces associados.',
          code: `# Obter o PID no host do processo principal (PID 1 interno) do contentor
HOST_PID=$(docker inspect --format '{{.State.Pid}}' api_service)
echo "PID no host: $HOST_PID"

# Listar os namespaces isolados atribuídos a este processo no kernel
sudo ls -l /proc/$HOST_PID/ns

# Ver consumo e limites reais do contentor em tempo real
docker stats --no-stream api_service`,
        },
      ],
      comparisonTable: {
        title: 'Máquinas Virtuais vs. Contentores',
        headers: ['Dimensão', 'Máquina Virtual (VM)', 'Contentor (Docker / OCI)'],
        rows: [
          ['Isolamento', 'Hardware virtualizado + Kernel próprio', 'Kernel partilhado via Namespaces + cgroups'],
          ['Tempo de Arranque', 'Dezenas de segundos a minutos', 'Milissegundos a < 2 segundos'],
          ['Tamanho Típico', 'Gigabytes (SO completo)', 'Dezenas a centenas de Megabytes'],
          ['Isolamento de Segurança', 'Muito forte (fronteira de hypervisor)', 'Moderado-Alto (exige hardening, seccomp/AppArmor)'],
        ],
      },
      advantages: [
        'Portabilidade determinística ("funciona na minha máquina e em produção"), densidade muito superior às VMs e escalabilidade instantânea.',
      ],
      limitations: [
        'Como partilham o mesmo kernel Linux, contentores Linux não correm nativamente num kernel diferente sem camada VM leve (como no Docker Desktop para macOS/Windows).',
      ],
      bestPractices: [
        'Tratar contentores como artefactos efémeros e imutáveis: nunca atualizar código dentro de um contentor em execução via SSH/exec.',
      ],
      enterpriseUseCases: [
        'Padronização de entrega de software em pipelines CI/CD e clusters Kubernetes.',
      ],
      relatedTechnologies: [
        { name: 'OCI / containerd / Podman', relationship: 'Padrões abertos e runtimes alternativos compatíveis com imagens Docker.' },
      ],
      summary: [
        'Contentores isolam processos com Namespaces (visibilidade) e cgroups (limites de recursos) partilhando o kernel do host.',
        'Arrancam em milissegundos com pegada muito inferior às VMs.',
      ],
    },
    {
      id: 'mod09-cap02',
      number: '02',
      title: 'Docker Images e Containers',
      subtitle: 'Camadas imutáveis read-only, camada writable Copy-on-Write, Content-Addressable Digests e Registries.',
      definition: [
        'Uma Docker Image é um pacote estático imutável composto por camadas empilhadas read-only de sistema de ficheiros mais metadados de execução (entrypoint, variáveis de ambiente, portas). Um Container é uma instância viva em execução criada a partir de uma Imagem adicionando uma fina camada gravável (writable layer) no topo.',
      ],
      theory: [
        'Através do driver de armazenamento OverlayFS, quando um contentor modifica um ficheiro existente numa camada inferior read-only, o sistema aplica Copy-on-Write (CoW): copia o ficheiro para a camada gravável superior e altera apenas essa cópia. Se múltiplos contentores correrem a mesma imagem de 500 MB, partilham os mesmos 500 MB read-only em disco e Page Cache.',
        'Todas as imagens são identificadas criptograficamente por um Digest SHA-256 (`sha256:...`), enquanto Tags (ex.: `1.4.2`, `latest`) são ponteiros mutáveis que apontam para um Digest.',
      ],
      technicalDetails: [
        {
          id: 'mod09-cap02-sub01',
          title: 'Ciclo de Vida e Imutabilidade de Tags',
          content: [
            'A camada gravável de um contentor é efémera: é destruída definitivamente quando `docker rm` remove o contentor. Dados que devem sobreviver têm de ser armazenados fora da camada gravável (em Volumes ou bases de dados externas).',
            'Em produção nunca se deve usar a tag `:latest`, pois é mutável e impede saber exatamente que versão corre em cada nó ou fazer rollback fiável.',
          ],
        },
      ],
      architecture: {
        description: [
          'Empilhamento OverlayFS: LowerDir (múltiplas camadas imutáveis da Imagem partilhadas entre contentores) + UpperDir (camada writable exclusiva de cada Container) = Merged View.',
        ],
        diagramId: 'docker-layers-network',
        components: [
          {
            name: 'Image Layers (Read-Only)',
            role: 'Cada instrução `RUN`, `COPY` ou `ADD` cria uma camada imutável cacheável por hash.',
            details: 'Partilhadas entre todos os contentores derivados da mesma imagem base.',
          },
          {
            name: 'Container Registry (Harbor / ECR / ACR / Docker Hub)',
            role: 'Armazena e distribui camadas deduplicadas via API HTTP OCI.',
            details: 'Transfere apenas camadas que o nó ainda não possui em cache.',
          },
        ],
      },
      usageExamples: [
        'Inspeção de camadas de uma imagem (`docker history`) e gestão de ciclo de vida de contentores.',
      ],
      codeExamples: [
        {
          title: 'Inspeção de Camadas, Digests e Limpeza Segura de Artefactos Docker (Bash)',
          language: 'bash',
          explanation:
            'Mostra como verificar tamanho por camada, obter o digest SHA-256 imutável de uma imagem e limpar recursos não utilizados.',
          code: `# Analisar o tamanho introduzido por cada camada do Dockerfile
docker history --no-trunc ghcr.io/empresa/orders-api:2.4.1

# Obter o digest SHA-256 exato da imagem (imutável)
docker inspect --format='{{index .RepoDigests 0}}' ghcr.io/empresa/orders-api:2.4.1

# Limpar contentores parados e imagens órfãs sem apagar volumes
docker container prune -f
docker image prune -f`,
        },
      ],
      advantages: [
        'Partilha de camadas base reduz drasticamente consumo de disco e tempo de pull em deploys.',
      ],
      limitations: [
        'Escrever muitos dados ou logs dentro da camada gravável CoW do contentor degrada performance e enche `/var/lib/docker`.',
      ],
      bestPractices: [
        'Fixar versões por tag semântica específica (`2.4.1`) ou Digest SHA-256 em produção; proibir `:latest`.',
        'Enviar logs para `stdout`/`stderr` em vez de ficheiros dentro da camada writable do contentor.',
      ],
      enterpriseUseCases: [
        'Registries privados corporativos (Harbor, AWS ECR) assinando imagens (Cosign) antes do deploy.',
      ],
      relatedTechnologies: [
        { name: 'OverlayFS / Cosign', relationship: 'Sistema de ficheiros em camadas e assinatura criptográfica de imagens OCI.' },
      ],
      summary: [
        'Imagens são camadas read-only imutáveis; Contentores adicionam uma camada writable efémera via Copy-on-Write.',
        'Tags são mutáveis (evitar `:latest`); Digests SHA-256 garantem imutabilidade.',
      ],
    },
    {
      id: 'mod09-cap03',
      number: '03',
      title: 'Dockerfiles',
      subtitle: 'Multi-Stage Builds, ordenação estratégica de cache, `.dockerignore`, `CMD` vs `ENTRYPOINT` (Exec form).',
      definition: [
        'Um Dockerfile é uma receita declarativa em texto com instruções ordenadas que o Docker BuildKit executa para construir automaticamente uma imagem OCI reproduzível.',
      ],
      theory: [
        'Como o Docker faz cache de cada instrução sequencialmente, se uma camada mudar, todas as camadas subsequentes têm de ser reconstruídas. Por isso, deve-se copiar primeiro ficheiros de dependências (`package.json`, `pom.xml`, `requirements.txt`), instalar dependências, e só depois copiar o código-fonte da aplicação — garantindo builds incrementais em segundos.',
        'Os Multi-Stage Builds usam uma primeira imagem pesada com compiladores/SDK (`maven`, `golang`, `node`, `gcc`) para compilar o artefacto e copiam apenas o binário ou pacote compilado final para uma segunda imagem mínima (`alpine`, `debian-slim` ou `distroless`), reduzindo imagens de 1 GB para 20–100 MB e eliminando ferramentas de ataque em produção.',
      ],
      technicalDetails: [
        {
          id: 'mod09-cap03-sub01',
          title: 'Exec Form vs. Shell Form e `.dockerignore`',
          content: [
            'Usar sempre a forma JSON Exec (`ENTRYPOINT ["python", "app.py"]`) em vez da forma Shell (`ENTRYPOINT python app.py`): a forma Shell lança `/bin/sh -c` como PID 1, que NÃO retransmite sinais `SIGTERM` ao processo aplicacional — impedindo graceful shutdown e causando demoras de 10 segundos até `SIGKILL`!',
            'Um ficheiro `.dockerignore` (excluindo `.git`, `node_modules`, `.venv`, `.env`, `target/`) evita enviar gigabytes desnecessários ou segredos locais no Build Context para o daemon Docker.',
          ],
        },
      ],
      architecture: {
        description: [
          'Build em dois estágios (`builder` -> `runtime`): SDKs e código-fonte ficam descartados no estágio 1; imagem final contém apenas binário + runtime mínimo + utilizador não-root.',
        ],
        components: [
          {
            name: 'Stage 1 (Builder)',
            role: 'Compila código e resolve dependências usando cache mounts do BuildKit.',
            details: 'Descartado da imagem final distribuída.',
          },
          {
            name: 'Stage 2 (Runtime)',
            role: 'Imagem minimalista (`distroless` / `slim`) correndo como utilizador não-privilegiado.',
            details: 'Menor superfície de ataque e pulls muito mais rápidos.',
          },
        ],
      },
      usageExamples: [
        'Empacotamento enxuto e seguro de APIs Python FastAPI, Java Spring Boot ou Go para deploy em Kubernetes.',
      ],
      codeExamples: [
        {
          title: 'Dockerfile Multi-Stage Otimizado e Seguro para Aplicação Python',
          language: 'dockerfile',
          explanation:
            'Separa compilação de wheels no stage `builder`, copia apenas o virtualenv para `python:3.12-slim`, cria utilizador `non-root` e usa Exec Form.',
          code: `# Stage 1: Builder com compiladores para dependências nativas
FROM python:3.12-slim AS builder
WORKDIR /build
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Stage 2: Runtime limpo e enxuto
FROM python:3.12-slim AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 \\
    PYTHONUNBUFFERED=1 \\
    PATH="/opt/venv/bin:$PATH"

RUN groupadd --system appgroup && useradd --system --gid appgroup appuser
WORKDIR /app

COPY --from=builder /opt/venv /opt/venv
COPY --chown=appuser:appgroup src/ ./src/

USER appuser
EXPOSE 8080
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8080"]`,
        },
      ],
      advantages: [
        'Redução de tamanho de imagens em 70–95%, builds rápidos via cache e remoção de compiladores em produção.',
      ],
      limitations: [
        'Imagens `distroless` não incluem shell (`sh`/`bash`), exigindo ferramentas como `kubectl debug` com ephemeral containers para troubleshooting.',
      ],
      bestPractices: [
        'Combinar comandos `apt-get update && apt-get install -y --no-install-recommends ... && rm -rf /var/lib/apt/lists/*` num único `RUN` para não deixar caches presos em camadas intermédias.',
        'Preferir `COPY` a `ADD` (pois `ADD` extrai arquivos e faz fetch remoto implicitamente).',
      ],
      enterpriseUseCases: [
        'Padronização de templates de Dockerfiles corporativos auditados em pipelines CI/CD.',
      ],
      relatedTechnologies: [
        { name: 'Docker BuildKit / Kaniko / Buildah', relationship: 'Motores modernos de build com suporte a caches e builds sem daemon root.' },
      ],
      summary: [
        'Ordenar Dockerfile do menos mutável (SO/dependências) para o mais mutável (código-fonte) maximiza cache.',
        'Multi-Stage Builds + Exec Form (`["cmd", "arg"]`) + `.dockerignore` garantem imagens pequenas, seguras e com shutdown gracioso.',
      ],
    },
    {
      id: 'mod09-cap04',
      number: '04',
      title: 'Docker Compose',
      subtitle: 'Definição declarativa multi-serviço (`compose.yaml`), `depends_on` com `healthcheck`, perfis e redes.',
      definition: [
        'O Docker Compose é uma ferramenta para definir e gerir aplicações multi-contentor num único ficheiro YAML declarativo (`compose.yaml`), criando automaticamente redes isoladas, volumes partilhados e dependência ordenada de arranque entre serviços.',
      ],
      theory: [
        'Num ambiente multi-serviço (ex.: API + PostgreSQL + Kafka + Redis), o parâmetro simples `depends_on: [db]` apenas garante que o contentor da base de dados foi INICIADO pelo Docker, mas não garante que o PostgreSQL já está pronto a aceitar ligações TCP. Por isso, é obrigatório combinar `healthcheck` no serviço dependente com `condition: service_healthy` no `depends_on`.',
      ],
      technicalDetails: [
        {
          id: 'mod09-cap04-sub01',
          title: 'Compose v2, Profiles e Watch Mode',
          content: [
            'O comando moderno integrado é `docker compose` (plugin v2 em Go, substituindo o legado `docker-compose` v1 em Python). Suporta `profiles` para ativar serviços opcionais (ex.: ferramentas de debug/observabilidade apenas quando `--profile observability` é invocado) e limites de recursos sob `deploy.resources.limits`.',
          ],
        },
      ],
      architecture: {
        description: [
          'Topologia declarada em `compose.yaml` onde todos os serviços partilham uma rede bridge privada e resolvem-se mutuamente pelo nome do serviço via DNS interno.',
        ],
        components: [
          {
            name: 'Healthcheck & `service_healthy`',
            role: 'Bloqueia o arranque da aplicação até a base de dados/broker passar o teste real de prontidão.',
            details: 'Evita loops de crash iniciais durante o bootstrap local ou em CI.',
          },
        ],
      },
      usageExamples: [
        'Subir uma stack completa de desenvolvimento ou testes de integração (API + PostgreSQL + Redis) com um único comando `docker compose up -d`.',
      ],
      codeExamples: [
        {
          title: 'Ficheiro compose.yaml Completo com Healthchecks, Volumes e Redes Isoladas',
          language: 'yaml',
          explanation:
            'Orquestra API, PostgreSQL com volume persistente e Redis, garantindo que a API aguarda até a base de dados passar o `pg_isready`.',
          code: `services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: orders_db
      POSTGRES_USER: app_user
      POSTGRES_PASSWORD_FILE: /run/secrets/pg_password
    volumes:
      - pg_data:/var/lib/postgresql/data
    secrets:
      - pg_password
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app_user -d orders_db"]
      interval: 5s
      timeout: 3s
      retries: 10
    networks:
      - backend_net

  orders-api:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      DB_HOST: postgres
      DB_PORT: 5432
    depends_on:
      postgres:
        condition: service_healthy
    restart: unless-stopped
    networks:
      - backend_net

volumes:
  pg_data:

secrets:
  pg_password:
    file: ./secrets/pg_password.txt

networks:
  backend_net:
    driver: bridge`,
        },
      ],
      advantages: [
        'Reprodutibilidade imediata de ambientes inteiros de desenvolvimento e testes de integração em CI.',
      ],
      limitations: [
        'Projetado para execução num único host; para alta disponibilidade distribuída em múltiplos servidores usar Kubernetes.',
      ],
      bestPractices: [
        'Implementar `healthcheck` em todas as bases de dados e brokers e condicionar serviços dependentes a `service_healthy`.',
        'Usar ficheiros `.env` excluídos do Git (ou Docker `secrets`) em vez de colocar passwords no `compose.yaml`.',
      ],
      enterpriseUseCases: [
        'Ambientes locais padronizados de engenharia de dados (Kafka + Debezium + Spark + Postgres) e testes E2E em pipelines CI.',
      ],
      relatedTechnologies: [
        { name: 'Testcontainers', relationship: 'Usa o mesmo motor Docker programaticamente em Java/Python para testes automatizados.' },
      ],
      summary: [
        '`docker compose` orquestra stacks multi-contentor em um único host com DNS automático por nome de serviço.',
        'Combinar `healthcheck` com `condition: service_healthy` garante ordem real de prontidão.',
      ],
    },
    {
      id: 'mod09-cap05',
      number: '05',
      title: 'Persistência e Volumes',
      subtitle: 'Named Volumes vs. Bind Mounts vs. tmpfs, permissões de UID e backups de volumes.',
      definition: [
        'Como o sistema de ficheiros interno de um contentor é destruído quando o contentor é removido, o Docker disponibiliza três mecanismos explícitos de montagem externa para persistir dados ou partilhar ficheiros com o host: Named Volumes, Bind Mounts e tmpfs Mounts.',
      ],
      theory: [
        'Named Volumes (`-v pg_data:/var/lib/postgresql/data`) são totalmente geridos pelo Docker (em `/var/lib/docker/volumes/`), isolados da estrutura do host, portáteis entre sistemas operativos e suportam drivers de armazenamento externo (NFS, cloud EBS). São a escolha recomendada para persistir dados de bases de dados e estado em produção.',
        'Bind Mounts (`-v $(pwd)/src:/app/src`) montam um caminho arbitrário do host diretamente no contentor — ideais para hot-reload de código em desenvolvimento ou injetar ficheiros de configuração específicos.',
        'tmpfs Mounts residem exclusivamente na memória RAM do host (nunca tocam o disco) — ideais para segredos temporários ou caches efémeros ultrarrápidos.',
      ],
      technicalDetails: [
        {
          id: 'mod09-cap05-sub01',
          title: 'Cuidado com `RO` e Conflitos de UID em Bind Mounts',
          content: [
            'Se o contentor correr como utilizador não-root (ex.: UID `10001`), mas a pasta montada do host pertencer a `root:root` com permissão `700`, o contentor receberá `Permission Denied`. É necessário alinhar o UID ou usar `:ro` (read-only) quando o contentor só precisa de ler configurações ou certificados.',
          ],
        },
      ],
      architecture: {
        description: [
          'Montagem sobre o namespace `mnt` do contentor desviando caminhos específicos (`/var/lib/postgresql/data`) do OverlayFS efémero para Volumes geridos ou RAM (`tmpfs`).',
        ],
        components: [
          {
            name: 'Named Volume',
            role: 'Persistência durável gerida pelo Docker, independente do ciclo de vida do contentor.',
            details: 'Popula automaticamente ficheiros iniciais da imagem na primeira montagem vazia.',
          },
          {
            name: 'Bind Mount (`:ro` / `:rw`)',
            role: 'Ligação direta a um diretório ou ficheiro exato do host.',
            details: 'Não popula conteúdo prévio se o diretório do host já existir vazio.',
          },
        ],
      },
      usageExamples: [
        'Persistir dados do PostgreSQL e tópicos Kafka em Named Volumes enquanto o código de desenvolvimento é montado via Bind Mount.',
      ],
      codeExamples: [
        {
          title: 'Gestão de Volumes Persistentes e Backup Seguro de Named Volume (Bash)',
          language: 'bash',
          explanation:
            'Cria um Named Volume, lança contentor com montagem read-only para configuração e demonstra como fazer backup comprimido de um Named Volume usando um contentor auxiliar.',
          code: `# Criar volume nomeado explicitamente
docker volume create app_state_vol

# Montar volume de dados rw e ficheiro de configuração read-only (:ro)
docker run -d --name db_prod \\
  -v app_state_vol:/var/lib/postgresql/data \\
  -v /etc/empresa/pg/postgresql.conf:/etc/postgresql/postgresql.conf:ro \\
  postgres:16-alpine

# Backup portátil de um Named Volume para arquivo tar.gz no diretório atual
docker run --rm \\
  -v app_state_vol:/source:ro \\
  -v "$(pwd)":/backup \\
  alpine:3.20 tar -czf /backup/app_state_backup.tar.gz -C /source .`,
        },
      ],
      advantages: [
        'Desempenho nativo de I/O sem penalização do Copy-on-Write do OverlayFS.',
      ],
      limitations: [
        'Named volumes locais ficam presos ao nó físico onde correm; clusters multi-nó exigem drivers de rede ou PersistentVolumes em Kubernetes.',
      ],
      bestPractices: [
        'Usar sempre Named Volumes para dados persistentes (bases de dados, filas) e Bind Mounts `:ro` para configurações.',
        'Usar `tmpfs` para dados sensíveis em memória que nunca devam ser gravados no disco do host.',
      ],
      enterpriseUseCases: [
        'Execução segura de contentores stateful locais e testes automatizados com datasets persistentes.',
      ],
      relatedTechnologies: [
        { name: 'Kubernetes CSI / PersistentVolumeClaims', relationship: 'Equivalente distribuído e orquestrado dos Docker Volumes.' },
      ],
      summary: [
        'Named Volumes persistem estado durável gerido pelo Docker; Bind Mounts ligam caminhos exatos do host; tmpfs vive só em RAM.',
        'Montagens de configuração devem usar `:ro` (read-only).',
      ],
    },
    {
      id: 'mod09-cap06',
      number: '06',
      title: 'Redes Docker',
      subtitle: 'Drivers Bridge (default vs. user-defined), Host, None, Overlay, DNS embebido e isolamento entre redes.',
      definition: [
        'O subsistema de rede do Docker (baseado em `libnetwork`, virtual ethernet pairs `veth`, Linux bridges e `iptables`/`nftables`) conecta contentores entre si, ao host e ao mundo exterior com isolamento configurável por rede.',
      ],
      theory: [
        'Diferença fundamental de exame: a rede `bridge` padrão (`docker0`) NÃO oferece resolução DNS automática pelos nomes dos contentores (exige IPs ou `--link` obsoleto). Pelo contrário, qualquer User-Defined Bridge Network criada explicitamente (`docker network create app_net`) fornece DNS interno automático (127.0.0.11): o contentor `api` alcança `postgres:5432` simplesmente pelo nome do contentor/serviço!',
        'O modo `host` (`--network host`) remove o isolamento de rede do contentor, fazendo-o partilhar diretamente a interface do host (máxima performance de rede sem NAT, mas sem remapeamento de portas). O modo `none` desliga completamente a rede (ideal para jobs offline de processamento de ficheiros seguros).',
      ],
      technicalDetails: [
        {
          id: 'mod09-cap06-sub01',
          title: 'Segmentação Multi-Rede e Redes Internas (`--internal`)',
          content: [
            'É possível ligar um contentor a múltiplas redes simultaneamente: por exemplo, o proxy Nginx pertence a `frontend_net` e `app_net`, a API pertence a `app_net` e `db_net`, e a base de dados pertence apenas a `db_net` (criada com `--internal`, sem acesso à Internet). Assim, mesmo que o proxy seja comprometido, não tem rota direta até à base de dados.',
          ],
        },
      ],
      architecture: {
        description: [
          'Pares `veth` ligando namespaces `net` isolados a pontes virtuais isoladas (`app_net`, `db_net`) com DNS interno e segmentação de tráfego.',
        ],
        components: [
          {
            name: 'User-Defined Bridge + Embedded DNS',
            role: 'Comunicação segura entre contentores por nome lógico com isolamento entre grupos.',
            details: 'Substitui completamente a antiga ponte `bridge` padrão.',
          },
          {
            name: 'Internal Network (`--internal`)',
            role: 'Bloqueia encaminhamento externo/Internet para redes de bases de dados.',
            details: 'Reduz exposição lateral em arquiteturas multi-camada.',
          },
        ],
      },
      usageExamples: [
        'Isolamento de rede entre camada pública (reverse proxy) e camada privada de dados sem expor portas de BD (`-p 5432:5432`) no host.',
      ],
      codeExamples: [
        {
          title: 'Criação de Redes Segmentadas com Isolamento Interno (Bash)',
          language: 'bash',
          explanation:
            'Cria uma rede frontal e uma rede interna sem saída para a Internet, ligando a API a ambas e mantendo o PostgreSQL estritamente isolado.',
          code: `# Criar rede pública aplicacional e rede privada sem acesso externo
docker network create frontend_net
docker network create --internal db_private_net

# Base de dados apenas na rede privada interna (sem -p exposto no host!)
docker run -d --name postgres_db --network db_private_net postgres:16-alpine

# API ligada à rede pública e ligada depois à rede privada de dados
docker run -d --name orders_api --network frontend_net -p 8080:8080 empresa/orders-api:1.0
docker network connect db_private_net orders_api`,
        },
      ],
      advantages: [
        'Descoberta automática por DNS interno e isolamento imediato entre stacks no mesmo servidor.',
      ],
      limitations: [
        'Publicar portas (`-p 8080:8080`) no Docker manipula diretamente `iptables` e pode contornar regras simples de UFW se não for configurado corretamente.',
      ],
      bestPractices: [
        'Nunca usar a rede `bridge` padrão em produção; criar sempre User-Defined Bridges dedicadas.',
        'Não publicar portas `-p` de bases de dados para `0.0.0.0` se apenas contentores locais precisarem de aceder (ou vincular explicitamente a `127.0.0.1:5432:5432`).',
      ],
      enterpriseUseCases: [
        'Topologias multi-tier seguras em hosts Docker ou pipelines CI isolados.',
      ],
      relatedTechnologies: [
        { name: 'Kubernetes CNI (Calico / Cilium)', relationship: 'Estende o modelo de rede e NetworkPolicies para clusters multi-nó.' },
      ],
      summary: [
        'Redes bridge definidas pelo utilizador ativam DNS interno automático por nome de contentor.',
        'Segmentar redes com `--internal` protege bases de dados impedindo acessos externos.',
      ],
    },
    {
      id: 'mod09-cap07',
      number: '07',
      title: 'Deploy de Aplicações Contentorizadas',
      subtitle: 'Pipeline Build-Push-Pull, variáveis de ambiente (12-Factor App), Healthchecks, Graceful Shutdown e Reverse Proxy.',
      definition: [
        'O deploy de aplicações contentorizadas consiste em promover uma imagem OCI imutável e previamente validada de um Registry privado para o ambiente de execução alvo, injetando configuração externa em runtime, verificando prontidão via healthchecks e gerindo o corte limpo de tráfego durante atualizações.',
      ],
      theory: [
        'Seguindo a metodologia Twelve-Factor App, o mesmo artefacto binário (a mesma imagem Docker imutável) deve correr em Staging e em Produção sem reconstrução: apenas a configuração externa (URLs de BD, credenciais, feature flags) varia via variáveis de ambiente ou ficheiros montados.',
      ],
      technicalDetails: [
        {
          id: 'mod09-cap07-sub01',
          title: 'Graceful Shutdown e Sinais em Deploy',
          content: [
            'Durante um deploy com `docker stop`, o Docker envia `SIGTERM` ao processo principal e aguarda 10 segundos (configurável via `--stop-timeout`) antes de enviar `SIGKILL`. A aplicação deve capturar `SIGTERM`, parar de aceitar novos pedidos HTTP, concluir pedidos em curso e fechar pools de BD dentro desse prazo (zero-downtime deploy atrás de um Reverse Proxy como Traefik/Nginx).',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo CI/CD para deploy contentorizado: Git Push -> Build Multi-Stage + Scan -> Push para Registry com Tag Imutável -> Pull no Host/Orquestrador -> Healthcheck -> Troca de tráfego no Reverse Proxy.',
        ],
        components: [
          {
            name: 'Reverse Proxy / Load Balancer (Nginx / Traefik / Caddy)',
            role: 'Terminação TLS, routing HTTP e draining de instâncias antigas durante deploys.',
            details: 'Apenas encaminha tráfego depois de o novo contentor responder `200 OK` no endpoint `/health`.',
          },
        ],
      },
      usageExamples: [
        'Deploy de API REST atrás de Traefik/Nginx com verificação `/healthz` e variáveis injetadas por ambiente.',
      ],
      codeExamples: [
        {
          title: 'Execução em Produção com Restart Policy, Healthcheck e Configuração Externa (Bash)',
          language: 'bash',
          explanation:
            'Lança contentor em modo produção usando imagem com tag específica, ficheiro de ambiente externo, healthcheck e tempo de espera de shutdown.',
          code: `docker pull ghcr.io/empresa/orders-api:2.4.1

docker run -d \\
  --name orders-api-v2 \\
  --network app_net \\
  --env-file /etc/empresa/orders-api.prod.env \\
  --restart unless-stopped \\
  --stop-timeout 30 \\
  --health-cmd="curl -fsS http://localhost:8080/healthz || exit 1" \\
  --health-interval=10s \\
  --health-timeout=3s \\
  --health-retries=3 \\
  ghcr.io/empresa/orders-api:2.4.1`,
        },
      ],
      advantages: [
        'Deploys altamente previsíveis e rollback quase instantâneo trocando apenas a tag da imagem.',
      ],
      limitations: [
        'Deploy direto em Docker standalone não fornece rolling update nativo sem script/ferramenta auxiliar ou orquestrador (Swarm/Kubernetes).',
      ],
      bestPractices: [
        'Construir a imagem UMA única vez no CI e promover exatamente o mesmo Digest entre ambientes.',
        'Nunca embutir ficheiros `.env` ou segredos dentro da imagem no `Dockerfile` (`COPY .env .` é uma falha grave de segurança).',
      ],
      enterpriseUseCases: [
        'Publicação contínua de microsserviços e workers analíticos em clouds híbridas.',
      ],
      relatedTechnologies: [
        { name: 'Twelve-Factor App / Traefik / Kubernetes', relationship: 'Metodologia de configuração e camadas de entrada/orquestração.' },
      ],
      summary: [
        'Construir uma vez, configurar por ambiente em runtime e promover a mesma imagem imutável.',
        'Healthchecks e tratamento de `SIGTERM` são essenciais para deploys sem falhas de pedidos.',
      ],
    },
    {
      id: 'mod09-cap08',
      number: '08',
      title: 'Boas Práticas de Segurança',
      subtitle: 'Non-root containers, Read-only root filesystem, Drop Capabilities, Image Scanning (Trivy) e segredos.',
      definition: [
        'A segurança em contentores aplica defesa em profundidade para minimizar o risco e o raio de impacto (blast radius) caso uma vulnerabilidade na aplicação permita execução remota de código dentro do contentor.',
      ],
      theory: [
        'Por omissão, processos dentro de um contentor correm como `root` (UID 0). Embora restrito por namespaces e capabilities padrão, se ocorrer uma vulnerabilidade de escape de contentor no kernel, ser UID 0 facilita comprometer o host. Correr com utilizador não-privilegiado (`USER 10001:10001`), remover todas as Linux Capabilities (`--cap-drop=ALL`) e montar o sistema de ficheiros raiz como só de leitura (`--read-only`) bloqueia a grande maioria das técnicas de pós-exploração (instalar backdoors, modificar binários).',
      ],
      technicalDetails: [
        {
          id: 'mod09-cap08-sub01',
          title: 'Gestão Segura de Segredos e Análise de Vulnerabilidades (CVEs)',
          content: [
            'Nunca passar segredos via `ENV` ou `ARG` no `Dockerfile` (ficam gravados em texto limpo no histórico da imagem visível via `docker history`). Em runtime, preferir ficheiros montados em memória (`/run/secrets/`) em vez de variáveis de ambiente quando possível (pois `env` pode vazar em crash dumps ou logs de debug).',
            'Integrar scanners automáticos (Trivy, Grype, Snyk) no CI para bloquear imagens com CVEs críticas ou altas não corrigidas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Modelo de contentor endurecido (Hardened Container): Distroless/Minimal Base -> Non-Root UID -> `--cap-drop=ALL` -> `--read-only` + `tmpfs /tmp` -> `--security-opt=no-new-privileges`.',
        ],
        components: [
          {
            name: 'Vulnerability Scanner (Trivy / Grype)',
            role: 'Audita pacotes OS e dependências aplicacionais face a bases CVE e gera SBOM.',
            details: 'Atua como Quality Gate automático no CI/CD.',
          },
          {
            name: 'Kernel Hardening Flags',
            role: '`--read-only`, `--cap-drop=ALL`, `no-new-privileges:true` e perfis Seccomp/AppArmor.',
            details: 'Impede escalada de privilégios e escrita maliciosa no container.',
          },
        ],
      },
      usageExamples: [
        'Execução endurecida de serviços expostos à Internet e auditoria contínua de imagens no pipeline CI.',
      ],
      codeExamples: [
        {
          title: 'Scan CVE com Trivy e Execução de Contentor Hardened (Bash)',
          language: 'bash',
          explanation:
            'Analisa a imagem para vulnerabilidades críticas antes do deploy e executa-a com privilégios mínimos estritos.',
          code: `# 1. Bloquear build se houver CVEs CRITICAL ou HIGH com correção disponível
trivy image --exit-code 1 --severity HIGH,CRITICAL --ignore-unfixed ghcr.io/empresa/orders-api:2.4.1

# 2. Executar contentor endurecido em produção
docker run -d \\
  --name orders-api-hardened \\
  --user 10001:10001 \\
  --read-only \\
  --tmpfs /tmp:rw,noexec,nosuid,size=64m \\
  --cap-drop=ALL \\
  --security-opt=no-new-privileges:true \\
  ghcr.io/empresa/orders-api:2.4.1`,
        },
      ],
      advantages: [
        'Redução drástica da superfície de ataque e conformidade com normas de segurança cloud-native.',
      ],
      limitations: [
        'Aplicações legadas que tentam escrever caches no próprio diretório `/app` falham com `--read-only` até esses caminhos serem redirecionados para `/tmp` ou volumes dedicados.',
      ],
      bestPractices: [
        'Nunca montar `/var/run/docker.sock` dentro de contentores não confiáveis (dá controlo total equivalente a `root` no servidor host!).',
        'Usar `ARG` / secret mounts (`--mount=type=secret`) no BuildKit para tokens privados durante o build sem os gravar nas camadas.',
      ],
      enterpriseUseCases: [
        'Ambientes financeiros e regulados com requisitos estritos de hardening de contentores.',
      ],
      relatedTechnologies: [
        { name: 'Trivy / Falco / Seccomp', relationship: 'Ferramentas de análise estática de imagens e deteção comportamental em runtime.' },
      ],
      summary: [
        'Correr sempre como não-root, remover capabilities (`--cap-drop=ALL`) e usar `--read-only` sempre que possível.',
        'Nunca guardar segredos em camadas do Dockerfile nem expor o `docker.sock` desnecessariamente.',
      ],
    },
    {
      id: 'mod09-cap09',
      number: '09',
      title: 'Gestão de Ambientes de Execução',
      subtitle: 'Limites de CPU/Memória (`--memory`, `--cpus`), Logging Drivers com rotação, PIDs limit e Restart Policies.',
      definition: [
        'Gerir o ambiente de execução de contentores garante que múltiplos serviços partilham um mesmo host de forma previsível, sem que um processo com fuga de memória (memory leak), fork bomb ou geração infinita de logs derrube todo o servidor anfitrião.',
      ],
      theory: [
        'Por omissão, um contentor Docker pode consumir 100% da RAM e 100% da CPU do host, e o logging driver padrão (`json-file`) não tem limite de tamanho — podendo encher silenciosamente todo o disco do servidor.',
        'Configurar limites rígidos de memória (`--memory`), reserva suave (`--memory-reservation`), quota de CPU (`--cpus`), teto máximo de processos (`--pids-limit`) e rotação obrigatória de logs no daemon (`/etc/docker/daemon.json`) torna o runtime estável e previsível.',
      ],
      technicalDetails: [
        {
          id: 'mod09-cap09-sub01',
          title: 'Alinhamento da JVM / Python com Cgroups do Contentor',
          content: [
            'Runtimes modernos (Java 17+/21+ e Go 1.19+) detetam automaticamente limites de `cgroups` v1/v2 (`-XX:+UseContainerSupport`, `-XX:MaxRAMPercentage=75.0`). Sem isso, uma JVM tentaria alocar 25% da RAM total do servidor físico de 128 GB mesmo correndo num contentor limitado a 2 GB, sofrendo `OOMKilled` imediato.',
          ],
        },
      ],
      architecture: {
        description: [
          'Configuração global de daemon (`/etc/docker/daemon.json`) protegendo disco (rotação de logs) combinada com limites por contentor via cgroups.',
        ],
        components: [
          {
            name: 'Log Driver Rotation (`local` / `json-file` `max-size`)',
            role: 'Impede exaustão de disco por logs verbosos em stdout/stderr.',
            details: 'O driver `local` oferece compressão automática e melhor desempenho que `json-file` sem limites.',
          },
          {
            name: 'Cgroups Resource Caps',
            role: 'Limita RAM (`--memory`), CPU (`--cpus`) e número de threads/processos (`--pids-limit`).',
            details: 'Protege contra "noisy neighbors" e fork bombs.',
          },
        ],
      },
      usageExamples: [
        'Configuração padrão de nós Docker de produção e dimensionamento correto de heap JVM dentro de contentores.',
      ],
      codeExamples: [
        {
          title: 'Configuração Global Segura do Docker Daemon (/etc/docker/daemon.json)',
          language: 'json',
          explanation:
            'Ativa rotação automática de logs para todos os contentores, utiliza cgroup driver `systemd` e ativa BuildKit/live-restore.',
          code: `{
  "exec-opts": ["native.cgroupdriver=systemd"],
  "log-driver": "local",
  "log-opts": {
    "max-size": "50m",
    "max-file": "5",
    "compress": "true"
  },
  "storage-driver": "overlay2",
  "live-restore": true
}`,
        },
      ],
      advantages: [
        'Estabilidade operacional de longa duração sem incidentes clássicos de disco cheio por logs ou OOM global do host.',
      ],
      limitations: [
        'Limites `--cpus` demasiado apertados em aplicações Java/Python multithreaded podem provocar CPU throttling excessivo visível como picos de latência p99.',
      ],
      bestPractices: [
        'Configurar sempre rotação de logs (`max-size` e `max-file`) em `/etc/docker/daemon.json`.',
        'Definir `--memory`, `--cpus` e `--pids-limit` em todos os contentores e usar `-XX:MaxRAMPercentage=75.0` em JVMs.',
      ],
      enterpriseUseCases: [
        'Servidores aplicacionais partilhados e runners auto-hospedados de CI/CD.',
      ],
      relatedTechnologies: [
        { name: 'cAdvisor / Prometheus', relationship: 'Monitoriza throttling de CPU e proximidade aos limites de memória por contentor.' },
      ],
      summary: [
        'Rotação de logs no `daemon.json` evita discos cheios; limites de memória, CPU e PIDs isolam falhas.',
        'Runtimes como JVM devem respeitar limites de cgroups (`MaxRAMPercentage`).',
      ],
    },
  ],
};
