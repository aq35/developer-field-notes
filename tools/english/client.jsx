import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { App } from './english.jsx';

const examples = JSON.parse(document.querySelector('#english-examples').textContent);
hydrateRoot(document.querySelector('#english-app'), <App examples={examples} />);
