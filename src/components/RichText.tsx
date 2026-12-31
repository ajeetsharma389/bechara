import { Fragment, ReactNode } from 'react';
import { parseRichText, RichTextNode } from '../utils/richText';

function renderNodes(nodes: RichTextNode[], keyPrefix: string): ReactNode[] {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (node.type) {
      case 'break':
        return <br key={key} />;
      case 'bold':
        return (
          <strong key={key} className="font-bold">
            {renderNodes(node.children ?? [], key)}
          </strong>
        );
      case 'italic':
        return (
          <em key={key} className="italic">
            {renderNodes(node.children ?? [], key)}
          </em>
        );
      case 'underline':
        return (
          <u key={key} className="underline underline-offset-2 decoration-1">
            {renderNodes(node.children ?? [], key)}
          </u>
        );
      case 'highlight':
        return (
          <mark
            key={key}
            className="rounded px-1 py-0.5 bg-[#FFF0B8] text-[#122621]"
          >
            {renderNodes(node.children ?? [], key)}
          </mark>
        );
      case 'color':
        return (
          <span key={key} style={{ color: node.value }}>
            {renderNodes(node.children ?? [], key)}
          </span>
        );
      case 'font': {
        const fontClass =
          node.value === 'serif'
            ? 'font-serif'
            : node.value === 'mono'
              ? 'font-mono'
              : 'font-sans';
        return (
          <span key={key} className={fontClass}>
            {renderNodes(node.children ?? [], key)}
          </span>
        );
      }
      case 'size': {
        const sizeClass =
          node.value === 'sm'
            ? 'text-[0.875em]'
            : node.value === 'lg'
              ? 'text-[1.15em]'
              : node.value === 'xl'
                ? 'text-[1.35em] leading-snug'
                : 'text-[1em]';
        return (
          <span key={key} className={sizeClass}>
            {renderNodes(node.children ?? [], key)}
          </span>
        );
      }
      default:
        return <Fragment key={key}>{node.text}</Fragment>;
    }
  });
}

export function RichText({ text, className }: { text: string; className?: string }) {
  if (!text) return null;
  const nodes = parseRichText(text);
  if (className) {
    return <span className={className}>{renderNodes(nodes, 'rt')}</span>;
  }
  return <>{renderNodes(nodes, 'rt')}</>;
}
