import { ShieldAlert, X } from 'lucide-react';
import { useDevMode } from '../context/DevModeContext';

export default function DevModeBanner() {
  const { devMode, lock } = useDevMode();
  if (!devMode) return null;

  return (
    <div className="bg-orange-500 text-white text-sm font-medium px-4 py-2 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <ShieldAlert size={15} />
        <span>Dev Mode is active — classes can be deleted instantly without confirmation</span>
      </div>
      <button
        onClick={lock}
        className="flex items-center gap-1 text-orange-100 hover:text-white transition-colors ml-4"
      >
        <X size={15} />
        Exit
      </button>
    </div>
  );
}
