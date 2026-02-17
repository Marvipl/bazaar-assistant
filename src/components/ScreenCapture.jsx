import React, { useRef, useEffect } from 'react';
import useScreenCapture from '../hooks/useScreenCapture';

const styles = {
  container: {
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden'
  },
  header: {
    padding: 'var(--space-md) var(--space-lg)',
    borderBottom: '1px solid var(--color-border)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '1rem',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  controls: {
    display: 'flex',
    gap: 'var(--space-sm)'
  },
  button: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem',
    fontWeight: 600,
    padding: 'var(--space-sm) var(--space-md)',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-xs)'
  },
  startButton: {
    background: 'var(--gradient-gold)',
    color: '#000'
  },
  stopButton: {
    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    color: '#fff'
  },
  captureButton: {
    background: 'var(--color-bg-tertiary)',
    color: 'var(--color-text-primary)',
    border: '1px solid var(--color-border)'
  },
  content: {
    padding: 'var(--space-lg)'
  },
  previewContainer: {
    position: 'relative',
    background: '#000',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    aspectRatio: '16 / 9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  video: {
    width: '100%',
    height: '100%',
    objectFit: 'contain'
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 'var(--space-md)',
    color: 'var(--color-text-muted)',
    textAlign: 'center',
    padding: 'var(--space-xl)'
  },
  placeholderIcon: {
    fontSize: '3rem',
    opacity: 0.5
  },
  placeholderText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem'
  },
  info: {
    marginTop: 'var(--space-md)',
    padding: 'var(--space-md)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },
  infoLabel: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em'
  },
  infoValue: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    color: 'var(--color-text-primary)'
  },
  error: {
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--space-md)',
    marginTop: 'var(--space-md)'
  },
  errorText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem',
    color: '#ef4444'
  },
  statusBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    padding: 'var(--space-xs) var(--space-sm)',
    background: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 'var(--radius-sm)'
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#10b981',
    animation: 'pulse-glow 2s infinite'
  },
  statusText: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: '#10b981'
  }
};

function ScreenCapture({ onFrameCapture, onCaptureStatusChange }) {
  const videoRef = useRef(null);
  
  const {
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
  } = useScreenCapture();

  // Atualizar status para o componente pai
  useEffect(() => {
    console.log('[SCREEN-CAPTURE-COMPONENT] Status de captura mudou:', isCapturing);
    if (onCaptureStatusChange) {
      onCaptureStatusChange(isCapturing);
    }
  }, [isCapturing, onCaptureStatusChange]);

  // Atualizar preview de vídeo quando stream estiver disponível
  useEffect(() => {
    if (isCapturing && videoRef.current) {
      const stream = getStreamForPreview();
      if (stream) {
        console.log('[SCREEN-CAPTURE-COMPONENT] Conectando stream ao preview');
        videoRef.current.srcObject = stream;
      }
    }
  }, [isCapturing, getStreamForPreview]);

  // Notificar quando novo frame for capturado
  useEffect(() => {
    if (capturedFrame && onFrameCapture) {
      console.log('[SCREEN-CAPTURE-COMPONENT] Notificando novo frame capturado');
      onFrameCapture(capturedFrame);
    }
  }, [capturedFrame, onFrameCapture]);

  const handleStartCapture = async () => {
    console.log('[SCREEN-CAPTURE-COMPONENT] Iniciando captura...');
    const success = await startCapture();
    if (success) {
      console.log('[SCREEN-CAPTURE-COMPONENT] Captura iniciada, começando monitoramento contínuo');
      // Iniciar captura contínua a cada 3 segundos
      setTimeout(() => {
        startContinuousCapture(3000);
      }, 1000);
    }
  };

  const handleStopCapture = () => {
    console.log('[SCREEN-CAPTURE-COMPONENT] Parando captura...');
    stopContinuousCapture();
    stopCapture();
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const handleManualCapture = () => {
    console.log('[SCREEN-CAPTURE-COMPONENT] Captura manual solicitada');
    captureFrame();
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>
          <span>📺</span>
          <span>Monitor do Jogo</span>
          {isCapturing && (
            <div style={styles.statusBar}>
              <div style={styles.statusDot} />
              <span style={styles.statusText}>LIVE</span>
            </div>
          )}
        </div>
        <div style={styles.controls}>
          {!isCapturing ? (
            <button
              style={{ ...styles.button, ...styles.startButton }}
              onClick={handleStartCapture}
            >
              ▶ Iniciar Monitoramento
            </button>
          ) : (
            <>
              <button
                style={{ ...styles.button, ...styles.captureButton }}
                onClick={handleManualCapture}
              >
                📷 Capturar Agora
              </button>
              <button
                style={{ ...styles.button, ...styles.stopButton }}
                onClick={handleStopCapture}
              >
                ⏹ Parar
              </button>
            </>
          )}
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.previewContainer}>
          {isCapturing ? (
            <video
              ref={videoRef}
              style={styles.video}
              autoPlay
              playsInline
              muted
            />
          ) : (
            <div style={styles.placeholder}>
              <span style={styles.placeholderIcon}>🎮</span>
              <div>
                <p style={styles.placeholderText}>
                  Clique em "Iniciar Monitoramento" e selecione a janela do The Bazaar
                </p>
                <p style={{ ...styles.placeholderText, marginTop: 'var(--space-sm)', opacity: 0.7 }}>
                  O assistente irá analisar sua partida em tempo real
                </p>
              </div>
            </div>
          )}
        </div>

        {streamInfo && (
          <div style={styles.info}>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Resolução</span>
              <span style={styles.infoValue}>
                {streamInfo.width} × {streamInfo.height}
              </span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>FPS</span>
              <span style={styles.infoValue}>
                {streamInfo.frameRate ? Math.round(streamInfo.frameRate) : 'N/A'}
              </span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Tipo</span>
              <span style={styles.infoValue}>
                {streamInfo.displaySurface || 'window'}
              </span>
            </div>
            {capturedFrame && (
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Último Capture</span>
                <span style={styles.infoValue}>
                  {new Date(capturedFrame.timestamp).toLocaleTimeString()}
                </span>
              </div>
            )}
          </div>
        )}

        {error && (
          <div style={styles.error}>
            <p style={styles.errorText}>
              ⚠️ {error}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ScreenCapture;
