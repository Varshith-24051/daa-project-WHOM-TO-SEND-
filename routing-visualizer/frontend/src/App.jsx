import React, { useState, useEffect, useRef } from 'react';
import ReactFlow, { Background, Controls, useNodesState, useEdgesState } from 'reactflow';
import 'reactflow/dist/style.css';
import Terminal from './components/Terminal';
import './index.css';

const DEFAULT_GRAPH_TEXT = `8
S A
S B
A C
A D
B E
B F
D G
C G
S
3
C F G
"DATA_PACKET: [DAA_PROJECT_ROUTING_TEST]"`;

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [rawText, setRawText] = useState(DEFAULT_GRAPH_TEXT);
  const [parsedSource, setParsedSource] = useState('');
  const [parsedTargets, setParsedTargets] = useState([]);
  const [payloadMessage, setPayloadMessage] = useState('');

  // Simulation State
  const [logs, setLogs] = useState([]);
  const [events, setEvents] = useState([]);
  const [currentLogIndex, setCurrentLogIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(300);

  const timerRef = useRef(null);

  const parseTextAndGenerateGraph = () => {
    try {
      const lines = rawText.trim().split('\n').map(l => l.trim()).filter(Boolean);
      if (lines.length < 4) return;

      let pMessage = '';
      let targetOffset = 1;
      let lastLine = lines[lines.length - 1];

      // Extract payload
      if (lastLine.startsWith('"') && lastLine.endsWith('"')) {
        pMessage = lastLine;
        targetOffset = 2;
      }
      setPayloadMessage(pMessage);

      const targetLine = lines[lines.length - targetOffset];
      const numTargetsLine = lines[lines.length - targetOffset - 1];

      const hasTargetCount = !isNaN(parseInt(numTargetsLine));
      const sourceLine = hasTargetCount ? lines[lines.length - targetOffset - 2] : lines[lines.length - targetOffset - 1];
      const edgesEndIdx = hasTargetCount ? lines.length - targetOffset - 2 : lines.length - targetOffset - 1;

      const source = sourceLine;
      const targets = targetLine.split(/\s+/);

      const newEdges = [];
      const nodesSet = new Set();

      const startIdx = (!isNaN(parseInt(lines[0])) && lines[0].split(/\s+/).length === 1) ? 1 : 0;

      for (let i = startIdx; i < edgesEndIdx; i++) {
        const parts = lines[i].split(/\s+/);
        if (parts.length >= 2) {
          const u = parts[0];
          const v = parts[1];
          newEdges.push({ id: `e${u}-${v}`, source: u, target: v });
          nodesSet.add(u);
          nodesSet.add(v);
        }
      }

      nodesSet.add(source);
      targets.forEach(t => nodesSet.add(t));

      const placedPositions = [];
      const NODE_RADIUS = 65; // 50px geometry + 15px safe spacing margin

      const newNodes = Array.from(nodesSet).map((id) => {
        let cName = 'custom-node';
        if (id === source) cName += ' node-source';
        else if (targets.includes(id)) cName += ' node-target';

        let x = 0, y = 0;
        let attempts = 0;
        let overlapping = true;

        // Naive collision prevention: keep guessing random coordinates until we find empty space
        while (overlapping && attempts < 1000) {
          // Spread nodes widely across a large generic virtual frame (1200x800)
          x = 100 + Math.random() * 1000;
          y = 100 + Math.random() * 600;

          overlapping = placedPositions.some(p => {
            const dx = p.x - x;
            const dy = p.y - y;
            return Math.sqrt(dx * dx + dy * dy) < NODE_RADIUS;
          });
          attempts++;
        }

        placedPositions.push({ x, y });

        return {
          id,
          data: { label: id },
          position: { x, y },
          className: cName
        };
      });

      setNodes(newNodes);
      setEdges(newEdges);
      setParsedSource(source);
      setParsedTargets(targets);

    } catch (e) {
      console.error("Failed to parse graph", e);
      alert("Invalid format for graph configuration.");
    }
  };

  useEffect(() => {
    parseTextAndGenerateGraph();
    // eslint-disable-next-line
  }, []);

  const handleSimulate = async () => {
    setIsPlaying(false);
    clearInterval(timerRef.current);

    setNodes(nds => nds.map(n => {
      let cName = 'custom-node';
      if (n.id === parsedSource) cName += ' node-source';
      else if (parsedTargets.includes(n.id)) cName += ' node-target';
      return { ...n, className: cName };
    }));
    setEdges(eds => eds.map(e => ({ ...e, className: '' })));

    setLogs([]);
    setEvents([]);
    setCurrentLogIndex(-1);

    try {
      const lines = rawText.trim().split('\n').filter(Boolean);
      let pMessage = payloadMessage;
      let cleanedLines = lines;
      if (lines[lines.length - 1].startsWith('"')) {
        pMessage = lines[lines.length - 1];
        cleanedLines = lines.slice(0, lines.length - 1);
      }

      const resp = await fetch('http://localhost:3001/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: cleanedLines.join('\n') })
      });
      const data = await resp.json();

      let injectedLogs = [];
      let shiftedEvents = [];
      let offset = 0;

      data.logs.forEach((line, idx) => {
        injectedLogs.push(line);
        const evt = data.events.find(e => e.logIndex === idx);

        if (evt) {
          shiftedEvents.push({ ...evt, logIndex: idx + offset });

          if (evt.type === 'node_success') {
            if (pMessage) {
              injectedLogs.push(`[PAYLOAD DELIVERED TO ${evt.payload}]: ${pMessage}`);
              offset++;
            }
            // ALWAYS add a synthetic event to trigger the node color change
            shiftedEvents.push({ type: 'payload_delivered', payload: evt.payload, logIndex: idx + offset });
          }
        }
      });

      setLogs(injectedLogs);
      setEvents(shiftedEvents);
    } catch (e) {
      console.error(e);
      setLogs(['Error connecting to simulation backend...']);
    }
  };

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentLogIndex(prevItem => {
          const nextIdx = prevItem + 1;
          if (nextIdx >= logs.length) {
            setIsPlaying(false);
            clearInterval(timerRef.current);
            return prevItem;
          }
          return nextIdx;
        });
      }, speedMs);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isPlaying, speedMs, logs.length]);

  useEffect(() => {
    const activeEvents = events.filter(e => e.logIndex <= currentLogIndex);
    const activeNodeIds = new Set();
    const payloadSuccessNodeIds = new Set();
    const activeEdgeSourcesAndTargets = [];

    activeEvents.forEach(e => {
      if (e.type === 'node_active' || e.type === 'node_success') activeNodeIds.add(e.payload);
      if (e.type === 'payload_delivered') payloadSuccessNodeIds.add(e.payload);
      if (e.type === 'edge_active') activeEdgeSourcesAndTargets.push(e.payload);
    });

    setNodes(nds => nds.map(n => {
      let cName = 'custom-node';

      if (payloadSuccessNodeIds.has(n.id)) {
        cName += ' node-success'; // This triggers the explicit Solid Orange Fill
      } else {
        if (n.id === parsedSource) cName += ' node-source';
        else if (parsedTargets.includes(n.id)) cName += ' node-target';

        if (activeNodeIds.has(n.id)) cName += ' node-active';
      }

      return { ...n, className: cName };
    }));

    setEdges(eds => eds.map(e => {
      const isActive = activeEdgeSourcesAndTargets.some(ae =>
        (ae.source === e.source && ae.target === e.target) ||
        (ae.source === e.target && ae.target === e.source)
      );
      return { ...e, className: isActive ? 'edge-active' : '' };
    }));
  }, [currentLogIndex, events, setNodes, setEdges, parsedSource, parsedTargets]);

  const handleReset = () => {
    setIsPlaying(false);
    clearInterval(timerRef.current);
    setCurrentLogIndex(-1);
    setNodes(nds => nds.map(n => {
      let cName = 'custom-node';
      if (n.id === parsedSource) cName += ' node-source';
      else if (parsedTargets.includes(n.id)) cName += ' node-target';
      return { ...n, className: cName };
    }));
    setEdges(eds => eds.map(e => ({ ...e, className: '' })));
  };

  return (
    <div className="app-layout">
      <div className="left-panel">
        <div className="editor-section">
          <div className="panel-header">RAW CONFIG // STDIN</div>
          <textarea
            className="raw-input"
            value={rawText}
            onChange={e => setRawText(e.target.value)}
            spellCheck="false"
          />
          <div className="editor-actions">
            <button onClick={parseTextAndGenerateGraph}>Parse Config</button>
            <button className="primary-btn" onClick={handleSimulate}>Run Kernel</button>
          </div>

          {logs.length > 0 && (
            <div className="playback-controls">
              <button onClick={() => setIsPlaying(!isPlaying)} style={{ flex: 'none' }}>
                {isPlaying ? 'PAUSE' : 'EXECUTE'}
              </button>
              <button onClick={handleReset} style={{ flex: 'none' }}>RESET</button>
              <div className="speed-control">
                <span style={{ color: '#888', fontSize: '0.8rem', fontWeight: 600 }}>RATE</span>
                <input type="range" min="50" max="1500" value={1550 - speedMs} onChange={e => setSpeedMs(1550 - Number(e.target.value))} />
              </div>
            </div>
          )}
        </div>

        <div className="terminal-wrapper">
          <Terminal logs={logs} currentLogIndex={currentLogIndex} />
        </div>
      </div>

      <div className="right-panel">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
        >
          <Background color="#222222" gap={25} size={1} />
          <Controls style={{ borderRadius: 0, overflow: 'hidden' }} />
        </ReactFlow>
      </div>
    </div>
  );
}
