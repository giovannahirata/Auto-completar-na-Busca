# Decisões e registro de reflexões - Autocomplete Search

## Decisão Arquitetural: Escolha da Stack Tecnológica

### Contexto
O desafio requer uma aplicação de busca com autocompletar composta por Frontend em React, camada GraphQL e um Backend. O objetivo foi selecionar uma stack com baixa fricção de integração, tipagem estática ponta a ponta e facilidade de containerização no Docker.

### Registro de uso de IA
* **Prompt:** "Preciso escolher a stack para Front (React), GraphQL e Backend. Quais são as combinações recomendadas considerando um prazo curto (4 dias), facilidade de setup no Docker e integração GraphQL?"
* **O que foi aceito:** React (Vite + TypeScript) no Frontend e Node.js (TypeScript com Apollo Server + Express) no Backend. O ecossistema Apollo (Client + Server) é o padrão mais consolidado para GraphQL em JS/TS. TypeScript unificado no projeto simplifica o compartilhamento de tipos.
* **O que foi alterado/ajustado:** Padronização do uso do `@apollo/client` no frontend para gerenciar estado e cache em vez de chamadas `fetch` manuais.
* **O que foi rejeitado:** Next.js (complexidade desnecessária para SPA de página única), Go/Java (excesso de boilerplate para um projeto curto e rápido) e Python/FastAPI (gerenciamento de ambientes heterogêneos no Docker).

## Etapa 1: Infraestrutura, Docker e CI

### Decisões de Arquitetura & Infraestrutura
- **Containerização com Docker Compose:** Foi criada uma arquitetura de microsserviços simples desacoplando `frontend` (porta 3000) e `backend` (porta 4000). O uso de volumes mapeados garante *hot-reloading* durante o desenvolvimento sem necessidade de dar rebuild a cada alteração.
- **Imagem Base:** Optou-se por `node:20-alpine` para manter as imagens de container leves e rápidas no build.
- **Esteira de CI (GitHub Actions):** Configurada pipeline para rodar a cada Pull Request na branch `main`, garantindo a integridade da instalação de dependências tanto do front quanto do back antes da aprovação do merge[cite: 1].

---

### Registro de uso de IA

* **Prompt**
  > "Como estruturar um `docker-compose.yml` e `Dockerfile` para uma aplicação monorepo com Frontend (React/Vite) na porta 3000, Backend Node na porta 4000 e uma esteira básica de CI no GitHub Actions?"

* **O que foi aceito:**
  - A estrutura de `docker-compose.yml` orquestrando os dois serviços sob a mesma rede local.
  - A utilização do workflow do GitHub Actions disparado no `pull_request` direcionado à `main`.

* **O que foi ajustado:**
  - Adicionada a flag `--host` no script de inicialização do Vite no `frontend/Dockerfile` (`npm run dev -- --host`), pois sem ela o servidor dev do Vite bloqueia conexões externas ao container.
  - Ajustado a versão das Actions para `@v4` para garantir compatibilidade com Node 20.

---

### Desafios e aprendizados
- **Permissão de Workflow no Git:** Ao tentar subir o arquivo `.github/workflows/ci.yml`, o envio foi recusado por falta do escopo `workflow` no Personal Access Token (PAT). O token foi reconfigurado com os privilégios adequados, garantindo a execução do CI.