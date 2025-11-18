import React, { createContext, useState, useEffect, useContext } from 'react';

// Tipos simulados para desvincular do Supabase
interface MockUser {
  id: string;
  email: string;
}

interface MockSession {
  user: MockUser;
}

interface AuthContextType {
  session: MockSession | null;
  user: MockUser | null;
  loading: boolean;
  signIn: (email: string, password?: string) => Promise<{ error: { message: string } | null }>;
  signUp: (email: string, password?: string) => Promise<{ error: { message: string } | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<MockSession | null>(null);
  const [user, setUser] = useState<MockUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Na carga inicial, verifica o localStorage por uma sessão de usuário salva
    setTimeout(() => { // Simula carregamento assíncrono
        try {
            const storedUser = localStorage.getItem('sapataUser');
            if (storedUser) {
                const parsedUser: MockUser = JSON.parse(storedUser);
                setUser(parsedUser);
                setSession({ user: parsedUser });
            }
        } catch (error) {
            console.error("Falha ao analisar usuário do localStorage", error);
            localStorage.removeItem('sapataUser');
        } finally {
            setLoading(false);
        }
    }, 500); // Pequeno atraso para mostrar o spinner de carregamento
  }, []);

  const performAuth = async (email: string) => {
    // Validação básica de e-mail
    if (!email || !email.includes('@')) {
        return { error: { message: 'Por favor, insira um endereço de e-mail válido.' } };
    }
    // Nesta versão local, qualquer e-mail válido "faz login" com sucesso.
    // A senha não é verificada.
    const mockUser: MockUser = { id: `local_user_${email}`, email };
    
    try {
        localStorage.setItem('sapataUser', JSON.stringify(mockUser));
        setUser(mockUser);
        setSession({ user: mockUser });
        return { error: null };
    } catch (error) {
        console.error("Falha ao salvar usuário no localStorage", error);
        return { error: { message: 'Ocorreu um erro. Por favor, tente novamente.' } };
    }
  };
  
  // Para a simulação local, signUp e signIn fazem a mesma coisa.
  const signIn = async (email: string) => performAuth(email);
  const signUp = async (email: string) => performAuth(email);

  const signOut = async () => {
    try {
        localStorage.removeItem('sapataUser');
    } catch (error) {
        console.error("Falha ao remover usuário do localStorage", error);
    }
    setUser(null);
    setSession(null);
  };
  
  const value = {
    session,
    user,
    loading,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
