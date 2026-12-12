import React, { useEffect, useState } from 'react';

/**
 * Compatibility migration: mounts the complete existing site within React.
 * Existing markup, styles, Supabase workflows and event handlers are retained
 * while the UI can be converted section-by-section without dropping features.
 */
export default function App() {
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const root = document.getElementById('legacy-site-root');
    const loadedAssets = new Set();

    async function addScript(source) {
      if (source.src) {
        if (loadedAssets.has(source.src)) return;
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = source.src;
          script.async = false;
          script.onload = resolve;
          script.onerror = () => reject(new Error('Could not load required library: ' + source.src));
          document.head.appendChild(script);
        });
        loadedAssets.add(source.src);
        return;
      }
      const script = document.createElement('script');
      script.textContent = source.textContent;
      document.body.appendChild(script);
    }

    async function mount() {
      try {
        const response = await fetch('/legacy.html');
        if (!response.ok) throw new Error('The preserved website template could not be loaded.');
        const parsed = new DOMParser().parseFromString(await response.text(), 'text/html');
        document.title = parsed.title || document.title;
        for (const node of parsed.head.children) {
          if (node.tagName === 'SCRIPT') await addScript(node);
          else if (!['TITLE', 'META'].includes(node.tagName)) document.head.appendChild(node.cloneNode(true));
        }
        root.innerHTML = parsed.body.innerHTML.replace(/<script\\b[\\s\\S]*?<\\/script>/gi, '');
        for (const script of parsed.body.querySelectorAll('script')) await addScript(script);
        if (cancelled) return;
        document.dispatchEvent(new Event('DOMContentLoaded', { bubbles: true }));
        setStatus('ready');
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to start the website.');
          setStatus('error');
        }
      }
    }
    mount();
    return () => { cancelled = true; };
  }, []);

  return <>
    {status === 'loading' && <div className="migration-status">Loading Anjuman community website…</div>}
    {status === 'error' && <div className="migration-error" role="alert">{error}</div>}
    <div id="legacy-site-root" />
  </>;
}
