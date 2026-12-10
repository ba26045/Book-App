"use client";

import { useEffect, useRef, useState } from "react";
import { BrowserCodeReader } from "@zxing/browser";
import { EAN13Reader } from "@zxing/library";
import { LoaderCircle } from "lucide-react";
import { isValidIsbn, normalizedIsbn } from "@/lib/utils";

interface BarcodeScannerProps {
  onDetected: (isbn: string) => void;
  onClose: () => void;
}

function cameraErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
      return "カメラの使用が許可されていません。ブラウザーの設定で許可するか、ISBNを手入力してください。";
    }
    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return "利用できるカメラが見つかりません。ISBNを手入力してください。";
    }
    if (error.name === "NotReadableError" || error.name === "TrackStartError") {
      return "カメラを起動できませんでした。他のアプリが使用していないか確認してください。";
    }
  }
  return "カメラを起動できませんでした。ISBNを手入力してください。";
}

export function BarcodeScanner({ onDetected, onClose }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");
  const [cameraReady, setCameraReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const previewElement: HTMLVideoElement = video;

    let active = true;
    let controls: { stop: () => void } | undefined;
    const reader = new BrowserCodeReader(new EAN13Reader());

    if (!navigator.mediaDevices?.getUserMedia) {
      setError("このブラウザーではカメラを利用できません。ISBNを手入力してください。");
      return;
    }

    async function startCamera() {
      try {
        const scannerControls = await reader.decodeFromConstraints(
          {
            audio: false,
            video: {
              facingMode: { ideal: "environment" },
              width: { ideal: 1280 },
              height: { ideal: 720 }
            }
          },
          previewElement,
          (result, _decodeError, frameControls) => {
            if (!active || !result) return;

            const isbn = normalizedIsbn(result.getText());
            if (!isValidIsbn(isbn)) {
              setError("ISBNバーコードを読み取れません。書籍の裏表紙にあるバーコードを映してください。");
              return;
            }

            active = false;
            setError("");
            frameControls.stop();
            onDetected(isbn);
          }
        );
        controls = scannerControls;
        if (active) setCameraReady(true);
        if (!active) scannerControls.stop();
      } catch (caught) {
        if (active) setError(cameraErrorMessage(caught));
      }
    }

    void startCamera();

    return () => {
      active = false;
      controls?.stop();
      if (video.srcObject instanceof MediaStream) {
        video.srcObject.getTracks().forEach((track) => track.stop());
        video.srcObject = null;
      }
    };
  }, [onDetected]);

  return (
    <section className="barcode-scanner" aria-labelledby="barcode-scanner-title">
      <div className="scanner-heading">
        <div>
          <h2 id="barcode-scanner-title">本のバーコードを読み取る</h2>
          <p>映像は端末内で処理します。カメラを本の裏表紙に向けると、ISBNだけで検索します。</p>
        </div>
        <button className="text-link scanner-close" type="button" onClick={onClose}>閉じる</button>
      </div>
      <div className="barcode-viewfinder">
        <video ref={videoRef} muted playsInline aria-label="バーコード読み取り用カメラ映像" />
        <span className="barcode-frame" aria-hidden="true"><span className="barcode-scan-line" /></span>
        {!cameraReady && !error && <span className="scanner-starting" role="status"><LoaderCircle size={17} className="spin" />カメラを起動しています</span>}
      </div>
      {error && <p className="inline-message error scanner-error" role="alert">{error}</p>}
    </section>
  );
}
