import suggestionsData from '../data/suggestions.json' with { type: "json" };

// Funcao utilitaria para remover acentos e converter para minusculas
function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export const resolvers = {
  Query: {
    suggestions: (_: unknown, { query }: { query: string }): string[] => {
      if (!query || query.trim().length < 4) {
        return [];
      }

      const normalizedQuery = normalizeText(query.trim());

      const matches = suggestionsData.filter((term) =>
        normalizeText(term).includes(normalizedQuery)
      );

      return matches.slice(0, 20);
    },
  },
};