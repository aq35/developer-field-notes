import React from 'react';
import { renderToString } from 'react-dom/server.browser';
import { App } from './english.jsx';

export function render(examples) {
  return renderToString(<App examples={examples} />);
}
