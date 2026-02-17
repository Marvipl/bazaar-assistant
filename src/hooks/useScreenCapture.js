import { useState, useRef, useCallback } from 'react';

/**
 * Hook para captura de tela usando Screen Capture API
 * Permite monitorar a tela do jogo The Bazaar
 */
export function useScreenCapture() {
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedFrame, setCapturedFrame] = useState(null);
  const [error, setError] = useState(null);
  const [streamInfo, setStreamInfo] = useState(null);
  
  const streamRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);

  // Iniciar captura de tela
  const startCapture = useCallback(async () => {
    console.log('[SCREEN-CAPTURE] Iniciando captura de tela...');
    
    try {
      // Verificar suporte
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        throw new Error('Screen Capture API não suportada neste navegador');
      }

      // Configurações de captura
      const displayMediaOptions = {
        video: {
          displaySurface: 'window', // Preferir janela específica
          logicalSurface: true,
          cursor: 'never'
        },
        audio: false,
        preferCurrentTab: false,
        selfBrowserSurface: 'exclude',
        systemAudio: 'exclude',
        surfaceSwitching: 'include',
        monitorTypeSurfaces: 'include'
      };

      console.log('[SCREEN-CAPTURE] Solicitando permissão do usuário...');
      const stream = await navigator.mediaDevices.getDisplayMedia(displayMediaOptions);
      
      console.log('[SCREEN-CAPTURE] Permissão concedida!');
      streamRef.current = stream;

      // Obter informações do stream
      const videoTrack = stream.getVideoTracks()[0];
      const settings = videoTrack.getSettings();
      
      const info = {
        width: settings.width,
        height: settings.height,
        frameRate: settings.frameRate,
        displaySurface: settings.displaySurface
      };
      
      console.log('[SCREEN-CAPTURE] Informações do stream:', info);
      setStreamInfo(info);

      // Criar elemento de vídeo para preview
      const video = document.createElement('video');
      video.srcObject = stream;
      video.autoplay = true;
      video.playsInline = true;
      videoRef.current = video;

      // Criar canvas para captura de frames
      const canvas = document.createElement('canvas');
      canvas.width = settings.width || 1920;
      canvas.height = settings.height || 1080;
      canvasRef.current = canvas;

      // Aguardar vídeo carregar
      await new Promise((resolve) => {
        video.onloadedmetadata = () => {
          console.log('[SCREEN-CAPTURE] Vídeo carregado:', {
            width: video.videoWidth,
            height: video.videoHeight
          });
          resolve();
        };
      });

      await video.play();
      
      // Handler para quando a captura for encerrada pelo usuário
      videoTrack.onended = () => {
        console.log('[SCREEN-CAPTURE] Captura encerrada pelo usuário');
        stopCapture();
      };

      setIsCapturing(true);
      setError(null);
      
      console.log('[SCREEN-CAPTURE] Captura iniciada com sucesso!');
      
      return true;
    } catch (err) {
      console.error('[SCREEN-CAPTURE] Erro ao iniciar captura:', err);
      setError(err.message);
      setIsCapturing(false);
      return false;
    }
  }, []);

  // Parar captura
  const stopCapture = useCallback(() => {
    console.log('[SCREEN-CAPTURE] Parando captura...');
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        console.log('[SCREEN-CAPTURE] Parando track:', track.kind);
        track.stop();
      });
      streamRef.current = null;
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current = null;
    }
    
    setIsCapturing(false);
    setCapturedFrame(null);
    setStreamInfo(null);
    
    console.log('[SCREEN-CAPTURE] Captura parada');
  }, []);

  // Capturar frame único
  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) {
      console.warn('[SCREEN-CAPTURE] Não é possível capturar frame - recursos não disponíveis');
      return null;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Atualizar dimensões do canvas se necessário
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      console.log('[SCREEN-CAPTURE] Canvas redimensionado:', {
        width: canvas.width,
        height: canvas.height
      });
    }

    // Desenhar frame atual no canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Obter dados da imagem
    const imageData = canvas.toDataURL('image/png');
    
    const frame = {
      dataUrl: imageData,
      width: canvas.width,
      height: canvas.height,
      timestamp: Date.now()
    };
    
    console.log('[SCREEN-CAPTURE] Frame capturado:', {
      width: frame.width,
      height: frame.height,
      timestamp: new Date(frame.timestamp).toISOString()
    });
    
    setCapturedFrame(frame);
    return frame;
  }, []);

  // Iniciar captura contínua
  const startContinuousCapture = useCallback((intervalMs = 2000) => {
    console.log(`[SCREEN-CAPTURE] Iniciando captura contínua a cada ${intervalMs}ms`);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    // Capturar primeiro frame imediatamente
    captureFrame();
    
    // Continuar capturando em intervalos
    intervalRef.current = setInterval(() => {
      if (isCapturing) {
        captureFrame();
      }
    }, intervalMs);
  }, [captureFrame, isCapturing]);

  // Parar captura contínua
  const stopContinuousCapture = useCallback(() => {
    console.log('[SCREEN-CAPTURE] Parando captura contínua');
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Obter preview do stream (para exibir em elemento video)
  const getStreamForPreview = useCallback(() => {
    return streamRef.current;
  }, []);

  return {
    isCapturing,
    capturedFrame,
    error,
    streamInfo,
    startCapture,
    stopCapture,
    captureFrame,
    startContinuousCapture,
    stopContinuousCapture,
    getStreamForPreview
  };
}

export default useScreenCapture;
