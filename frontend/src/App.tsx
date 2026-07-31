import { SearchInput } from './components/SearchInput';
import { Scale } from 'lucide-react';

function App() {
  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f8fafc', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      paddingTop: '12vh',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ 
        backgroundColor: '#0f766e', 
        padding: '12px', 
        borderRadius: '12px',
        marginBottom: '24px'
      }}>
        <Scale size={32} color="white" />
      </div>
      
      <h1 style={{ color: '#1e293b', marginBottom: '8px', fontSize: '32px' }}>
        Busca Jurídica com Autocompletar
      </h1>
      <p style={{ color: '#64748b', marginBottom: '40px', fontSize: '16px' }}>
        Encontre jurisprudência, leis e termos jurídicos com sugestões em tempo real.
      </p>
      
      <SearchInput />
      
    </div>
  );
}

export default App;