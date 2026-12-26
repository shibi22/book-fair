import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Award, BookOpen, Brain, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { useBookFair } from '../context/BookFairContext';
import { RegistrationModal } from '../components/RegistrationModal';

const ALL_BADGES = [
  'Young Reader',
  'Knowledge Explorer',
  'Thirukkural Champion',
  'Curious Learner',
];

const TOPIC_LABELS = {
  all: 'All Topics',
  science: 'Science',
  history: 'History',
  geography: 'Geography',
  tamil_literature: 'Tamil Literature',
  general: 'General',
};

export function ActivitiesPage() {
  const { couplets, quizQuestions, badges, unlockBadge } = useBookFair();
  const [regTrack, setRegTrack] = useState(null);
  const [practicedKurals, setPracticedKurals] = useState([]);

  // Quiz state
  const [topic, setTopic] = useState('all');
  const [answers, setAnswers] = useState({});

  const publishedKurals = useMemo(
    () => couplets.filter((k) => k.is_published !== false),
    [couplets]
  );

  const visibleQuestions = useMemo(() => {
    const published = quizQuestions.filter((q) => q.is_published !== false);
    if (topic === 'all') return published;
    return published.filter((q) => q.topic === topic);
  }, [quizQuestions, topic]);

  const handlePracticeKural = (id) => {
    setPracticedKurals((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      if (next.length >= 2) unlockBadge('Thirukkural Champion');
      else unlockBadge('Young Reader');
      return next;
    });
  };

  const handleAnswer = (qId, optionIndex) => {
    if (answers[qId] !== undefined) return;
    const next = { ...answers, [qId]: optionIndex };
    setAnswers(next);

    const answeredCount = Object.keys(next).length;
    if (answeredCount >= 1) unlockBadge('Curious Learner');
    if (answeredCount >= 3) unlockBadge('Knowledge Explorer');
  };

  const correctCount = visibleQuestions.filter(
    (q) => answers[q.id] === q.correct_index
  ).length;

  return (
    <main className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header & Device Badges */}
      <section className="space-y-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C8102E]">
          <Sparkles className="w-4 h-4" /> Student Engagement
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[#1F1A24]">
          Thirukkural, Quiz &amp; Badges
        </h1>
        <p className="text-sm sm:text-base text-[#5A5260] max-w-2xl">
          Practice couplets, test your general knowledge, and collect badges saved right on this device (no login needed).
        </p>

        <div className="paper-card rounded-2xl p-4 flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0F7C8C] mr-1">
            Your Device Badges:
          </span>
          {ALL_BADGES.map((b) => {
            const earned = badges.includes(b);
            return (
              <span
                key={b}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
                  earned
                    ? 'bg-[#FFB000] text-[#1F1A24] border-[#FFB000]'
                    : 'bg-[#FFFBF5] text-[#5A5260] border-[#E8DCCB] opacity-70'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                {b}
              </span>
            );
          })}
        </div>
      </section>

      {/* Thirukkural Learning Section */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#8F0A20]">
              தமிழ் இலக்கியம்
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1F1A24] mt-0.5 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-[#C8102E]" /> Thirukkural Learning Corner
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setRegTrack('thirukkural')}
            className="min-h-[44px] px-5 rounded-full bg-[#C8102E] hover:bg-[#8F0A20] text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
          >
            Register for Competition
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {publishedKurals.map((k) => {
            const practiced = practicedKurals.includes(k.id);
            return (
              <motion.article
                key={k.id}
                whileHover={{ y: -2 }}
                className="paper-card rounded-2xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#FFB000]/25 text-[#1F1A24]">
                      Kural #{k.kural_number}
                    </span>
                    {k.review_status === 'draft_for_review' && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F6EFE4] text-[#5A5260]">
                        Draft meaning for review
                      </span>
                    )}
                  </div>

                  <p className="font-display font-bold text-lg text-[#1F1A24] whitespace-pre-line leading-snug">
                    {k.tamil_couplet}
                  </p>

                  <div className="pt-2 border-t border-[#E8DCCB]/70 space-y-1.5 text-sm">
                    <p className="text-[#1F1A24]">
                      <strong className="text-[#C8102E]">தமிழ்:</strong> {k.plain_meaning_ta}
                    </p>
                    <p className="text-[#5A5260]">
                      <strong className="text-[#0F7C8C]">English:</strong> {k.plain_meaning_en}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handlePracticeKural(k.id)}
                  className={`min-h-[40px] px-4 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer self-start ${
                    practiced
                      ? 'bg-[#0F7C8C] text-white'
                      : 'border border-[#E8DCCB] bg-[#FFFBF5] text-[#1F1A24] hover:border-[#0F7C8C]'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {practiced ? 'Practiced!' : 'Mark as Practiced'}
                </button>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* General Knowledge Quiz */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F7C8C]">
              Interactive Quiz
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1F1A24] mt-0.5 flex items-center gap-2">
              <Brain className="w-6 h-6 text-[#0F7C8C]" /> General Knowledge Challenge
            </h2>
          </div>
          <span className="text-sm font-bold px-4 py-2 rounded-full bg-[#1F1A24] text-[#FFB000]">
            Score: {correctCount} / {visibleQuestions.length}
          </span>
        </div>

        {/* Topic Filter */}
        <div className="flex flex-wrap gap-2">
          {Object.entries(TOPIC_LABELS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTopic(key)}
              className={`min-h-[40px] px-4 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                topic === key
                  ? 'bg-[#0F7C8C] text-white'
                  : 'bg-white border border-[#E8DCCB] text-[#1F1A24] hover:border-[#0F7C8C]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Questions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleQuestions.map((q, idx) => {
            const picked = answers[q.id];
            const answered = picked !== undefined;
            return (
              <div key={q.id} className="paper-card rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#0F7C8C] uppercase">
                    Q{idx + 1} • {TOPIC_LABELS[q.topic] || q.topic}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#1F1A24]">
                  {q.question}
                </h3>

                <div className="space-y-2">
                  {(q.options || []).map((opt, optIdx) => {
                    const isCorrect = optIdx === q.correct_index;
                    const isPicked = picked === optIdx;
                    let cls =
                      'bg-[#FFFBF5] border-[#E8DCCB] text-[#1F1A24] hover:border-[#0F7C8C]';
                    if (answered) {
                      if (isCorrect) cls = 'bg-[#0F7C8C]/15 border-[#0F7C8C] text-[#0F7C8C]';
                      else if (isPicked) cls = 'bg-[#C8102E]/12 border-[#C8102E] text-[#8F0A20]';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={answered}
                        onClick={() => handleAnswer(q.id, optIdx)}
                        className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl border text-left text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>{opt}</span>
                        {answered && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                        {answered && isPicked && !isCorrect && (
                          <XCircle className="w-4 h-4 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {answered && q.explanation && (
                  <p className="text-xs text-[#5A5260] pt-2 border-t border-[#E8DCCB]">
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <RegistrationModal track={regTrack} onClose={() => setRegTrack(null)} />
    </main>
  );
}

export default ActivitiesPage;
