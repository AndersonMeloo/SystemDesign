import { useState } from 'react';
import { narrate, useVoices } from '../lib/speech';
import { resetProgress, settingsStore } from '../lib/store';
import { Icon } from '../viz/kit';

export function SettingsButton() {
  const [open, setOpen] = useState(false);
  const s = settingsStore.use();
  const voices = useVoices();
  return (
    <div className="settings">
      <button className="icon-btn" onClick={() => setOpen((o) => !o)} aria-label="Configurações" title="Voz e progresso">
        <Icon name="sliders" size={18} />
      </button>
      {open && (
        <div className="settings-pop">
          <div className="settings-title">Aparência</div>
          <div className="seg">
            <button className={s.theme === 'dark' ? 'on' : ''} onClick={() => settingsStore.set({ theme: 'dark' })}><Icon name="moon" size={14} /> Escuro</button>
            <button className={s.theme === 'light' ? 'on' : ''} onClick={() => settingsStore.set({ theme: 'light' })}><Icon name="sun" size={14} /> Claro</button>
          </div>
          <div className="settings-title" style={{ marginTop: 8 }}>Narração</div>
          <label className="field">
            <span>Modo</span>
            <div className="seg">
              <button className={s.audio ? 'on' : ''} onClick={() => settingsStore.set({ audio: true })}><Icon name="volume" size={14} /> Áudio</button>
              <button className={!s.audio ? 'on' : ''} onClick={() => settingsStore.set({ audio: false })}><Icon name="mute" size={14} /> Só texto</button>
            </div>
          </label>
          <label className="field">
            <span>Voz</span>
            <select value={s.voice} onChange={(e) => settingsStore.set({ voice: e.target.value })}>
              <option value="">Automática (melhor pt-BR)</option>
              {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
            </select>
          </label>
          {voices.length === 0 && <p className="small dim">Nenhuma voz em português encontrada neste navegador. Use o Edge ou o Chrome para vozes melhores.</p>}
          <label className="field">
            <span>Velocidade {s.rate.toFixed(2)}x</span>
            <input type="range" min={0.75} max={1.75} step={0.05} value={s.rate}
              onChange={(e) => settingsStore.set({ rate: Number(e.target.value) })} />
          </label>
          <button className="btn ghost" onClick={() => narrate(['Olá! Esta é a voz que vai narrar suas aulas de System Design.'], 0, { ...s, audio: true }, () => {}, () => {})}>
            <Icon name="volume" size={14} /> Testar voz
          </button>
          <div className="settings-title" style={{ marginTop: 14 }}>Progresso</div>
          <button className="btn danger" onClick={() => { if (confirm('Apagar todo o progresso salvo neste navegador?')) resetProgress(); }}>
            Zerar progresso
          </button>
          <p className="small dim">Dica: na aula, use <kbd>espaço</kbd> para play/pause e <kbd>←</kbd> <kbd>→</kbd> para trocar de etapa.</p>
        </div>
      )}
    </div>
  );
}
