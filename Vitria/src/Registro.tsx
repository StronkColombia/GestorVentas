import { useState, type FormEvent } from 'react';

type Trial = { empresa: string; empresaId: string; inicio: string; vencimiento: string };
const input = 'mt-1 w-full rounded-lg border border-slate-300 p-3 text-base focus:outline-[#005B52]';
const primary = 'inline-block rounded-lg bg-[#005B52] px-5 py-3 text-center font-bold text-white disabled:opacity-60';

export function Registro({ panel, close }: {panel:string; close:()=>void}) {
  const [trial, setTrial] = useState<Trial>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/registro/pruebas', {
        method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload)
      });
      if (response.status === 429) return setError('Demasiados intentos. Espera un minuto y vuelve a intentarlo.');
      if (response.status === 400 || response.status === 409) {
        const result = await response.json();
        return setError(result.detail || 'Revisa los datos del formulario.');
      }
      if (response.status !== 201) throw new Error();
      const result: Trial = await response.json();
      form.reset();
      setTrial(result);
    } catch {
      setError('No pudimos confirmar el registro. Verifica la conexión con el servicio de Vitria.');
    } finally { setBusy(false); }
  }

  async function copyId() {
    if (!trial) return;
    try {
      await navigator.clipboard.writeText(trial.empresaId);
      setCopied(true);
    } catch { setError('Selecciona el ID de empresa y cópialo manualmente.'); }
  }

  return <div className="space-y-4 text-[#172B35]">
    <p className="font-bold text-[#005B52]">Vitria Free · 15 días sin tarjeta</p>
    <h2 id="registration" className="text-2xl font-bold">{trial ? 'Tu empresa está lista' : 'Crea tu empresa en Vitria'}</h2>
    {trial ? <>
      <p><strong>{trial.empresa}</strong> tiene su propio inventario y pedidos. Tu prueba termina el {new Date(trial.vencimiento).toLocaleString('es-CO',{dateStyle:'long',timeStyle:'short'})} (hora local).</p>
      <label className="block text-sm font-semibold">ID de empresa
        <input readOnly className={input + ' font-mono text-sm'} value={trial.empresaId} onFocus={e=>e.target.select()}/>
      </label>
      <button className="font-semibold text-[#005B52] underline" onClick={copyId}>{copied ? 'ID copiado' : 'Copiar ID de empresa'}</button>
      <p>Guarda este ID. En el panel reemplaza el ID de empresa por el tuyo e inicia sesión con tu correo y contraseña.</p>
      <a className={primary} href={panel}>Abrir mi panel</a>
    </> : <form onSubmit={submit} className="space-y-3 text-sm font-medium">
      <label className="block">Empresa<input className={input} name="empresa" required maxLength={120} autoComplete="organization"/></label>
      <label className="block">Nombre del responsable<input className={input} name="nombre" required maxLength={120} autoComplete="name"/></label>
      <label className="block">Correo electrónico<input className={input} name="email" type="email" required maxLength={254} autoComplete="email"/></label>
      <label className="block">Contraseña · mínimo 12 caracteres<input className={input} name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required/></label>
      <p className="text-slate-600">La prueba comienza al crear la empresa. Sin cobros automáticos.</p>
      <button className={primary+' w-full'} disabled={busy}>{busy?'Creando empresa…':'Activar mis 15 días gratis'}</button>
    </form>}
    {error && <p role="alert" className="text-red-700">{error}</p>}
    <button disabled={busy} onClick={close} className="text-sm underline">Volver a Vitria</button>
  </div>;
}
