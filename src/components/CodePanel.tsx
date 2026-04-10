interface CodePanelProps {
  code: string;
}

export default function CodePanel({ code }: CodePanelProps) {
  const lines = code.split('\n');
  return (
    <div className="code-panel">
      <div className="code-gutter">
        {lines.map((_, i) => (
          <span key={i} className="code-gutter-num">{i + 1}</span>
        ))}
      </div>
      <div className="code-body">
        {lines.map((line, i) => {
          const trimmed = line.trim();
          const isComment = trimmed.startsWith('//');
          const isKeyword = /^(input|var|begin|end|if|then|else)\b/.test(trimmed);
          const color = isComment ? '#6a9955' : isKeyword ? '#569cd6' : '#d4d4d4';
          return (
            <span key={i} className="code-line" style={{ color }}>
              {line || ' '}
            </span>
          );
        })}
      </div>
    </div>
  );
}
