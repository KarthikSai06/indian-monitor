import { useIndiaDay } from '../site/india'

export default function ScenePicker({ value, onChange, festivalsOnly = false }) {
  const { phase, occasion } = useIndiaDay()
  return (
    <label className="living-picker">
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
        <path d="M3 15h18m-16 4h14M7 15a5 5 0 0 1 10 0M12 3v3M3 7l2 2m14 0 2-2"/>
      </svg>
      <select value={value} aria-label="Preview artwork" onChange={e=>onChange(e.target.value)}>
        <option value="">Auto · {occasion || (festivalsOnly ? 'Festivals' : phase + ' IST')}</option>
        {!festivalsOnly && <optgroup label="Time of day">
          <option value="morning">Morning mist</option>
          <option value="afternoon">Afternoon</option>
          <option value="evening">Sunset</option>
          <option value="night">Moonlight</option>
        </optgroup>}
        <optgroup label="Celebrations">
          <option value="diwali">Diwali</option>
          <option value="holi">Holi</option>
          <option value="independence">Independence Day</option>
          <option value="onam">Onam</option>
          <option value="pongal">Pongal</option>
        </optgroup>
      </select>
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m2 4 4 4 4-4" /></svg>
    </label>
  )
}
