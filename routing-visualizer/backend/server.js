const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;

app.post('/api/simulate', (req, res) => {
    const { rawText } = req.body;

    // The exact text input from frontend is piped to C++ stdin
    let inputStr = rawText + '\n';

    // Path to the compiled C++ executable
    const exePath = path.join(__dirname, 'router.exe');
    const child = spawn(exePath);

    let outputData = '';
    let errorData = '';

    child.stdout.on('data', (data) => {
        outputData += data.toString();
    });

    child.stderr.on('data', (data) => {
        errorData += data.toString();
    });

    child.on('close', (code) => {
        if (code !== 0) {
            console.error(`C++ process exited with code ${code}`);
            console.error(errorData);
            return res.status(500).json({ error: 'Simulation failed' });
        }

        // Parse Output Data
        const lines = outputData.split('\n');
        const logs = [];
        const events = [];

        for (const line of lines) {
            const cleanLine = line.trimEnd();
            if (cleanLine === '') continue;

            logs.push(cleanLine);

            // Extract active routers (nodes)
            const stepMatch = cleanLine.match(/STEP \d+: \[ROUTER (.+?)\] Processing Packet/);
            if (stepMatch) {
                events.push({ type: 'node_active', payload: stepMatch[1], logIndex: logs.length - 1 });
            }

            // Extract fired packets (edges)
            const fireMatch = cleanLine.match(/\[FIRE\] Link (.+?) -> (.+?)$/);
            if (fireMatch) {
                events.push({ type: 'edge_active', payload: { source: fireMatch[1], target: fireMatch[2] }, logIndex: logs.length - 1 });
            }

            // Extract success matching
            const targetMatch = cleanLine.match(/MATCH: Router (.+?) is a target/);
            if (targetMatch) {
                events.push({ type: 'node_success', payload: targetMatch[1], logIndex: logs.length - 1 });
            }
        }

        res.json({ logs, events });
    });

    child.stdin.write(inputStr);
    child.stdin.end();
});

app.listen(PORT, () => {
    console.log(`Backend routing visualizer running on http://localhost:${PORT}`);
});
