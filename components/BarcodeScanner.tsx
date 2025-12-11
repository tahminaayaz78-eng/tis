import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeScannerState } from 'html5-qrcode';
import { Camera, X, FlipHorizontal } from 'lucide-react';
import { Button } from './UI';

interface BarcodeScannerProps {
  onScan: (code: string) => void;
  onClose: () => void;
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({ onScan, onClose }) => {
  const [error, setError] = useState<string | null>(null);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [currentCameraIndex, setCurrentCameraIndex] = useState(0);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scannerId = 'barcode-scanner-container';
    
    const startScanner = async () => {
      try {
        const devices = await Html5Qrcode.getCameras();
        if (devices && devices.length > 0) {
          setCameras(devices);
          
          scannerRef.current = new Html5Qrcode(scannerId);
          
          const backCamera = devices.find(d => 
            d.label.toLowerCase().includes('back') || 
            d.label.toLowerCase().includes('rear') ||
            d.label.toLowerCase().includes('environment')
          );
          const cameraToUse = backCamera || devices[0];
          const cameraIndex = devices.findIndex(d => d.id === cameraToUse.id);
          setCurrentCameraIndex(cameraIndex >= 0 ? cameraIndex : 0);

          await scannerRef.current.start(
            cameraToUse.id,
            {
              fps: 10,
              qrbox: { width: 250, height: 150 },
              aspectRatio: 1.0,
            },
            (decodedText) => {
              onScan(decodedText);
              stopScanner();
            },
            () => {}
          );
        } else {
          setError('No cameras found on this device');
        }
      } catch (err: any) {
        console.error('Scanner error:', err);
        if (err?.message?.includes('NotAllowedError') || err?.name === 'NotAllowedError') {
          setError('Camera permission denied. Please allow camera access and try again.');
        } else if (err?.message?.includes('NotFoundError') || err?.name === 'NotFoundError') {
          setError('No camera found on this device');
        } else {
          setError('Failed to start camera: ' + (err?.message || 'Unknown error'));
        }
      }
    };

    const stopScanner = async () => {
      if (scannerRef.current) {
        try {
          const state = scannerRef.current.getState();
          if (state === Html5QrcodeScannerState.SCANNING) {
            await scannerRef.current.stop();
          }
        } catch (err) {
          console.error('Error stopping scanner:', err);
        }
      }
    };

    startScanner();

    return () => {
      stopScanner();
    };
  }, [onScan]);

  const switchCamera = async () => {
    if (cameras.length <= 1) return;
    
    const nextIndex = (currentCameraIndex + 1) % cameras.length;
    setCurrentCameraIndex(nextIndex);
    
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState();
        if (state === Html5QrcodeScannerState.SCANNING) {
          await scannerRef.current.stop();
        }
        
        await scannerRef.current.start(
          cameras[nextIndex].id,
          {
            fps: 10,
            qrbox: { width: 250, height: 150 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            onScan(decodedText);
          },
          () => {}
        );
      } catch (err) {
        console.error('Error switching camera:', err);
      }
    }
  };

  const handleClose = async () => {
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState();
        if (state === Html5QrcodeScannerState.SCANNING) {
          await scannerRef.current.stop();
        }
      } catch (err) {
        console.error('Error stopping scanner:', err);
      }
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <div className="flex items-center justify-between p-4 bg-app-surface border-b border-gray-800">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Camera size={20} className="text-app-accent" />
          Scan Barcode
        </h2>
        <div className="flex items-center gap-2">
          {cameras.length > 1 && (
            <Button variant="secondary" onClick={switchCamera} className="p-2">
              <FlipHorizontal size={20} />
            </Button>
          )}
          <Button variant="ghost" onClick={handleClose} className="p-2">
            <X size={24} />
          </Button>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {error ? (
          <div className="text-center space-y-4">
            <div className="text-red-400 text-lg">{error}</div>
            <Button onClick={handleClose}>Close</Button>
          </div>
        ) : (
          <div className="w-full max-w-md">
            <div 
              id="barcode-scanner-container" 
              ref={containerRef}
              className="w-full rounded-xl overflow-hidden"
            />
            <p className="text-center text-gray-400 mt-4">
              Point your camera at a barcode
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
