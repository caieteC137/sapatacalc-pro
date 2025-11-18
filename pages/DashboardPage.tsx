
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabaseClient';
import Button from '../components/Button';
import Card, { CardContent, CardHeader } from '../components/Card';
import Spinner from '../components/Spinner';

type CalculationRecord = {
    id: number;
    name: string;
    created_at: string;
}

const DashboardPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [calculations, setCalculations] = useState<CalculationRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchCalculations = useCallback(async () => {
        if (!user) return;
        
        try {
            setLoading(true);
            setError(null);
            const { data, error } = await supabase
                .from('calculations')
                .select('id, name, created_at')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) {
                throw error;
            }

            setCalculations(data || []);
        } catch (err: any) {
            setError('Failed to fetch calculations. Please try again.');
            console.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchCalculations();
    }, [fetchCalculations]);

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
                    <p className="mt-1 text-slate-600">Welcome back, {user?.email}!</p>
                </div>
                <Button onClick={() => navigate('/new-calculation')} size="lg">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Novo cálculo de sapata
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <h2 className="text-xl font-semibold text-slate-900">Histórico de Cálculos</h2>
                </CardHeader>
                <CardContent>
                    {loading && <div className="flex justify-center p-8"><Spinner /></div>}
                    {error && <p className="text-center text-red-600 bg-red-100 p-4 rounded-md">{error}</p>}
                    {!loading && !error && calculations.length === 0 && (
                        <div className="text-center py-12">
                            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-slate-900">Nenhum cálculo encontrado</h3>
                            <p className="mt-1 text-sm text-slate-500">Comece criando um novo cálculo.</p>
                        </div>
                    )}
                    {!loading && !error && calculations.length > 0 && (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Nome do Cálculo</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Data</th>
                                        <th scope="col" className="relative px-6 py-3">
                                            <span className="sr-only">View</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {calculations.map((calc) => (
                                        <tr key={calc.id} className="hover:bg-slate-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{calc.name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{new Date(calc.created_at).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button onClick={() => navigate(`/results/${calc.id}`)} className="text-brand-blue-600 hover:text-brand-blue-900">
                                                    Ver Resultados
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default DashboardPage;
