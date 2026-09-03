import { useCallback, useRef } from 'react';
import type { CaseSource } from '../types';

type PickHandler = (fileList: FileList, source: CaseSource) => void;

/**
 * Folder and ZIP pickers share one pair of hidden inputs so any button in the
 * app can open them (`webkitdirectory` cannot be toggled reliably at runtime).
 */
export function useFilePickers(onPicked: PickHandler) {
  const folderInput = useRef<HTMLInputElement>(null);
  const zipInput = useRef<HTMLInputElement>(null);

  const openFolder = useCallback(() => folderInput.current?.click(), []);
  const openZip = useCallback(() => zipInput.current?.click(), []);

  const handleChange = (source: CaseSource) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const { files } = event.target;
    if (files && files.length > 0) onPicked(files, source);
    event.target.value = '';
  };

  const inputs = (
    <>
      <input
        ref={folderInput}
        type="file"
        multiple
        // @ts-expect-error -- non-standard attributes that enable folder selection
        webkitdirectory=""
        directory=""
        className="hidden"
        onChange={handleChange('folder')}
      />
      <input
        ref={zipInput}
        type="file"
        accept=".zip,application/zip"
        className="hidden"
        onChange={handleChange('zip')}
      />
    </>
  );

  return { openFolder, openZip, inputs };
}
