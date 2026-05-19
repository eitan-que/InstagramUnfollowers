import React, { FC } from "react";
import { Logo, SearchIcon } from "./icons/Icons";

interface NotSearchingProps {
  readonly onScan?: () => void;
}

export const NotSearching: FC<NotSearchingProps> = ({ onScan }) => (
  <div className="iu-landing">
    <div className="iu-landing__card">
      <Logo className="iu-landing__mark" />
      <h1 className="iu-landing__title">See who doesn&apos;t follow you back</h1>
      <p className="iu-landing__subtitle">
        Scan your following list, review the non-followers, and clean things up in a few taps.
      </p>
      <button className="iu-btn iu-btn--primary iu-landing__cta" onClick={onScan}>
        <SearchIcon size={19} />
        Start scan
      </button>
      <p className="iu-landing__note">Runs entirely in your browser — nothing is sent anywhere.</p>
    </div>
  </div>
);
