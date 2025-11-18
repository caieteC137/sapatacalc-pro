
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import type { CalculationInput, CalculationResult } from '../types';
import Card, { CardContent, CardHeader } from '../components/Card';
import Spinner from '../components/Spinner';
import Button from '../components/Button';

const ResultRow: React.FC<{ label: string; value: string | number; unit: string; }> = ({ label, value, unit }) => (
    <div className="flex justify-between items-center py-3 px-4 even:bg-slate-50">
        <span className="text-sm font-medium text-slate-600">{label}</span>
        <span className="text-sm font-semibold text-slate-900">{value} <span className="text-slate-500 font-normal">{unit}</span></span>
    </div>
);


const ResultsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [calculation, setCalculation] = useState<{
        name: string,
        input: CalculationInput | null,
        results: CalculationResult | null
    } | null>(null);

    const fetchCalculation = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        setError(null);
        try {
            const { data, error } = await supabase
                .from('calculations')
                .select('name, input_data, results_data')
                .eq('id', id)
                .single();

            if (error) throw error;
            
            setCalculation({
                name: data.name,
                input: data.input_data as CalculationInput,
                results: data.results_data as CalculationResult,
            });

        } catch (err: any) {
            setError("Failed to load calculation results.");
            console.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchCalculation();
    }, [fetchCalculation]);


    if (loading) {
        return <div className="flex justify-center items-center h-64"><Spinner /></div>;
    }

    if (error) {
        return <p className="text-center text-red-600 bg-red-100 p-4 rounded-md">{error}</p>;
    }

    if (!calculation || !calculation.input || !calculation.results) {
        return <p className="text-center text-slate-600">Calculation not found.</p>;
    }
    
    const { name, input, results } = calculation;

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Resultados do Cálculo</h1>
                    <p className="mt-1 text-slate-600">{name}</p>
                </div>
                <Button variant="secondary" onClick={() => navigate('/dashboard')}>Voltar ao Dashboard</Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <h2 className="text-xl font-semibold text-slate-900">Dados de Entrada</h2>
                    </CardHeader>
                    <CardContent className="p-0">
                        <ResultRow label="Carga Axial (P)" value={input.axialLoad} unit="kN" />
                        <ResultRow label="Momento (Mx)" value={input.momentX} unit="kNm" />
                        <ResultRow label="Momento (My)" value={input.momentY} unit="kNm" />
                        <ResultRow label="Tensão Admissível do Solo" value={input.soilPressure} unit="kPa" />
                        <ResultRow label="Resistência do Concreto (fck)" value={input.concreteStrength} unit="MPa" />
                        <ResultRow label="Resistência do Aço (fyk)" value={input.steelStrength} unit="MPa" />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <h2 className="text-xl font-semibold text-slate-900">Resultados do Dimensionamento</h2>
                    </CardHeader>
                    <CardContent className="p-0">
                        <ResultRow label="Dimensão da Sapata (Bx)" value={results.footingBaseX} unit="m" />
                        <ResultRow label="Dimensão da Sapata (By)" value={results.footingBaseY} unit="m" />
                        <ResultRow label="Altura da Sapata (h)" value={results.footingHeight} unit="m" />
                        <ResultRow label="Área de Aço (As,x)" value={results.steelAreaX} unit="cm²/m" />
                        <ResultRow label="Área de Aço (As,y)" value={results.steelAreaY} unit="cm²/m" />
                        <ResultRow label="Tensão Máxima no Solo" value={results.maxSoilPressure.toFixed(2)} unit="kPa" />
                        <div className="flex justify-between items-center py-3 px-4 even:bg-slate-50">
                          <span className="text-sm font-medium text-slate-600">Verificação de Punção</span>
                          <span className={`text-sm font-bold px-2 py-1 rounded ${results.punchingCheck === 'OK' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {results.punchingCheck}
                          </span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default ResultsPage;
