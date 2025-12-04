
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabaseClient';
import Button from '../components/Button';
import Card, { CardContent, CardHeader } from '../components/Card';
import Spinner from '../components/Spinner';
import { Plus, History, ChevronRight, FileText, Calendar } from 'lucide-react';

type CalculationRecord = {
    id: number;
    name: string;
    created_at: string;
    results_data: any;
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
                .select('id, name, created_at, results_data')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setCalculations(data || []);
        } catch (err: any) {
            setError('Não foi possível carregar o histórico.');
            console.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchCalculations();
    }, [fetchCalculations]);

    return (
        <div className="space-y-8 fade-in">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-text-main tracking-tight">Painel de Controle</h1>
                    <p className="mt-1 text-text-muted text-sm">Gerencie seus projetos e cálculos estruturais.</p>
                </div>
                <Button onClick={() => navigate('/new-calculation')} size="lg" className="shadow-md">
                    <Plus size={20} className="mr-2" />
                    Novo Cálculo
                </Button>
            </div>

            {/* Content Section */}
            <div className="grid grid-cols-1 gap-6">
                <Card>
                    <CardHeader className="flex items-center space-x-2 bg-gray-50/50">
                        <History className="text-primary" size={20} />
                        <h2 className="text-lg font-semibold text-text-main">Histórico Recente</h2>
                    </CardHeader>
                    <CardContent className="p-0">
                        {loading && <div className="flex justify-center p-12"><Spinner /></div>}

                        {error && (
                            <div className="p-6 text-center">
                                <p className="text-red-600 bg-red-50 p-3 rounded border border-red-100 inline-block">{error}</p>
                            </div>
                        )}

                        {!loading && !error && calculations.length === 0 && (
                            <div className="text-center py-16 px-4">
                                <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                                    <FileText className="text-gray-400" size={32} />
                                </div>
                                <h3 className="text-base font-medium text-text-main">Nenhum cálculo registrado</h3>
                                <p className="mt-1 text-sm text-text-muted mb-6">Comece um novo projeto agora mesmo.</p>
                                <Button variant="secondary" onClick={() => navigate('/new-calculation')}>
                                    Criar primeiro cálculo
                                </Button>
                            </div>
                        )}

                        {!loading && !error && calculations.length > 0 && (
                            <div className="divide-y divide-gray-100">
                                {calculations.map((calc) => (
                                    <div
                                        key={calc.id}
                                        className="group flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:px-6 hover:bg-blue-50/30 transition-colors cursor-pointer"
                                        onClick={() => navigate(`/results/${calc.id}`)}
                                    >
                                        <div className="flex items-start space-x-4 mb-3 sm:mb-0">
                                            <div className="bg-primary/10 p-2 rounded text-primary mt-1">
                                                <FileText size={20} />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-text-main group-hover:text-primary transition-colors">
                                                    {calc.name}
                                                </h3>
                                                <p className="text-sm text-text-muted flex items-center mt-1">
                                                    <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-xs mr-2">
                                                        {calc.results_data?.sideL} x {calc.results_data?.sideB} cm
                                                    </span>
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-6 w-full sm:w-auto justify-between sm:justify-end">
                                            <div className="flex items-center text-xs text-text-muted">
                                                <Calendar size={14} className="mr-1.5" />
                                                {new Date(calc.created_at).toLocaleDateString()}
                                            </div>
                                            <ChevronRight size={18} className="text-gray-300 group-hover:text-primary" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default DashboardPage;
