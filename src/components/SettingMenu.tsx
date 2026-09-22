import React, { FC, useEffect, useRef, useState } from 'react';
import { Timings } from '../model/timings';
import { UserNode } from '../model/user';
import { WhitelistManager } from './WhitelistManager';
import { CloseIcon } from './icons/Icons';
import { DEFAULT_USERS_PER_SEARCH_CYCLE } from '../constants/constants';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

interface SettingMenuProps {
  readonly setSettingState: (state: boolean) => void;
  readonly currentTimings: Timings;
  readonly setTimings: (timings: Timings) => void;
  readonly whitelistedUsers: readonly UserNode[];
  readonly onWhitelistUpdate: (users: readonly UserNode[]) => void;
}

export const SettingMenu: FC<SettingMenuProps> = ({
  setSettingState,
  currentTimings,
  setTimings,
  whitelistedUsers,
  onWhitelistUpdate,
}) => {
  const [timeBetweenSearchCycles, setTimeBetweenSearchCycles] = useState(
    currentTimings.timeBetweenSearchCycles,
  );
  const [timeToWaitAfterFiveSearchCycles, setTimeToWaitAfterFiveSearchCycles] = useState(
    currentTimings.timeToWaitAfterFiveSearchCycles,
  );
  const [timeBetweenUnfollows, setTimeBetweenUnfollows] = useState(currentTimings.timeBetweenUnfollows);
  const [timeToWaitAfterFiveUnfollows, setTimeToWaitAfterFiveUnfollows] = useState(
    currentTimings.timeToWaitAfterFiveUnfollows,
  );
  const [usersPerSearchCycle, setUsersPerSearchCycle] = useState(
    currentTimings.usersPerSearchCycle ?? DEFAULT_USERS_PER_SEARCH_CYCLE,
  );

  const close = () => setSettingState(false);
  const dialogRef = useRef<HTMLFormElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setSettingState(false);
        return;
      }
      if (event.key !== 'Tab') {
        return;
      }

      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
        .filter(element => element.offsetParent !== null);
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [setSettingState]);

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    setTimings({
      timeBetweenSearchCycles,
      timeToWaitAfterFiveSearchCycles,
      timeBetweenUnfollows,
      timeToWaitAfterFiveUnfollows,
      usersPerSearchCycle,
    });
    setSettingState(false);
  };

  return (
    <div className='iu-modal-overlay' onClick={close}>
      <form
        ref={dialogRef}
        className='iu-modal'
        role='dialog'
        aria-modal='true'
        aria-labelledby='iu-settings-title'
        tabIndex={-1}
        onClick={e => e.stopPropagation()}
        onSubmit={handleSave}
      >
        <header className='iu-modal__head'>
          <h3 id='iu-settings-title'>Settings</h3>
          <button
            ref={closeButtonRef}
            type='button'
            className='iu-iconbtn'
            onClick={close}
            aria-label='Close settings'
          >
            <CloseIcon size={18} />
          </button>
        </header>

        <div className='iu-modal__body'>
          <section className='iu-fields'>
            <h4 className='iu-section-title'>Scan &amp; unfollow timing</h4>

            <label className='iu-field'>
              <span className='iu-field__label'>Time between search cycles</span>
              <span className='iu-field__control'>
                <input
                  type='number'
                  min={500}
                  max={999999}
                  value={timeBetweenSearchCycles}
                  onChange={e => setTimeBetweenSearchCycles(Number(e.currentTarget.value))}
                />
                <em>ms</em>
              </span>
            </label>

            <label className='iu-field'>
              <span className='iu-field__label'>Wait after five search cycles</span>
              <span className='iu-field__control'>
                <input
                  type='number'
                  min={4000}
                  max={999999}
                  value={timeToWaitAfterFiveSearchCycles}
                  onChange={e => setTimeToWaitAfterFiveSearchCycles(Number(e.currentTarget.value))}
                />
                <em>ms</em>
              </span>
            </label>

            <label className='iu-field'>
              <span className='iu-field__label'>Time between unfollows</span>
              <span className='iu-field__control'>
                <input
                  type='number'
                  min={1000}
                  max={999999}
                  value={timeBetweenUnfollows}
                  onChange={e => setTimeBetweenUnfollows(Number(e.currentTarget.value))}
                />
                <em>ms</em>
              </span>
            </label>

            <label className='iu-field'>
              <span className='iu-field__label'>Wait after five unfollows</span>
              <span className='iu-field__control'>
                <input
                  type='number'
                  min={70000}
                  max={999999}
                  value={timeToWaitAfterFiveUnfollows}
                  onChange={e => setTimeToWaitAfterFiveUnfollows(Number(e.currentTarget.value))}
                />
                <em>ms</em>
              </span>
            </label>

            <label className='iu-field'>
              <span className='iu-field__label'>Users fetched per request</span>
              <span className='iu-field__control'>
                <input
                  type='number'
                  min={1}
                  max={200}
                  value={usersPerSearchCycle}
                  onChange={e => setUsersPerSearchCycle(Number(e.currentTarget.value))}
                />
                <em>users</em>
              </span>
            </label>

            <div className='iu-callout iu-callout--warn'>
              <strong>Warning —</strong> aggressive timing can get your account temporarily blocked
              or banned. Change these values at your own risk.
            </div>
          </section>

          <hr className='iu-divider' />

          <WhitelistManager whitelistedUsers={whitelistedUsers} onWhitelistUpdate={onWhitelistUpdate} />
        </div>

        <footer className='iu-modal__foot'>
          <button type='button' className='iu-btn iu-btn--soft' onClick={close}>
            Cancel
          </button>
          <button type='submit' className='iu-btn iu-btn--primary'>
            Save changes
          </button>
        </footer>
      </form>
    </div>
  );
};
