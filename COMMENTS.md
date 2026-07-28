# Decisões e registro de reflexões - Autocomplete Search

## Decisão Arquitetural: Escolha da Stack Tecnológica

### Contexto
O desafio requer uma aplicação de busca com autocompletar composta por Frontend em React, camada GraphQL e um Backend. O objetivo foi selecionar uma stack com baixa fricção de integração, tipagem estática ponta a ponta e facilidade de containerização no Docker.

### Registro de uso de IA
* **Prompt:** "Preciso escolher a stack para Front (React), GraphQL e Backend. Quais são as combinações recomendadas considerando um prazo curto (4 dias), facilidade de setup no Docker e integração GraphQL?"
* **O que foi aceito:** React (Vite + TypeScript) no Frontend e Node.js (TypeScript com Apollo Server + Express) no Backend. O ecossistema Apollo (Client + Server) é o padrão mais consolidado para GraphQL em JS/TS. TypeScript unificado no projeto simplifica o compartilhamento de tipos.
* **O que foi alterado/ajustado:** Padronização do uso do `@apollo/client` no frontend para gerenciar estado e cache em vez de chamadas `fetch` manuais.
* **O que foi rejeitado:** Next.js (complexidade desnecessária para SPA de página única), Go/Java (excesso de boilerplate para um projeto curto e rápido) e Python/FastAPI (gerenciamento de ambientes heterogêneos no Docker).