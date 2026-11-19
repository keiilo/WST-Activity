import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./api/axios', () => ({
  __esModule: true,
  default: { get: jest.fn(() => new Promise(() => {})), post: jest.fn() },
}));

test('opens straight to the dashboard without a login', () => {
  render(<App />);
  expect(screen.getByText(/loading stats/i)).toBeInTheDocument();
});
