
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import Input from '../components/Input';
import Card, { CardContent, CardHeader } from '../components/Card';
import { Calculator } from 'lucide-react';

const AuthPage: React.FC = () => {
    const { signIn, signUp } = useAuth();
    const [isLoginView, setIsLoginView] = useState(true);
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(null);

        const action = isLoginView ? signIn : signUp;
        const { error: authError } = await action(email, password);

        if (authError) {
            setError(authError.message);
        } else if (!isLoginView) {
            setSuccess('Conta criada com sucesso! Faça login.');
            setIsLoginView(true);
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-bg flex flex-col justify-center items-center p-4">
            <div className="mb-8 text-center">
                <div className="bg-primary text-white p-3 rounded-xl inline-flex mb-4 shadow-lg shadow-primary/30">
                    <Calculator size={32} />
                </div>
                <h1 className="text-3xl font-bold text-text-main tracking-tight">Sapata<span className="text-primary">Calc</span> Pro</h1>
                <p className="text-text-muted mt-2">Ferramenta Profissional para Engenharia</p>
            </div>

            <Card className="w-full max-w-md shadow-lg border-0">
                <CardHeader className="text-center bg-white border-b-0 pb-0 pt-8">
                    <h2 className="text-xl font-bold text-text-main">{isLoginView ? 'Acesse sua conta' : 'Crie sua conta'}</h2>
                    <p className="text-sm text-text-muted mt-1">{isLoginView ? 'Entre com suas credenciais' : 'Preencha os dados abaixo'}</p>
                </CardHeader>
                <CardContent className="pt-6 pb-8 px-8">
                    {error && <div className="mb-4 p-3 bg-red-50 text-red-600 rounded text-sm border border-red-100">{error}</div>}
                    {success && <div className="mb-4 p-3 bg-green-50 text-green-600 rounded text-sm border border-green-100">{success}</div>}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <Input
                            label="Email Corporativo"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="bg-gray-50 border-gray-200 focus:bg-white"
                            placeholder="eng@empresa.com"
                        />
                        <Input
                            label="Senha"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="bg-gray-50 border-gray-200 focus:bg-white"
                            placeholder="••••••••"
                        />
                        <Button type="submit" isLoading={loading} className="w-full py-2.5 shadow-md">
                            {isLoginView ? 'Entrar' : 'Registrar'}
                        </Button>
                    </form>
                </CardContent>
                <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 text-center rounded-b-lg">
                    <button
                        onClick={() => { setIsLoginView(!isLoginView); setError(null); }}
                        className="text-sm text-text-muted hover:text-primary transition-colors font-medium"
                    >
                        {isLoginView ? 'Não tem uma conta? Registre-se' : 'Já possui conta? Faça login'}
                    </button>
                </div>
            </Card>

            <p className="mt-8 text-xs text-text-muted">&copy; {new Date().getFullYear()} SapataCalc Pro. Todos os direitos reservados.</p>
        </div>
    );
};

export default AuthPage;
