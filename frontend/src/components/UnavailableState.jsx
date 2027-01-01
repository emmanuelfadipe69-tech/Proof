import { Info } from 'lucide-react';

export default function UnavailableState({ title, children }) {
  return (
    <div className="unavailable-state">
      <Info size={18} aria-hidden="true" />
      <div>
        <h3>{title}</h3>
        <p>{children}</p>
      </div>
    </div>
  );
}
