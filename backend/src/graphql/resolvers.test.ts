import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolvers } from './resolvers.js';

describe('Resolver de Busca (Autocomplete)', () => {
  const buscarSugestoes = resolvers.Query.suggestions;

  it('deve retornar array vazio se a query tiver menos de 4 caracteres', () => {
    const result = buscarSugestoes({}, { query: 'dir' });
    assert.deepStrictEqual(result, []); 
  });

  it('deve retornar no máximo 20 resultados', () => {
    const result = buscarSugestoes({}, { query: 'direito' });
    assert.ok(result.length <= 20); 
    assert.equal(result.length, 20); 
  });

  it('deve encontrar resultados ignorando acentos e maiúsculas', () => {
    const result = buscarSugestoes({}, { query: 'ÔNUS' });
    assert.equal(result.length, 1);
    assert.ok(result[0].includes('onus'));
  });
});