# Busca Jurídica com Autocomplete

Uma aplicação Full Stack de busca com auto-completar para termos jurídicos, jurisprudência e leis. Desenvolvida como resolução de desafio técnico, com foco em performance, experiência do usuário (UX) e arquitetura cliente-servidor padronizada.

## Tecnologias utilizadas

O projeto foi construído utilizando TypeScript, garantindo segurança de tipagem e previsibilidade:

### Frontend
* **React 19 + Vite:** para renderização e build ultrarrápido.
* **Apollo Client:** para consumo otimizado da API GraphQL, gerenciamento de estado assíncrono e cache.
* **Lucide React:** para iconografia leve.

### Backend
* **Node.js:** ambiente de execução.
* **Apollo Server:** criação da API GraphQL de forma estruturada.
* **GraphQL:** linguagem de consulta para retornar pacotes de dados sob medida.

### Infraestrutura
* **Docker & Docker Compose:** containerização de todo o ambiente para execução determinística e sem atritos.
* **GitHub Actions:** esteira de Integração Contínua (CI) que roda lint e testes automaticamente a cada Pull Request.

## Funcionalidades Implementadas

* **Gatilho de performance:** a busca só é disparada após o usuário digitar no mínimo 4 caracteres.
* **Debounce de 300ms:** evita sobrecarga de requisições ao servidor enquanto o usuário ainda está digitando.
* **Destaque visual (highlight):** o termo pesquisado é destacado em negrito nos resultados retornados dinamicamente via regex.
* **Controle de viewport:** a interface exibe no máximo 10 resultados simultâneos, acionando um scroll interno caso o servidor retorne mais opções (até 20).
* **Navegação fluida:** o clique em uma sugestão preenche automaticamente o campo de busca e recolhe o menu.
* **Busca case-insensitive e ignora acentos:** o termo "ônus" ou "ONUS" retorna o mesmo resultado.

## Arquitetura

```
Frontend (React + Apollo Client)  -->  GraphQL (Apollo Server)  -->  Base de dados (JSON em memória)
      porta 3000                          porta 4000
```

Mais detalhes sobre as decisões técnicas e o registro de uso de IA estão em [COMMENTS.md](./COMMENTS.md). O planejamento em microtasks está em [TASKS.md](./TASKS.md).

## Como executar o projeto

Você pode rodar o projeto de forma automatizada usando o Docker (recomendado) ou manualmente pelo terminal.

### Opção 1: Via Docker (recomendado)

**Pré-requisito:** ter o [Docker](https://www.docker.com/) e o Docker Compose instalados e rodando na sua máquina.

1. Clone o repositório e acesse a pasta raiz:
   ```bash
   git clone [https://github.com/giovannahirata/Auto-completar-na-Busca.git](https://github.com/giovannahirata/Auto-completar-na-Busca.git)
   cd Auto-completar-na-Busca
   ```

2. Suba os containers em segundo plano:
   ```bash
   docker compose up -d
   ```

3. Acesse a aplicação:
   - Frontend: [http://localhost:3000](http://localhost:3000)
   - GraphQL Playground/API: [http://localhost:4000](http://localhost:4000)

4. Para derrubar os containers:
   ```bash
   docker compose down
   ```

### Opção 2: Manualmente (sem Docker)

**Pré-requisito:** Node.js 20+.

1. Backend:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   O servidor GraphQL sobe em `http://localhost:4000`.

2. Frontend (em outro terminal):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   A aplicação sobe em `http://localhost:3000`.

## Testes e Lint

```bash
# Backend
cd backend
npm test        # testes unitários do resolver de sugestões
npm run lint     # checagem de lint

# Frontend
cd frontend
npm run lint     # checagem de lint (oxlint)
```

Esses mesmos comandos rodam automaticamente a cada Pull Request via GitHub Actions (`.github/workflows/ci.yml`).

## Dados de sugestões

O dataset de termos jurídicos usado para o autocomplete está em `backend/src/data/suggestions.json`. Não é necessário nenhum passo manual de povoamento: o arquivo já é carregado automaticamente pelo backend ao subir o servidor.
