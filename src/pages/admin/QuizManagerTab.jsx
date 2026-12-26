import React, { useState } from 'react';
import { CheckCircle2, Plus } from 'lucide-react';
import { useBookFair } from '../../context/BookFairContext';
import { supabase } from '../../lib/supabase';

export function QuizManagerTab() {
  const { quizQuestions, setQuizQuestions, couplets, setCouplets, showToast } =
    useBookFair();

  const [topic, setTopic] = useState('science');
  const [question, setQuestion] = useState('');
  const [opt0, setOpt0] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState('');

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    const options = [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()];
    if (!question.trim() || options.some((o) => !o)) {
      showToast('Enter a question and all 4 options.', 'error');
      return;
    }

    const payload = {
      topic,
      question: question.trim(),
      options,
      correct_index: Number(correctIndex),
      explanation: explanation.trim(),
      is_published: true,
    };

    try {
      let id = Date.now();
      if (supabase) {
        const { data, error } = await supabase
          .from('quiz_questions')
          .insert(payload)
          .select('id')
          .single();
        if (error) throw error;
        if (data?.id) id = data.id;
      }
      setQuizQuestions((prev) => [{ id, ...payload }, ...prev]);
      setQuestion('');
      setOpt0('');
      setOpt1('');
      setOpt2('');
      setOpt3('');
      setExplanation('');
      showToast('Quiz question added.');
    } catch (err) {
      showToast(err.message || 'Could not add question', 'error');
    }
  };

  const markCoupletReviewed = async (couplet) => {
    const next = couplet.review_status === 'reviewed' ? 'draft_for_review' : 'reviewed';
    try {
      if (supabase) {
        const { error } = await supabase
          .from('thirukkural_couplets')
          .update({ review_status: next })
          .eq('id', couplet.id);
        if (error) throw error;
      }
      setCouplets((prev) =>
        prev.map((c) => (c.id === couplet.id ? { ...c, review_status: next } : c))
      );
      showToast(`Kural #${couplet.kural_number} marked as ${next}.`);
    } catch (err) {
      showToast(err.message || 'Could not update review status', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleAddQuestion} className="paper-card rounded-2xl p-5 space-y-4">
        <h2 className="font-display font-bold text-xl text-[#1F1A24]">
          Add General Knowledge Question
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="min-h-[44px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          >
            <option value="science">Science</option>
            <option value="history">History</option>
            <option value="geography">Geography</option>
            <option value="tamil_literature">Tamil Literature</option>
            <option value="general">General</option>
          </select>
          <select
            value={correctIndex}
            onChange={(e) => setCorrectIndex(e.target.value)}
            className="min-h-[44px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          >
            <option value={0}>Correct Answer: Option 1</option>
            <option value={1}>Correct Answer: Option 2</option>
            <option value={2}>Correct Answer: Option 3</option>
            <option value={3}>Correct Answer: Option 4</option>
          </select>
          <input
            type="text"
            required
            placeholder="Question *"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="sm:col-span-2 min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
          <input
            type="text"
            required
            placeholder="Option 1 *"
            value={opt0}
            onChange={(e) => setOpt0(e.target.value)}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
          <input
            type="text"
            required
            placeholder="Option 2 *"
            value={opt1}
            onChange={(e) => setOpt1(e.target.value)}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
          <input
            type="text"
            required
            placeholder="Option 3 *"
            value={opt2}
            onChange={(e) => setOpt2(e.target.value)}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
          <input
            type="text"
            required
            placeholder="Option 4 *"
            value={opt3}
            onChange={(e) => setOpt3(e.target.value)}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
          <input
            type="text"
            placeholder="Short explanation (optional)"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            className="sm:col-span-2 min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
        </div>
        <button
          type="submit"
          className="min-h-[44px] px-6 rounded-full bg-[#C8102E] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Question ({quizQuestions.length} total)
        </button>
      </form>

      {/* Thirukkural Review Status */}
      <div className="paper-card rounded-2xl p-5 space-y-3">
        <h3 className="font-display font-bold text-lg text-[#1F1A24]">
          Thirukkural Plain Meanings Review
        </h3>
        <div className="space-y-2">
          {couplets.map((c) => (
            <div
              key={c.id}
              className="p-3 rounded-xl bg-[#FFFBF5] border border-[#E8DCCB] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="font-bold text-sm">Kural #{c.kural_number}</p>
                <p className="text-xs text-[#5A5260]">{c.plain_meaning_en}</p>
              </div>
              <button
                type="button"
                onClick={() => markCoupletReviewed(c)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  c.review_status === 'reviewed'
                    ? 'bg-[#0F7C8C] text-white'
                    : 'border border-[#E8DCCB] bg-white text-[#1F1A24]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {c.review_status === 'reviewed' ? 'Reviewed' : 'Mark Reviewed'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
