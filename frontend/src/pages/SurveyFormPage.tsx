import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { createSurvey } from '../api/surveys';
import type { SurveyFormData } from '../types';
import Navbar from '../components/Navbar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const SurveyFormPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const interactionId = searchParams.get('interactionId');

    const [currentBlock, setCurrentBlock] = useState<'X' | 'A' | 'B' | 'C'>('X');
    const [scores, setScores] = useState({
        blockX: 5,
        blockA: 5,
        blockB: 5,
        blockC: 5,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleScoreChange = (block: 'X' | 'A' | 'B' | 'C', value: number) => {
        setScores({
            ...scores,
            [`block${block}`]: value,
        });
    };

    const handleSubmit = async () => {
        if (!interactionId) {
            alert('缺少互動記錄 ID');
            return;
        }

        setIsSubmitting(true);

        try {
            const formData: SurveyFormData = {
                interactionId: parseInt(interactionId),
                blockX_score: scores.blockX,
                blockA_score: scores.blockA,
                blockB_score: scores.blockB,
                blockC_score: scores.blockC,
                blockX_details: { note: '紅旗檢查' },
                blockA_details: { note: '體驗與生理回饋' },
                blockB_details: { note: '價值與潛力分析' },
                blockC_details: { note: '自我交付與持續改善' },
            };

            await createSurvey(formData);
            navigate('/dashboard');
        } catch (err: any) {
            alert(err.message || '提交問卷失敗');
        } finally {
            setIsSubmitting(false);
        }
    };

    const getRecommendation = () => {
        if (scores.blockX >= 5) return '建議終止';
        if (scores.blockA < 5 && scores.blockB < 5) return '建議重新考慮';
        if (scores.blockA >= 7 && scores.blockB >= 7) return '繼續/增加投入';
        return '持續改善';
    };

    const blocks = {
        X: {
            title: '區塊 X - 紅旗檢查',
            description: '評估是否有明顯的警訊（0分=無紅旗，10分=嚴重紅旗）',
            color: 'error',
        },
        A: {
            title: '區塊 A - 體驗與生理回饋',
            description: '評估相處時的感受和身體反應（0-10分）',
            color: 'primary',
        },
        B: {
            title: '區塊 B - 價值與潛力分析',
            description: '評估核心價值觀的契合度（0-10分）',
            color: 'secondary',
        },
        C: {
            title: '區塊 C - 自我交付與持續改善',
            description: '評估自己的表現和未來改善方向（0-10分）',
            color: 'info',
        },
    };

    const currentBlockData = blocks[currentBlock];

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <button
                    onClick={() => navigate(-1)}
                    className="text-primary hover:underline mb-4 flex items-center gap-2"
                >
                    ← 返回
                </button>

                <Card>
                    <h1 className="text-3xl font-bold text-textPrimary mb-6">
                        三維度情感分析問卷
                    </h1>

                    {/* 區塊導航 */}
                    <div className="flex gap-2 mb-8">
                        {(['X', 'A', 'B', 'C'] as const).map((block) => (
                            <button
                                key={block}
                                onClick={() => setCurrentBlock(block)}
                                className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${currentBlock === block
                                        ? 'bg-primary text-white shadow-lg'
                                        : 'bg-gray-100 text-textSecondary hover:bg-gray-200'
                                    }`}
                            >
                                區塊 {block}
                            </button>
                        ))}
                    </div>

                    {/* 當前區塊 */}
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-textPrimary mb-2">
                            {currentBlockData.title}
                        </h2>
                        <p className="text-textSecondary mb-6">{currentBlockData.description}</p>

                        {/* 分數滑桿 */}
                        <div className="bg-gray-50 p-6 rounded-lg">
                            <div className="flex justify-between mb-2">
                                <span className="text-sm text-textSecondary">評分</span>
                                <span className="text-3xl font-bold text-primary">
                                    {scores[`block${currentBlock}`]}
                                </span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="10"
                                value={scores[`block${currentBlock}`]}
                                onChange={(e) =>
                                    handleScoreChange(currentBlock, parseInt(e.target.value))
                                }
                                className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                            />
                            <div className="flex justify-between text-xs text-textSecondary mt-2">
                                <span>0</span>
                                <span>5</span>
                                <span>10</span>
                            </div>
                        </div>
                    </div>

                    {/* 即時建議 */}
                    <div className="bg-info/10 border border-info rounded-lg p-6 mb-8">
                        <h3 className="font-semibold text-textPrimary mb-2">即時建議</h3>
                        <p className="text-lg font-bold text-info">{getRecommendation()}</p>
                        <div className="grid grid-cols-4 gap-3 mt-4 text-sm">
                            <div>
                                <span className="text-textSecondary">區塊 X：</span>
                                <span className="font-bold ml-1">{scores.blockX}</span>
                            </div>
                            <div>
                                <span className="text-textSecondary">區塊 A：</span>
                                <span className="font-bold ml-1">{scores.blockA}</span>
                            </div>
                            <div>
                                <span className="text-textSecondary">區塊 B：</span>
                                <span className="font-bold ml-1">{scores.blockB}</span>
                            </div>
                            <div>
                                <span className="text-textSecondary">區塊 C：</span>
                                <span className="font-bold ml-1">{scores.blockC}</span>
                            </div>
                        </div>
                    </div>

                    {/* 操作按鈕 */}
                    <div className="flex gap-3">
                        {currentBlock === 'C' ? (
                            <Button
                                onClick={handleSubmit}
                                variant="primary"
                                fullWidth
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? '提交中...' : '提交問卷'}
                            </Button>
                        ) : (
                            <Button
                                onClick={() => {
                                    const nextBlock = currentBlock === 'X' ? 'A' : currentBlock === 'A' ? 'B' : 'C';
                                    setCurrentBlock(nextBlock);
                                }}
                                variant="primary"
                                fullWidth
                            >
                                下一個區塊 →
                            </Button>
                        )}
                        <Button variant="ghost" onClick={() => navigate(-1)} disabled={isSubmitting}>
                            取消
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default SurveyFormPage;
