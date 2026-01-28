import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        username: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError(''); // 清除錯誤訊息
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            await login(formData.username, formData.password);
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.message || '登入失敗，請檢查使用者名稱和密碼');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10 px-4">
            <div className="w-full max-w-md">
                <div className="bg-surface rounded-2xl shadow-2xl p-8 animate-fade-in">
                    {/* Logo */}
                    <div className="text-center mb-8">
                        <h1 className="text-4xl font-bold text-primary mb-2">
                            MeBeforeWe
                        </h1>
                        <p className="text-textSecondary">
                            AI 輔助敏捷交友服務
                        </p>
                    </div>

                    {/* 登入表單 */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                            label="使用者名稱"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="請輸入使用者名稱"
                            required
                        />

                        <Input
                            label="密碼"
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="請輸入密碼"
                            required
                        />

                        {error && (
                            <div className="bg-error/10 border border-error text-error px-4 py-3 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            variant="primary"
                            fullWidth
                            disabled={isLoading}
                        >
                            {isLoading ? '登入中...' : '登入'}
                        </Button>
                    </form>

                    {/* 測試帳號提示 */}
                    <div className="mt-6 p-4 bg-info/10 border border-info rounded-lg">
                        <p className="text-sm text-info font-medium mb-1">測試帳號</p>
                        <p className="text-sm text-textSecondary">
                            使用者名稱：<code className="bg-white px-2 py-1 rounded">test</code>
                        </p>
                        <p className="text-sm text-textSecondary">
                            密碼：<code className="bg-white px-2 py-1 rounded">test</code>
                        </p>
                    </div>

                    {/* Footer */}
                    <p className="text-center text-textSecondary text-sm mt-8">
                        © 2026 MeBeforeWe | Phase 1 MVP
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
