import { useEffect, useState } from 'react';
import { MetalFx, MetalText, MetalBadge } from 'metal-fx';
import { ThinkingOrb } from 'thinking-orbs';
import { traduire } from './translate.js';

const FONT_TITLE = '600 34px/1.2 Orbitron, Inter, system-ui, sans-serif';
const FONT_BADGE = '600 14px/1 Inter, system-ui, sans-serif';

export default function App() {
  const [dico, setDico] = useState(null);
  const [dicoInv, setDicoInv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [francais, setFrancais] = useState('Bonjour le monde');
  const [fictif, setFictif] = useState('');
  const [status, setStatus] = useState(null);

  const notify = (msg, type) => {
    setStatus({ msg, type });
    setTimeout(() => setStatus((s) => (s && s.msg === msg ? null : s)), 3000);
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('josh.json');
        if (!res.ok) throw new Error('Fichier introuvable. Placez josh.json dans public/.');
        const data = JSON.parse(await res.text());
        setDico(data.fr_fic);
        setDicoInv(data.fic_fr);
        notify('✓ ' + Object.keys(data.fr_fic).length.toLocaleString('fr-FR') + ' mots chargés', 'success');
      } catch (e) {
        setLoadError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const ready = !!dico && !!dicoInv;

  const versJosh = () => {
    if (!txtOk(francais)) return notify('⚠ Entrez du texte', 'error');
    setFictif(traduire(francais, dico));
    notify('✓ Traduit', 'success');
  };

  const versFr = () => {
    if (!txtOk(fictif)) return notify('⚠ Entrez du texte', 'error');
    setFrancais(traduire(fictif, dicoInv));
    notify('✓ Traduit', 'success');
  };

  const copier = async () => {
    if (!fictif) return notify('⚠ Rien à copier', 'error');
    try {
      await navigator.clipboard.writeText(fictif);
      notify('✓ Copié !', 'success');
    } catch {
      notify('⚠ Copie impossible', 'error');
    }
  };

  return (
    <main className="page">
      {loading && (
        <div className="overlay" role="status">
          <div className="overlay-card">
            <ThinkingOrb state="composing" size={64} />
            <p className="muted">Chargement du dictionnaire…</p>
          </div>
        </div>
      )}

      <section className="container">
        <header className="header">
          <MetalText font={FONT_TITLE} color="#E2E2E2" strength={1}>
            LANG JOSH
          </MetalText>
          <p className="subtitle">ORIGINE INCONNUE • VERSION 2035</p>
          <MetalBadge strength={1} textColor="#000">336k</MetalBadge>
        </header>

        {status && <div className={`status ${status.type}`}>{status.msg}</div>}
        {loadError && (
          <div className="status error">✗ {loadError}</div>
        )}

        <div className="boxes">
          <label className="box">
            <span className="box-title">Français</span>
            <textarea
              value={francais}
              onChange={(e) => setFrancais(e.target.value)}
              placeholder="Entrez votre texte en français…"
            />
          </label>
          <label className="box">
            <span className="box-title">LANG JOSH</span>
            <textarea
              value={fictif}
              readOnly
              placeholder="La traduction apparaîtra ici…"
            />
          </label>
        </div>

        <div className="actions">
          <MetalFx preset="silver" strength={0.45} variant="button">
            <button className="btn" onClick={versJosh} disabled={!ready}>
              → Traduire en JOSH
            </button>
          </MetalFx>

          <MetalFx preset="silver" strength={0.45} variant="button">
            <button className="btn" onClick={versFr} disabled={!ready}>
              ← Traduire en Français
            </button>
          </MetalFx>

          <MetalFx preset="silver" strength={0.45} variant="button">
            <button className="btn" onClick={copier} disabled={!ready}>
              Copier
            </button>
          </MetalFx>
        </div>
      </section>
    </main>
  );
}

function txtOk(s) {
  return !!s && s.trim().length > 0;
}
