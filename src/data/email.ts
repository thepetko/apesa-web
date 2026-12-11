export function emailOptions(href: string) {
  if (!href.startsWith('mailto:')) return null;
  const [recipient, query = ''] = href.slice(7).split('?');
  let to: string;
  try { to = decodeURIComponent(recipient); } catch { return null; }
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(to)) return null;
  const params = new URLSearchParams(query);
  const subject = params.get('subject') ?? '';
  const gmail = new URL('https://mail.google.com/mail/');
  gmail.search = new URLSearchParams({ view: 'cm', fs: '1', to, su: subject, body: params.get('body') ?? '' }).toString();
  return { to, subject, gmail: gmail.href, mailto: href };
}
