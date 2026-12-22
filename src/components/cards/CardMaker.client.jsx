'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { CopySimple, DownloadSimple, LinkSimple, LockSimple, Shuffle, WhatsappLogo } from '@phosphor-icons/react';
import { designsForOccasion } from '@/lib/cards/designs';
import { LIMITS, buildGreetingText, canvasToBlob, composeName, ensureFonts, renderCard } from '@/lib/cards/render';
import { getOccasionConfig } from '@/lib/cards/occasions-config';
import { pickSeasonalOccasion } from '@/lib/cards/seasonal';
import { CARD_FONT_CLASSNAMES, CARD_FONT_FAMILIES } from './card-fonts';
import {
  buildPersonalLink,
  copyText,
  downloadBlob,
  parsePersonalLink,
  readRecentNames,
  rememberName,
  shareCardImage,
} from './card-actions';
import DesignPicker from './DesignPicker';
import CardFields, { HeadlineField, NameField } from './CardFields';
import styles from './CardMaker.module.css';

function initialState(config) {
  return {
    occasionId: config.id,
    designId: config.designIds[0],
    headlineIndex: 0,
    name: config.sampleName,
    family: false,
    sender: '',
    message: '',
    format: 'square',
  };
}

/**
 * Card maker island: live canvas preview (first screen, pre-filled), fields, design rail,
 * format toggle and share/download/copy actions. Everything runs in the browser; nothing is uploaded.
 * Props: occasionId (required), occasionIds (optional list → occasion switcher, used on the hub),
 * seasonal (hub only: after hydration, switch to the occasion in season by the visitor's date).
 */
export default function CardMaker({ occasionId, occasionIds = null, seasonal = false }) {
  const uid = useId();
  const canvasRef = useRef(null);
  const nameRef = useRef(null);
  const frameRef = useRef(0);
  const rootRef = useRef(null);
  const occasionRailRef = useRef(null);
  const [state, setState] = useState(() => initialState(getOccasionConfig(occasionId)));
  const [fontsTick, setFontsTick] = useState(0);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [recentNames, setRecentNames] = useState([]);
  const [received, setReceived] = useState(null);

  const config = getOccasionConfig(state.occasionId) || getOccasionConfig(occasionId);
  const designs = useMemo(() => designsForOccasion(config.id, config.designIds), [config]);
  const design = designs.find((d) => d.id === state.designId) || designs[0];
  const headline = config.headlines[state.headlineIndex] || config.headlines[0];
  const update = useCallback((patch) => setState((s) => ({ ...s, ...patch })), []);

  // Personal link (#n=…, never sent to the server) and remembered names: read in the browser.
  useEffect(() => {
    setRecentNames(readRecentNames());
    const applyShared = (shared) => {
      setReceived({ sender: shared.sender });
      setState((s) => ({
        ...s,
        ...shared,
        designId: designsForOccasion(s.occasionId).some((d) => d.id === shared.designId) ? shared.designId : s.designId,
      }));
    };
    // A personal link opened while the page is already open only changes the hash.
    const onHashChange = () => {
      const next = parsePersonalLink(window.location.hash, LIMITS);
      if (next) applyShared(next);
    };
    window.addEventListener('hashchange', onHashChange);
    const removeListener = () => window.removeEventListener('hashchange', onHashChange);
    const shared = parsePersonalLink(window.location.hash, LIMITS);
    if (!shared) {
      // Seasonal default without server Date: the server HTML keeps occasionId, the browser picks.
      const seasonalId = seasonal ? pickSeasonalOccasion(new Date(), occasionIds || []) : null;
      const next = seasonalId ? getOccasionConfig(seasonalId) : null;
      if (next) {
        setState((s) =>
          s.occasionId === seasonalId
            ? s
            : {
                ...s,
                occasionId: seasonalId,
                designId: next.designIds[0],
                headlineIndex: 0,
                family: next.allowFamily ? s.family : false,
                name: s.name === getOccasionConfig(s.occasionId)?.sampleName ? next.sampleName : s.name,
              },
        );
      }
      return removeListener;
    }
    applyShared(shared);
    // Opened from a personal link (WhatsApp): show the card itself, not the page intro.
    requestAnimationFrame(() => rootRef.current?.scrollIntoView({ block: 'start' }));
    return removeListener;
  }, [seasonal, occasionIds]);

  // Hub: keep the chosen occasion chip visible in the swipe row (the seasonal pick may be the 7th).
  // Scrolls the row only, never the page.
  useEffect(() => {
    const rail = occasionRailRef.current;
    const chip = rail?.querySelector('[data-active]');
    if (!rail || !chip || rail.scrollWidth <= rail.clientWidth) return;
    const r = rail.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    rail.scrollLeft += c.left + c.width / 2 - (r.left + r.width / 2);
  }, [state.occasionId]);

  // Canvas text needs the web fonts loaded first; redraw once they arrive.
  useEffect(() => {
    let alive = true;
    ensureFonts(design, CARD_FONT_FAMILIES).then(() => alive && setFontsTick((t) => t + 1));
    return () => {
      alive = false;
    };
  }, [design]);

  // Draw on the next frame after any change (one full render is a few ms, so typing stays instant).
  useEffect(() => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      const ctx = canvasRef.current?.getContext('2d');
      if (!ctx) return;
      renderCard(ctx, {
        designId: design.id,
        format: state.format,
        headline,
        name: state.name,
        family: state.family,
        message: state.message,
        sender: state.sender,
        senderPrefix: config.senderPrefix,
        emphasis: config.emphasis,
        fonts: CARD_FONT_FAMILIES,
      });
    });
    return () => cancelAnimationFrame(frameRef.current);
  }, [design, state, headline, config, fontsTick]);

  const personalLink = () =>
    buildPersonalLink(window.location.origin, config.path, {
      name: state.name.trim(),
      family: state.family,
      designId: design.id,
      headlineIndex: state.headlineIndex,
      sender: state.sender.trim(),
      message: state.message.trim(),
    });
  const greeting = () =>
    buildGreetingText({
      headline,
      name: state.name,
      family: state.family,
      message: state.message,
      sender: state.sender,
      senderPrefix: config.senderPrefix,
    });
  const filename = `miqatona-${config.id}-card.png`;
  const remember = () => setRecentNames(rememberName(state.name));

  async function withBlob(action) {
    const canvas = canvasRef.current;
    if (!canvas || busy) return;
    setBusy(true);
    try {
      await ensureFonts(design, CARD_FONT_FAMILIES);
      const blob = await canvasToBlob(canvas);
      await action(blob);
      remember();
    } catch {
      setStatus('تعذّر تجهيز الصورة. جرّب مرة أخرى.');
    } finally {
      setBusy(false);
    }
  }

  const onShare = () =>
    withBlob(async (blob) => {
      const text = `${greeting()}\n\nافتح بطاقتك: ${personalLink()}`;
      const result = await shareCardImage({
        blob,
        filename,
        text,
        title: config.label,
      });
      if (result === 'shared') setStatus('تمت المشاركة. شكراً لأنك نشرت الفرح.');
      else if (result === 'fallback') setStatus('حمّلنا الصورة وفتحنا واتساب: أرفق الصورة من معرض الصور.');
    });

  const onDownload = () =>
    withBlob(async (blob) => {
      downloadBlob(blob, filename);
      setStatus('تم تحميل البطاقة بدقة 1080 بكسل.');
    });

  const onCopyText = async () => {
    const ok = await copyText(`${greeting()}\n\nصمّم بطاقتك باسمك مجاناً: ${window.location.origin}${config.path}`);
    setStatus(ok ? 'نسخنا نص التهنئة، الصقه في أي محادثة.' : 'لم نتمكن من النسخ، حدّد النص يدوياً.');
    remember();
  };

  const onCopyLink = async () => {
    const ok = await copyText(personalLink());
    setStatus(ok ? 'نسخنا رابط البطاقة: من يفتحه يرى البطاقة باسمه.' : 'لم نتمكن من نسخ الرابط.');
    remember();
  };

  const onSurprise = () => {
    const others = designs.filter((d) => d.id !== design.id);
    const next = others[Math.floor(Math.random() * others.length)] || design;
    const headlineIndex = Math.floor(Math.random() * config.headlines.length);
    update({ designId: next.id, headlineIndex });
    setStatus(`اخترنا لك تصميم «${next.name}».`);
  };

  const onMakeYourOwn = () => {
    setReceived(null);
    update({ name: '', sender: '', message: '', family: false });
    window.history.replaceState(null, '', config.path);
    nameRef.current?.focus();
  };

  const onOccasion = (id) => {
    const next = getOccasionConfig(id);
    if (!next) return;
    setState((s) => ({
      ...s,
      occasionId: id,
      designId: next.designIds[0],
      headlineIndex: 0,
      family: next.allowFamily ? s.family : false,
      name: s.name === getOccasionConfig(s.occasionId)?.sampleName ? next.sampleName : s.name,
    }));
  };

  const shownName = composeName(state.name, state.family);
  const isStory = state.format === 'story';

  return (
    <div ref={rootRef} className={styles.maker}>
      <span className={`${styles.fontWarm} ${CARD_FONT_CLASSNAMES.join(' ')}`} aria-hidden="true">
        عيد
      </span>

      {received ? (
        <div className={styles.received} role="note">
          <p className={styles.receivedText}>
            {received.sender ? (
              <>
                وصلتك هذه البطاقة من <bdi>{received.sender}</bdi>
              </>
            ) : (
              'وصلتك هذه البطاقة'
            )}
          </p>
          <button type="button" className={styles.receivedButton} onClick={onMakeYourOwn}>
            اصنع بطاقتك
          </button>
        </div>
      ) : null}

      {occasionIds?.length > 1 ? (
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>المناسبة</legend>
          <div ref={occasionRailRef} className={`${styles.chips} ${styles.chipRail}`}>
            {occasionIds.map((id) => (
              <label key={id} className={styles.chip} data-active={id === state.occasionId || undefined}>
                <input
                  type="radio"
                  name={`${uid}-occasion`}
                  checked={id === state.occasionId}
                  onChange={() => onOccasion(id)}
                  className={styles.srOnlyInput}
                />
                {getOccasionConfig(id)?.label}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className={styles.layout}>
        <div className={styles.previewCol}>
          <div className={styles.stage} data-format={state.format}>
            <canvas
              ref={canvasRef}
              width={1080}
              height={isStory ? 1920 : 1080}
              className={styles.canvas}
              role="img"
              aria-label={`معاينة البطاقة: ${headline}${shownName ? `، ${shownName}` : ''}`}
            />
          </div>
          <NameField
            uid={uid}
            config={config}
            state={state}
            update={update}
            nameRef={nameRef}
            recentNames={recentNames}
          />
          <div className={styles.actions}>
            <button type="button" className={styles.primary} onClick={onShare} disabled={busy}>
              <WhatsappLogo size={22} weight="fill" aria-hidden="true" />
              أرسلها على واتساب
            </button>
            <button type="button" className={styles.secondary} onClick={onDownload} disabled={busy}>
              <DownloadSimple size={20} aria-hidden="true" />
              حمّل الصورة
            </button>
            <button type="button" className={styles.secondary} onClick={onCopyLink}>
              <LinkSimple size={20} aria-hidden="true" />
              رابط البطاقة
            </button>
            <button type="button" className={styles.secondary} onClick={onCopyText}>
              <CopySimple size={20} aria-hidden="true" />
              نسخ التهنئة
            </button>
          </div>
          <p className={styles.status} role="status" aria-live="polite">
            {status}
          </p>
        </div>

        <div className={styles.controlsCol}>
          <DesignPicker
            designs={designs}
            value={design.id}
            onChange={(id) => update({ designId: id })}
            name={`${uid}-design`}
          />

          <HeadlineField uid={uid} config={config} state={state} update={update} />

          <div className={styles.row}>
            <fieldset className={styles.fieldset}>
              <legend className={styles.legend}>المقاس</legend>
              <div className={styles.segmented}>
                {[
                  ['square', 'مربع'],
                  ['story', 'طولي للحالة'],
                ].map(([id, label]) => (
                  <label key={id} className={styles.segment} data-active={state.format === id || undefined}>
                    <input
                      type="radio"
                      name={`${uid}-format`}
                      checked={state.format === id}
                      onChange={() => update({ format: id })}
                      className={styles.srOnlyInput}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <button type="button" className={styles.surprise} onClick={onSurprise}>
              <Shuffle size={20} aria-hidden="true" />
              فاجئني
            </button>
          </div>
          <CardFields uid={uid} config={config} state={state} update={update} />

          <p className={styles.privacy}>
            <LockSimple size={16} aria-hidden="true" />
            تُصمَّم البطاقة داخل جهازك، ولا نحفظ الاسم أو الرسالة على أي خادم.
          </p>
        </div>
      </div>
    </div>
  );
}
