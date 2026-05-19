import React, { FC, useState } from "react";
import { State } from "../model/state";
import { Timings } from "../model/timings";
import { UserNode } from "../model/user";
import { assertUnreachable } from "../utils/utils";
import { SettingMenu } from "./SettingMenu";
import { Logo, SearchIcon, SettingsIcon, FilterIcon } from "./icons/Icons";

interface ToolbarProps {
  readonly state: State;
  readonly setState: (state: State) => void;
  readonly isActiveProcess: boolean;
  readonly currentTimings: Timings;
  readonly setTimings: (timings: Timings) => void;
  readonly whitelistedUsers: readonly UserNode[];
  readonly onWhitelistUpdate: (users: readonly UserNode[]) => void;
  readonly onToggleSidebar: () => void;
}

export const Toolbar: FC<ToolbarProps> = ({
  state,
  setState,
  isActiveProcess,
  currentTimings,
  setTimings,
  whitelistedUsers,
  onWhitelistUpdate,
  onToggleSidebar,
}) => {
  const [settingsOpen, setSettingsOpen] = useState(false);

  const onBrandClick = () => {
    if (isActiveProcess) {
      return;
    }
    switch (state.status) {
      case "initial":
        if (confirm("Go back to Instagram?")) {
          location.reload();
        }
        return;
      case "scanning":
      case "unfollowing":
        setState({ status: "initial" });
        return;
      default:
        assertUnreachable(state);
    }
  };

  const onSearch = (value: string) => {
    switch (state.status) {
      case "initial":
        return;
      case "scanning":
        setState({ ...state, searchTerm: value });
        return;
      case "unfollowing":
        setState({ ...state, searchTerm: value });
        return;
      default:
        assertUnreachable(state);
    }
  };

  return (
    <header className="iu-header">
      <div className="iu-header__inner">
        {state.status === "scanning" && (
          <button
            className="iu-iconbtn iu-header__menu"
            onClick={onToggleSidebar}
            aria-label="Open filters and controls"
          >
            <FilterIcon size={20} />
          </button>
        )}

        <button className="iu-brand" onClick={onBrandClick} title="Back to start">
          <Logo />
          <span className="iu-brand__name">Unfollowers</span>
        </button>

        {state.status !== "initial" && (
          <label className="iu-search">
            <SearchIcon size={17} className="iu-search__icon" />
            <input
              type="text"
              className="iu-search__input"
              placeholder="Search name or username"
              value={state.searchTerm}
              onChange={(e) => onSearch(e.currentTarget.value)}
            />
          </label>
        )}

        {state.status === "initial" && (
          <button
            className="iu-iconbtn iu-header__settings"
            onClick={() => setSettingsOpen(true)}
            aria-label="Settings"
          >
            <SettingsIcon size={20} />
          </button>
        )}
      </div>

      {isActiveProcess && state.status !== "initial" && (
        <div className="iu-header__progress" role="progressbar" aria-valuenow={state.percentage}>
          <span style={{ width: `${state.percentage}%` }} />
        </div>
      )}

      {settingsOpen && (
        <SettingMenu
          setSettingState={setSettingsOpen}
          currentTimings={currentTimings}
          setTimings={setTimings}
          whitelistedUsers={whitelistedUsers}
          onWhitelistUpdate={onWhitelistUpdate}
        />
      )}
    </header>
  );
};
