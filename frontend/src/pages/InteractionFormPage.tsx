import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { createInteraction } from '../api/interactions';
import { getAllPartners } from '../api/partners';
import type { InteractionFormData, Partner } from '../types';
import Navbar from '../components/Navbar';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Loading from '../components/ui/Loading';

const InteractionFormPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const partnerIdParam = searchParams.get('partnerId');

    const [partners, setPartners] = useState<Partner[]>([]);
    const [formData, setFormData] = useState<InteractionFormData>({
        partnerId: partnerIdParam ? parseInt(partnerIdParam) : 0,
        interactionDate: new Date().toISOString().slice(0, 16),
        type: '約會',
        stage: '',
        situation: '',
        personalFeeling: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingPartners, setIsLoadingPartners] = useState(true);
    const [error, setError] = useState('');
    const [createdInteractionId, setCreatedInteractionId] = useState<number | null>(null);

    useEffect(() => {
        const fetchPartners = async () => {
            try {
                const data = await getAllPartners();
                setPartners(data.filter((p) => p.isActive));

                // 如果沒有 URL 參數且有對象，預設選第一個
                if (!partnerIdParam && data.length > 0) {
                    setFormData((prev) => ({ ...prev, partnerId: data[0].id }));
                }
            } catch (err: any) {
                setError(err.message || '取得對象列表失敗');
            } finally {
                setIsLoadingPartners(false);
            }
        };

        fetchPartners();
    }, [partnerIdParam]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: name === 'partnerId' ? parseInt(value) : value,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const interaction = await createInteraction(formData);
            setCreatedInteractionId(interaction.id);
        } catch (err: any) {
            setError(err.message || '新增互動記錄失敗');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoadingPartners) {
        return <Loading />;
    }

    // 互動記錄已成功建立，詢問是否填寫問卷
    if (createdInteractionId) {
        return (
            <div className="min-h-screen bg-background">
                <Navbar />

                <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <Card className="text-center">
                        <div className="text-6xl mb-4">✅</div>
                        <h2 className="text-2xl font-bold text-textPrimary mb-4">
                            互動記錄已建立
                        </h2>
                        <p className="text-textSecondary mb-6">
                            您想要立即填寫「三維度情感分析問卷」嗎？
                        </p>
                        <div className="flex gap-3 justify-center">
                            <Button
                                onClick={() => navigate(`/surveys/new?interactionId=${createdInteractionId}`)}
                                variant="primary"
                            >
                                立即填寫問卷
                            </Button>
                            <Button onClick={() => navigate('/dashboard')} variant="ghost">
                                稍後再填
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>
        );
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
                        新增互動記錄
                    </h1>

                    {error && (
                        <div className="bg-error/10 border border-error text-error px-4 py-3 rounded-lg mb-6">
                            {error}
                        </div>
                    )}

                    {partners.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-textSecondary mb-4">尚無互動中的對象</p>
                            <Button onClick={() => navigate('/partners/new')} variant="primary">
                                新增對象
                            </Button>
                        </div>
                    ) : (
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
                                    disabled={!!partnerIdParam}
                                    className={`w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 ${partnerIdParam ? 'bg-gray-100 cursor-not-allowed' : ''
                                        }`}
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
                                    {isLoading ? '建立中...' : '建立互動記錄'}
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
                    )}
                </Card>
            </div>
        </div>
    );
};

export default InteractionFormPage;
