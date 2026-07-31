import { useState, useEffect } from 'react';
import { useLazyQuery, gql } from '@apollo/client';
import { Search, BookOpen, Scale, Landmark } from 'lucide-react';

const GET_SUGGESTIONS = gql`
  query GetSuggestions($query: String!) {
    suggestions(query: $query)
  }
`;

export function SearchInput() {
  const [inputValue, setInputValue] = useState('');
  const [debouncedValue, setDebouncedValue] = useState('');
  const [isOpen, setIsOpen] = useState(false); // estado: controla se a lista está aberta

  const [fetchSuggestions, { data, loading }] = useLazyQuery(GET_SUGGESTIONS);

  // Efeito do Debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(inputValue);
    }, 300);
    return () => clearTimeout(timer);
  }, [inputValue]);

  // Efeito da busca
  useEffect(() => {
    if (debouncedValue.trim().length >= 4) {
      fetchSuggestions({ variables: { query: debouncedValue } });
    }
  }, [debouncedValue, fetchSuggestions]);

  // Função: o que acontece ao clicar em uma sugestão
  const handleSelect = (suggestion: string) => {
    setInputValue(suggestion); // atualiza o campo com o texto clicado
    setIsOpen(false);          // fecha o dropdown
  };

  // Mantém a lógica do negrito
  const renderHighlighted = (text: string, highlight: string) => {
    if (!highlight.trim()) return text;
    const regex = new RegExp(`(${highlight})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) => 
      regex.test(part) ? <strong key={i} style={{ color: '#0f172a' }}>{part}</strong> : part
    );
  };

  const getRandomIcon = (index: number) => {
    const icons = [<BookOpen key="book" size={16} />, <Scale key="scale" size={16} />, <Landmark key="landmark" size={16} />];
    return icons[index % 3];
  };

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '640px', margin: '0 auto' }}>
      
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <Search size={20} style={{ position: 'absolute', left: '16px', color: '#0d9488' }} />
        <input
          type="text"
          placeholder="Busque por jurisprudência, leis ou termos jurídicos..."
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsOpen(true); // garante que a lista abra ao voltar a digitar
          }}
          style={{
            width: '100%',
            padding: '16px 20px 16px 48px',
            fontSize: '16px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
            outline: 'none',
            color: '#334155',
            backgroundColor: 'white'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0d9488';
            if (inputValue.length >= 4) setIsOpen(true);
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#cbd5e1';
            // dá um pequeno atraso antes de fechar para dar tempo de registrar o clique no item
            setTimeout(() => setIsOpen(false), 200); 
          }}
        />
      </div>

      {/* só mostra se isOpen for true e tiver 4+ caracteres */}
      {isOpen && inputValue.length >= 4 && (
        <ul style={{
          position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '8px',
          background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px',
          listStyle: 'none', padding: 0,
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', zIndex: 10,
          maxHeight: '480px', // 10 itens de 48px de altura
          overflowY: 'auto'
        }}>
          
          {loading && <li style={{ padding: '14px 20px', color: '#64748b' }}>Consultando acervo...</li>}
          
          {!loading && data?.suggestions?.length === 0 && (
            <li style={{ padding: '14px 20px', color: '#64748b' }}>Nenhum resultado encontrado.</li>
          )}

          {!loading && data?.suggestions?.map((suggestion: string, index: number) => (
            <li 
              key={index}
              onClick={() => handleSelect(suggestion)} // atualiza o input no clique
              style={{ 
                height: '48px', // altura fixa para exatamente 10 itens
                boxSizing: 'border-box',
                padding: '0 20px', 
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                color: '#475569',
                borderBottom: index === data.suggestions.length - 1 ? 'none' : '1px solid #f1f5f9',
                transition: 'background-color 0.1s'
              }}
              // efeitos de hover e clique
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              onMouseDown={(e) => e.currentTarget.style.backgroundColor = '#e2e8f0'} // escurece no clique
              onMouseUp={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}   // clareia ao soltar
            >
              <div style={{ 
                padding: '6px', 
                backgroundColor: '#f1f5f9', 
                borderRadius: '6px',
                color: '#64748b',
                display: 'flex'
              }}>
                {getRandomIcon(index)}
              </div>
              <span style={{ fontSize: '15px' }}>
                {renderHighlighted(suggestion, debouncedValue)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}