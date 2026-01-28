import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { getInteractionById, updateInteraction, deleteInteraction } from '../api/interactions';
import { getAllPartners } from '../api/partners';
import { getSurveyByInteractionId, createSurvey } from '../api/surveys';
import type { Interaction, SurveyResponse, SurveyFormData, InteractionFormData, Partner } from '../types';
import Navbar from '../components/Navbar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loading from '../components/ui/Loading';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';

const InteractionDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [interaction, setInteraction] = useState<Interaction | null>(null);
    const [survey, setSurvey] = useState<SurveyResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showSurveyForm, setShowSurveyForm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Modal 和編輯狀態
    const [showEditModal, setShowEditModal] = useState(false);
    const [partners, setPartners] = useState<Partner[]>([]);
    const [editFormData, setEditFormData] = useState<InteractionFormData>({
        partnerId: 0,
        interactionDate: '',
        type: '約會',
        stage: '',
        situation: '',
        personalFeeling: '',
    });

    // 問卷分數
    const [scores, setScores] = useState({
        blockX: 0,
        blockA: 0,
        blockB: 0,
        blockC: 0,
    });

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;

            try {
                const [interactionData, surveyData, partnersData] = await Promise.all([
                    getInteractionById(parseInt(id)),
                    getSurveyByInteractionId(parseInt(id)),
                    getAllPartners(),
                ]);

                setInteraction(interactionData);
                setSurvey(surveyData);
                setPartners(partnersData);

                if (surveyData) {
                    setScores({
                        blockX: surveyData.blockX_score,
                        blockA: surveyData.blockA_score,
                        blockB: surveyData.blockB_score,
                        blockC: surveyData.blockC_score,
                    });
                }
            } catch (err: any) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const handleScoreChange = (block: 'X' | 'A' | 'B' | 'C', value: number) => {
        setScores({
            ...scores,
            [`block${block}`]: value,
        });
    };

    const getRecommendation = () => {
        if (scores.blockX >= 5) return '建議終止';
        if (scores.blockA < 5 && scores.blockB < 5) return '建議重新考慮';
        if (scores.blockA >= 7 && scores.blockB >= 7) return '繼續/增加投入';
        return '持續改善';
    };

    const handleSubmitSurvey = async () => {
        if (!interaction) return;

        setIsSubmitting(true);

        try {
            const formData: SurveyFormData = {
                interactionId: interaction.id,
                blockX_score: scores.blockX,
                blockA_score: scores.blockA,
                blockB_score: scores.blockB,
                blockC_score: scores.blockC,
                blockX_details: { note: '紅旗檢查' },
                blockA_details: { note: '體驗與生理回饋' },
                blockB_details: { note: '價值與潛力分析' },
                blockC_details: { note: '自我交付與持續改善' },
            };

            const newSurvey = await createSurvey(formData);
            setSurvey(newSurvey);
            setShowSurveyForm(false);
        } catch (err: any) {
            alert(err.message || '提交問卷失敗');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleOpenEditModal = () => {
        if (!interaction) return;

        setEditFormData({
            partnerId: interaction.partnerId,
            interactionDate: new Date(interaction.interactionDate).toISOString().slice(0, 16),
            type: interaction.type,
            stage: interaction.stage || '',
            situation: interaction.situation || '',
            personalFeeling: interaction.personalFeeling || '',
        });
        setShowEditModal(true);
    };

    const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setEditFormData({
            ...editFormData,
            [name]: name === 'partnerId' ? parseInt(value) : value,
        });
    };

    const handleUpdateInteraction = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;

        setIsSubmitting(true);

        try {
            const updated = await updateInteraction(parseInt(id), editFormData);
            setInteraction(updated);
            setShowEditModal(false);
        } catch (err: any) {
            alert(err.message || '更新互動記錄失敗');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteInteraction = async () => {
        if (!interaction || !confirm(`確定要刪除這筆互動記錄嗎？此操作無法復原。`)) {
            return;
        }

        try {
            await deleteInteraction(interaction.id);
            navigate(`/partners/${interaction.partnerId}`);
        } catch (err: any) {
            alert(err.message || '刪除失敗');
        }
    };

    if (isLoading) {
        return <Loading />;
    }

    if (!interaction) {
        return (
            <div className="min-h-screen bg-background">
                <Navbar />
                <div className="text-center py-16 text-textSecondary">找不到互動記錄</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <button
                    onClick={() => navigate(-1)}
                    className="text-primary hover:underline mb-4 flex items-center gap-2"
                >
                    ← 返回
                </button>

                {/* 互動記錄詳情 */}
                <Card className="mb-6">
                    <div className="flex justify-between items-start mb-4">
                        <h1 className="text-3xl font-bold text-textPrimary">
                            {interaction.type} - {interaction.stage || '未分類'}
                        </h1>
                        <div className="flex gap-2">
                            <Button onClick={handleOpenEditModal} variant="secondary" size="sm">
                                編輯
                            </Button>
                            <Button onClick={handleDeleteInteraction} variant="danger" size="sm">
                                刪除
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <p className="text-sm text-textSecondary">對象</p>
                            <p className="text-lg font-medium">{interaction.partner?.nickname}</p>
                        </div>
                        <div>
                            <p className="text-sm text-textSecondary">日期時間</p>
                            <p className="text-lg font-medium">
                                {format(new Date(interaction.interactionDate), 'yyyy-MM-dd HH:mm')}
                            </p>
                        </div>
                    </div>

                    {interaction.situation && (
                        <div className="mb-4">
                            <p className="text-sm text-textSecondary">情境說明</p>
                            <p className="text-base text-textPrimary">{interaction.situation}</p>
                        </div>
                    )}

                    {interaction.personalFeeling && (
                        <div>
                            <p className="text-sm text-textSecondary">個人感受</p>
                            <p className="text-base text-textPrimary">{interaction.personalFeeling}</p>
                        </div>
                    )}
                </Card>

                {/* 問卷區域 */}
                <Card>
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-textPrimary">
                            三維度情感分析問卷
                        </h2>
                        {!survey && !showSurveyForm && (
                            <Button onClick={() => setShowSurveyForm(true)} variant="primary">
                                填寫問卷
                            </Button>
                        )}
                    </div>

                    {survey && !showSurveyForm ? (
                        // 顯示已填寫的問卷結果
                        <>
                            <div className="bg-info/10 border border-info rounded-lg p-6 mb-6">
                                <h3 className="font-semibold text-textPrimary mb-2">分析結果</h3>
                                <p className="text-2xl font-bold text-info mb-4">{survey.recommendation}</p>
                                <div className="grid grid-cols-4 gap-4">
                                    <div className="text-center p-4 bg-white rounded-lg">
                                        <div className="text-sm text-textSecondary mb-1">區塊 X</div>
                                        <div className="text-sm text-textSecondary mb-1">紅旗檢查</div>
                                        <div className="text-3xl font-bold text-error">{survey.blockX_score}</div>
                                    </div>
                                    <div className="text-center p-4 bg-white rounded-lg">
                                        <div className="text-sm text-textSecondary mb-1">區塊 A</div>
                                        <div className="text-sm text-textSecondary mb-1">體驗回饋</div>
                                        <div className="text-3xl font-bold text-primary">{survey.blockA_score}</div>
                                    </div>
                                    <div className="text-center p-4 bg-white rounded-lg">
                                        <div className="text-sm text-textSecondary mb-1">區塊 B</div>
                                        <div className="text-sm text-textSecondary mb-1">價值分析</div>
                                        <div className="text-3xl font-bold text-secondary">{survey.blockB_score}</div>
                                    </div>
                                    <div className="text-center p-4 bg-white rounded-lg">
                                        <div className="text-sm text-textSecondary mb-1">區塊 C</div>
                                        <div className="text-sm text-textSecondary mb-1">自我檢視</div>
                                        <div className="text-3xl font-bold text-info">{survey.blockC_score}</div>
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : showSurveyForm ? (
                        // 問卷填寫表單 (保持原有的問卷表單代碼)
                        <div className="space-y-6">
                            {/* 區塊 X - 紅旗檢查 */}
                            <div className="border-l-4 border-error pl-6 py-4">
                                <h3 className="text-xl font-bold text-textPrimary mb-2">
                                    🚨 區塊 X：紅旗檢查（0-10分）
                                </h3>
                                <p className="text-sm text-textSecondary mb-4">
                                    評估以下7項警訊，0分=完全沒有，10分=非常嚴重
                                </p>
                                <ul className="text-sm text-textSecondary space-y-2 mb-4">
                                    <li>1. 對待服務人員的態度</li>
                                    <li>2. 情緒爆發與穩定性</li>
                                    <li>3. 邊界感與尊重</li>
                                    <li>4. 過去關係的描述</li>
                                    <li>5. 操縱或控制行為</li>
                                    <li>6. 過度完美或猶豫</li>
                                    <li>7. 人生觀衝突</li>
                                </ul>
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <div className="flex justify-between mb-2">
                                        <span className="text-sm text-textSecondary">綜合評分</span>
                                        <span className="text-2xl font-bold text-error">{scores.blockX}</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="10"
                                        value={scores.blockX}
                                        onChange={(e) => handleScoreChange('X', parseInt(e.target.value))}
                                        className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-error"
                                    />
                                </div>
                            </div>

                            {/* 區塊 A - 體驗與生理回饋 */}
                            <div className="border-l-4 border-primary pl-6 py-4">
                                <h3 className="text-xl font-bold text-textPrimary mb-2">
                                    區塊 A：體驗與生理回饋（0-10分）
                                </h3>
                                <p className="text-sm text-textSecondary mb-4">
                                    評估互動的兼容性、舒適度與情感流暢度
                                </p>
                                <ul className="text-sm text-textSecondary space-y-2 mb-4">
                                    <li>1. 情緒流暢度（輕鬆自然 vs 緊繃刻意）</li>
                                    <li>2. 身體反應（逐漸放鬆 vs 保持緊繃）</li>
                                    <li>3. 幽默感匹配（發自內心笑 vs 禮貌假笑）</li>
                                    <li>4. 好奇心回饋（專注傾聽 vs 敷衍回應）</li>
                                </ul>
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <div className="flex justify-between mb-2">
                                        <span className="text-sm text-textSecondary">綜合評分</span>
                                        <span className="text-2xl font-bold text-primary">{scores.blockA}</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="10"
                                        value={scores.blockA}
                                        onChange={(e) => handleScoreChange('A', parseInt(e.target.value))}
                                        className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                    />
                                </div>
                            </div>

                            {/* 區塊 B - 價值與潛力分析 */}
                            <div className="border-l-4 border-secondary pl-6 py-4">
                                <h3 className="text-xl font-bold text-textPrimary mb-2">
                                    區塊 B：價值與潛力分析（0-10分）
                                </h3>
                                <p className="text-sm text-textSecondary mb-4">
                                    評估長期關係的穩定基石與目標匹配度
                                </p>
                                <ul className="text-sm text-textSecondary space-y-2 mb-4">
                                    <li>5. 核心價值展現（責任感、情緒穩定、同理心等）</li>
                                    <li>6. 未知的好奇點（想進一步了解的地方）</li>
                                    <li>7. 排除評審思維（重視真實體驗而非外在條件）</li>
                                </ul>
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <div className="flex justify-between mb-2">
                                        <span className="text-sm text-textSecondary">綜合評分</span>
                                        <span className="text-2xl font-bold text-secondary">{scores.blockB}</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="10"
                                        value={scores.blockB}
                                        onChange={(e) => handleScoreChange('B', parseInt(e.target.value))}
                                        className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-secondary"
                                    />
                                </div>
                            </div>

                            {/* 區塊 C - 自我交付與持續改善 */}
                            <div className="border-l-4 border-info pl-6 py-4">
                                <h3 className="text-xl font-bold text-textPrimary mb-2">
                                    區塊 C：自我交付與持續改善（0-10分）
                                </h3>
                                <p className="text-sm text-textSecondary mb-4">
                                    評估自我優化與精實管理
                                </p>
                                <ul className="text-sm text-textSecondary space-y-2 mb-4">
                                    <li>8. MVP 交付成果（成功展現核心價值觀）</li>
                                    <li>9. 溝通模式評估（精實交付 vs 過度分享）</li>
                                    <li>10. 決策點與投入（下一步行動計劃）</li>
                                </ul>
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <div className="flex justify-between mb-2">
                                        <span className="text-sm text-textSecondary">綜合評分</span>
                                        <span className="text-2xl font-bold text-info">{scores.blockC}</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="10"
                                        value={scores.blockC}
                                        onChange={(e) => handleScoreChange('C', parseInt(e.target.value))}
                                        className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-info"
                                    />
                                </div>
                            </div>

                            {/* 即時建議 */}
                            <div className="bg-info/10 border border-info rounded-lg p-6">
                                <h3 className="font-semibold text-textPrimary mb-2">即時分析建議</h3>
                                <p className="text-2xl font-bold text-info mb-4">{getRecommendation()}</p>
                                <div className="text-sm text-textSecondary">
                                    <p className="mb-2">判斷邏輯：</p>
                                    <ul className="list-disc list-inside space-y-1">
                                        <li>區塊 X ≥ 5 → 建議終止</li>
                                        <li>區塊 A & B 都 &lt; 5 → 建議重新考慮</li>
                                        <li>區塊 A & B 都 ≥ 7 → 繼續/增加投入</li>
                                        <li>其他情況 → 持續改善</li>
                                    </ul>
                                </div>
                            </div>

                            {/* 提交按鈕 */}
                            <div className="flex gap-3">
                                <Button
                                    onClick={handleSubmitSurvey}
                                    variant="primary"
                                    fullWidth
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? '提交中...' : '提交問卷'}
                                </Button>
                                <Button
                                    onClick={() => setShowSurveyForm(false)}
                                    variant="ghost"
                                    disabled={isSubmitting}
                                >
                                    取消
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-8 text-textSecondary">
                            尚未填寫問卷
                        </div>
                    )}
                </Card>
            </div>

            {/* 編輯 Modal */}
            <Modal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                title="編輯互動記錄"
                size="xl"
            >
                <form onSubmit={handleUpdateInteraction} className="space-y-4">
                    <div className="mb-4">
                        <label htmlFor="partnerId" className="block text-sm font-medium text-textPrimary mb-2">
                            選擇對象 <span className="text-error">*</span>
                        </label>
                        <select
                            id="partnerId"
                            name="partnerId"
                            value={editFormData.partnerId}
                            onChange={handleEditChange}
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
                        value={editFormData.interactionDate}
                        onChange={handleEditChange}
                        required
                    />

                    <div className="mb-4">
                        <label htmlFor="type" className="block text-sm font-medium text-textPrimary mb-2">
                            互動類型 <span className="text-error">*</span>
                        </label>
                        <select
                            id="type"
                            name="type"
                            value={editFormData.type}
                            onChange={handleEditChange}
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
                            value={editFormData.stage}
                            onChange={handleEditChange}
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
                            value={editFormData.situation}
                            onChange={handleEditChange}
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
                            value={editFormData.personalFeeling}
                            onChange={handleEditChange}
                            placeholder="記錄您對這次互動的感受和想法"
                            rows={4}
                            className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                        />
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
                            {isSubmitting ? '更新中...' : '更新互動記錄'}
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setShowEditModal(false)}
                            disabled={isSubmitting}
                        >
                            取消
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default InteractionDetailPage;
