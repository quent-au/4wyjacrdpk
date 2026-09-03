import type { ReactNode } from 'react';

const REFERENCE_PATTERN =
  /(Polic(?:y|ies) \d+(?:,? \d+)*(?: and \d+)?|Appendix \d+|NPPF paragraph \d+|Flood Zone \d|Source Protection Zone \d|BS5837:2012)/g;

/** Wraps policy and guidance references so a reviewer can scan them quickly. */
export function highlightReferences(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(REFERENCE_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) nodes.push(text.slice(lastIndex, index));
    nodes.push(
      <span
        key={`${index}-${match[0]}`}
        className="font-semibold text-neutral-900 underline decoration-neutral-400 decoration-dotted underline-offset-2"
      >
        {match[0]}
      </span>,
    );
    lastIndex = index + match[0].length;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}
