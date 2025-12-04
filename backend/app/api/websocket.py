"""
WebSocket API for real-time code execution.
"""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import json
from app.services.execution_service import run_and_trace

router = APIRouter()


@router.websocket("/execute")
async def websocket_execute(websocket: WebSocket):
    """
    WebSocket endpoint for real-time code execution.
    
    Clients can send code and receive execution frames in real-time.
    """
    await websocket.accept()
    
    try:
        while True:
            # Receive code from client
            data = await websocket.receive_text()
            request_data = json.loads(data)
            code = request_data.get("code", "")
            
            # Execute and trace
            result = run_and_trace(code)
            
            # Send frames one by one for animation
            for frame in result["frames"]:
                await websocket.send_json({
                    "type": "frame",
                    "data": frame
                })
            
            # Send completion message
            await websocket.send_json({
                "type": "complete",
                "success": result["success"],
                "error": result.get("error")
            })
            
    except WebSocketDisconnect:
        print("Client disconnected")
    except Exception as e:
        await websocket.send_json({
            "type": "error",
            "message": str(e)
        })
        await websocket.close()
