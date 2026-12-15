import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CookieBanner } from './CookieBanner';

afterEach(() => {
  cleanup();
  for (const cookie of document.cookie.split('; ')) document.cookie = cookie.split('=')[0] + '=; Max-Age=0; Path=/';
});

test('legacy dismissal does not enable analytics and refusal is remembered', () => {
  document.cookie = 'party_cookie_consent=accepted; Path=/';
  document.cookie = 'party_lead_first_source=old; Path=/';
  render(<CookieBanner />);
  expect(document.cookie).not.toContain('party_lead_visits_count');
  fireEvent.click(screen.getByText('Подробнее'));
  expect(screen.getByText('политике использования cookie')).toHaveAttribute('href', '/cookies/');
  fireEvent.click(screen.getByText('Отклонить'));
  expect(document.cookie).toContain('party_analytics_v1=no');
  expect(document.cookie).not.toContain('party_lead_');
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent(window, new Event('party:privacy'));
  expect(screen.getByRole('dialog')).toBeInTheDocument();
});

test('accepting enables attribution', () => {
  render(<CookieBanner />);
  fireEvent.click(screen.getByText('Разрешить'));
  expect(document.cookie).toContain('party_analytics_v1=yes');
  expect(document.cookie).toContain('party_lead_visits_count');
});
