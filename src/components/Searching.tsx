import React, { FC, useEffect, useRef, useState } from 'react';
import { State } from '../model/state';
import { UserNode } from '../model/user';
import { ScanningFilter } from '../model/scanning-filter';
import { ScanningTab } from '../model/scanning-tab';
import {
  assertUnreachable,
  copyListToClipboard,
  exportToCSV,
  exportToJSON,
  getCurrentPageUnfollowers,
  getMaxPage,
  getUsersForDisplay,
  isWithoutProfilePicture,
} from '../utils/utils';
import { WHITELISTED_RESULTS_STORAGE_KEY } from '../constants/constants';
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  LockIcon,
  PauseIcon,
  PlayIcon,
  SparkleIcon,
  StarIcon,
} from './icons/Icons';

interface SearchingProps {
  readonly state: State;
  readonly setState: React.Dispatch<React.SetStateAction<State>>;
  readonly scanningPaused: boolean;
  readonly pauseScan: () => void;
  readonly handleScanFilter: (e: React.ChangeEvent<HTMLInputElement>) => void;
  readonly toggleUser: (checked: boolean, user: UserNode) => void;
  readonly toggleAllUsers: (e: React.ChangeEvent<HTMLInputElement>) => void;
  readonly toggleCurrentPageUsers: (e: React.ChangeEvent<HTMLInputElement>) => void;
  readonly isSidebarOpen: boolean;
  readonly onCloseSidebar: () => void;
}

const FILTERS: ReadonlyArray<{ readonly name: keyof ScanningFilter; readonly label: string }> = [
  { name: 'showNonFollowers', label: 'Non-followers' },
  { name: 'showFollowers', label: 'Followers' },
  { name: 'showVerified', label: 'Verified' },
  { name: 'showPrivate', label: 'Private' },
  { name: 'showWithOutProfilePicture', label: 'No photo' },
];

const MOBILE_SIDEBAR_QUERY = '(max-width: 768px)';
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

const stop = (e: React.MouseEvent<HTMLElement>) => e.stopPropagation();

export const Searching: FC<SearchingProps> = ({
  state,
  setState,
  scanningPaused,
  pauseScan,
  handleScanFilter,
  toggleUser,
  toggleAllUsers,
  toggleCurrentPageUsers,
  isSidebarOpen,
  onCloseSidebar,
}) => {
  const [isMobileSidebar, setIsMobileSidebar] = useState(() => matchMedia(MOBILE_SIDEBAR_QUERY).matches);
  const sidebarRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const mainContentRef = useRef<HTMLDivElement>(null);
  const mobileActionRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const mediaQuery = matchMedia(MOBILE_SIDEBAR_QUERY);
    const handleChange = () => setIsMobileSidebar(mediaQuery.matches);
    handleChange();
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const sidebar = sidebarRef.current;
    if (!sidebar) {
      return;
    }
    if (isMobileSidebar && !isSidebarOpen) {
      sidebar.setAttribute('inert', '');
    } else {
      sidebar.removeAttribute('inert');
    }
    return () => sidebar.removeAttribute('inert');
  }, [isMobileSidebar, isSidebarOpen]);

  useEffect(() => {
    const sidebar = sidebarRef.current;
    if (!isMobileSidebar || !isSidebarOpen || !sidebar) {
      return;
    }

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const backgroundElements = [
      document.querySelector<HTMLElement>('.iu-header'),
      mainContentRef.current,
      mobileActionRef.current,
    ].filter((element): element is HTMLElement => element !== null);

    backgroundElements.forEach(element => {
      element.setAttribute('inert', '');
      element.setAttribute('aria-hidden', 'true');
    });
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseSidebar();
        return;
      }
      if (event.key !== 'Tab') {
        return;
      }

      const focusable = Array.from(sidebar.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
        .filter(element => element.offsetParent !== null);
      if (focusable.length === 0) {
        event.preventDefault();
        sidebar.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === sidebar)) {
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
      backgroundElements.forEach(element => {
        element.removeAttribute('inert');
        element.removeAttribute('aria-hidden');
      });
      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };
  }, [isMobileSidebar, isSidebarOpen, onCloseSidebar]);

  if (state.status !== 'scanning') {
    return null;
  }

  const usersForDisplay = getUsersForDisplay(
    state.results,
    state.whitelistedResults,
    state.currentTab,
    state.searchTerm,
    state.filter,
  );
  const maxPage = getMaxPage(usersForDisplay);
  const pageUsers = getCurrentPageUnfollowers(usersForDisplay, state.page);
  const scanComplete = state.percentage >= 100;

  const selectedIds = new Set(state.selectedResults.map(u => u.id));
  const whitelistedIds = new Set(state.whitelistedResults.map(u => u.id));
  const allPageSelected = pageUsers.length > 0 && pageUsers.every(u => selectedIds.has(u.id));
  const allDisplayedSelected = usersForDisplay.length > 0 && usersForDisplay.every(u => selectedIds.has(u.id));

  const nonFollowers = state.results.filter(u => !u.follows_viewer).length;
  const verifiedCount = state.results.filter(u => u.is_verified).length;
  const privateCount = state.results.filter(u => u.is_private).length;
  const whitelistedShown = state.results.filter(u => whitelistedIds.has(u.id)).length;
  const nonWhitelistedShown = state.results.length - whitelistedShown;

  const updateState = (patch: Partial<typeof state>) => setState({ ...state, ...patch });

  const toggleWhitelist = (user: UserNode) => {
    const next = whitelistedIds.has(user.id)
      ? state.whitelistedResults.filter(r => r.id !== user.id)
      : [...state.whitelistedResults, user];
    localStorage.setItem(WHITELISTED_RESULTS_STORAGE_KEY, JSON.stringify(next));
    updateState({ whitelistedResults: next });
  };

  const selectMatching = (predicate: (u: UserNode) => boolean) => {
    const toAdd = usersForDisplay.filter(u => predicate(u) && !selectedIds.has(u.id));
    updateState({ selectedResults: [...state.selectedResults, ...toAdd] });
  };

  const handleSelectedWhitelistAction = () => {
    if (state.selectedResults.length === 0) {
      return;
    }

    let whitelistedResults: readonly UserNode[];
    switch (state.currentTab) {
      case 'non_whitelisted': {
        const usersToAdd = state.selectedResults.filter(user => !whitelistedIds.has(user.id));
        whitelistedResults = [...state.whitelistedResults, ...usersToAdd];
        break;
      }
      case 'whitelisted': {
        const selectedUserIds = new Set(state.selectedResults.map(user => user.id));
        whitelistedResults = state.whitelistedResults.filter(user => !selectedUserIds.has(user.id));
        break;
      }
      default:
        assertUnreachable(state.currentTab);
    }

    localStorage.setItem(WHITELISTED_RESULTS_STORAGE_KEY, JSON.stringify(whitelistedResults));
    updateState({ whitelistedResults, selectedResults: [] });
  };

  const switchTab = (tab: ScanningTab) => {
    if (state.currentTab !== tab) {
      updateState({ currentTab: tab, page: 1 });
    }
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= maxPage) {
      updateState({ page });
    }
  };

  const startUnfollow = () => {
    if (!confirm('Are you sure you want to unfollow the selected accounts?')) {
      return;
    }
    setState(prev => {
      if (prev.status !== 'scanning') {
        return prev;
      }
      if (prev.selectedResults.length === 0) {
        alert('Select at least one account to unfollow');
        return prev;
      }
      const next: State = {
        ...prev,
        status: 'unfollowing',
        percentage: 0,
        unfollowLog: [],
        filter: { showSucceeded: true, showFailed: true },
      };
      return next;
    });
  };

  const selectedCount = state.selectedResults.length;
  let lastLetter = '';

  return (
    <div className='iu-layout'>
      <div
        className={`iu-backdrop${isSidebarOpen ? ' is-open' : ''}`}
        onClick={onCloseSidebar}
        aria-hidden='true'
      />

      <aside
        id='iu-controls-sidebar'
        ref={sidebarRef}
        className={`iu-sidebar${isSidebarOpen ? ' is-open' : ''}`}
        role={isMobileSidebar ? 'dialog' : undefined}
        aria-modal={isMobileSidebar && isSidebarOpen ? true : undefined}
        aria-labelledby={isMobileSidebar ? 'iu-controls-title' : undefined}
        aria-hidden={isMobileSidebar ? !isSidebarOpen : undefined}
        tabIndex={isMobileSidebar ? -1 : undefined}
      >
        <div className='iu-sidebar__head'>
          <span id='iu-controls-title'>Controls</span>
          <button ref={closeButtonRef} className='iu-iconbtn' onClick={onCloseSidebar} aria-label='Close controls'>
            <CloseIcon size={18} />
          </button>
        </div>

        <div className='iu-sidebar__body'>
          <section className='iu-panel'>
            <h3 className='iu-panel__title'>Filters</h3>
            <div className='iu-chips'>
              {FILTERS.map(f => (
                <label
                  key={f.name}
                  className={`iu-chip${state.filter[f.name] ? ' is-active' : ''}`}
                >
                  <input
                    type='checkbox'
                    className='iu-vh'
                    name={f.name}
                    checked={state.filter[f.name]}
                    onChange={handleScanFilter}
                  />
                  {f.label}
                </label>
              ))}
            </div>
          </section>

          <section className='iu-panel'>
            <h3 className='iu-panel__title'>
              <SparkleIcon size={15} /> Quick select
            </h3>
            <div className='iu-panel__grid'>
              <button className='iu-btn iu-btn--soft' onClick={() => selectMatching(u => u.is_verified)}>
                Verified
              </button>
              <button className='iu-btn iu-btn--soft' onClick={() => selectMatching(u => u.is_private)}>
                Private
              </button>
              <button className='iu-btn iu-btn--soft' onClick={() => selectMatching(isWithoutProfilePicture)}>
                No photo
              </button>
              <button
                className='iu-btn iu-btn--soft'
                onClick={() => updateState({ selectedResults: [] })}
              >
                Clear
              </button>
            </div>
          </section>

          {selectedCount > 0 && (
            <button className='iu-btn iu-btn--ghost iu-bulk-whitelist' onClick={handleSelectedWhitelistAction}>
              <StarIcon size={15} filled={state.currentTab === 'whitelisted'} />
              {state.currentTab === 'non_whitelisted' ? 'Whitelist' : 'Unwhitelist'} selected ({selectedCount})
            </button>
          )}

          <section className='iu-panel'>
            <h3 className='iu-panel__title'>Export {state.currentTab === 'whitelisted' ? 'whitelisted' : 'list'}</h3>
            <div className='iu-panel__grid iu-panel__grid--3'>
              <button className='iu-btn iu-btn--soft' onClick={() => copyListToClipboard(usersForDisplay)}>
                <CopyIcon size={15} /> Copy
              </button>
              <button className='iu-btn iu-btn--soft' onClick={() => exportToJSON(usersForDisplay)}>
                <DownloadIcon size={15} /> JSON
              </button>
              <button className='iu-btn iu-btn--soft' onClick={() => exportToCSV(usersForDisplay)}>
                <DownloadIcon size={15} /> CSV
              </button>
            </div>
          </section>

          <section className='iu-panel iu-statbox'>
            <div className='iu-statbox__row'>
              <span>Displayed</span>
              <strong>{usersForDisplay.length}</strong>
            </div>
            <div className='iu-statbox__row'>
              <span>Whitelisted</span>
              <strong>{state.whitelistedResults.length}</strong>
            </div>
          </section>

          {!scanComplete && (
            <button className='iu-btn iu-btn--ghost' onClick={pauseScan}>
              {scanningPaused ? <PlayIcon size={15} /> : <PauseIcon size={15} />}
              {scanningPaused ? 'Resume scan' : 'Pause scan'}
            </button>
          )}
        </div>

        <button
          className='iu-btn iu-btn--danger iu-sidebar__action iu-unfollow-desktop'
          onClick={startUnfollow}
          disabled={selectedCount === 0}
        >
          Unfollow {selectedCount > 0 ? `(${selectedCount})` : ''}
        </button>
      </aside>

      <div ref={mainContentRef} className='iu-main'>
        {!scanComplete && (
          <div className='iu-scanbanner'>
            <span className='iu-spinner' aria-hidden='true' />
            <span>
              Scanning your following list… <strong>{state.percentage}%</strong>
            </span>
          </div>
        )}

        <div className='iu-metrics'>
          <div className='iu-metric'>
            <strong>{state.results.length}</strong>
            <span>Scanned</span>
          </div>
          <div className='iu-metric iu-metric--accent'>
            <strong>{nonFollowers}</strong>
            <span>Non-followers</span>
          </div>
          <div className='iu-metric'>
            <strong>{verifiedCount}</strong>
            <span>Verified</span>
          </div>
          <div className='iu-metric'>
            <strong>{privateCount}</strong>
            <span>Private</span>
          </div>
        </div>

        <div className='iu-tabs'>
          <button
            className={`iu-tab${state.currentTab === 'non_whitelisted' ? ' is-active' : ''}`}
            onClick={() => switchTab('non_whitelisted')}
          >
            Not whitelisted <span className='iu-tab__count'>{nonWhitelistedShown}</span>
          </button>
          <button
            className={`iu-tab${state.currentTab === 'whitelisted' ? ' is-active' : ''}`}
            onClick={() => switchTab('whitelisted')}
          >
            Whitelisted <span className='iu-tab__count'>{whitelistedShown}</span>
          </button>
        </div>

        <div className='iu-listbar'>
          <label className='iu-listbar__select'>
            <input
              type='checkbox'
              className='iu-checkbox'
              checked={allPageSelected}
              disabled={!scanComplete || pageUsers.length === 0}
              onChange={toggleCurrentPageUsers}
            />
            <span>Select page</span>
          </label>

          {usersForDisplay.length > 0 && (
            <label className='iu-listbar__select'>
              <input
                type='checkbox'
                className='iu-checkbox'
                checked={allDisplayedSelected}
                disabled={!scanComplete}
                onChange={toggleAllUsers}
              />
              <span>All {usersForDisplay.length}</span>
            </label>
          )}

          <span className='iu-listbar__count'>{selectedCount} selected</span>

          <div className='iu-pager'>
            <button
              className='iu-iconbtn'
              onClick={() => goToPage(state.page - 1)}
              disabled={state.page <= 1}
              aria-label='Previous page'
            >
              <ChevronLeftIcon size={16} />
            </button>
            <span>
              {state.page} / {maxPage}
            </span>
            <button
              className='iu-iconbtn'
              onClick={() => goToPage(state.page + 1)}
              disabled={state.page >= maxPage}
              aria-label='Next page'
            >
              <ChevronRightIcon size={16} />
            </button>
          </div>
        </div>

        <div className='iu-results'>
          {pageUsers.length === 0 ? (
            <div className='iu-empty'>
              <SparkleIcon size={30} />
              <p>
                {state.results.length === 0
                  ? 'Scanning your following list — results will appear here.'
                  : 'No accounts match the current filters or tab.'}
              </p>
            </div>
          ) : (
            pageUsers.map(user => {
              const letter = user.username.charAt(0).toUpperCase();
              const showLetter = letter !== lastLetter;
              lastLetter = letter;
              const isSelected = selectedIds.has(user.id);
              const isWhitelisted = whitelistedIds.has(user.id);
              return (
                <React.Fragment key={user.id}>
                  {showLetter && <div className='iu-letter'>{letter}</div>}
                  <div className={`iu-row${isSelected ? ' is-selected' : ''}`}>
                    <a
                      className='iu-row__avatar'
                      href={`/${user.username}`}
                      target='_blank'
                      rel='noreferrer'
                      onClick={stop}
                    >
                      <img src={user.profile_pic_url} alt={user.username} loading='lazy' />
                    </a>
                    <div className='iu-row__info'>
                      <span className='iu-row__top'>
                        <a
                          className='iu-row__name'
                          href={`/${user.username}`}
                          target='_blank'
                          rel='noreferrer'
                          onClick={stop}
                        >
                          {user.username}
                        </a>
                        {user.is_verified && (
                          <span className='iu-verified' title='Verified'>
                            <CheckIcon size={9} />
                          </span>
                        )}
                        {user.is_private && (
                          <span className='iu-tag'>
                            <LockIcon size={10} /> Private
                          </span>
                        )}
                      </span>
                      {user.full_name && <span className='iu-row__fullname'>{user.full_name}</span>}
                    </div>
                    <button
                      className={`iu-star${isWhitelisted ? ' is-active' : ''}`}
                      title={isWhitelisted ? 'Remove from whitelist' : 'Add to whitelist'}
                      onClick={e => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleWhitelist(user);
                      }}
                    >
                      <StarIcon size={19} filled={isWhitelisted} />
                    </button>
                    <input
                      type='checkbox'
                      className='iu-checkbox iu-row__check'
                      checked={isSelected}
                      onChange={e => toggleUser(e.currentTarget.checked, user)}
                      aria-label={`Select ${user.username} to unfollow`}
                    />
                  </div>
                </React.Fragment>
              );
            })
          )}
        </div>
      </div>

      <button
        ref={mobileActionRef}
        className='iu-btn iu-btn--danger iu-unfollow-mobile'
        onClick={startUnfollow}
        disabled={selectedCount === 0}
      >
        Unfollow {selectedCount > 0 ? `(${selectedCount})` : ''}
      </button>
    </div>
  );
};
