import React, { FC } from 'react';
import { State } from '../model/state';
import { assertUnreachable } from '../utils/utils';
import { FilterIcon, Logo, SearchIcon, SettingsIcon } from './icons/Icons';

interface ToolbarProps {
  readonly state: State;
  readonly setState: (state: State) => void;
  readonly isActiveProcess: boolean;
  readonly isSidebarOpen: boolean;
  readonly settingsButtonRef: React.RefObject<HTMLButtonElement>;
  readonly onToggleSidebar: () => void;
  readonly onOpenSettings: () => void;
}

export const Toolbar: FC<ToolbarProps> = ({
  state,
  setState,
  isActiveProcess,
  isSidebarOpen,
  settingsButtonRef,
  onToggleSidebar,
  onOpenSettings,
}) => {
  const onBrandClick = () => {
    if (isActiveProcess) {
      return;
    }
    switch (state.status) {
      case 'initial':
        if (confirm('Go back to Instagram?')) {
          location.reload();
        }
        return;
      case 'scanning':
      case 'unfollowing':
        setState({ status: 'initial' });
        return;
      default:
        assertUnreachable(state);
    }
  };

  const onSearch = (value: string) => {
    switch (state.status) {
      case 'initial':
        return;
      case 'scanning':
        setState({ ...state, searchTerm: value });
        return;
      case 'unfollowing':
        setState({ ...state, searchTerm: value });
        return;
      default:
        assertUnreachable(state);
    }
  };

  return (
    <header className='iu-header'>
      <div className='iu-header__inner'>
        {state.status === 'scanning' && (
          <button
            className='iu-iconbtn iu-header__menu'
            onClick={onToggleSidebar}
            aria-label='Open filters and controls'
            aria-controls='iu-controls-sidebar'
            aria-expanded={isSidebarOpen}
          >
            <FilterIcon size={20} />
          </button>
        )}

        <button className='iu-brand' onClick={onBrandClick} title='Back to start'>
          <Logo />
          <span className='iu-brand__name'>Unfollowers</span>
        </button>

        {state.status !== 'initial' && (
          <label className='iu-search'>
            <SearchIcon size={17} className='iu-search__icon' />
            <span className='iu-vh'>Search accounts</span>
            <input
              type='text'
              className='iu-search__input'
              placeholder='Search name or username'
              value={state.searchTerm}
              onChange={e => onSearch(e.currentTarget.value)}
            />
          </label>
        )}

        <button
          ref={settingsButtonRef}
          className='iu-iconbtn iu-header__settings'
          onClick={onOpenSettings}
          aria-label='Settings'
          aria-haspopup='dialog'
        >
          <SettingsIcon size={20} />
        </button>
      </div>

      {state.status === 'scanning' && state.results.length === 0 && (
        <div className='iu-scan-notice' role='status'>
          Accounts will not appear until the scan finishes or nears completion.
        </div>
      )}

      {isActiveProcess && state.status !== 'initial' && (
        <div className='iu-header__progress' role='progressbar' aria-valuenow={state.percentage}>
          <span style={{ width: `${state.percentage}%` }} />
        </div>
      )}
    </header>
  );
};
