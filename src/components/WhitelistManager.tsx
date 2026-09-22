import React, { FC, useRef, useState } from 'react';
import { UserNode } from '../model/user';
import { clearWhitelist, exportWhitelist, importWhitelist, mergeWhitelists } from '../utils/whitelist-manager';
import { DownloadIcon, TrashIcon, UploadIcon } from './icons/Icons';

interface WhitelistManagerProps {
  readonly whitelistedUsers: readonly UserNode[];
  readonly onWhitelistUpdate: (users: readonly UserNode[]) => void;
}

export const WhitelistManager: FC<WhitelistManagerProps> = ({ whitelistedUsers, onWhitelistUpdate }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('merge');
  const [message, setMessage] = useState<{ readonly type: 'success' | 'error'; readonly text: string } | null>(null);

  const flash = (type: 'success' | 'error', text: string, ms = 4000) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), ms);
  };

  const handleExport = () => {
    exportWhitelist(whitelistedUsers);
    flash('success', `Exported ${whitelistedUsers.length} accounts`);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) {
      return;
    }
    importWhitelist(
      file,
      importedUsers => {
        if (importMode === 'merge') {
          const merged = mergeWhitelists(whitelistedUsers, importedUsers);
          const added = merged.length - whitelistedUsers.length;
          onWhitelistUpdate(merged);
          flash('success', `Merged — ${added} new account${added === 1 ? '' : 's'} added`, 5000);
        } else {
          onWhitelistUpdate(importedUsers);
          flash('success', `Replaced whitelist with ${importedUsers.length} accounts`, 5000);
        }
      },
      errorMessage => flash('error', errorMessage, 5000),
    );
    event.currentTarget.value = '';
  };

  const handleClear = () => {
    if (!clearWhitelist()) {
      return;
    }
    onWhitelistUpdate([]);
    flash('success', 'Whitelist cleared');
  };

  const isEmpty = whitelistedUsers.length === 0;

  return (
    <div className='iu-whitelist'>
      <div className='iu-whitelist__head'>
        <h4 className='iu-section-title'>Whitelist</h4>
        <span className='iu-badge'>
          {whitelistedUsers.length} account{whitelistedUsers.length === 1 ? '' : 's'}
        </span>
      </div>

      <div
        className={message ? `iu-banner iu-banner--${message.type}` : 'iu-vh'}
        role='status'
        aria-live='polite'
        aria-atomic='true'
      >
        {message?.text}
      </div>

      <button
        type='button'
        className='iu-btn iu-btn--soft iu-whitelist__btn'
        onClick={handleExport}
        disabled={isEmpty}
      >
        <DownloadIcon size={16} /> Export whitelist
      </button>

      <div className='iu-segment' role='radiogroup' aria-label='Import mode'>
        <label className={`iu-segment__opt${importMode === 'merge' ? ' is-active' : ''}`}>
          <input
            type='radio'
            className='iu-vh'
            name='iu-import-mode'
            checked={importMode === 'merge'}
            onChange={() => setImportMode('merge')}
          />
          Merge
        </label>
        <label className={`iu-segment__opt${importMode === 'replace' ? ' is-active' : ''}`}>
          <input
            type='radio'
            className='iu-vh'
            name='iu-import-mode'
            checked={importMode === 'replace'}
            onChange={() => setImportMode('replace')}
          />
          Replace
        </label>
      </div>

      <button
        type='button'
        className='iu-btn iu-btn--soft iu-whitelist__btn'
        onClick={() => fileInputRef.current?.click()}
      >
        <UploadIcon size={16} /> Import whitelist
      </button>
      <input
        ref={fileInputRef}
        type='file'
        accept='.json'
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      <button
        type='button'
        className='iu-btn iu-btn--soft iu-whitelist__btn iu-whitelist__btn--danger'
        onClick={handleClear}
        disabled={isEmpty}
      >
        <TrashIcon size={16} /> Clear whitelist
      </button>

      <p className='iu-whitelist__tip'>
        Whitelisted accounts stay out of the unfollow list. Export yours to keep a backup you can
        import on any device.
      </p>
    </div>
  );
};
