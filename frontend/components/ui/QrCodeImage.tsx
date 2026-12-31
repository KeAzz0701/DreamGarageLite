// frontend/components/ui/QrCodeImage.tsx

'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

/**
 * QRコードをブラウザ内で生成して表示する。
 * 以前は外部サービス(api.qrserver.com)にURLを送って画像化していたが、
 * 自動ログイン用トークンや連携コードを外部に渡さないよう、端末内だけで作る。
 */
export function QrCodeImage({
  value,
  size,
  alt,
  className,
}: {
  value: string;
  size: number;
  alt: string;
  className?: string;
}) {
  // どの値・サイズから作った結果かを一緒に持ち、値が変わったら古い画像を出さない
  const [result, setResult] = useState<{ key: string; dataUrl: string | null } | null>(null);
  const key = `${size}:${value}`;

  useEffect(() => {
    let cancelled = false;

    QRCode.toDataURL(value, { width: size * 2, margin: 1, errorCorrectionLevel: 'M' })
      .then((url) => {
        if (!cancelled) setResult({ key: `${size}:${value}`, dataUrl: url });
      })
      .catch(() => {
        if (!cancelled) setResult({ key: `${size}:${value}`, dataUrl: null });
      });

    return () => {
      cancelled = true;
    };
  }, [value, size]);

  const current = result?.key === key ? result : null;
  const dataUrl = current?.dataUrl ?? null;
  const failed = current !== null && current.dataUrl === null;

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center text-xs text-[var(--muted)] ${className ?? ''}`}
        style={{ width: size, height: size }}
      >
        QRコードを表示できませんでした
      </div>
    );
  }

  if (!dataUrl) {
    return <div className={className} style={{ width: size, height: size }} aria-hidden="true" />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={dataUrl} alt={alt} className={className} style={{ width: size, height: size }} />
  );
}
