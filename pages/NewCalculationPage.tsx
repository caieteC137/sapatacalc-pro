
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabaseClient';
import { calculateSapata } from '../services/calculationService';
import type { CalculationInput, CalculationPayload } from '../types';
import Button from '../components/Button';
import Input from '../components/Input';
import Card, { CardContent, CardHeader } from '../components/Card';
import { ChevronRight, ClipboardList, Pickaxe, Hammer, Component, Scaling, Calculator } from 'lucide-react';

const NewCalculationPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Check if we are recalculating
    const initialData = (location.state as { initialData?: CalculationInput })?.initialData;

    // Initialize state with new strict structure
    const [input, setInput] = useState<CalculationInput>(initialData || {
        projectName: '',
        P_ton: 0,
        cobrimento_e: 3,
        tipo_solo: 'Arenoso',
        SPT: 0,
        N_solo: 4,
        Fck: 250,
        a: 20,
        b: 20,
        hb: 0
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const numberFields = ['P_ton', 'cobrimento_e', 'SPT', 'N_solo', 'Fck', 'a', 'b', 'hb'];

        if (numberFields.includes(name)) {
            setInput(prev => ({ ...prev, [name]: value === '' ? '' : Number(value) }));
        } else {
            setInput(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setLoading(true);
        setError(null);

        // Validation of required fields
        if (!input.projectName || !input.P_ton || !input.SPT || !input.Fck || !input.hb) {
            setError("Por favor, preencha todos os campos obrigatórios.");
            setLoading(false);
            return;
        }

        try {
            // Construct the strictly typed payload for the "backend"
            const payload: CalculationPayload = {
                P_ton: input.P_ton,
                cobrimento_e: input.cobrimento_e,
                tipo_solo: input.tipo_solo,
                SPT: input.SPT,
                Fck: input.Fck,
                a: input.a,
                b: input.b,
                hb: input.hb,
                N_solo: input.N_solo
            };

            // Call calculation service (simulating backend)
            const results = calculateSapata(payload);

            // Save to database
            const { data, error } = await supabase
                .from('calculations')
                .insert({
                    user_id: user.id,
                    name: input.projectName,
                    input_data: input as any,
                    results_data: results as any,
                })
                .select()
                .single();

            if (error) throw error;
            navigate(`/results/${data.id}`);
        } catch (err: any) {
            setError(err.message || "Erro ao processar cálculo. Verifique os dados.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center space-x-2 text-sm text-text-muted mb-4">
                <span className="cursor-pointer hover:text-primary" onClick={() => navigate('/dashboard')}>Dashboard</span>
                <ChevronRight size={14} />
                <span className="text-text-main font-medium">{initialData ? 'Recalcular' : 'Novo Cálculo'}</span>
            </div>

            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-text-main">Dados de Entrada da Sapata</h1>
                    <p className="text-text-muted text-sm mt-1">Preencha os parâmetros para dimensionamento estrutural.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* 1. Dados Gerais */}
                <Card>
                    <CardHeader className="flex items-center space-x-2 bg-gray-50/50">
                        <ClipboardList className="text-primary" size={20} />
                        <h2 className="text-base font-bold text-text-main uppercase tracking-wide">1. Dados Gerais</h2>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input
                            label="Nome do Projeto *"
                            name="projectName"
                            value={input.projectName}
                            onChange={handleChange}
                            required
                            placeholder="Identificação do projeto"
                        />
                        <Input
                            label="Carga P (Toneladas) *"
                            name="P_ton"
                            type="number"
                            value={input.P_ton}
                            onChange={handleChange}
                            required
                            min="0.1"
                            step="0.1"
                            placeholder="Ex: 15.5"
                        />
                    </CardContent>
                </Card>

                {/* 2. Solo */}
                <Card>
                    <CardHeader className="flex items-center space-x-2 bg-gray-50/50">
                        <Pickaxe className="text-primary" size={20} />
                        <h2 className="text-base font-bold text-text-main uppercase tracking-wide">2. Parâmetros de Solo</h2>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-1.5">Tipo de Solo *</label>
                            <select
                                name="tipo_solo"
                                value={input.tipo_solo}
                                onChange={handleChange}
                                className="block w-full px-3 py-2 bg-white text-slate-900 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary sm:text-sm"
                            >
                                <option value="Arenoso">Arenoso</option>
                                <option value="Argiloso">Argiloso</option>
                            </select>
                        </div>
                        <Input
                            label="Valor SPT *"
                            name="SPT"
                            type="number"
                            value={input.SPT}
                            onChange={handleChange}
                            required
                            min="1"
                            placeholder="N golpes"
                        />
                        <Input
                            label="N do Solo (Divisor) *"
                            name="N_solo"
                            type="number"
                            value={input.N_solo}
                            onChange={handleChange}
                            required
                            min="1"
                            placeholder="Ex: 5"
                        />
                    </CardContent>
                </Card>

                {/* 3. Concreto */}
                <Card>
                    <CardHeader className="flex items-center space-x-2 bg-gray-50/50">
                        <Hammer className="text-primary" size={20} />
                        <h2 className="text-base font-bold text-text-main uppercase tracking-wide">3. Concreto</h2>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input
                            label="Fck (kgf/cm²) *"
                            name="Fck"
                            type="number"
                            value={input.Fck}
                            onChange={handleChange}
                            required
                            min="150"
                            placeholder="Ex: 250"
                        />
                        <Input
                            label="Cobrimento e (cm) *"
                            name="cobrimento_e"
                            type="number"
                            value={input.cobrimento_e}
                            onChange={handleChange}
                            required
                            min="1"
                            placeholder="Ex: 3"
                        />
                    </CardContent>
                </Card>

                {/* 4. Pilar */}
                <Card>
                    <CardHeader className="flex items-center space-x-2 bg-gray-50/50">
                        <Component className="text-primary" size={20} />
                        <h2 className="text-base font-bold text-text-main uppercase tracking-wide">4. Geometria do Pilar</h2>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input
                            label="Dimensão a (cm) *"
                            name="a"
                            type="number"
                            value={input.a}
                            onChange={handleChange}
                            required
                            min="10"
                            placeholder="Ex: 20"
                        />
                        <Input
                            label="Dimensão b (cm) *"
                            name="b"
                            type="number"
                            value={input.b}
                            onChange={handleChange}
                            required
                            min="10"
                            placeholder="Ex: 30"
                        />
                    </CardContent>
                </Card>

                {/* 5. Geometria Complementar */}
                <Card>
                    <CardHeader className="flex items-center space-x-2 bg-gray-50/50">
                        <Scaling className="text-primary" size={20} />
                        <h2 className="text-base font-bold text-text-main uppercase tracking-wide">5. Geometria Complementar</h2>
                    </CardHeader>
                    <CardContent>
                        <div className="max-w-md">
                            <Input
                                label="Altura do bloco inferior hb (cm) *"
                                name="hb"
                                type="number"
                                value={input.hb}
                                onChange={handleChange}
                                required
                                min="15"
                                placeholder="Ex: 25"
                            />
                        </div>
                    </CardContent>
                </Card>

                <div className="flex justify-end items-center gap-4 pt-4 border-t border-gray-200">
                    {error && <span className="text-sm text-red-600 font-medium bg-red-50 px-3 py-1 rounded border border-red-100">{error}</span>}

                    <Button type="button" variant="secondary" onClick={() => navigate('/dashboard')}>
                        Cancelar
                    </Button>

                    <Button type="submit" isLoading={loading} size="lg" className="px-8 shadow-md">
                        <Calculator size={18} className="mr-2" />
                        Calcular Sapata
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default NewCalculationPage;
