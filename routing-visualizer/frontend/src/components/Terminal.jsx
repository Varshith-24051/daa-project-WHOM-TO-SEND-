import React, { useEffect, useRef } from 'react';

export default function Terminal({ logs, currentLogIndex }) {
    const terminalRef = useRef(null);

    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [currentLogIndex, logs]);

    const visibleLogs = logs.slice(0, currentLogIndex + 1);

    const getLineStyles = (line) => {
        // Reductive/Danger Operations
        if (line.includes('Strip') || line.includes('AND NOT') || line.includes('Remov') || line.includes('remov')) {
            return { type: 'DANGER', class: 'danger' };
        }

        // Critical Actions / Firing
        if (line.includes('[FIRE]') || line.includes('Partitioning') || line.includes('Header') || line.includes('Processing')) {
            return { type: 'ACTION', class: 'action' };
        }

        // Default standard/success
        return { type: 'UPDATE', class: 'success' };
    };

    return (
        <div className="terminal-section">
            <div className="terminal-header">
                <span>TIME</span>
                <span>EVENT</span>
                <span>DATA</span>
            </div>
            <div className="terminal-body" ref={terminalRef}>
                {visibleLogs.map((line, idx) => {
                    const style = getLineStyles(line);
                    // generate a fake precise timestamp (Bloomberg style) like 09:34:12.451
                    const timeMs = (new Date().getTime() - ((logs.length - idx) * 100)).toString();
                    const fakeTime = `${timeMs.slice(-6, -4)}:${timeMs.slice(-4, -2)}:${timeMs.slice(-2)}.${Math.floor(Math.random() * 999).toString().padStart(3, '0')}`;

                    return (
                        <div key={idx} className="terminal-line-container">
                            <div className="term-col ticker-time">{fakeTime}</div>
                            <div className={`term-col ticker-type ${style.class}`}>{style.type}</div>
                            <div className={`term-col ticker-msg ${style.class}`}>{line}</div>
                        </div>
                    );
                })}
                {visibleLogs.length > 0 && currentLogIndex < logs.length - 1 && (
                    <div className="terminal-line-container" style={{ animation: 'pulse-green 1s infinite' }}>
                        <div className="term-col ticker-time">--:--:--.---</div>
                        <div className="term-col ticker-type success">AWAIT</div>
                        <div className="term-col ticker-msg success">_</div>
                    </div>
                )}
            </div>
        </div>
    );
}
