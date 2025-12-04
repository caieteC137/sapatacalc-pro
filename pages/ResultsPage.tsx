
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabaseClient';
import { generatePDF } from '../services/pdfService';
import type { CalculationInput, CalculationResult } from '../types';
import Card, { CardContent, CardHeader } from '../components/Card';
import Spinner from '../components/Spinner';
import Button from '../components/Button';
import { CheckCircle, AlertTriangle, ArrowLeft, RefreshCw, Printer, ChevronRight, Box, Activity, ShieldCheck, Layers } from 'lucide-react';

const StatusBadge: React.FC<{ valid: boolean }> = ({ valid }) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${valid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
        {valid ? <CheckCircle size={12} className="mr-1" /> : <AlertTriangle size={12} className="mr-1" />}
        {valid ? 'APROVADO' : 'ATENÇÃO'}
    </span>
);

const DataRow: React.FC<{ label: string; value: React.ReactNode; unit?: string; highlight?: boolean }> = ({ label, value, unit, highlight }) => (
    <div className={`flex justify-between items-center py-2 ${highlight ? 'border-b border-gray-100 last:border-0' : ''}`}>
        <span className="text-sm text-text-muted">{label}</span>
        <span className={`text-sm font-medium ${highlight ? 'text-primary font-bold' : 'text-text-main'}`}>
            {value} <span className="text-xs text-text-muted font-normal ml-0.5">{unit}</span>
        </span>
    </div>
);

const ResultsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [calculation, setCalculation] = useState<{
        name: string,
        created_at: string,
        input: CalculationInput | null,
        results: CalculationResult | null
    } | null>(null);

    const fetchCalculation = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('calculations')
                .select('name, created_at, input_data, results_data')
                .eq('id', id)
                .single();
            if (error) throw error;
            setCalculation({
                name: data.name,
                created_at: data.created_at,
                input: data.input_data as CalculationInput,
                results: data.results_data as CalculationResult,
            });
        } catch (err: any) {
            setError("Cálculo não encontrado.");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => { fetchCalculation(); }, [fetchCalculation]);

    const handlePrint = () => {
        if (calculation?.input && calculation?.results) {
            generatePDF(user, calculation.input, calculation.results, calculation.name);
        }
    };

    if (loading) return <div className="flex justify-center items-center h-96"><Spinner /></div>;
    if (error || !calculation?.results) return <div className="text-center p-8"><p className="text-red-600">{error}</p></div>;

    const { name, input, results } = calculation;
    const isPunchingValid = results.punchingStatus === 'OK';
    const isCompressionValid = results.compressionStatus === 'OK';
    const isSafe = isPunchingValid && isCompressionValid;

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Breadcrumb & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center space-x-2 text-sm text-text-muted">
                    <span className="cursor-pointer hover:text-primary" onClick={() => navigate('/dashboard')}>Dashboard</span>
                    <ChevronRight size={14} />
                    <span className="text-text-main font-medium">Resultados</span>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <Button variant="secondary" onClick={() => navigate('/dashboard')} className="flex-1 md:flex-none">
                        <ArrowLeft size={16} className="mr-2" /> Voltar
                    </Button>
                    <Button variant="secondary" onClick={() => navigate('/new-calculation', { state: { initialData: input } })} className="flex-1 md:flex-none">
                        <RefreshCw size={16} className="mr-2" /> Recalcular
                    </Button>
                    <Button onClick={handlePrint} className="flex-1 md:flex-none">
                        <Printer size={16} className="mr-2" /> PDF
                    </Button>
                </div>
            </div>

            {/* Title Section */}
            <div className="bg-bg-paper border border-gray-200 rounded-lg p-6 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text-main">{name}</h1>
                    <p className="text-text-muted text-sm mt-1">Cálculo gerado em {new Date(calculation.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center space-x-3">
                    <div className={`px-4 py-2 rounded-lg border text-sm font-semibold flex items-center ${isSafe ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                        {isSafe ? <CheckCircle size={18} className="mr-2" /> : <AlertTriangle size={18} className="mr-2" />}
                        {isSafe ? 'SAPATA SEGURA' : 'REVISAR PARÂMETROS'}
                    </div>
                </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">

                {/* Left Column: Summary & Inputs (4 cols) */}
                <div className="md:col-span-4 space-y-6">
                    <Card>
                        <CardHeader className="bg-gray-50/50">
                            <h3 className="text-sm font-bold uppercase text-text-muted tracking-wider">Dados de Entrada</h3>
                        </CardHeader>
                        <CardContent className="space-y-0 text-sm">
                            <DataRow label="Carga (P)" value={input?.P_ton} unit="ton" highlight />
                            <DataRow label="fck" value={input?.Fck} unit="kgf/cm²" highlight />
                            <DataRow label="SPT" value={input?.SPT} unit="" />
                            <DataRow label="N Solo" value={input?.N_solo} unit="" />
                            <DataRow label="Pilar" value={`${input?.a} x ${input?.b}`} unit="cm" />
                            <DataRow label="hb" value={input?.hb} unit="cm" />
                        </CardContent>
                    </Card>

                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-5">
                        <h4 className="text-blue-900 font-semibold flex items-center mb-3">
                            <Box size={18} className="mr-2" /> Dimensões Finais
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2 bg-white p-3 rounded border border-blue-100 text-center">
                                <div className="text-xs text-blue-500 uppercase font-bold">Lado da Sapata (SS)</div>
                                <div className="text-2xl font-bold text-text-main">{results.SS} <span className="text-sm font-normal text-text-muted">cm</span></div>
                                <div className="text-xs text-text-muted mt-1">(Calc: {results.SS_bruto} cm)</div>
                            </div>
                            <div className="bg-white p-3 rounded border border-blue-100 text-center">
                                <div className="text-xs text-blue-500 uppercase font-bold">Altura (h)</div>
                                <div className="text-xl font-bold text-text-main">{results.h} <span className="text-xs font-normal text-text-muted">cm</span></div>
                            </div>
                            <div className="bg-white p-3 rounded border border-blue-100 text-center">
                                <div className="text-xs text-blue-500 uppercase font-bold">Altura Útil (d)</div>
                                <div className="text-xl font-bold text-text-main">{results.d} <span className="text-xs font-normal text-text-muted">cm</span></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Detailed Results (8 cols) */}
                <div className="md:col-span-8 space-y-6">

                    {/* Verifications */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card className={isPunchingValid ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-red-500'}>
                            <CardHeader className="flex justify-between items-center py-3 bg-white">
                                <h3 className="text-sm font-bold text-text-main flex items-center">
                                    <ShieldCheck size={16} className="mr-2 text-text-muted" /> Cisalhamento (Punção)
                                </h3>
                                <StatusBadge valid={isPunchingValid} />
                            </CardHeader>
                            <CardContent className="pt-2">
                                <DataRow label="Área Crítica (Ap)" value={results.Ap} unit="cm²" />
                                <DataRow label="σ máx" value={results.sigma_max} unit="kgf/cm²" highlight />
                                <DataRow label="σ min (Limite)" value={results.sigma_min} unit="kgf/cm²" />
                            </CardContent>
                        </Card>

                        <Card className={isCompressionValid ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-red-500'}>
                            <CardHeader className="flex justify-between items-center py-3 bg-white">
                                <h3 className="text-sm font-bold text-text-main flex items-center">
                                    <Activity size={16} className="mr-2 text-text-muted" /> Taxa de Compressão
                                </h3>
                                <StatusBadge valid={isCompressionValid} />
                            </CardHeader>
                            <CardContent className="pt-2">
                                <DataRow label="C Limite" value={results.Clim} unit="kgf/cm²" />
                                <DataRow label="Ca (Direção A)" value={results.Ca} unit="kgf/cm²" highlight />
                                <DataRow label="Cb (Direção B)" value={results.Cb} unit="kgf/cm²" highlight />
                            </CardContent>
                        </Card>
                    </div>

                    {/* Moments and Reinforcement */}
                    <Card>
                        <CardHeader className="bg-gray-50/50 flex justify-between">
                            <h3 className="text-sm font-bold uppercase text-text-muted tracking-wider">Detalhamento de Armadura (Ø 10mm)</h3>
                            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">Aço CA-50</span>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <h4 className="text-xs font-bold text-primary mb-3 uppercase border-b border-gray-100 pb-1">Direção A</h4>
                                <DataRow label="Momento (Ma)" value={results.Ma} unit="kgf.cm" />
                                <DataRow label="Área Aço (AsA)" value={results.AsA} unit="cm²" />
                                <div className="mt-4 p-4 bg-gray-50 rounded border border-gray-200 text-center">
                                    <span className="block text-xl font-bold text-text-main">{results.Q1} barras</span>
                                    <span className="text-sm text-text-muted">Espaçamento: {results.spacingA} cm</span>
                                </div>
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-primary mb-3 uppercase border-b border-gray-100 pb-1">Direção B</h4>
                                <DataRow label="Momento (Mb)" value={results.Mb} unit="kgf.cm" />
                                <DataRow label="Área Aço (AsB)" value={results.AsB} unit="cm²" />
                                <div className="mt-4 p-4 bg-gray-50 rounded border border-gray-200 text-center">
                                    <span className="block text-xl font-bold text-text-main">{results.Q2} barras</span>
                                    <span className="text-sm text-text-muted">Espaçamento: {results.spacingB} cm</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="bg-gray-800 text-white p-4 rounded-lg flex justify-between items-center shadow-md">
                        <div className="flex items-center space-x-2">
                            <Layers size={20} className="text-gray-300" />
                            <span className="font-medium">Volume Total de Concreto</span>
                        </div>
                        <div className="text-2xl font-bold">{results.vc} <span className="text-sm font-normal text-gray-400">m³</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResultsPage;
