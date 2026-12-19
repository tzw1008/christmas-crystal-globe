export function renderLetter(text) {
  const paragraphs = text
    .trim()
    .replaceAll('\r', '')
    .split(/\n\s*\n/)
  if (paragraphs.length < 3) throw Error('Letter needs a greeting, body and closing')
  const markup = paragraphs
    .map((part, i) => {
      const tag = i === 0 ? 'strong' : i === paragraphs.length - 1 ? 'em' : 'p'
      const lines = part
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replace(/[^，\n]+，?/g, (phrase) => (tag === 'p' ? '<span>' + phrase + '</span>' : phrase))
        .replaceAll('\n', '<br>')
      return '<' + tag + '>' + lines + '</' + tag + '>'
    })
    .join('\n')
  return '<article id="message" class="personal">' + markup + '</article>'
}
