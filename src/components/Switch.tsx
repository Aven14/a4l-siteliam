interface SwitchProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
}

export default function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className="switch"
      onClick={onChange}
      disabled={disabled}
    >
      <span className="switch-track" aria-hidden="true">
        <span className="switch-dot" />
      </span>
      <span className="switch-label">{label}</span>
    </button>
  );
}
