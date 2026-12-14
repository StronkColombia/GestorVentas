import { Registro } from './Registro';
import { useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { VitriaLandingPage } from './vitria/VitriaLandingPage';
import './index.css';

const panel = import.meta.env.VITE_PANEL_URL || 'http://127.0.0.1:5184/';

function Vitria() {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <VitriaLandingPage
      onNavigateLogin={() => location.assign(panel)}
      onNavigateRegister={() => dialog.current?.showModal()}
      onNavigateDemoPanel={() => {
        const demo = document.querySelector('#inicio [role="tablist"]');
        demo?.scrollIntoView({block:'center', behavior:'smooth'});
        demo?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({preventScroll:true});
      }}
    />
    <dialog ref={dialog} aria-labelledby="registration" className="m-auto max-w-md rounded-2xl p-7 backdrop:bg-slate-950/50">
      <Registro panel={panel} close={() => dialog.current?.close()}/>
    </dialog>
  </>;
}

createRoot(document.getElementById('root')!).render(<Vitria/>);
