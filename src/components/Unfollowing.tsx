import React, { FC } from "react";
import { State } from "../model/state";
import { UnfollowFilter } from "../model/unfollow-filter";
import { getUnfollowLogForDisplay } from "../utils/utils";
import { CheckIcon, CrossIcon } from "./icons/Icons";

interface UnfollowingProps {
  readonly state: State;
  readonly handleUnfollowFilter: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const LOG_FILTERS: readonly { readonly name: keyof UnfollowFilter; readonly label: string }[] = [
  { name: "showSucceeded", label: "Succeeded" },
  { name: "showFailed", label: "Failed" },
];

export const Unfollowing: FC<UnfollowingProps> = ({ state, handleUnfollowFilter }) => {
  if (state.status !== "unfollowing") {
    return null;
  }

  const entries = getUnfollowLogForDisplay(state.unfollowLog, state.searchTerm, state.filter);
  const processed = state.unfollowLog.length;
  const total = state.selectedResults.length;
  const succeeded = state.unfollowLog.filter((e) => e.unfollowedSuccessfully).length;
  const failed = processed - succeeded;
  const done = processed === total;

  return (
    <div className="iu-unfollowing">
      <section className={`iu-progresscard${done ? " is-done" : ""}`}>
        <div className="iu-progresscard__head">
          <h2>{done ? "All done" : "Unfollowing…"}</h2>
          <span className="iu-progresscard__count">
            {processed}
            <em>&nbsp;/ {total}</em>
          </span>
        </div>
        <div className="iu-progresstrack">
          <span style={{ width: `${state.percentage}%` }} />
        </div>
        <div className="iu-progresscard__stats">
          <span className="iu-pill iu-pill--ok">
            <CheckIcon size={13} /> {succeeded} unfollowed
          </span>
          {failed > 0 && (
            <span className="iu-pill iu-pill--bad">
              <CrossIcon size={13} /> {failed} failed
            </span>
          )}
        </div>
      </section>

      <div className="iu-chips iu-chips--inline">
        {LOG_FILTERS.map((f) => (
          <label key={f.name} className={`iu-chip${state.filter[f.name] ? " is-active" : ""}`}>
            <input
              type="checkbox"
              className="iu-vh"
              name={f.name}
              checked={state.filter[f.name]}
              onChange={handleUnfollowFilter}
            />
            {f.label}
          </label>
        ))}
      </div>

      <div className="iu-results">
        {entries.length === 0 ? (
          <div className="iu-empty">
            <p>No log entries match the current filters.</p>
          </div>
        ) : (
          entries.map((entry, index) => (
            <div className="iu-logrow" key={entry.user.id}>
              <img
                className="iu-logrow__avatar"
                src={entry.user.profile_pic_url}
                alt={entry.user.username}
                loading="lazy"
              />
              <a
                className="iu-logrow__name"
                href={`/${entry.user.username}`}
                target="_blank"
                rel="noreferrer"
              >
                {entry.user.username}
              </a>
              <span className="iu-logrow__index">#{index + 1}</span>
              <span
                className={`iu-status${
                  entry.unfollowedSuccessfully ? " iu-status--ok" : " iu-status--bad"
                }`}
              >
                {entry.unfollowedSuccessfully ? <CheckIcon size={13} /> : <CrossIcon size={13} />}
                {entry.unfollowedSuccessfully ? "Unfollowed" : "Failed"}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
