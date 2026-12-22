/**
 * About page (APP-003). Shows product name, version, tagline, platform and the
 * renderer-isolation health check, plus third-party credits/licenses. The update
 * check is disclosed and offline: it contacts no server and only reports the
 * installed version, running automatically only if that preference is enabled.
 */
import { useEffect, useState } from 'react';
import { APP_TAGLINE, CREDITS } from '../../../shared/constants/credits.js';

const OFFLINE_MESSAGE = 'This is an offline build. No update server is contacted.';

export default function AboutPage() {
  const [info, setInfo] = useState(null);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    let active = true;
    window.shakil?.getAppInfo().then((value) => active && setInfo(value)).catch(() => {});
    window.shakil?.settings?.getAll().then((s) => {
      if (active && s?.autoCheckUpdates === 'true') setStatus(OFFLINE_MESSAGE);
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  const isolated =
    typeof window.require === 'undefined' &&
    typeof window.process === 'undefined' &&
    typeof window.ipcRenderer === 'undefined';

  return (
    <div className="about">
      <h2>About</h2>
      <p className="about__name">{info?.name ?? 'Shakil Screen Recoder'}</p>
      <p className="about__tagline">{APP_TAGLINE}</p>
      <p>Version {info?.version ?? '1.0.0'} · Contract {window.shakil?.contractVersion ?? '—'}</p>
      <p>Platform: {info?.platform ?? '—'}</p>
      <p>Renderer isolated: {isolated ? '✓' : '✗'}</p>

      <div className="about__updates">
        <button className="btn" onClick={() => setStatus(`You're on version ${info?.version ?? '1.0.0'}. ${OFFLINE_MESSAGE}`)}>
          Check for updates
        </button>
        {status && <p className="about__status">{status}</p>}
      </div>

      <h4 className="about__h">Built with</h4>
      <ul className="about__credits">
        {CREDITS.map((c) => (
          <li key={c.name}><span>{c.name}</span><span className="about__lic">{c.license}</span></li>
        ))}
      </ul>

      <p className="about__copy">© 2026 Shakil. All rights reserved.</p>
    </div>
  );
}
