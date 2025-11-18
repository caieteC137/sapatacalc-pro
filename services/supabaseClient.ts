// Este é um cliente Supabase simulado para desenvolvimento local.
// Ele simula a API do Supabase usando o localStorage do navegador.

// --- Funções Auxiliares para o LocalStorage ---
const getCalculationsForUser = (userId: string) => {
    try {
        const allCalculations = JSON.parse(localStorage.getItem('sapata_calculations') || '{}');
        return allCalculations[userId] || [];
    } catch (e) {
        return [];
    }
};

const saveCalculationsForUser = (userId: string, calculations: any[]) => {
    const allCalculations = JSON.parse(localStorage.getItem('sapata_calculations') || '{}');
    allCalculations[userId] = calculations;
    localStorage.setItem('sapata_calculations', JSON.stringify(allCalculations));
};

// --- Cliente Supabase Simulado ---
// Estamos convertendo para `any` para evitar ter que simular toda a estrutura de tipos do SupabaseClient.
export const supabase: any = {
  from: (tableName: string) => {
    if (tableName === 'calculations') {
      return {
        select: () => ({
          eq: (column: string, value: string) => {
            // Simulação para: .from('calculations').select(...).eq('id', id)
            if (column === 'id') {
              return {
                single: async () => {
                  // No modo local, não sabemos o usuário atual ao buscar apenas pelo ID do cálculo.
                  // Um backend real cuidaria disso. Para a simulação, procuramos em todos os cálculos de todos os usuários.
                  const allCalculations = JSON.parse(localStorage.getItem('sapata_calculations') || '{}');
                  for (const userId in allCalculations) {
                      const calc = allCalculations[userId].find((c: any) => c.id == value); // Usar == para coerção de tipo
                      if (calc) {
                          return { data: calc, error: null };
                      }
                  }
                  return { data: null, error: { message: 'Cálculo não encontrado' } };
                }
              };
            }
            // Simulação para: .from('calculations').select(...).eq('user_id', userId)
            if (column === 'user_id') {
                return {
                    order: async (orderCol: string, { ascending }: { ascending: boolean }) => {
                        const calculations = getCalculationsForUser(value);
                        calculations.sort((a: any, b: any) => {
                            const dateA = new Date(a[orderCol]).getTime();
                            const dateB = new Date(b[orderCol]).getTime();
                            if (ascending) {
                                return dateA - dateB;
                            }
                            return dateB - dateA;
                        });
                        return { data: calculations, error: null };
                    }
                }
            }
            // Fallback para outras chamadas .eq
            return Promise.resolve({ data: [], error: null });
          },
        }),
        insert: (record: any) => ({
          select: () => ({
            single: async () => {
              const newRecord = {
                ...record,
                id: Date.now(),
                created_at: new Date().toISOString(),
              };
              const currentUserCalculations = getCalculationsForUser(record.user_id);
              currentUserCalculations.push(newRecord);
              saveCalculationsForUser(record.user_id, currentUserCalculations);
              return { data: newRecord, error: null };
            },
          }),
        }),
      };
    }
    // Fallback para tabelas não simuladas
    return {
      select: () => ({ eq: () => ({ order: () => Promise.resolve({ data: [], error: { message: `Tabela "${tableName}" não é simulada.`} }) }) }),
      insert: () => Promise.resolve({ data: null, error: { message: `Tabela "${tableName}" não é simulada.` } }),
    };
  },
  // A autenticação é tratada diretamente no AuthContext, isto é um placeholder para evitar erros de importação.
  auth: {
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    getSession: () => Promise.resolve({ data: { session: null } }),
  },
};
