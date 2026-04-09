const CODE = `//////////////////////////////////////////
// MACD
//////////////////////////////////////////
input FastPeriod(12); SlowPeriod(26);
       TriggerPeriod(9);

var sFast: Float;
    sSlow: Float;
    sTrigger: Float;

begin
  if (CurrentBar > SlowPeriod) then
  begin
    /////////////////////////////
    // Calcula os necessários
    sFast := MediaExp(FastPeriod, Close);
    sSlow := MediaExp(SlowPeriod, Close);
    sTrigger := MediaExp(TriggerPeriod,
                  sFast - sSlow);

    //////////////////////
    // Desenha o resultado
    Plot (sFast - sSlow);
    Plot2 (sTrigger);
  end;
end;`.split('\n');

export default function CodePanel() {
  return (
    <div className="code-panel">
      <div className="code-gutter">
        {CODE.map((_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      <div className="code-content">
        <pre style={{ color: 'var(--text-base)', fontSize: 12, lineHeight: '16px' }}>
          {CODE.map((line, i) => {
            // Simple syntax highlighting
            const isComment = line.trimStart().startsWith('//');
            const isKeyword = /^(input|var|begin|end|if|then|else)\b/.test(line.trim()) ||
                              /\b(begin|end|if|then|else)\b/.test(line);
            const color = isComment ? '#6a9955' : isKeyword ? undefined : undefined;
            return (
              <span key={i} style={{ display: 'block', color }}>
                {line || ' '}
              </span>
            );
          })}
        </pre>
      </div>
    </div>
  );
}
