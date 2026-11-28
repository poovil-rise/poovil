import React from 'react';

// Small spinning circle, e.g. inside a button while it waits
export const Spinner = ({ size = 16, style }) => (
  <span className="poovil-spinner" style={{ width: size, height: size, ...style }} aria-hidden="true" />
);

// Centred spinner with a message, for a whole section that is loading
export const PageLoader = ({ text = 'Loading...' }) => (
  <div className="poovil-page-loader" role="status" aria-live="polite">
    <span className="poovil-spinner poovil-spinner-lg" aria-hidden="true" />
    <p>{text}</p>
  </div>
);

// Thin animated bar across the top of the page while any request is running
export const TopProgressBar = ({ active }) => (
  <div className={`poovil-top-progress ${active ? 'active' : ''}`} aria-hidden="true" />
);
