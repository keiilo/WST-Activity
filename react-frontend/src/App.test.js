import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./api/axios', () => ({
  __esModule: true,
  default: { get: jest.fn(() => Promise.reject(new Error('not signed in'))), post: jest.fn() },
}));

test('shows the login screen when there is no session', async () => {
  render(<App />);
  expect(await screen.findByText(/account login/i)).toBeInTheDocument();
});
