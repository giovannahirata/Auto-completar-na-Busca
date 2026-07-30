# Planejamento - Autocomplete Search

## Etapa 1: Setup & Infraestrutura
- [x] #1 Configurar estrutura base do repositório, TASKS.md e COMMENTS.md [PR #1]
- [x] #2 Configurar ambiente Docker (docker-compose.yml para Front + Back) [PR #2]
- [x] #3 Configurar esteira de CI no GitHub Actions (Linter e Testes) [PR #2]

## Etapa 2: Backend & GraphQL
- [x] #4 Definir dataset de sugestões e script de povoamento/carga automatizado
- [x] #5 Implementar API GraphQL com query de autocomplete (máx 20 sugestões)
- [x] #6 Escrever testes para o resolver/serviço de autocomplete

## Etapa 3: Frontend, UX e integração
- [ ] #7 Prototipar a interface
- [ ] #8 Configurar cliente GraphQL no React (Apollo Client)
- [ ] #9 Criar interface de busca responsiva com acionamento após 4 caracteres
- [ ] #10 Implementar dropdown com destaque em negrito, hover/touch e scroll (10 visíveis)
- [ ] #11 Otimizar busca (debounce no input e tratamento de requisições concorrentes)

## Etapa 4: Documentação & Validação
- [ ] #12 Análise do arquivo starter/suggestions.js no COMMENTS.md
- [ ] #13 Documentar decisões arquiteturais e registro de uso de IA no COMMENTS.md