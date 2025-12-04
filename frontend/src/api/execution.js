/**
 * Code Execution API
 */
import apiClient from './client';

export const executionAPI = {
    /**
     * Execute Python code and get trace
     */
    execute: async (code, language = 'python') => {
        const response = await apiClient.post('/api/execute/', {
            code,
            language,
        });
        return response.data;
    },
};

/**
 * WebSocket connection for real-time execution
 */
export class ExecutionWebSocket {
    constructor(onFrame, onComplete, onError) {
        this.ws = null;
        this.onFrame = onFrame;
        this.onComplete = onComplete;
        this.onError = onError;
    }

    connect() {
        const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';
        this.ws = new WebSocket(`${wsUrl}/ws/execute`);

        this.ws.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.type === 'frame') {
                this.onFrame(data.data);
            } else if (data.type === 'complete') {
                this.onComplete(data);
            } else if (data.type === 'error') {
                this.onError(data.message);
            }
        };

        this.ws.onerror = (error) => {
            this.onError('WebSocket error occurred');
        };

        this.ws.onclose = () => {
            console.log('WebSocket connection closed');
        };
    }

    send(code) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ code }));
        }
    }

    close() {
        if (this.ws) {
            this.ws.close();
        }
    }
}
