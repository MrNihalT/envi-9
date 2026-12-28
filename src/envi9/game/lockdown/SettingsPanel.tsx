import { useId } from "react";
import { LIMITS, type Quality, type Settings } from "./settings";

function Slider({ label, value, range, step, format, onChange }: {
  label: string; value: number; range: readonly [number, number]; step: number; format: (value: number) => string; onChange: (value: number) => void;
}) {
  const id = useId();
  return <div className="ld-setting">
    <label htmlFor={id}>{label}</label>
    <input id={id} type="range" min={range[0]} max={range[1]} step={step} value={value} aria-valuetext={format(value)}
      onChange={event => onChange(Number(event.target.value))} />
    <output htmlFor={id}>{format(value)}</output>
  </div>;
}
function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return <label className="ld-setting ld-setting-toggle">
    <input type="checkbox" checked={value} onChange={event => onChange(event.target.checked)} /><span>{label}</span>
  </label>;
}
const percent = (value: number) => `${Math.round(value * 100)}%`;

export default function SettingsPanel({ settings, onChange }: { settings: Settings; onChange: (settings: Settings) => void }) {
  const set = (change: Partial<Settings>) => onChange({ ...settings, ...change });
  return <details className="ld-settings">
    <summary>Settings</summary>
    <Slider label="Mouse sensitivity" value={settings.mouse} range={LIMITS.mouse} step={.1} format={percent} onChange={mouse => set({ mouse })} />
    <Slider label="Touch sensitivity" value={settings.touch} range={LIMITS.touch} step={.1} format={percent} onChange={touch => set({ touch })} />
    <Slider label="Field of view" value={settings.fov} range={LIMITS.fov} step={1} format={value => `${value}°`} onChange={fov => set({ fov })} />
    <Toggle label="Invert vertical look" value={settings.invert} onChange={invert => set({ invert })} />
    <Toggle label="View bobbing" value={settings.bob} onChange={bob => set({ bob })} />
    <Toggle label="Left-handed layout" value={settings.leftHanded} onChange={leftHanded => set({ leftHanded })} />
    <div className="ld-setting ld-quality" role="group" aria-label="Quality">
      <span aria-hidden="true">Quality</span>
      {(["auto", "low", "high"] as Quality[]).map(quality =>
        <button key={quality} type="button" aria-pressed={settings.quality === quality} onClick={() => set({ quality })}>
          {quality[0].toUpperCase() + quality.slice(1)}
        </button>)}
    </div>
  </details>;
}
