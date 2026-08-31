import React from 'react';
import ReactDOM from 'react-dom';
import { act } from 'react-dom/test-utils';
import App from './App';

it('renders the app title and image dropzone', () => {
  const container = document.createElement('div');
  document.body.appendChild(container);

  act(() => {
    ReactDOM.render(<App />, container);
  });

  expect(container.textContent).toContain('Tomato Disease Detection');
  expect(container.textContent).toContain('Drag and drop an image of a tomato leaf');

  ReactDOM.unmountComponentAtNode(container);
  container.remove();
});
