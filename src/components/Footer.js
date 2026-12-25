import '../styles/footer.css';
import { useState, useEffect } from 'react';
import { useLang } from '../i18n/LanguageContext';

const PROFILE_REPO = 'https://raw.githubusercontent.com/poncho-ajmv/poncho-ajmv';

// El README del perfil manda: se muestra el grafico de la rama output que tenga
// puesto, asi al cambiar de juego alla no hay que tocar nada aqui.
export const findGraphUrl = (readme) =>
  readme.match(/https:\/\/raw\.githubusercontent\.com\/poncho-ajmv\/poncho-ajmv\/output\/[\w.-]+\.svg/)?.[0];

function Footer() {
  const { t } = useLang();
  const [graphUrl, setGraphUrl] = useState(null);

  useEffect(() => {
    let objectUrl;
    let cancelled = false;

    const loadGraph = async () => {
      try {
        const readme = await fetch(`${PROFILE_REPO}/HEAD/README.md`);
        if (!readme.ok) return;
        const url = findGraphUrl(await readme.text());
        if (!url) return;
        const res = await fetch(`${url}?${Date.now()}`);
        if (!res.ok) return;
        const blob = await res.blob();
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setGraphUrl(objectUrl);
      } catch (err) {
        // Sin red o repo caído: simplemente no se muestra el grafico.
      }
    };

    loadGraph();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  return (
    <>
      {graphUrl && (
        <div className="github-graph">
          <img alt="" src={graphUrl} loading="lazy" decoding="async" />
        </div>
      )}

      {/* .terminal-line y .prompt vienen de la terminal del hero: mismo
          espaciado entre lineas y mismo verde en el prompt, sin repetirlos. */}
      <footer className="footer terminal-box">
        <div className="terminal-line">
          <span className="prompt">&gt; </span>exit
        </div>
        <div className="terminal-line">{t('footer.closed')}</div>
        <div className="terminal-line">
          {t('footer.by')} <strong className="author-name">poncho_ajmv</strong> ·{' '}
          {new Date().getFullYear()}
          <span className="cursor">█</span>
        </div>
      </footer>
    </>
  );
}

export default Footer;
