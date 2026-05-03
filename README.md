# FilmPro — Sistema de recomendações de filmes com IA

O **FilmPro** é uma aplicação full-stack que usa IA para transformar uma simples solicitação do usuário em recomendações de filmes estruturadas, com resposta via API e interface web. O projeto foi pensado como um case de produto, com foco em utilidade real, arquitetura simples de entender e entrega ponta a ponta.

## Visão geral

Em vez de apenas chamar uma API de IA, o FilmPro combina:
- Um backend em **FastAPI**.
- Um agente de IA com **Agno** e modelo **OpenAI**.
- Busca externa com **Tavily**.
- Integração com uma fonte de dados de filmes via função `search_movie`.
- Interface web servida pelo próprio backend.

O resultado é uma experiência que vai além de um chatbot genérico: o sistema recebe uma intenção do usuário, consulta ferramentas auxiliares e devolve recomendações em formato estruturado.

## Problema que resolve

Muitas pessoas querem descobrir filmes com base em humor, gênero, ocasião ou preferências específicas, mas a busca manual em plataformas de streaming costuma ser lenta e fragmentada. O FilmPro centraliza essa experiência em um único fluxo, reduzindo o esforço de descoberta e tornando a recomendação mais objetiva.

## Proposta de valor

O projeto foi construído para demonstrar capacidade de:
- Resolver um problema prático.
- Integrar IA com uma aplicação real.
- Estruturar a saída da IA em formato utilizável.
- Expor uma API e uma interface web para consumo.
- Pensar a solução como produto, e não apenas como experimento.

## Arquitetura

A arquitetura do projeto segue um fluxo simples e produtivo:

1. O usuário envia uma consulta pela interface ou pela API.
2. O backend FastAPI valida a requisição.
3. A função `get_recommendations()` instancia o agente.
4. O agente usa o modelo **gpt-4o-mini**.
5. O agente pode consultar ferramentas externas, como **Tavily** e `search_movie`.
6. A resposta é retornada em formato estruturado via `MovieRecommendation`.

### Fluxo da solução

```mermaid
flowchart LR
    U[Usuário] --> UI[Interface Web]
    U --> API[POST /api/recommend]
    UI --> API
    API --> A[Agente FilmPro]
    A --> LLM[OpenAI gpt-4o-mini]
    A --> T1[Tavily Search]
    A --> T2[search_movie]
    A --> R[Resposta estruturada]
    R --> API
    API --> U
```

## Componentes principais

### Backend
O arquivo `app.py` expõe:
- `GET /` para a interface web.
- `GET /api/health` para health check.
- `POST /api/recommend` para gerar recomendações.


### Agente de IA
O arquivo `agent.py` define o agente `FilmPro` com:
- Nome e descrição do agente.
- Modelo `OpenAIChat(id="gpt-4o-mini")`.
- Ferramentas externas.
- Saída tipada com `MovieRecommendation`.

Isso melhora a confiabilidade da resposta e deixa o output pronto para uso em frontend ou integração com outros serviços.

### Estrutura de saída
A presença de `output_schema=MovieRecommendation` é importante porque reduz a dependência de texto livre. Em vez de respostas soltas, o projeto retorna uma estrutura previsível, o que facilita consumo por interface, persistência futura ou automação.

## Destaques técnicos

- API construída com **FastAPI**.
- Agente com orquestração via **Agno**.
- Integração com ferramentas externas.
- Resposta estruturada com **Pydantic**.
- Interface web com templates.
- Organização compatível com uso em produção ou demo técnica.

## O que esse projeto demonstra

Este projeto mostra mais do que conhecimento de frameworks. Ele evidencia:
- Capacidade de integrar IA com aplicação web.
- Atenção a arquitetura e experiência do usuário.
- Uso de ferramentas para enriquecer a resposta do modelo.
- Preocupação com validação, saúde da API e formato de retorno.
- Mentalidade de entrega de produto.

## Como executar

### Pré-requisitos
- Python 3.10+.
- Variável de ambiente `OPENAI_API_KEY`.
- Dependências instaladas no ambiente do projeto.

### Instalação

```bash
git clone <repo-url>
cd <repo>
pip install -r requirements.txt
```

### Configuração

Crie um arquivo `.env` com a chave da OpenAI:

```env
OPENAI_API_KEY=sua_chave_aqui
```

### Execução

```bash
uvicorn app:app --reload
```

A aplicação deve ficar disponível localmente com:
- Interface web em `/`
- Health check em `/api/health`
- Endpoint de recomendação em `/api/recommend`

## Exemplo de uso da API

### Requisição

```bash
curl -X POST http://127.0.0.1:8000/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"query":"quero um filme de suspense psicológico para assistir hoje"}'
```

### Resposta esperada

A API retorna um objeto estruturado com a recomendação gerada pelo agente.

## Melhorias futuras

Algumas evoluções naturais para o projeto:
- Persistência de histórico de recomendações.
- Cache de consultas frequentes.
- Telemetria e monitoramento de uso.
- Avaliação automática de qualidade das respostas.
- Personalização por perfil do usuário.
- Deploy com Docker e pipeline de CI/CD.

## Estrutura do repositório

```bash
.
├── app.py
├── agent.py
├── prompts/
├── models/
├── tools/
├── templates/
└── static/
```

