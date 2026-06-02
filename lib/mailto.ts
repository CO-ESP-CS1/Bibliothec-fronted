export function buildMailtoUrl(params: {
  to: string;
  subject: string;
  body: string;
}): string {
  const query = new URLSearchParams({
    subject: params.subject,
    body: params.body,
  });
  return `mailto:${params.to}?${query.toString()}`;
}

export function buildContactMailto(params: {
  to: string;
  fromEmail: string;
  subject: string;
  message: string;
}): string {
  const body = `De : ${params.fromEmail}\n\n${params.message.trim()}`;
  return buildMailtoUrl({
    to: params.to,
    subject: params.subject.trim(),
    body,
  });
}
