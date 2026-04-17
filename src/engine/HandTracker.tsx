import React, { useRef, useEffect, useState, useCallback } from "react";
import Webcam from "react-webcam";
import {
  HandLandmarker,
  FilesetResolver,
  DrawingUtils,
} from "@mediapipe/tasks-vision";
import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";

const HandTracker: React.FC = () => {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>(null);

  // Initialize HandLandmarker
  useEffect(() => {
    const initializeHandLandmarker = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.34/wasm"
      );
      const landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 2
      });
      handLandmarkerRef.current = landmarker;
      setIsLoaded(true);
    }; 
    initializeHandLandmarker();

    return () => {
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close();
      }
    };
  }, []);

  const drawResults = useCallback((results: HandLandmarkerResult, ctx: CanvasRenderingContext2D) => {
    const drawingUtils = new DrawingUtils(ctx);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    if (results.landmarks) {
      for (const landmarks of results.landmarks) {
        drawingUtils.drawConnectors(landmarks, HandLandmarker.HAND_CONNECTIONS, {
          color: "#00FF00",
          lineWidth: 1
        });
        drawingUtils.drawLandmarks(landmarks, { color: "#FF0000", lineWidth: 2, radius: 1 });
      }
    }
  }, []);

  useEffect(() => {
    const animate = () => {
      if (
        webcamRef.current &&
        webcamRef.current.video &&
        webcamRef.current.video.readyState === 4 &&
        handLandmarkerRef.current &&
        canvasRef.current
      ) {
        const video = webcamRef.current.video;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        if (ctx) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;

          const startTimeMs = performance.now();
          const results = handLandmarkerRef.current.detectForVideo(video, startTimeMs);
          drawResults(results, ctx);
        }
      }
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [drawResults]);

  return (
    <div style={{ position: "relative", width: "100%", maxWidth: "640px", margin: "0 auto", marginTop: "20%" }}>
      <Webcam
        ref={webcamRef}
        audio={false}
        onUserMedia={() => console.log("Webcam started successfully")}
        onUserMediaError={(error) => console.error("Webcam error:", error)}
        style={{
          width: "100%",
          height: "auto",
          borderRadius: "10px",
        }}
      />
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      />
      {!isLoaded && (
        <div style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          color: "white",
          backgroundColor: "rgba(0,0,0,0.5)",
          padding: "10px",
          borderRadius: "5px"
        }}>
          Loading Hand Tracking...
        </div>
      )}
    </div>
  );
};

export default HandTracker;
