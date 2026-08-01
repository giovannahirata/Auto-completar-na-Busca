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
- **Permissão de Workflow no Git:** ao tentar subir o arquivo `.github/workflows/ci.yml`, o envio foi recusado por falta do escopo `workflow` no Personal Access Token (PAT). O token foi reconfigurado com os privilégios adequados, garantindo a execução do CI.

## Etapa 2: Backend e GraphQL

### Decisões de Arquitetura e Código
- **Normalização de Texto:** foi implementada a função `normalizeText` para remover acentos e *case-sensitivity* durante a comparação em memória. O usuário pode digitar "ônus" ou "ONUS" e o sistema encontrará a correspondência correta, mantendo e retornando o dado original formatado.
- **Isolamento de regras:** as restrições de mínimo de 4 caracteres e máximo de 20 resultados foram garantidas na camada do resolver do GraphQL. Isso protege o tráfego de rede e garante que o front-end receba apenas a carga exata de dados necessária.
- **Persistência de dados:** optou-se pelo armazenamento em arquivo JSON em memória por se adequar ao escopo da aplicação, garantindo inicialização imediata e facilidade de teste sem dependências externas pesadas de banco de dados.
- **Testes unitários:** o test runner nativo do Node.js (`node:test`) foi utilizado em conjunto com `tsx` para validar a lógica. A escolha visa manter a aplicação livre de *bloatware* e pacotes pesados como Jest, garantindo testes de execução rápida, $O(1)$ em complexidade de setup e integrados diretamente à esteira de CI no GitHub Actions.

---

### Registro de uso de IA

* **Prompt:**
  > "Como criar um servidor GraphQL em Node.js com TypeScript, implementar um resolver que filtre sugestões de um arquivo JSON ignorando acentos (mínimo de 4 letras, máximo de 20 resultados) e escrever testes unitários?"

* **O que foi aceito:**
  - A arquitetura base utilizando `@apollo/server`.
  - A lógica de filtragem em memória utilizando `Array.prototype.filter()` e `slice(0, 20)` aplicada diretamente no resolver.
  - A estruturação dos testes utilizando o módulo nativo `node:test` e `node:assert`.

* **O que foi alterado/ajustado:**
  - **Sistema de módulos:** a IA gerou o código base, mas a compilação falhou devido às configurações restritas de módulos do Node/TypeScript moderno (`NodeNext`). Tive que ajustar manualmente o `tsconfig.json` e o `package.json` (adicionando `"type": "module"`).
  - **Importação de JSON:** a IA sugeriu um `import` direto do arquivo JSON que quebrou no ES Modules. Ajustei a sintaxe exigida pelas novas versões do Node.js utilizando `with { type: "json" }` para importar os dados com segurança.

* **O que foi rejeitado:**
  - A IA apresentou opções de usar bancos de dados (como PostgreSQL) com extensões de normalização de texto (como `unaccent`). Rejeitei a abordagem por adicionar complexidade desnecessária ao Docker, optando pelo arquivo JSON que atende perfeitamente ao requisito de simplicidade e execução automatizada do desafio.

## Etapa 3: Frontend

### Prototipação da interface
Antes de iniciar a codificação do frontend, criei um protótipo para guiar o desenvolvimento visual e estrutural do componente de busca:
![Protótipo da Interface](./docs/prototype.png)

### Decisões de arquitetura e código
- **Integração GraphQL no React:** a comunicação com o backend foi centralizada através do `@apollo/client`, utilizando o hook `useLazyQuery`. Isso garante que a requisição só seja disparada quando as restrições forem satisfeitas.
- **Debounce:** implementei um debounce nativo de 300ms utilizando `useEffect` e `setTimeout`.
- **UX:** o dropdown de sugestões possui a regra de só renderizar após o input conter no mínimo 4 caracteres. A interface foi ajustada para exibir exatamente 10 resultados (altura fixa de 48px por item num container de 480px), adicionando scroll interno (`overflowY: auto`) para as demais opções.
- **Manipulação de highlight e eventos:** o termo pesquisado recebe destaque em negrito dinamicamente através de uma expressão regular que fatia a string. Também foram adicionados feedbacks visuais e táteis na interação de clique (`onMouseDown`), garantindo o preenchimento automático do input com o termo selecionado.

---

### Registro de uso de IA

* **Prompt:**
  > "Como criar um componente React de auto-completar integrado ao Apollo Client, com debounce, destacando o termo buscado em negrito, limitando o dropdown a 10 itens com scroll e disparando a busca apenas após 4 caracteres?"

* **O que foi aceito:**
  - A estrutura do input de busca e a lógica de Regex para particionar a string de retorno, injetando as tags `<strong>` ao redor dos fragmentos que dão *match* com o termo digitado.
  - A lógica base nativa para o debounce usando `useEffect`, dispensando a instalação de bibliotecas externas de utilitários.

* **O que foi alterado/ajustado/recusado:**
  - **Cálculo de viewport do Dropdown:** A IA gerou regras genéricas de CSS que não garantiam a exibição exata de 10 itens como estipulado no desafio. Ajustei manualmente as propriedades de `height` e `padding` das tags `<li>` para casar com o limite de `maxHeight` da lista, forçando a exibir apenas os 10 primeiros registros antes de acionar o scroll.
  - **Comportamentos de seleção:** adicionei estados (`isOpen`) e funções (`handleSelect`) para garantir que, ao clicar numa sugestão, o *dropdown* fosse recolhido e o valor do *input* substituído pela palavra clicada.
  - **Conflito de tema:** A UI estava sendo forçada para cores escuras devido às variáveis padrão criadas no `index.css` pelo Vite (que captura o dark mode do SO). O arquivo global foi limpo e o background branco foi fixado em nível de componente para preservar o layout desenhado no protótipo.

---

### Desafios e aprendizados
- Durante a injeção do provedor do Apollo, o compilador do TypeScript e o editor acusavam a ausência de exportação dos hooks (`ApolloProvider`, `useLazyQuery`). O problema provinha de uma reestruturação do pacote `@apollo/client` na versão 4.x somada ao cache do Vite. O desafio foi resolvido realizando o *downgrade* da dependência para a versão `3.x`, que estabilizou as importações sem necessidade de mudar ferramentas do ecossistema.
- Ao testar as consultas, requisições foram bloqueadas por CORS emitindo um status `(null)`. O aprendizado foi diagnosticar que o bloqueio não era de cabeçalhos da aplicação, mas sim um reflexo do *daemon* do Docker estar inativo localmente. Subir o backend na porta correta (4000) usando o `docker compose up -d` resolveu o fluxo da comunicação.

## Explicação da arquitetura

O projeto foi construído utilizando um modelo Cliente-Servidor desacoplado e conteinerizado, focado em tipagem estática e padronização.

*   **Frontend (Cliente):** desenvolvido em React com Vite e TypeScript. A interface foi modularizada em componentes. O gerenciamento de estado assíncrono, cache e requisições de rede é de responsabilidade exclusiva do `@apollo/client`.
*   **Backend (Servidor):** desenvolvido em Node.js com TypeScript, rodando um servidor GraphQL via `@apollo/server`. Ele atua como uma ponte que recebe as requisições *typed-safe*, valida as regras de negócio e consulta a base de dados.
*   **Camada de dados:** para atender ao escopo de protótipo, a base de dados de termos jurídicos foi armazenada em memória utilizando um arquivo estático JSON, dispensando a necessidade de *migrations* e otimizando o setup local.
*   **Infraestrutura e CI:** O ambiente local é orquestrado por Docker Compose, isolando as dependências de cada serviço em sua respectiva porta (Vite na 3000 e Apollo na 4000). Foi configurada uma esteira de CI com GitHub Actions para garantir lint e testes automatizados a cada Pull Request.

**Sobre a camada GraphQL e o backend:** optei por unificar a camada GraphQL e o backend em um único serviço Node.js: o Apollo Server expõe o schema GraphQL e os próprios resolvers acessam a fonte de dados (`suggestions.json`) diretamente. Entendo o diagrama do desafio como uma exigência de que o frontend não acesse dados fora do GraphQL — o que é satisfeito integralmente. Se o objetivo fosse simular também uma separação física entre a camada de API (GraphQL) e um serviço de domínio (backend), eu extrairia a lógica de `resolvers.ts` para um serviço HTTP/gRPC separado, e o resolver faria uma chamada de rede para esse serviço — o que consideraria natural numa arquitetura de produção com múltiplos consumidores do domínio de busca, mas achei desnecessário para o escopo deste desafio.

---

## Análise do código `starter/suggestions.js`

Realizei a análise da implementação de referência fornecida para o handler de buscas. Seguem as considerações técnicas antes de refatorar a solução para a versão final:

### O que está correto e faria sentido manter?
*   **Guard clause (early return):** A verificação `if (query.length < 4)` com um retorno antecipado é uma boa prática. Isso poupa recursos de processamento no servidor para consultas curtas.
*   **Limpeza de estado:** chamar `setSuggestions([])` quando a string é curta garante que não fiquem dados "fantasmas" de consultas anteriores poluindo a tela quando o usuário apaga o que digitou.
*   **Sintaxe moderna:** o uso de `async/await` torna o fluxo assíncrono muito mais limpo e legível do que o uso de encadeamento de `.then()`.

### O que faria diferente, e por quê?
*   **A abordagem do Fetch para GraphQL:** o código utiliza o método `GET` passando a string de busca diretamente na URL (`/graphql?q=${query}`). O padrão consolidado do GraphQL é utilizar o método `POST`, enviando um corpo (body) estruturado em JSON contendo as `queries` e `variables`. 
    *   *Minha solução:* substituí o `fetch` manual pela integração nativa do Apollo Client (`useLazyQuery`), que além de realizar a requisição no formato correto, gerencia variáveis, *loading states* e cache *out-of-the-box*.
*   **Acoplamento do Hook React:** Passar uma função de alteração de estado do React (`setSuggestions`) como parâmetro de uma função utilitária cria um forte acoplamento. 
    *   se precisássemos usar essa função fora de um componente funcional, ela quebraria. O ideal seria a função retornar uma *Promise* com os dados, e o componente chamador ficar responsável por atualizar seu próprio estado.
*   **Ausência de Debounce:** do jeito que foi escrito, a função é engatilhada imediatamente a cada tecla. Isso pode gerar múltiplas chamadas simultâneas. Na minha implementação, adicionei um *debounce* para aguardar o fim da digitação antes de chamar a API.

### O que mudaria antes de levar para produção?
Se esse trecho de código fosse para um ambiente produtivo, três falhas precisariam ser corrigidas:
*   **Falta de tratamento de erros:** não há um bloco `try...catch`. Se a rede oscilar, o servidor estiver fora do ar ou o retorno não for um JSON válido, o comando `response.json()` lançará uma exceção não tratada (Unhandled Promise Rejection), travando ou quebrando o *runtime* do frontend.
*   **Condição de corrida (race condition):** se o usuário digitar rápido, requisições paralelas serão enviadas. Como a latência de rede é imprevisível, a resposta da requisição mais antiga poderia chegar por último, sobrescrevendo um estado que já estava atualizado com a busca mais recente. (Em produção, precisaríamos do Apollo, React Query ou um `AbortController` nativo).
*   **Fatiamento no frontend:** a linha `setSuggestions(data.suggestions.slice(0, 10))` resolve o problema visual, mas cria um gargalo de performance no tráfego. Isso significa que o servidor pode ter enviado milhares de registros pela rede para o frontend simplesmente descartar a imensa maioria. A restrição de paginação ou limites (`LIMIT 10`) deve sempre ser implementada no banco de dados / backend.

## Ideias futuras

Se tivesse mais tempo, estas seriam as próximas melhorias que eu priorizaria, na ordem em que abordaria cada uma:

### Persistência com banco de dados real
Hoje as sugestões vivem em um array carregado de um arquivo JSON e a busca usa `Array.prototype.filter()` em memória. Isso funciona bem para o escopo do desafio, mas não escala além de alguns milhares de termos. Migraria para Postgres com os índices `pg_trgm` e `unaccent`, que permitem busca por similaridade e ignoram acentuação diretamente no banco, tirando essa responsabilidade da camada de aplicação.

### Deploy em produção
O `Dockerfile` atual roda `npm run dev` — ótimo para desenvolvimento local, mas não é uma imagem de produção. Eu implementaria um build multi-stage (compilando com `tsc`/`vite build` num estágio e servindo os artefatos estáticos/compilados num estágio final mais leve), separaria variáveis de ambiente por ambiente (`.env.production`, `.env.development`) e restringiria o CORS do backend a um domínio específico em vez de aceitar qualquer origem, como está hoje.

### Escala e concorrência
Adicionaria uma camada de cache (Redis) para os termos mais buscados, reduzindo carga no backend em picos de tráfego, além de rate limiting no resolver do GraphQL para evitar abuso. No frontend, resolveria a limitação que já registrei na análise do `starter/suggestions.js`: usar `AbortController` para cancelar requisições obsoletas quando o usuário digita rápido, evitando que uma resposta antiga sobrescreva uma mais recente.

### Testes de frontend
A cobertura de testes hoje se concentra no resolver do backend (`resolvers.test.ts`). O componente `SearchInput.tsx` não tem nenhum teste automatizado. Adicionaria testes com Testing Library cobrindo o debounce, o disparo da busca a partir de 4 caracteres, o highlight em negrito e a seleção de uma sugestão.

### Acessibilidade do dropdown
A implementação atual depende de mouse e touch. Adicionaria os roles ARIA adequados (`combobox`, `listbox`, `option`) e navegação por teclado (setas para navegar entre sugestões, Enter para selecionar, Esc para fechar), tornando o componente utilizável também via leitor de tela e teclado.

### Métricas de busca
Registraria quais termos buscados não retornam nenhuma sugestão, como forma de identificar lacunas na base de dados e priorizar quais termos jurídicos adicionar ao dataset com o tempo.