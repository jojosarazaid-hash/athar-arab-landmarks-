import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageSquare,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { buildApiUrl } from '../lib/nativeBridge';
import { GuideQuestionResponse } from '../types/ai';
import { MonumentStation } from '../types/monument';

interface ArchaeologicalGuidePanelProps {
  station: MonumentStation;
}

const SAMPLE_QUESTIONS = [
  'لماذا يعد هذا المعلم مهمًا؟',
  'ما المواد المستخدمة في بنائه؟',
  'ما أبرز ما يمكن أن يتعلمه الطالب من هذا الموقع؟',
  'كيف نحافظ على هذا المعلم؟',
  'كيف يمكن زيارة هذا المعلم بطريقة مناسبة لذوي الهمم؟',
];

export function ArchaeologicalGuidePanel({
  station,
}: ArchaeologicalGuidePanelProps) {
  const { isOnline } = useNetworkStatus();
  const [question, setQuestion] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<GuideQuestionResponse | null>(null);

  // Reset Q&A state cleanly whenever the user navigates to another monument
  useEffect(() => {
    setQuestion('');
    setErrorMessage(null);
    setResult(null);
    setIsLoading(false);
  }, [station.id]);

  const submitQuestion = async (rawText: string) => {
    if (isLoading) return;

    const trimmed = rawText.trim();
    if (!trimmed) {
      setErrorMessage('يرجى كتابة سؤال واضح قبل الضغط على إرسال السؤال.');
      return;
    }

    if (trimmed.length < 3) {
      setErrorMessage('يرجى كتابة سؤال لا يقل عن 3 أحرف.');
      return;
    }

    if (!isOnline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      setErrorMessage(
        'هذه الميزة تحتاج إلى اتصال بالإنترنت. حاول مرة أخرى عند عودة الاتصال.'
      );
      return;
    }

    const endpoint = buildApiUrl('/api/ai/ask-guide');
    if (!endpoint) {
      setErrorMessage(
        'المرشد الأثري الذكي في نسخة الهاتف يحتاج إلى ضبط رابط الخادم الآمن (VITE_API_BASE_URL) والاتصال بالإنترنت، بينما تظل المعلومات الأثرية والمعمارية والأسئلة متاحة دون إنترنت.'
      );
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          stationId: station.id,
          question: trimmed,
        }),
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => ({}))) as
        | GuideQuestionResponse
        | { error?: string };

      if (!response.ok) {
        const msg =
          'error' in data && data.error
            ? data.error
            : 'تعذر الحصول على إجابة حالياً. يرجى المحاولة لاحقاً.';
        setErrorMessage(msg);
        return;
      }

      setResult(data as GuideQuestionResponse);
    } catch (err) {
      const isTimeout = err instanceof DOMException && err.name === 'AbortError';
      setErrorMessage(
        isTimeout
          ? 'انتهت مهلة الاتصال بالمرشد الأثري. يرجى المحاولة مجدداً عند تحسن الاتصال.'
          : 'تعذر الاتصال بخادم المرشد الأثري. يرجى التأكد من الاتصال ثم إعادة المحاولة.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitQuestion(question);
  };

  return (
    <section
      aria-labelledby={`guide-heading-${station.id}`}
      className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#1E3A5F] text-white flex items-center justify-center shrink-0">
          <MessageSquare className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h2
            id={`guide-heading-${station.id}`}
            className="text-xl font-bold text-slate-950 font-serif"
          >
            اسأل المرشد الأثري
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            يجيب المرشد باللغة العربية اعتماداً فقط على بيانات «{station.name}» الموثقة في التطبيق.
          </p>
        </div>
      </div>

      {/* Quick Suggested Questions */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-slate-500">أسئلة مقترحة للتجربة:</p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_QUESTIONS.map((sample) => (
            <button
              key={sample}
              type="button"
              disabled={isLoading}
              onClick={() => {
                setQuestion(sample);
                setErrorMessage(null);
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-800 font-medium text-right transition-colors cursor-pointer disabled:opacity-60"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Question Form */}
      <form onSubmit={handleFormSubmit} className="space-y-3" aria-busy={isLoading}>
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor={`guide-question-${station.id}`}
              className="text-sm font-bold text-slate-900"
            >
              اكتبي سؤالك عن هذا المعلم
            </label>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {question.length}/300
            </span>
          </div>
          <textarea
            id={`guide-question-${station.id}`}
            rows={2}
            maxLength={300}
            disabled={isLoading}
            value={question}
            onChange={(e) => {
              setQuestion(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder={`مثال: لماذا يُعد ${station.name} مهماً في تاريخ ${station.country}؟`}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm sm:text-base text-slate-900 leading-relaxed focus:outline-none focus:border-[#1E3A5F]"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#1E3A5F] hover:bg-[#162C49] disabled:opacity-70 text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>جارٍ مراجعة بيانات المحطة...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>إرسال السؤال</span>
            </>
          )}
        </button>
      </form>

      {/* Error State */}
      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-900"
        >
          <AlertCircle
            className="w-4 h-4 text-red-700 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Formatted Answer Area */}
      {result && (
        <div
          role="status"
          aria-live="polite"
          className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
            result.insufficientData
              ? 'bg-amber-50/70 border-amber-200'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#1E3A5F]">
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>إجابة المرشد الأثري حول {result.stationName}</span>
          </div>
          <div className="text-sm sm:text-base text-slate-900 leading-relaxed whitespace-pre-line">
            {result.answer}
          </div>
          <p className="pt-2 border-t border-slate-200/80 text-xs text-slate-600">
            {result.disclaimer}
          </p>
        </div>
      )}
    </section>
  );
}
