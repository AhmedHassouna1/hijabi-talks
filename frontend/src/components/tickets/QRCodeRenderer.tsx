import React, { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { QrCode as QrIcon } from 'lucide-react'

interface QRCodeRendererProps {
  value: string
  size?: number
  className?: string
}

export const QRCodeRenderer: React.FC<QRCodeRendererProps> = ({
  value,
  size = 180,
  className = '',
}) => {
  const [dataUrl, setDataUrl] = useState<string | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!value) return
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1.5,
      color: {
        dark: '#4c0519', // deep rose brand tone
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        setDataUrl(url)
        setError(false)
      })
      .catch((err) => {
        console.error('QR Code generation error:', err)
        setError(true)
      })
  }, [value, size])

  if (error || !dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex items-center justify-center bg-slate-100 rounded-2xl border border-slate-200 text-slate-400 ${className}`}
      >
        <QrIcon className="w-8 h-8 animate-pulse text-slate-300" />
      </div>
    )
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative bg-white p-2 rounded-2xl shadow-sm border border-slate-200/80 flex items-center justify-center overflow-hidden ${className}`}
    >
      <img
        src={dataUrl}
        alt="Ticket QR Code"
        className="w-full h-full object-contain select-none"
      />
    </div>
  )
}
