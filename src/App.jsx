import { useEffect, useMemo, useRef, useState } from 'react';
import { MetalFx, MetalText, useMetalBend, isMetalFxSupported } from 'metal-fx';
import { ThinkingOrb } from 'thinking-orbs';
import { traduire } from './translate.js';

export default function App() {
  const FONT_TITLE = '600 34px/1.2 Orbitron, Inter, system-ui, sans-serif';

  const [dico, setDico] = useState(null);
  const [dicoInv, setDicoInv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [francais, setFrancais] = useState('Bonjour le monde');
  const [fictif, setFictif] = useState('');
  const [status, setStatus] = useState(null);

  // Sans WebGL, MetalText se dessine mal : on passe au titre CSS de secours.
  const metalOk = useMemo(() => isMetalFxSupported(), []);

  // Références des boutons : chacun reflète le bouton voisin.
  const refJosh = useRef(null);
  const refFr = useRef(null);
  const refCopy = useRef(null);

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
          {metalOk ? (
            <MetalText font={FONT_TITLE} color="#E2E2E2" strength={1}>
              LANG JOSH
            </MetalText>
          ) : (
            <h1 className="title-fallback">LANG JOSH</h1>
          )}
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
          <MetalButton btnRef={refJosh} targets={[refFr]} onClick={versJosh} disabled={!ready}>
            Traduire en JOSH
          </MetalButton>

          <MetalButton btnRef={refFr} targets={[refCopy]} onClick={versFr} disabled={!ready}>
            Traduire en Français
          </MetalButton>

          <MetalButton btnRef={refCopy} targets={[refJosh]} onClick={copier} disabled={!ready}>
            Copier
          </MetalButton>
        </div>
      </section>
    </main>
  );
}

// Bouton métal : MetalFx + effet de creusement suivant le curseur.
function MetalButton({ btnRef, targets = [], onClick, disabled, children }) {
  const wrapRef = useRef(null);
  useMetalBend(wrapRef); // cursor-driven liquid dent

  return (
    <MetalFx
      ref={wrapRef}
      preset="chromatic"
      theme="dark"
      strength={0.63}
      innerShadow
      reflectionTargets={targets}
    >
      <button ref={btnRef} className="btn" onClick={onClick} disabled={disabled}>
        {children}
      </button>
    </MetalFx>
  );
}

function txtOk(s) {
  return !!s && s.trim().length > 0;
}
