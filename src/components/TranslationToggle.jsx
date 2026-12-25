/**
 * Bottom-right floating pill to switch instantaneously between:
 * English (en) | Bangla (bn) | None (none — Arabic only)
 * Choice is persisted in localStorage by the parent component.
 */

const OPTIONS = [
  { id: 'en', label: 'EN', title: 'English (Sahih International)' },
  { id: 'bn', label: 'বাংলা', title: 'Bangla (Muhiuddin Khan)' },
  { id: 'none', label: 'Arabic', title: 'Arabic only' },
];

export default function TranslationToggle({ value, onChange }) {
  return (
    <div
      className="fixed bottom-4 right-4 z-40 flex items-center rounded-full border border-[#C9A84C]/35 bg-[#051611]/85 p-1 shadow-[0_8px_28px_rgba(0,0,0,0.45)] backdrop-blur-md sm:bottom-5 sm:right-5"
      role="group"
      aria-label="Translation language"
    >
      {OPTIONS.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            title={opt.title}
            onClick={() => onChange(opt.id)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-medium tracking-wide transition-all duration-200 sm:text-xs ${
              opt.id === 'bn' ? 'font-bangla' : ''
            } ${
              active
                ? 'bg-[#C9A84C] text-[#051611] shadow-[0_2px_10px_rgba(201,168,76,0.38)]'
                : 'text-[#DDD3BC]/80 hover:text-[#F4ECD8]'
            }`}
            aria-pressed={active}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
