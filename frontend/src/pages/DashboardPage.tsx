import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllPartners } from '../api/partners';
import type { Partner } from '../types';
import Navbar from '../components/Navbar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loading from '../components/ui/Loading';

const DashboardPage: React.FC = () => {
    const navigate = useNavigate();
    const [partners, setPartners] = useState<Partner[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchPartners = async () => {
            try {
                const data = await getAllPartners();
                setPartners(data);
            } catch (err: any) {
                setError(err.message || '取得對象列表失敗');
            } finally {
                setIsLoading(false);
            }
        };

        fetchPartners();
    }, []);

    if (isLoading) {
        return <Loading />;
    }

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-textPrimary">我的對象</h1>
                        <p className="text-textSecondary mt-1">
                            管理您的潛在對象和互動記錄
                        </p>
                    </div>
                    <Button onClick={() => navigate('/partners/new')} variant="primary">
                        + 新增對象
                    </Button>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-error/10 border border-error text-error px-4 py-3 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                {/* Partners Grid */}
                {partners.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="text-6xl mb-4">👤</div>
                        <h3 className="text-xl font-semibold text-textPrimary mb-2">
                            尚未新增任何對象
                        </h3>
                        <p className="text-textSecondary mb-6">
                            開始您的交友旅程，新增第一個潛在對象吧！
                        </p>
                        <Button onClick={() => navigate('/partners/new')} variant="primary">
                            新增第一個對象
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {partners.map((partner) => (
                            <Card
                                key={partner.id}
                                hover
                                onClick={() => navigate(`/partners/${partner.id}`)}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="text-xl font-bold text-textPrimary">
                                            {partner.nickname}
                                        </h3>
                                        <p className="text-sm text-textSecondary">
                                            {partner.occupation || '未填寫職業'}
                                        </p>
                                    </div>
                                    <span
                                        className={`px-3 py-1 rounded-full text-xs font-medium ${partner.isActive
                                                ? 'bg-success/20 text-success'
                                                : 'bg-gray-200 text-gray-600'
                                            }`}
                                    >
                                        {partner.isActive ? '互動中' : '已結束'}
                                    </span>
                                </div>

                                <div className="space-y-2 mb-4">
                                    <div className="flex items-center text-sm">
                                        <span className="text-textSecondary">認識管道：</span>
                                        <span className="ml-2 text-textPrimary font-medium">
                                            {partner.meetingChannel}
                                        </span>
                                    </div>
                                    <div className="flex items-center text-sm">
                                        <span className="text-textSecondary">互動次數：</span>
                                        <span className="ml-2 text-textPrimary font-medium">
                                            {partner.interactionCount || 0} 次
                                        </span>
                                    </div>
                                </div>

                                {/* 平均評分 */}
                                {partner.avgScore && partner.interactionCount! > 0 && (
                                    <div className="grid grid-cols-3 gap-2 pt-4 border-t border-border">
                                        <div className="text-center">
                                            <div className="text-xs text-textSecondary mb-1">體驗</div>
                                            <div className="text-lg font-bold text-primary">
                                                {partner.avgScore.blockA.toFixed(1)}
                                            </div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-xs text-textSecondary mb-1">價值</div>
                                            <div className="text-lg font-bold text-secondary">
                                                {partner.avgScore.blockB.toFixed(1)}
                                            </div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-xs text-textSecondary mb-1">自我</div>
                                            <div className="text-lg font-bold text-info">
                                                {partner.avgScore.blockC.toFixed(1)}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardPage;
