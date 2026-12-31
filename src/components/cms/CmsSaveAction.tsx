import { createContext, useContext } from 'react';
import { Check, Loader2, Save } from 'lucide-react';

export interface CmsSaveContextValue {
  dirty: boolean;
  saving: boolean;
  resetting: boolean;
  save: () => void;
  discard: () => void;
}

export const CmsSaveContext = createContext<CmsSaveContextValue>({
  dirty: false,
  saving: false,
  resetting: false,
  save: () => {},
  discard: () => {},
});

export function useCmsSave() {
  return useContext(CmsSaveContext);
}

/**
 * Compact inline save control rendered inside CMS subsections so editors always
 * have a clear Save button right beside the content they are changing.
 */
export function SectionSaveButton({ label = 'Save section' }: { label?: string }) {
  const { dirty, saving, resetting, save } = useCmsSave();

  return (
    <button
      type="button"
      onClick={save}
      disabled={saving || resetting}
      className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors whitespace-nowrap disabled:opacity-50 ${
        dirty
          ? 'bg-[#0B4639] text-white hover:bg-[#0D5B4B] ring-2 ring-[#EED592]'
          : 'border border-[#DCE6E2] bg-[#F4F8F6] text-[#0B4639] hover:bg-[#E7F0EC]'
      }`}
      title={dirty ? 'Save & publish your unsaved changes live' : 'Saved live'}
    >
      {saving ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : dirty ? (
        <Save className="h-3.5 w-3.5" />
      ) : (
        <Check className="h-3.5 w-3.5 text-[#0D7A67]" />
      )}
      <span>{saving ? 'Saving…' : dirty ? label : 'Saved'}</span>
    </button>
  );
}
