import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getInteractionById, updateInteraction } from '../api/interactions';
import { getAllPartners } from '../api/partners';
import type { InteractionFormData, Partner } from '../types';
import Navbar from '../components/Navbar';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Loading from '../components/ui/Loading';

const InteractionEditPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [partners, setPartners] = useState<Partner[]>([]);
    const [formData, setFormData] = useState<InteractionFormData>({
        partnerId: 0,
        interactionDate: '',
        type: '約會',
        stage: '',
        situation: '',
        personalFeeling: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;

            try {
                const [interactionData, partnersData] = await Promise.all([
                    getInteractionById(parseInt(id)),
                    getAllPartners(),
                ]);

                setPartners(partnersData);
                setFormData({
                    partnerId: interactionData.partnerId,
                    interactionDate: new Date(interactionData.interactionDate).toISOString().slice(0, 16),
                    type: interactionData.type,
                    stage: interactionData.stage || '',
                    situation: interactionData.situation || '',
                    personalFeeling: interactionData.personalFeeling || '',
                });
            } catch (err: any) {
                setError(err.message || '取得互動記錄失敗');
            } finally {
                setIsLoadingData(false);
            }
        };

        fetchData();
    }, [id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: name === 'partnerId' ? parseInt(value) : value,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;

        setIsLoading(true);
        setError('');

        try {
            await updateInteraction(parseInt(id), formData);
            navigate(`/interactions/${id}`);
        } catch (err: any) {
            setError(err.message || '更新互動記錄失敗');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoadingData) {
        return <Loading />;
    }

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <button
                    onClick={() => navigate(-1)}
                    className="text-primary hover:underline mb-4 flex items-center gap-2"
                >
                    ← 返回
                </button>

                <Card>
                    <h1 className="text-3xl font-bold text-textPrimary mb-6">
                        編輯互動記錄
                    </h1>

                    {error && (
                        <div className="bg-error/10 border border-error text-error px-4 py-3 rounded-lg mb-6">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="mb-4">
                            <label htmlFor="partnerId" className="block text-sm font-medium text-textPrimary mb-2">
                                選擇對象 <span className="text-error">*</span>
                            </label>
                            <select
                                id="partnerId"
                                name="partnerId"
                                value={formData.partnerId}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                            >
                                <option value="">請選擇對象</option>
                                {partners.map((partner) => (
                                    <option key={partner.id} value={partner.id}>
                                        {partner.nickname} - {partner.meetingChannel}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <Input
                            label="互動日期時間"
                            type="datetime-local"
                            name="interactionDate"
                            value={formData.interactionDate}
                            onChange={handleChange}
                            required
                        />

                        <div className="mb-4">
                            <label htmlFor="type" className="block text-sm font-medium text-textPrimary mb-2">
                                互動類型 <span className="text-error">*</span>
                            </label>
                            <select
                                id="type"
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                            >
                                <option value="約會">約會</option>
                                <option value="通話">通話</option>
                                <option value="訊息">訊息</option>
                                <option value="其他">其他</option>
                            </select>
                        </div>

                        <div className="mb-4">
                            <label htmlFor="stage" className="block text-sm font-medium text-textPrimary mb-2">
                                互動階段 <span className="text-error">*</span>
                            </label>
                            <select
                                id="stage"
                                name="stage"
                                value={formData.stage}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                            >
                                <option value="">請選擇階段</option>
                                <option value="剛認識">剛認識</option>
                                <option value="試探期">試探期</option>
                                <option value="曖昧期">曖昧期</option>
                                <option value="戀人未滿">戀人未滿</option>
                                <option value="交往中">交往中</option>
                            </select>
                        </div>

                        <div className="mb-4">
                            <label htmlFor="situation" className="block text-sm font-medium text-textPrimary mb-2">
                                情境說明
                            </label>
                            <textarea
                                id="situation"
                                name="situation"
                                value={formData.situation}
                                onChange={handleChange}
                                placeholder="描述這次互動的地點、活動或情境"
                                rows={3}
                                className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                            />
                        </div>

                        <div className="mb-4">
                            <label htmlFor="personalFeeling" className="block text-sm font-medium text-textPrimary mb-2">
                                個人感受
                            </label>
                            <textarea
                                id="personalFeeling"
                                name="personalFeeling"
                                value={formData.personalFeeling}
                                onChange={handleChange}
                                placeholder="記錄您對這次互動的感受和想法"
                                rows={4}
                                className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                            />
                        </div>

                        <div className="flex gap-3 pt-4">
                            <Button type="submit" variant="primary" fullWidth disabled={isLoading}>
                                {isLoading ? '更新中...' : '更新互動記錄'}
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => navigate(-1)}
                                disabled={isLoading}
                            >
                                取消
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
};

export default InteractionEditPage;
