import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import Input from '../components/Input';
import Card, { CardContent, CardHeader } from '../components/Card';

const Login: React.FC<{ setAuthError: (error: string | null) => void }> = ({ setAuthError }) => {
    const { signIn } = useAuth();
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setAuthError(null);
        const { error } = await signIn(email, password);
        if (error) setAuthError(error.message);
        setLoading(false);
    };

    return (
        <form onSubmit={handleLogin} className="space-y-6">
            <Input id="email-login" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            <Input id="password-login" label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
            <Button type="submit" isLoading={loading} className="w-full">
                Login
            </Button>
        </form>
    );
};

const Register: React.FC<{ setAuthError: (error: string | null) => void, setSuccessMessage: (msg: string | null) => void }> = ({ setAuthError, setSuccessMessage }) => {
    const { signUp } = useAuth();
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setAuthError(null);
        setSuccessMessage(null);
        const { error } = await signUp(email, password);
        if (error) {
            setAuthError(error.message);
        }
        // Em um login bem-sucedido, o roteador redirecionará o usuário.
        setLoading(false);
    };

    return (
        <form onSubmit={handleRegister} className="space-y-6">
            <Input id="email-register" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            <Input id="password-register" label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password"/>
            <Button type="submit" isLoading={loading} className="w-full">
                Register
            </Button>
        </form>
    );
};


const AuthPage: React.FC = () => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [authError, setAuthError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const toggleView = () => {
        setIsLoginView(!isLoginView);
        setAuthError(null);
        setSuccessMessage(null);
    };

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-4">
            <div className="flex items-center mb-8">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-brand-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7.C14.05 5.02 16 7.464 16 10c0-2 .5-5 3.014-7 .046.04.092.082.137.125a8.001 8.001 0 01-1.494 15.532z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 10h.01M15 10h.01M9 14h.01M15 14h.01M6 18h12v2H6z" />
                </svg>
                <h1 className="ml-4 text-4xl font-bold text-slate-800 tracking-tight">SapataCalc Pro</h1>
            </div>
            <Card className="w-full max-w-md">
                <CardHeader>
                    <h2 className="text-2xl font-bold text-center text-slate-900">{isLoginView ? 'Login' : 'Register'}</h2>
                </CardHeader>
                <CardContent>
                    {authError && <p className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">{authError}</p>}
                    {successMessage && <p className="mb-4 p-3 bg-green-100 text-green-700 rounded-md text-sm">{successMessage}</p>}
                    {isLoginView ? <Login setAuthError={setAuthError} /> : <Register setAuthError={setAuthError} setSuccessMessage={setSuccessMessage} />}
                </CardContent>
            </Card>
            <p className="mt-6 text-center text-slate-600">
                {isLoginView ? "Não tem uma conta?" : "Já tem uma conta?"}
                <button onClick={toggleView} className="ml-2 font-semibold text-brand-blue-600 hover:text-brand-blue-500">
                    {isLoginView ? 'Registre-se aqui' : 'Faça login aqui'}
                </button>
            </p>
        </div>
    );
};

export default AuthPage;