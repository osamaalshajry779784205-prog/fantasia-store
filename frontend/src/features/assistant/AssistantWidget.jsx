import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { X, Send, RotateCcw, Sparkles } from 'lucide-react';
import { apiClient } from '../../api/client';
import { getLanguage } from '../../config/store';
import { formatMoney } from '../../lib/money';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useCartStore } from '../../store/cartStore';
import { useToastStore } from '../../store/toastStore';
import { useAssistantStore } from '../../store/assistantStore';
import styles from './AssistantWidget.module.css';

const SESSION_KEY = 'fantasia_assistant_session';
let msgSeq = 0;
function nextMsgId(prefix) {
  msgSeq += 1;
  return `${prefix}-${msgSeq}`;
}

function loadSessionMessages() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function AssistantWidget() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const locale = getLanguage(lang).locale;
  const currency = usePreferencesStore((s) => s.currency);
  const addItem = useCartStore((s) => s.addItem);
  const pushToast = useToastStore((s) => s.push);

  const open = useAssistantStore((s) => s.open);
  const setOpen = useAssistantStore((s) => s.setOpen);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(loadSessionMessages);
  const [mode, setMode] = useState('smart_search');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastFailedText, setLastFailedText] = useState('');
  const [enabled, setEnabled] = useState(true);

  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    let active = true;
    apiClient
      .getAssistantConfig?.()
      .then((res) => {
        if (!active) return;
        const cfg = res?.assistant ?? res;
        if (cfg && typeof cfg.enabled === 'boolean') setEnabled(cfg.enabled);
        if (cfg?.mode) setMode(cfg.mode);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages.slice(-20)));
    } catch {
      // ignore storage errors
    }
  }, [messages]);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading]);

  if (!enabled) return null;

  const quickChips = [
    t('assistant.chipGifts'),
    t('assistant.chipWoody'),
    t('assistant.chipOily'),
    t('assistant.chipTrack'),
  ];

  async function sendMessage(text) {
    const clean = text.trim();
    if (!clean || loading) return;
    setErrorMsg('');
    setLastFailedText('');

    const nextUserMsg = { id: nextMsgId('u'), role: 'user', content: clean };
    const historyPayload = messages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, nextUserMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiClient.chatAssistant({
        message: clean,
        lang,
        history: historyPayload,
      });
      if (res.mode) setMode(res.mode);
      setMessages((prev) => [
        ...prev,
        {
          id: nextMsgId('a'),
          role: 'assistant',
          content: res.text,
          products: res.products ?? [],
          suggestQuiz: Boolean(res.suggestQuiz),
          mode: res.mode ?? mode,
        },
      ]);
    } catch (err) {
      setErrorMsg(err.message || t('assistant.errorGeneric'));
      setLastFailedText(clean);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setMessages([]);
    setErrorMsg('');
    setLastFailedText('');
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }

  function handleAddToCart(card) {
    addItem(card.id, card.sku || card.id, 1);
    pushToast({ type: 'success', message: t('product.addedToCart') });
  }

  if (!enabled || !open) return null;

  return (
    <section
      className={styles.panel}
      role="dialog"
      aria-modal="false"
      aria-label={t('assistant.title')}
      data-testid="assistant-panel"
    >
      <header className={styles.header}>
        <div className={styles.headerTitle}>
          <strong>{t('assistant.title')}</strong>
          <span className={styles.modePill} data-testid="assistant-mode-badge">
            {mode === 'ai' ? t('assistant.badgeAi') : t('assistant.badgeSmartSearch')}
          </span>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={handleReset}
            aria-label={t('assistant.newChat')}
            title={t('assistant.newChat')}
          >
            <RotateCcw size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setOpen(false)}
            aria-label={t('assistant.closeLabel')}
            data-testid="assistant-close"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </header>

          <div
            ref={listRef}
            className={styles.messages}
            aria-live="polite"
            aria-relevant="additions"
          >
            <div className={`${styles.bubble} ${styles.bubbleBot}`}>
              {t('assistant.welcome')}
            </div>

            {messages.length === 0 && (
              <div className={styles.chips}>
                {quickChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className={styles.chip}
                    onClick={() => sendMessage(chip)}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`${styles.bubble} ${m.role === 'user' ? styles.bubbleUser : styles.bubbleBot}`}
              >
                <div>{m.content}</div>

                {m.products?.length > 0 && (
                  <div className={styles.cards}>
                    {m.products.map((card) => (
                      <div key={card.id} className={styles.productCard} data-testid="assistant-product-card">
                        {card.image && (
                          <Link to={`/p/${card.slug}`} onClick={() => setOpen(false)}>
                            <img
                              src={card.image}
                              alt={card.name?.[lang] ?? card.name?.ar ?? ''}
                              className={styles.productThumb}
                              loading="lazy"
                            />
                          </Link>
                        )}
                        <div className={styles.productInfo}>
                          <Link
                            to={`/p/${card.slug}`}
                            className={styles.productName}
                            onClick={() => setOpen(false)}
                            style={{ textDecoration: 'none' }}
                          >
                            {card.name?.[lang] ?? card.name?.ar ?? ''}
                          </Link>
                          <Link
                            to={`/p/${card.slug}`}
                            className={styles.productPrice}
                            onClick={() => setOpen(false)}
                            style={{ textDecoration: 'none' }}
                          >
                            {formatMoney(card.priceMinor ?? 0, { currency, locale })}
                          </Link>
                          <div className={styles.cardActions}>
                            <button
                              type="button"
                              className={styles.miniBtn}
                              onClick={() => handleAddToCart(card)}
                            >
                              {t('product.addToCart')}
                            </button>
                            <Link
                              to={`/p/${card.slug}`}
                              className={`${styles.miniBtn} ${styles.miniBtnGhost}`}
                              onClick={() => setOpen(false)}
                            >
                              {t('assistant.viewProduct')}
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {m.suggestQuiz && (
                  <Link
                    to="/quiz"
                    className={styles.quizLink}
                    onClick={() => setOpen(false)}
                  >
                    <Sparkles size={13} aria-hidden="true" />
                    {t('assistant.tryQuiz')}
                  </Link>
                )}
              </div>
            ))}

            {loading && (
              <div className={`${styles.bubble} ${styles.bubbleBot}`} data-testid="assistant-typing">
                {t('assistant.typing')}
              </div>
            )}

            {errorMsg && (
              <div className={styles.errorBox} role="alert" data-testid="assistant-error">
                <span>{errorMsg}</span>
                {lastFailedText && (
                  <button
                    type="button"
                    className={styles.miniBtn}
                    onClick={() => sendMessage(lastFailedText)}
                  >
                    {t('assistant.retry')}
                  </button>
                )}
              </div>
            )}
          </div>

          <form
            className={styles.composer}
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              ref={inputRef}
              type="text"
              className={styles.input}
              placeholder={t('assistant.placeholder')}
              value={input}
              maxLength={500}
              onChange={(e) => setInput(e.target.value)}
              aria-label={t('assistant.placeholder')}
            />
            <button
              type="submit"
              className={styles.sendBtn}
              disabled={!input.trim() || loading}
              aria-label={t('assistant.send')}
            >
              <Send size={16} aria-hidden="true" />
            </button>
          </form>

          <footer className={styles.footerNote}>
            <span>{t('assistant.privacyNote')}</span>
            <Link to="/pages/contact" onClick={() => setOpen(false)}>
              {t('assistant.contactHuman')}
            </Link>
          </footer>
    </section>
  );
}

export default AssistantWidget;
