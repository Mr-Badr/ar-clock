'use client';

// Big Five personality test island for /tests/personality.
// Phases: intro → quiz (one statement per screen) → result. Answers live in memory, plus
// sessionStorage so a reload mid-test can resume; nothing is sent anywhere.
// A shared link "#r=62-80-45-30-71" opens the friend's result and offers a comparison.
import { useCallback, useEffect, useRef, useState } from 'react';
import { BIG_FIVE_FACTORS, BIG_FIVE_FACTOR_INFO, BIG_FIVE_ITEMS, BIG_FIVE_SCALE } from '@/data/tests/big-five-items';
import { BAND_LABELS } from '@/data/tests/big-five-results';
import { bandFor, decodeResultHash, encodeResultHash, getPortrait, percentsOf, scoreBigFive } from '@/lib/tests/big-five';
import QuestionStep from './QuestionStep';
import ResultView from './ResultView';
import { drawResultCard } from './result-card';
import styles from './PersonalityTest.module.css';

const STORAGE_KEY = 'miqatona:tests:big-five:v1';
const ADVANCE_MS = 220;
const TOTAL = BIG_FIVE_ITEMS.length;

function readSaved() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && typeof saved.answers === 'object' && Number.isInteger(saved.index)) return saved;
  } catch {
    // Private mode / disabled storage: start fresh.
  }
  return null;
}

function writeSaved(value) {
  try {
    if (value) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore: storage is optional.
  }
}

export default function PersonalityTest() {
  const [phase, setPhase] = useState('intro');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [friend, setFriend] = useState(null);
  const [resume, setResume] = useState(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const advanceTimer = useRef(null);
  const resultHeadingRef = useRef(null);

  // Client-only reads after hydration (hash + session).
  useEffect(() => {
    const shared = decodeResultHash(window.location.hash);
    if (shared) {
      setFriend(shared);
      setPhase('shared');
    }
    const saved = readSaved();
    if (saved && Object.keys(saved.answers).length > 0) setResume(saved);
    return () => clearTimeout(advanceTimer.current);
  }, []);

  const percents = phase === 'result' ? percentsOf(scoreBigFive(answers)) : null;

  useEffect(() => {
    if (phase === 'result' || phase === 'shared') resultHeadingRef.current?.focus();
  }, [phase]);

  const finish = useCallback((finalAnswers) => {
    writeSaved(null);
    setResume(null);
    setStatus('');
    setAnswers(finalAnswers);
    setPhase('result');
  }, []);

  const answer = useCallback(
    (value) => {
      const next = { ...answers, [BIG_FIVE_ITEMS[index].id]: value };
      setAnswers(next);
      writeSaved({ answers: next, index: Math.min(index + 1, TOTAL - 1) });
      clearTimeout(advanceTimer.current);
      advanceTimer.current = setTimeout(() => {
        if (index + 1 >= TOTAL) {
          const firstMissing = BIG_FIVE_ITEMS.findIndex((item) => !next[item.id]);
          if (firstMissing === -1) finish(next);
          else setIndex(firstMissing);
        } else {
          setIndex(index + 1);
        }
      }, ADVANCE_MS);
    },
    [answers, index, finish],
  );

  // Desktop shortcut: keys 1–5 answer the current statement.
  useEffect(() => {
    if (phase !== 'quiz') return undefined;
    function onKey(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const value = Number(event.key);
      if (Number.isInteger(value) && value >= 1 && value <= 5) {
        event.preventDefault();
        answer(value);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, answer]);

  function start(fresh = true) {
    clearTimeout(advanceTimer.current);
    if (fresh || !resume) {
      setAnswers({});
      setIndex(0);
      writeSaved(null);
    } else {
      setAnswers(resume.answers);
      setIndex(Math.min(resume.index, TOTAL - 1));
    }
    setResume(null);
    setPhase('quiz');
  }

  function back() {
    clearTimeout(advanceTimer.current);
    setIndex((i) => Math.max(0, i - 1));
  }

  function next() {
    clearTimeout(advanceTimer.current);
    if (index + 1 >= TOTAL) {
      if (BIG_FIVE_ITEMS.every((item) => answers[item.id])) finish(answers);
    } else {
      setIndex(index + 1);
    }
  }

  function restart() {
    if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search);
    setFriend(null);
    start(true);
  }

  function shareUrl() {
    return `${window.location.origin}${window.location.pathname}#${encodeResultHash(percents)}`;
  }

  function shareText() {
    return shareTextSafe(percents);
  }

  async function share() {
    const text = shareText();
    try {
      if (navigator.share) {
        // The URL is already inside `text`, so it survives apps that drop the url field.
        await navigator.share({ title: 'نتيجتي في اختبار الشخصية', text });
        setStatus('');
        return;
      }
      await navigator.clipboard.writeText(text);
      setStatus('نسخنا نتيجتك مع الرابط. الصقها في أي محادثة.');
    } catch (error) {
      if (error?.name === 'AbortError') return;
      setStatus(`انسخ هذا الرابط وأرسله: ${shareUrl()}`);
    }
  }

  async function storyImage() {
    setBusy(true);
    setStatus('نجهّز صورة الحالة…');
    try {
      const portrait = getPortrait(percents);
      const blob = await drawResultCard({
        kicker: 'نمط شخصيتي',
        name: portrait.name,
        tagline: portrait.tagline,
        scaleNote: 'السمات الخمس الكبرى · من 0 إلى 100',
        cta: 'اكتشف نمطك في 6 دقائق',
        footer: 'miqatona.com/tests/personality',
        rows: BIG_FIVE_FACTORS.map((f) => ({
          name: BIG_FIVE_FACTOR_INFO[f].name,
          color: BIG_FIVE_FACTOR_INFO[f].color,
          percent: percents[f],
          bandLabel: BAND_LABELS[bandFor(percents[f])],
        })),
      });
      const fileName = 'namat-shakhsiyati.png';
      const file = typeof File === 'function' ? new File([blob], fileName, { type: 'image/png' }) : null;
      // Phones: open the share sheet with the image (WhatsApp / Instagram status). Else: download.
      if (file && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: shareText() });
          setStatus('');
          return;
        } catch (error) {
          if (error?.name === 'AbortError') {
            setStatus('');
            return;
          }
        }
      }
      const href = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = href;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(href), 4000);
      setStatus('حُفظت الصورة على جهازك. انشرها في حالتك على واتساب أو إنستغرام.');
    } catch {
      setStatus('تعذّر إنشاء الصورة في هذا المتصفح. استخدم زر المشاركة بدلاً منها.');
    } finally {
      setBusy(false);
    }
  }

  const whatsappHref = percents ? `https://wa.me/?text=${encodeURIComponent(shareTextSafe(percents))}` : undefined;

  return (
    <div className={styles.root} data-phase={phase}>
      {phase === 'intro' ? (
        <div className={styles.intro}>
          <p className={styles.introKicker}>اختبار السمات الخمس الكبرى</p>
          <p className={styles.introTitle}>اكتشف نمط شخصيتك</p>
          <ul className={styles.introFacts} aria-label="عن الاختبار">
            <li>
              <bdi>50</bdi> سؤالاً
            </li>
            <li aria-hidden="true" className={styles.dot} />
            <li>
              <bdi>6</bdi> دقائق
            </li>
            <li aria-hidden="true" className={styles.dot} />
            <li>بلا تسجيل</li>
          </ul>
          {resume ? (
            <div className={styles.introActions}>
              <button type="button" className={styles.bigButton} onClick={() => start(false)}>
                تابع من السؤال <bdi>{Math.min(resume.index + 1, TOTAL)}</bdi>
              </button>
              <button type="button" className={styles.ghostButton} onClick={() => start(true)}>
                ابدأ من جديد
              </button>
            </div>
          ) : (
            <button type="button" className={styles.bigButton} onClick={() => start(true)}>
              ابدأ الاختبار
            </button>
          )}
          <p className={styles.introNote}>إجاباتك لا تغادر جهازك. النتيجة تظهر فور آخر سؤال.</p>
        </div>
      ) : null}

      {phase === 'quiz' ? (
        <QuestionStep
          item={BIG_FIVE_ITEMS[index]}
          index={index}
          total={TOTAL}
          value={answers[BIG_FIVE_ITEMS[index].id]}
          scale={BIG_FIVE_SCALE}
          onAnswer={answer}
          onBack={back}
          onNext={next}
        />
      ) : null}

      {phase === 'result' && percents ? (
        <ResultView
          ref={resultHeadingRef}
          percents={percents}
          friend={friend}
          kicker="نمط شخصيتك"
          intro={
            friend
              ? 'الشريط الملوّن نتيجتك، والرفيع تحته نتيجة صديقك. كل رقم من 0 إلى 100 يبيّن موقعك على السمة، وليس ترتيباً بين الناس.'
              : 'كل رقم من 0 إلى 100 يبيّن موقعك على السمة بين أدنى إجابة ممكنة وأعلاها، وليس ترتيباً بين الناس.'
          }
        >
          <div className={styles.shareBox}>
            <p className={styles.shareTitle}>شارك نمطك واعرف نمط أصدقائك</p>
            <div className={styles.actions}>
              <button type="button" className={styles.primaryButton} onClick={storyImage} disabled={busy} aria-busy={busy}>
                صورة للحالة
              </button>
              <a className={styles.secondaryButton} href={whatsappHref} target="_blank" rel="noopener noreferrer">
                أرسل على واتساب
              </a>
              <button type="button" className={styles.ghostButton} onClick={share}>
                انسخ أو شارك الرابط
              </button>
            </div>
            <p className={styles.status} role="status" aria-live="polite">
              {status}
            </p>
          </div>
          <button type="button" className={styles.textButton} onClick={restart}>
            أعد الاختبار من البداية
          </button>
        </ResultView>
      ) : null}

      {phase === 'shared' && friend ? (
        <ResultView
          ref={resultHeadingRef}
          percents={friend}
          kicker="نمط صديقك"
          intro="وصلك هذا الرابط من شخص أجرى الاختبار. أجب عن الأسئلة الخمسين لترى نتيجتك بجانب نتيجته."
          showDetails={false}
        >
          <div className={styles.actions}>
            <button type="button" className={styles.bigButton} onClick={() => start(true)}>
              ابدأ الاختبار وقارن
            </button>
          </div>
        </ResultView>
      ) : null}
    </div>
  );
}

/** Share text for a result (pure; used for the WhatsApp link during render). */
function shareTextSafe(percents) {
  if (typeof window === 'undefined') return '';
  const portrait = getPortrait(percents);
  const url = `${window.location.origin}${window.location.pathname}#${encodeResultHash(percents)}`;
  return `نتيجتي في اختبار الشخصية: «${portrait.name}». ${portrait.tagline}\nجرّبه في 6 دقائق وقارن نتيجتك بنتيجتي:\n${url}`;
}
