import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useLang } from '@/i18n/lang'

export function JoinQrOverlay({
  url,
  roomCode,
  onClose,
}: {
  url: string
  roomCode: string
  onClose: () => void
}) {
  const { tx } = useLang()
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const [src, setSrc] = useState('')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    dialogRef.current?.focus()
  }, [])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  useEffect(() => {
    let cancelled = false
    setSrc('')
    setFailed(false)
    void import('qrcode')
      .then(({ toDataURL }) =>
        toDataURL(url, {
          errorCorrectionLevel: 'M',
          margin: 2,
          width: 720,
          color: { dark: '#1a1520', light: '#ffffff' },
        }),
      )
      .then((dataUrl) => {
        if (!cancelled) setSrc(dataUrl)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [url])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(42,36,48,0.48)] px-4 py-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex max-h-[min(100dvh-2rem,52rem)] w-full max-w-[28rem] flex-col items-center overflow-auto rounded-[28px] border border-line bg-white px-5 py-6 shadow-[0_22px_50px_rgba(42,36,48,0.18)] outline-none sm:px-8"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id={titleId} className="text-center text-xl font-medium text-ink">
          {tx('掃描加入房間', 'Scan to join the room')}
        </h2>
        <p className="mt-2 text-center text-sm leading-relaxed text-muted">
          {tx(
            '請學員用手機掃描這個 QR 碼。掃描後會打開這個房間的加入頁。',
            'Ask learners to scan this QR code with a phone. Scanning opens the join page for this room.',
          )}
        </p>
        <p className="mt-3 font-latin text-2xl tracking-[0.18em] text-ink">{roomCode}</p>
        <div className="mt-4 flex w-full items-center justify-center rounded-[22px] bg-white p-2">
          {src ? (
            <img
              src={src}
              alt={tx('加入這個房間的 QR 碼', 'QR code to join this room')}
              width={720}
              height={720}
              className="h-auto w-[min(86vw,26rem)] max-w-full bg-white"
            />
          ) : failed ? (
            <p className="px-3 py-10 text-center text-sm leading-relaxed text-ink" role="alert">
              {tx('QR 碼未能產生，請改用複製加入連結。', 'The QR code could not be made. Copy the join link instead.')}
            </p>
          ) : (
            <p className="px-3 py-10 text-center text-sm text-muted">{tx('正在產生 QR 碼', 'Preparing the QR code')}</p>
          )}
        </div>
        <p className="mt-3 break-all text-center font-latin text-sm tracking-wide text-ink">{url}</p>
        <Button className="mt-5" variant="outline" onClick={onClose}>
          {tx('收起 QR 碼', 'Hide QR code')}
        </Button>
      </div>
    </div>
  )
}
