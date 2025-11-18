
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabaseClient';
import type { CalculationInput, CalculationResult } from '../types';
import Button from '../components/Button';
import Input from '../components/Input';
import Card, { CardContent, CardHeader, CardFooter } from '../components/Card';

const NewCalculationPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [input, setInput] = useState<CalculationInput>({
        name: `Cálculo ${new Date().toLocaleDateString()}`,
        axialLoad: 1000,
        momentX: 50,
        momentY: 30,
        soilPressure: 200,
        concreteStrength: 25,
        steelStrength: 500,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setInput(prev => ({ ...prev, [name]: valueAsNumber(value) }));
    };
    
    const valueAsNumber = (value: string) => value === '' ? '' : Number(value);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            setError("User not authenticated.");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // MOCK CALCULATION LOGIC
            const mockResults: CalculationResult = {
                footingBaseX: Math.round(Math.sqrt(input.axialLoad / input.soilPressure) * 1.1 * 100) / 100,
                footingBaseY: Math.round(Math.sqrt(input.axialLoad / input.soilPressure) * 0.9 * 100) / 100,
                footingHeight: Math.round(input.axialLoad / 1000 * 100) / 100,
                steelAreaX: Math.round(input.momentX * 1.5 * 100) / 100,
                steelAreaY: Math.round(input.momentY * 1.5 * 100) / 100,
                maxSoilPressure: input.soilPressure * 0.95,
                punchingCheck: 'OK',
            };

            const { data, error } = await supabase
                .from('calculations')
                .insert({
                    user_id: user.id,
                    name: input.name,
                    input_data: input as any, // Cast to any to satisfy Supabase type
                    results_data: mockResults as any,
                })
                .select()
                .single();

            if (error) throw error;

            navigate(`/results/${data.id}`);

        } catch (err: any) {
            setError("Failed to save calculation. Please try again.");
            console.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-slate-800">Novo Cálculo de Sapata</h1>
                <p className="mt-1 text-slate-600">Insira os dados para o dimensionamento.</p>
            </div>
            <form onSubmit={handleSubmit}>
                <Card>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                             <Input 
                                label="Nome do Cálculo" 
                                name="name" 
                                value={input.name} 
                                onChange={handleChange} 
                                required 
                            />
                        </div>
                        <Input 
                            label="Carga Axial (P) [kN]" 
                            name="axialLoad" type="number" 
                            value={input.axialLoad} 
                            onChange={handleChange} 
                            required 
                        />
                        <Input 
                            label="Tensão Admissível do Solo (σadm) [kPa]" 
                            name="soilPressure" 
                            type="number" 
                            value={input.soilPressure} 
                            onChange={handleChange} 
                            required 
                        />
                        <Input 
                            label="Momento (Mx) [kNm]" 
                            name="momentX" 
                            type="number" 
                            value={input.momentX} 
                            onChange={handleChange} 
                            required 
                        />
                         <Input 
                            label="Momento (My) [kNm]" 
                            name="momentY" 
                            type="number" 
                            value={input.momentY} 
                            onChange={handleChange} 
                            required 
                        />
                        <Input 
                            label="Resistência do Concreto (fck) [MPa]" 
                            name="concreteStrength" 
                            type="number" 
                            value={input.concreteStrength} 
                            onChange={handleChange} 
                            required 
                        />
                        <Input 
                            label="Resistência do Aço (fyk) [MPa]" 
                            name="steelStrength" 
                            type="number" 
                            value={input.steelStrength} 
                            onChange={handleChange} 
                            required 
                        />
                    </CardContent>
                    <CardFooter className="flex justify-between items-center">
                        <div>
                         {error && <p className="text-sm text-red-600">{error}</p>}
                        </div>
                        <div className="flex gap-4">
                           <Button type="button" variant="secondary" onClick={() => navigate('/dashboard')}>Cancelar</Button>
                           <Button type="submit" isLoading={loading}>Calcular e Salvar</Button>
                        </div>
                    </CardFooter>
                </Card>
            </form>
        </div>
    );
};

export default NewCalculationPage;
