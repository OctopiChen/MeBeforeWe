import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { getPartnerById, deletePartner } from '../api/partners';
import { getInteractionsByPartnerId, createInteraction, deleteInteraction } from '../api/interactions';
import { createSurvey } from '../api/surveys';
import type { Partner, Interaction, InteractionFormData, SurveyFormData } from '../types';
import Navbar from '../components/Navbar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loading from '../components/ui/Loading';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';


const PartnerDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [partner, setPartner] = useState<Partner | null>(null);
    const [interactions, setInteractions] = useState<Interaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState<InteractionFormData>({
        partnerId: 0,
        interactionDate: new Date().toISOString().slice(0, 16),
        type: '約會',
        stage: '',
        situation: '',
        personalFeeling: '',
    });

    // 問卷分數
    const [scores, setScores] = useState({
        blockX: {
            q1: 0, // 對待服務人員的態度
            q2: 0, // 情緒爆發
            q3: 0, // 邊界感
            q4: 0, // 過去關係
            q5: 0, // 操縱控制
            q6: 0, // 過度完美
            q7: 0, // 人生觀衝突
        },
        blockA: {
            q1: 5, // 情緒流暢度
            q2: 5, // 身體反應
            q3: 5, // 幽默感匹配
            q4: 5, // 好奇心回饋
        },
        blockB: 5, // Keep blockB and blockC as they were, as the diff only specified changes for blockX and blockA structure.
        blockC: 5,
    });

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;

            try {
                const [partnerData, interactionsData] = await Promise.all([
                    getPartnerById(parseInt(id)),
                    getInteractionsByPartnerId(parseInt(id)),
                ]);

                setPartner(partnerData);
                setInteractions(interactionsData);

                // 設定表單的 partnerId
                setFormData(prev => ({ ...prev, partnerId: parseInt(id) }));
            } catch (err: any) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const handleDelete = async () => {
        if (!partner || !confirm(`確定要刪除「${partner.nickname}」嗎？`)) {
            return;
        }

        try {
            await deletePartner(partner.id);
            navigate('/dashboard');
        } catch (err: any) {
            alert(err.message || '刪除失敗');
        }
    };

    const handleDeleteInteraction = async (interactionId: number) => {
        if (!confirm('確定要刪除這筆互動記錄嗎？')) {
            return;
        }

        try {
            await deleteInteraction(interactionId);
            setInteractions(interactions.filter(i => i.id !== interactionId));
        } catch (err: any) {
            alert(err.message || '刪除失敗');
        }
    };

    const handleOpenAddModal = () => {
        // 重置表單和問卷分數
        setFormData({
            partnerId: parseInt(id || '0'),
            interactionDate: new Date().toISOString().slice(0, 16),
            type: '約會',
            stage: '',
            situation: '',
            personalFeeling: '',
        });
        setScores({
            blockX: {
                q1: 0, q2: 0, q3: 0, q4: 0, q5: 0, q6: 0, q7: 0,
            },
            blockA: {
                q1: 5, q2: 5, q3: 5, q4: 5,
            },
            blockB: 5,
            blockC: 5,
        });
        setShowAddModal(true);
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleScoreChange = (block: 'X' | 'A' | 'B' | 'C', question: string | null, value: number) => {
        if (block === 'X' || block === 'A') {
            if (question) {
                setScores(prevScores => ({
                    ...prevScores,
                    [`block${block} `]: {
                        ...(prevScores[`block${block} ` as 'blockX' | 'blockA'] as Record<string, number>),
                        [question]: value,
                    },
                }));
            }
        } else {
            setScores(prevScores => ({
                ...prevScores,
                [`block${block} `]: value,
            }));
        }
    };

    const getBlockXAverage = () => {
        const values = Object.values(scores.blockX);
        return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
    };

    const getBlockAAverage = () => {
        const values = Object.values(scores.blockA);
        return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
    };

    const getRecommendation = () => {
        const blockXAvg = parseFloat(getBlockXAverage());
        const blockAAvg = parseFloat(getBlockAAverage());

        if (blockXAvg >= 5) return '建議終止';
        if (blockAAvg < 5) return '建議重新考慮';
        if (blockAAvg >= 7) return '繼續/增加投入';
        return '持續改善';
    };

    const handleSubmitAll = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // 1. 創建互動記錄
            const newInteraction = await createInteraction(formData);

            // 2. 創建問卷
            const surveyData: SurveyFormData = {
                interactionId: newInteraction.id,
                blockX_score: scores.blockX,
                blockA_score: scores.blockA,
                blockB_score: scores.blockB,
                blockC_score: scores.blockC,
                blockX_details: { note: '紅旗檢查' },
                blockA_details: { note: '體驗與生理回饋' },
                blockB_details: { note: '價值與潛力分析' },
                blockC_details: { note: '自我交付與持續改善' },
            };

            await createSurvey(surveyData);

            // 3. 重新載入互動列表
            const updatedInteractions = await getInteractionsByPartnerId(parseInt(id || '0'));
            setInteractions(updatedInteractions);

            setShowAddModal(false);
            alert('互動記錄和問卷已成功建立！');
        } catch (err: any) {
            alert(err.message || '建立失敗');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return <Loading />;
    }

    if (!partner) {
        return (
            <div className="min-h-screen bg-background">
                <Navbar />
                <div className="text-center py-16 text-textSecondary">找不到對象資料</div>
            </div>
        );
    }

    const avgScore =
        interactions.length > 0
            ? (
                interactions.reduce((sum, i) => {
                    if (!i.survey) return sum;
                    const score = (i.survey.blockA_score + i.survey.blockB_score) / 2;
                    return sum + score;
                }, 0) / interactions.filter((i) => i.survey).length
            ).toFixed(1)
            : 'N/A';

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <button
                    onClick={() => navigate('/dashboard')}
                    className="text-primary hover:underline mb-4 flex items-center gap-2"
                >
                    ← 返回對象列表
                </button>

                {/* 對象基本資訊 */}
                <Card className="mb-6">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h1 className="text-3xl font-bold text-textPrimary mb-2">
                                {partner.nickname}
                            </h1>
                            <div className="flex gap-4 text-textSecondary">
                                <span>認識管道：{partner.meetingChannel}</span>
                                {partner.occupation && <span>職業：{partner.occupation}</span>}
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                onClick={() => navigate(`/ partners / ${partner.id}/edit`)}
                                variant="secondary"
                                size="sm"
                            >
                                編輯
                            </Button >
                            <Button onClick={handleDelete} variant="danger" size="sm">
                                刪除
                            </Button>
                        </div >
                    </div >

                    {
                        partner.birthday && (
                            <div className="mb-2">
                                <span className="text-textSecondary">生日：</span>
                                <span className="text-textPrimary">{format(new Date(partner.birthday), 'yyyy年M月d日')}</span>
                            </div>
                        )
                    }

                    {
                        partner.commonTopics && (
                            <div className="mb-4">
                                <span className="text-textSecondary">共同話題：</span>
                                <span className="text-textPrimary">{partner.commonTopics}</span>
                            </div>
                        )
                    }

                    <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-border">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-primary">{avgScore}</div>
                            <div className="text-sm text-textSecondary">平均評分</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-secondary">
                                {interactions.length}
                            </div>
                            <div className="text-sm text-textSecondary">互動次數</div>
                        </div>
                    </div>
                </Card >

                {/* 互動歷史 */}
                < Card >
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-textPrimary">互動歷史</h2>
                        <Button onClick={handleOpenAddModal} variant="primary">
                            + 新增互動記錄
                        </Button>
                    </div>

                    {
                        interactions.length === 0 ? (
                            <div className="text-center py-8 text-textSecondary">
                                尚無互動記錄
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {interactions.map((interaction) => (
                                    <div
                                        key={interaction.id}
                                        className="border border-border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                                        onClick={() => navigate(`/interactions/${interaction.id}`)}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-lg font-semibold text-textPrimary">
                                                        {interaction.type} - {interaction.stage || '未分類'}
                                                    </h3>
                                                    {interaction.survey && (
                                                        <span className="px-2 py-1 bg-success/10 text-success text-xs rounded-full">
                                                            已填問卷
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-textSecondary mb-1">
                                                    {new Date(interaction.interactionDate).toLocaleString('zh-TW')}
                                                </p>
                                                {interaction.situation && (
                                                    <p className="text-sm text-textPrimary">{interaction.situation}</p>
                                                )}
                                            </div>
                                            <div className="flex gap-2 ml-4" onClick={(e) => e.stopPropagation()}>
                                                <Button
                                                    onClick={() => handleDeleteInteraction(interaction.id)}
                                                    variant="danger"
                                                    size="sm"
                                                >
                                                    刪除
                                                </Button>
                                            </div>
                                        </div>

                                        {interaction.survey && (
                                            <div className="mt-4 pt-4 border-t border-border grid grid-cols-4 gap-2">
                                                <div className="text-center">
                                                    <div className="text-xs text-textSecondary">紅旗</div>
                                                    <div className="text-lg font-bold text-error">
                                                        {interaction.survey.blockX_score}
                                                    </div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-xs text-textSecondary">體驗</div>
                                                    <div className="text-lg font-bold text-primary">
                                                        {interaction.survey.blockA_score}
                                                    </div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-xs text-textSecondary">價值</div>
                                                    <div className="text-lg font-bold text-secondary">
                                                        {interaction.survey.blockB_score}
                                                    </div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-xs text-textSecondary">自我</div>
                                                    <div className="text-lg font-bold text-info">
                                                        {interaction.survey.blockC_score}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )
                    }
                </Card >
            </div >

            {/* 新增互動記錄 + 問卷 Modal */}
            < Modal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                title="新增互動記錄與情感分析"
                size="xl"
            >
                <form onSubmit={handleSubmitAll} className="space-y-6">
                    {/* 互動記錄表單區塊 */}
                    <div className="bg-gray-50 p-6 rounded-lg">
                        <h3 className="text-xl font-bold text-textPrimary mb-4">📝 互動記錄</h3>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-textPrimary mb-2">
                                        對象
                                    </label>
                                    <div className="w-full px-4 py-2.5 border border-border rounded-lg bg-white">
                                        {partner.nickname}
                                    </div>
                                </div>

                                <Input
                                    label="互動日期時間"
                                    type="datetime-local"
                                    name="interactionDate"
                                    value={formData.interactionDate}
                                    onChange={handleFormChange}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="type" className="block text-sm font-medium text-textPrimary mb-2">
                                        互動類型 <span className="text-error">*</span>
                                    </label>
                                    <select
                                        id="type"
                                        name="type"
                                        value={formData.type}
                                        onChange={handleFormChange}
                                        required
                                        className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                                    >
                                        <option value="約會">約會</option>
                                        <option value="通話">通話</option>
                                        <option value="訊息">訊息</option>
                                        <option value="其他">其他</option>
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="stage" className="block text-sm font-medium text-textPrimary mb-2">
                                        互動階段 <span className="text-error">*</span>
                                    </label>
                                    <select
                                        id="stage"
                                        name="stage"
                                        value={formData.stage}
                                        onChange={handleFormChange}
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
                            </div>

                            <div>
                                <label htmlFor="situation" className="block text-sm font-medium text-textPrimary mb-2">
                                    情境說明
                                </label>
                                <textarea
                                    id="situation"
                                    name="situation"
                                    value={formData.situation}
                                    onChange={handleFormChange}
                                    placeholder="描述這次互動的地點、活動或情境"
                                    rows={2}
                                    className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                                />
                            </div>

                            <div>
                                <label htmlFor="personalFeeling" className="block text-sm font-medium text-textPrimary mb-2">
                                    個人感受
                                </label>
                                <textarea
                                    id="personalFeeling"
                                    name="personalFeeling"
                                    value={formData.personalFeeling}
                                    onChange={handleFormChange}
                                    placeholder="記錄您對這次互動的感受和想法"
                                    rows={3}
                                    className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                                />
                            </div>
                        </div>
                    </div>

                    {/* 問卷區塊 */}
                    <div className="bg-blue-50 p-6 rounded-lg">
                        <h3 className="text-xl font-bold text-textPrimary mb-4">💖 三維度情感分析問卷</h3>

                        <div className="space-y-6">
                            {/* 區塊 X */}
                            <div className="border-2 border-error bg-white p-4 rounded-lg">
                                <h4 className="text-lg font-bold text-textPrimary mb-2">
                                    🚨 區塊 X：紅旗檢查 (Red Flag Test)
                                </h4>
                                <p className="text-sm text-textSecondary mb-3">
                                    絕對篩選門檻：評分 &gt; 7 即視為重大警訊。(1=完全不符合, 10=非常符合)
                                </p>

                                <div className="space-y-4">
                                    {/* Q1 */}
                                    <div>
                                        <p className="text-xs text-textSecondary mb-2">1. 對待服務人員的態度是否傲慢、輕視或傲慢？</p>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="1"
                                                max="10"
                                                value={scores.blockX.q1}
                                                onChange={(e) => handleScoreChange('X', 'q1', parseInt(e.target.value))}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-error"
                                            />
                                            <span className="text-sm font-bold text-error w-8 text-right">{scores.blockX.q1}</span>
                                        </div>
                                    </div>

                                    {/* Q2 */}
                                    <div>
                                        <p className="text-xs text-textSecondary mb-2">2. 在約會過程中，是否出現過度、失控或不合比例的情緒爆發？</p>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="1"
                                                max="10"
                                                value={scores.blockX.q2}
                                                onChange={(e) => handleScoreChange('X', 'q2', parseInt(e.target.value))}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-error"
                                            />
                                            <span className="text-sm font-bold text-error w-8 text-right">{scores.blockX.q2}</span>
                                        </div>
                                    </div>

                                    {/* Q3 */}
                                    <div>
                                        <p className="text-xs text-textSecondary mb-2">3. 是否無視你明確表達的個人邊界？（例如：不尊重時間、空間、隱私、或要求的原則）</p>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="1"
                                                max="10"
                                                value={scores.blockX.q3}
                                                onChange={(e) => handleScoreChange('X', 'q3', parseInt(e.target.value))}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-error"
                                            />
                                            <span className="text-sm font-bold text-error w-8 text-right">{scores.blockX.q3}</span>
                                        </div>
                                    </div>

                                    {/* Q4 */}
                                    <div>
                                        <p className="text-xs text-textSecondary mb-2">4. 在談論過去的感情時，是否將所有問題都歸咎於前任？</p>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="1"
                                                max="10"
                                                value={scores.blockX.q4}
                                                onChange={(e) => handleScoreChange('X', 'q4', parseInt(e.target.value))}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-error"
                                            />
                                            <span className="text-sm font-bold text-error w-8 text-right">{scores.blockX.q4}</span>
                                        </div>
                                    </div>

                                    {/* Q5 */}
                                    <div>
                                        <p className="text-xs text-textSecondary mb-2">5. 交流中是否試圖通過貶低你、製造愧疚感或威脅暗示達到自己的目的？</p>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="1"
                                                max="10"
                                                value={scores.blockX.q5}
                                                onChange={(e) => handleScoreChange('X', 'q5', parseInt(e.target.value))}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-error"
                                            />
                                            <span className="text-sm font-bold text-error w-8 text-right">{scores.blockX.q5}</span>
                                        </div>
                                    </div>

                                    {/* Q6 */}
                                    <div>
                                        <p className="text-xs text-textSecondary mb-2">6. 對方是否過度完美主義，或猶豫不決有疑惑適合的人嗎？</p>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="1"
                                                max="10"
                                                value={scores.blockX.q6}
                                                onChange={(e) => handleScoreChange('X', 'q6', parseInt(e.target.value))}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-error"
                                            />
                                            <span className="text-sm font-bold text-error w-8 text-right">{scores.blockX.q6}</span>
                                        </div>
                                    </div>

                                    {/* Q7 */}
                                    <div>
                                        <p className="text-xs text-textSecondary mb-2">7. 對你的人生目標和價值觀是否完全不支持甚至大衝突？</p>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="1"
                                                max="10"
                                                value={scores.blockX.q7}
                                                onChange={(e) => handleScoreChange('X', 'q7', parseInt(e.target.value))}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-error"
                                            />
                                            <span className="text-sm font-bold text-error w-8 text-right">{scores.blockX.q7}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 pt-4 border-t border-border">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-textSecondary">綜合平均分</span>
                                        <span className="text-2xl font-bold text-error">{getBlockXAverage()}</span>
                                    </div>
                                </div>
                            </div>

                            {/* 區塊 A */}
                            <div className="bg-white p-4 rounded-lg">
                                <h4 className="text-lg font-bold text-textPrimary mb-2">
                                    區塊 A：體驗與生理回饋
                                </h4>
                                <p className="text-sm text-textSecondary mb-3">
                                    衡量互動的兼容性、舒適度與情感流暢度。評分 &lt; 4 即視為經營警示。(1=緊繃/刻意, 10=輕鬆/自然)
                                </p>

                                <div className="space-y-4">
                                    {/* Q1 */}
                                    <div>
                                        <p className="text-xs text-textSecondary mb-2">1. 情緒流暢度：你的感受是輕鬆、自然？</p>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="1"
                                                max="10"
                                                value={scores.blockA.q1}
                                                onChange={(e) => handleScoreChange('A', 'q1', parseInt(e.target.value))}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                            />
                                            <span className="text-sm font-bold text-primary w-8 text-right">{scores.blockA.q1}</span>
                                        </div>
                                    </div>

                                    {/* Q2 */}
                                    <div>
                                        <p className="text-xs text-textSecondary mb-2">2. 身體反應：相處過程中，你的身體感是逐漸放鬆？</p>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="1"
                                                max="10"
                                                value={scores.blockA.q2}
                                                onChange={(e) => handleScoreChange('A', 'q2', parseInt(e.target.value))}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                            />
                                            <span className="text-sm font-bold text-primary w-8 text-right">{scores.blockA.q2}</span>
                                        </div>
                                    </div>

                                    {/* Q3 */}
                                    <div>
                                        <p className="text-xs text-textSecondary mb-2">3. 幽默感匹配：對方是否能讓你發自內心地開心？</p>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="1"
                                                max="10"
                                                value={scores.blockA.q3}
                                                onChange={(e) => handleScoreChange('A', 'q3', parseInt(e.target.value))}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                            />
                                            <span className="text-sm font-bold text-primary w-8 text-right">{scores.blockA.q3}</span>
                                        </div>
                                    </div>

                                    {/* Q4 */}
                                    <div>
                                        <p className="text-xs text-textSecondary mb-2">4. 好奇心回饋：當你表達想法時，對方是否專注傾聽並對你的觀點感到好奇？</p>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="1"
                                                max="10"
                                                value={scores.blockA.q4}
                                                onChange={(e) => handleScoreChange('A', 'q4', parseInt(e.target.value))}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                            />
                                            <span className="text-sm font-bold text-primary w-8 text-right">{scores.blockA.q4}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 pt-4 border-t border-border">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-textSecondary">綜合平均分</span>
                                        <span className="text-2xl font-bold text-primary">{getBlockAAverage()}</span>
                                    </div>
                                </div>
                            </div>

                            {/* 區塊 B */}
                            <div className="bg-white p-4 rounded-lg">
                                <h4 className="text-lg font-bold text-textPrimary mb-2">
                                    區塊 B：價值與潛力分析
                                </h4>
                                <p className="text-sm text-textSecondary mb-3">
                                    衡量長期關係的穩定基石與目標匹配度。
                                </p>

                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-sm font-medium text-textPrimary mb-2">
                                            對方展現的特質 (✅)
                                        </label>
                                        <textarea
                                            placeholder="請具體列出，例如：情緒穩定、言行一致"
                                            rows={2}
                                            className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-textPrimary mb-2">
                                            對方表現不足的特質 (⚠️)
                                        </label>
                                        <textarea
                                            placeholder="請具體列出，例如：缺乏對未來規劃的責任感"
                                            rows={2}
                                            className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-textPrimary mb-2">
                                            未知的好奇點
                                        </label>
                                        <textarea
                                            placeholder="例如：他如何處理壓力、她對個社會議題的看法"
                                            rows={2}
                                            className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* 即時建議 */}
                            <div className={`rounded-lg p-4 ${getRecommendation() === '建議終止' ? 'bg-error/10 border border-error' :
                                getRecommendation() === '繼續/增加投入' ? 'bg-success/10 border border-success' :
                                    'bg-warning/10 border border-warning'
                                }`}>
                                <h4 className="font-semibold text-textPrimary mb-2">💡 即時分析建議</h4>
                                <p className={`text-2xl font-bold ${getRecommendation() === '建議終止' ? 'text-error' :
                                    getRecommendation() === '繼續/增加投入' ? 'text-success' :
                                        'text-warning'
                                    }`}>{getRecommendation()}</p>
                            </div>
                        </div>
                    </div>

                    {/* 提交按鈕 */}
                    <div className="flex gap-3 pt-4">
                        <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
                            {isSubmitting ? '建立中...' : '建立互動記錄與問卷'}
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setShowAddModal(false)}
                            disabled={isSubmitting}
                        >
                            取消
                        </Button>
                    </div>
                </form>
            </Modal >
        </div >
    );
};

export default PartnerDetailPage;
