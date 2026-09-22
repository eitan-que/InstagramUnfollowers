import React, { FC } from 'react';
import { CloseIcon } from './icons/Icons';

interface ToastProps {
  readonly show?: boolean;
  readonly style?: 'success' | 'error' | 'warning' | 'info';
  readonly message: string;
  readonly onClose?: () => void;
}

export const Toast: FC<ToastProps> = ({ show = false, style = 'info', message, onClose }) => (
  <div className={`iu-toast iu-toast--${style}${show ? ' is-visible' : ''}`} role='alert'>
    <span className='iu-toast__dot' aria-hidden='true' />
    <p className='iu-toast__msg'>{message}</p>
    <button className='iu-toast__close' onClick={onClose} aria-label='Dismiss notification'>
      <CloseIcon size={15} />
    </button>
  </div>
);
