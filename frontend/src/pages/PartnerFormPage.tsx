import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createPartner, updatePartner, getPartnerById } from '../api/partners';
import type { PartnerFormData } from '../types';
import Navbar from '../components/Navbar';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Loading from '../components/ui/Loading';

const PartnerFormPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const isEdit = !!id;

    const [formData, setFormData] = useState<PartnerFormData>({
        nickname: '',
        meetingChannel: '',
        occupation: '',
        birthday: '',
        commonTopics: '',
        isActive: true,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(isEdit);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isEdit && id) {
            const fetchPartner = async () => {
                try {
                    const partner = await getPartnerById(parseInt(id));
                    setFormData({
                        nickname: partner.nickname,
                        meetingChannel: partner.meetingChannel,
                        occupation: partner.occupation || '',
                        birthday: partner.birthday ? new Date(partner.birthday).toISOString().split('T')[0] : '',
                        commonTopics: partner.commonTopics || '',
                        isActive: partner.isActive,
                    });
                } catch (err: any) {
                    setError(err.message || '取得對象資料失敗');
                } finally {
                    setIsLoadingData(false);
                }
            };

            fetchPartner();
        }
    }, [id, isEdit]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            if (isEdit && id) {
                await updatePartner(parseInt(id), formData);
            } else {
                await createPartner(formData);
            }
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.message || `${isEdit ? '更新' : '新增'}對象失敗`);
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
                        {isEdit ? '編輯對象' : '新增對象'}
                    </h1>

                    {error && (
                        <div className="bg-error/10 border border-error text-error px-4 py-3 rounded-lg mb-6">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                            label="代號/暱稱"
                            name="nickname"
                            value={formData.nickname}
                            onChange={handleChange}
                            placeholder="例如：籃球男、咖啡男"
                            required
                        />

                        <div className="mb-4">
                            <label htmlFor="meetingChannel" className="block text-sm font-medium text-textPrimary mb-2">
                                認識管道 <span className="text-error">*</span>
                            </label>
                            <select
                                id="meetingChannel"
                                name="meetingChannel"
                                value={formData.meetingChannel}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                            >
                                <option value="">請選擇認識管道</option>
                                <option value="交友軟體">交友軟體</option>
                                <option value="朋友介紹">朋友介紹</option>
                                <option value="學校">學校</option>
                                <option value="職場">職場</option>
                                <option value="社團活動">社團活動</option>
                                <option value="健身房">健身房</option>
                                <option value="咖啡廳">咖啡廳</option>
                                <option value="其他">其他</option>
                            </select>
                        </div>

                        <Input
                            label="職業"
                            name="occupation"
                            value={formData.occupation}
                            onChange={handleChange}
                            placeholder="例如：軟體工程師、設計師"
                        />

                        <Input
                            label="生日"
                            type="date"
                            name="birthday"
                            value={formData.birthday}
                            onChange={handleChange}
                        />

                        <Input
                            label="共同話題"
                            name="commonTopics"
                            value={formData.commonTopics}
                            onChange={handleChange}
                            placeholder="例如：運動, 電影, 旅行"
                        />

                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="isActive"
                                name="isActive"
                                checked={formData.isActive}
                                onChange={handleChange}
                                className="w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary"
                            />
                            <label htmlFor="isActive" className="text-textPrimary font-medium">
                                目前仍在互動中
                            </label>
                        </div>

                        <div className="flex gap-3 pt-4">
                            <Button type="submit" variant="primary" fullWidth disabled={isLoading}>
                                {isLoading ? '儲存中...' : isEdit ? '更新對象' : '新增對象'}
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

export default PartnerFormPage;
