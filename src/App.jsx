import { useRef, useState } from 'react'
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react'

const DISPLAY_QR_SIZE = 220
const PRINT_QR_SIZE = 2048
const QR_CONFIG = {
  bgColor: '#fffdf8',
  fgColor: '#151515',
  level: 'H',
  marginSize: 4,
}

function normalizeUrl(value) {
  const trimmedValue = value.trim()

  if (!trimmedValue) {
    throw new Error('Unesi URL.')
  }

  const urlWithProtocol = /^https?:\/\//i.test(trimmedValue)
    ? trimmedValue
    : `https://${trimmedValue}`

  const parsedUrl = new URL(urlWithProtocol)

  if (!parsedUrl.hostname) {
    throw new Error('Unesi ispravan URL.')
  }

  return parsedUrl.toString()
}

function buildQrFileName(urlValue) {
  try {
    const parsedUrl = new URL(urlValue)
    const fileSafePath = `${parsedUrl.hostname}${parsedUrl.pathname}`
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')

    return `tingo-qr-${fileSafePath || 'code'}`
  } catch {
    return 'tingo-qr-code'
  }
}

export default function App() {
  const [urlInput, setUrlInput] = useState('https://openai.com/')
  const [activeUrl, setActiveUrl] = useState('https://openai.com/')
  const [error, setError] = useState('')
  const printCanvasRef = useRef(null)
  const printSvgRef = useRef(null)

  function handleSubmit(event) {
    event.preventDefault()

    try {
      const nextUrl = normalizeUrl(urlInput)
      setActiveUrl(nextUrl)
      setError('')
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  function handleDownloadPng() {
    if (!printCanvasRef.current) {
      return
    }

    const downloadLink = document.createElement('a')
    downloadLink.href = printCanvasRef.current.toDataURL('image/png')
    downloadLink.download = `${buildQrFileName(activeUrl)}.png`
    downloadLink.click()
  }

  function handleDownloadSvg() {
    if (!printSvgRef.current) {
      return
    }

    const serializedSvg = new XMLSerializer().serializeToString(printSvgRef.current)
    const normalizedSvg = serializedSvg.includes('xmlns=')
      ? serializedSvg
      : serializedSvg.replace(
          '<svg',
          '<svg xmlns="http://www.w3.org/2000/svg"',
        )
    const svgBlob = new Blob([normalizedSvg], {
      type: 'image/svg+xml;charset=utf-8',
    })
    const downloadLink = document.createElement('a')
    const objectUrl = URL.createObjectURL(svgBlob)

    downloadLink.href = objectUrl
    downloadLink.download = `${buildQrFileName(activeUrl)}.svg`
    downloadLink.click()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0)
  }

  return (
    <main className="page-shell">
      <section className="card">
        <div className="hero-copy">
          <p className="eyebrow">Tingo QR</p>
          <h1>Pretvori URL u QR kod za par sekundi.</h1>
          <p className="subtitle">
            Unesi link, klikni na dugme i odmah dobijaš QR koji možeš da
            skeniraš ili proslediš dalje.
          </p>
        </div>

        <form className="qr-form" onSubmit={handleSubmit}>
          <label className="input-label" htmlFor="url">
            URL adresa
          </label>
          <div className="input-row">
            <input
              id="url"
              type="text"
              value={urlInput}
              onChange={(event) => {
                setUrlInput(event.target.value)
                setError('')
              }}
              placeholder="https://example.com"
              autoComplete="off"
              spellCheck="false"
            />
            <button type="submit">Generiši QR</button>
          </div>
          {error ? <p className="form-message error">{error}</p> : null}
        </form>

        <div className="result-panel">
          <div className="qr-frame" aria-label="QR code preview">
            <QRCodeSVG
              value={activeUrl}
              size={DISPLAY_QR_SIZE}
              {...QR_CONFIG}
            />
          </div>

          <div className="result-copy">
            <p className="result-label">Aktivni URL</p>
            <a href={activeUrl} target="_blank" rel="noreferrer">
              {activeUrl}
            </a>
            <div className="download-actions">
              <div className="download-buttons">
                <button
                  type="button"
                  className="download-button"
                  onClick={handleDownloadPng}
                >
                  Download PNG
                </button>
                <button
                  type="button"
                  className="download-button secondary"
                  onClick={handleDownloadSvg}
                >
                  Download SVG
                </button>
              </div>
              <p className="download-note">
                PNG je 2048 × 2048 px za štampu, a SVG je vektorski izlaz bez
                gubitka kvaliteta pri skaliranju.
              </p>
            </div>
          </div>
        </div>

        <QRCodeCanvas
          ref={printCanvasRef}
          value={activeUrl}
          size={PRINT_QR_SIZE}
          className="print-export"
          {...QR_CONFIG}
        />
        <QRCodeSVG
          ref={printSvgRef}
          value={activeUrl}
          size={PRINT_QR_SIZE}
          className="print-export"
          {...QR_CONFIG}
        />
      </section>
    </main>
  )
}
