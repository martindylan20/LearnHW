import { useEffect, useReducer, useRef, useState, type FormEvent } from 'react'
import { IconDesktop, IconInbox, IconLock } from '../../../components/icons'
import { WidgetShell } from '../../../components/widget'
import { captureReducer, CONNECTION_FRAMES, initialCapture, SECURITY_FRAME_IDS, type SecurityMode } from './exchange'
import WordlistScene, { EXAMPLE_MATCH, EXAMPLE_MISS } from './WordlistScene'
import './simulation.css'

const FRAME_DURATION = 1_080
const PASSPHRASE = /^[\x20-\x7e]{8,63}$/

export default function WifiPasswordSimulation() {
  const [mode, setMode] = useState<SecurityMode>('WPA2')
  const [scene, setScene] = useState<'connection' | 'wordlist'>('connection')
  const [passphrase, setPassphrase] = useState('')
  const [{ enabled, playback }, dispatch] = useReducer(captureReducer, initialCapture)
  const heading = useRef<HTMLHeadingElement>(null)
  const focusHeading = useRef(false)
  const activeFrame = playback?.frames[playback.index]
  const paused = playback?.paused ?? false
  const recordingFrame = playback?.recordingFrame ?? false
  const recorded = playback?.recorded ?? []
  const complete = playback !== null && !activeFrame
  const completeCapture = complete && SECURITY_FRAME_IDS[mode].every(id => recorded.includes(id))
  const otherMode = mode === 'WPA2' ? 'WPA3' : 'WPA2'

  useEffect(() => {
    if (!activeFrame || paused) return
    const timer = window.setTimeout(() => dispatch({ type: 'advance' }), FRAME_DURATION)
    return () => window.clearTimeout(timer)
  }, [activeFrame, paused])

  useEffect(() => {
    if (focusHeading.current) {
      heading.current?.focus()
      focusHeading.current = false
    }
  }, [scene])

  function openScene(next: typeof scene) {
    if (next === scene) return
    focusHeading.current = true
    setScene(next)
  }

  function changeMode(next: SecurityMode) {
    if (next === mode) return
    setMode(next)
    dispatch({ type: 'clear' })
    openScene('connection')
  }

  function changePassphrase(value: string) {
    setPassphrase(value)
    dispatch({ type: 'clear' })
  }

  function reset() {
    setMode('WPA2')
    setPassphrase('')
    dispatch({ type: 'reset' })
    openScene('connection')
  }

  function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (activeFrame || !PASSPHRASE.test(passphrase)) return
    dispatch({
      type: 'start',
      mode,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    })
  }

  return (
    <main className="page">
      <div className="container wifi-widget">
        <header>
          <div className="eyebrow">Computer Science / Cryptography</div>
          <h1 className="h1">Wi-Fi Password Security Simulation</h1>
          <p className="lead">Watch a fictional Wi-Fi connection and compare what an observer can learn from WPA2 and WPA3.</p>
        </header>

        <WidgetShell controls={
          <div className="panel wifi-sidebar">
            <div>
              <label className="label" htmlFor="wifi-security-mode">Security mode</label>
              <select className="select" id="wifi-security-mode" value={mode} onChange={event => changeMode(event.target.value as SecurityMode)}>
                <option value="WPA2">WPA2-Personal</option>
                <option value="WPA3">WPA3-Personal</option>
              </select>
            </div>
            <nav className="wifi-scenes" aria-label="Simulation scenes">
              <button type="button" aria-current={scene === 'connection' ? 'step' : undefined} onClick={() => openScene('connection')}>1. Connection and capture</button>
              <button type="button" aria-current={scene === 'wordlist' ? 'step' : undefined} disabled={!completeCapture} onClick={() => openScene('wordlist')}>2. Wordlist comparison</button>
            </nav>
            <button type="button" className="btn btn--outline btn--sm" onClick={reset}>Reset simulation</button>
          </div>
        }>
          <section className="panel wifi-lesson" aria-labelledby="wifi-scene-title">
            <h2 className="h4" id="wifi-scene-title" tabIndex={-1} ref={heading}>
              {scene === 'connection' ? 'Connection and capture' : 'Wordlist comparison'}
            </h2>
            {scene === 'connection' ? (
              <>
                <p>Enter an invented passphrase on the client, turn on the observer’s packet capture, then select <strong>Start authentication</strong>.</p>
                <div className="wifi-stage" aria-label="Fictional Wi-Fi network">
                  <div className="wifi-topology" data-paused={paused}>
                    <div className="wifi-devices">
                      <div className="wifi-device">
                        <IconDesktop size={26} color="currentColor" />
                        <strong>Client</strong>
                        <span>{complete ? 'Connected' : activeFrame ? 'Joining Wi-Fi' : 'Ready to join'}</span>
                      </div>
                      <div className="wifi-link" aria-hidden="true">
                        {activeFrame && (
                          <span key={activeFrame.id} className="wifi-packet wifi-packet--flight" data-from-ap={activeFrame.sender === 'AP'}>
                            {activeFrame.id}
                          </span>
                        )}
                      </div>
                      <div className="wifi-device">
                        <IconLock size={26} color="currentColor" />
                        <strong>Access point (AP)</strong>
                        <span>Classroom Wi-Fi</span>
                      </div>
                    </div>
                    <div className="wifi-listening" aria-hidden="true">
                      {activeFrame && recordingFrame && <span key={activeFrame.id} className="wifi-packet wifi-packet--copy">{activeFrame.id}</span>}
                    </div>
                    <div className="wifi-observer">
                      <div className="wifi-device">
                        <IconInbox size={26} color="currentColor" />
                        <strong>Observer</strong>
                        <label className="wifi-toggle">
                          <input type="checkbox" role="switch" checked={enabled} onChange={() => dispatch({ type: 'toggle' })} />
                          Packet capture <strong aria-hidden="true">{enabled ? 'on' : 'off'}</strong>
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="wifi-capture">
                    <strong>Capture tray</strong>
                    <span>{recorded.length ? (recorded.length === 1 ? '1 frame recorded' : recorded.length + ' frames recorded') : 'No frames recorded'}</span>
                    {recorded.length > 0 && (
                      <ul className="wifi-capture__cards" aria-label="Captured frames">
                        {recorded.map(id => <li key={id} className="wifi-packet">{id}</li>)}
                      </ul>
                    )}
                  </div>
                  <div className="wifi-frame-caption" role="status">
                    {activeFrame ? <>
                      <strong>{activeFrame.title}</strong>
                      <span>{activeFrame.sender === 'AP' ? 'AP to client' : 'Client to AP'} · {recordingFrame ? 'Observer recording this frame' : 'Observer not recording this frame'}</span>
                      <p>{activeFrame.explanation}</p>
                    </> : complete ? <>
                      <strong>Protected connection established</strong>
                      <p>{completeCapture
                        ? 'The capture contains the full security exchange. Open the wordlist scene to see what the observer can learn from it.'
                        : 'The capture is missing some or all of the security exchange. Turn capture on and reconnect to record the complete exchange for this lesson.'}</p>
                    </> : <p>The observer listens passively. It can record the radio transmission without joining the network or changing the messages.</p>}
                  </div>
                </div>

                <form className="wifi-password" onSubmit={authenticate}>
                  <h3 className="h6">Client controls</h3>
                  <label className="label" htmlFor="wifi-passphrase">Fictional client passphrase</label>
                  <input className="input" id="wifi-passphrase" type="password" autoComplete="off" value={passphrase}
                    minLength={8} maxLength={63} disabled={Boolean(activeFrame)} onChange={event => changePassphrase(event.target.value)}
                    aria-describedby="wifi-passphrase-hint" />
                  <p className="helper-text" id="wifi-passphrase-hint">Use an invented passphrase with 8–63 printable ASCII characters. The simulated access point is configured with the same secret.</p>
                  <div className="wifi-examples">
                    <button type="button" className="btn btn--outline btn--sm" disabled={Boolean(activeFrame)} onClick={() => changePassphrase(EXAMPLE_MATCH)}>Use a wordlist example</button>
                    <button type="button" className="btn btn--outline btn--sm" disabled={Boolean(activeFrame)} onClick={() => changePassphrase(EXAMPLE_MISS)}>Use an example outside the list</button>
                  </div>
                  <div className="wifi-actions__buttons">
                    <button type="submit" className="btn" disabled={Boolean(activeFrame) || !PASSPHRASE.test(passphrase)}>
                      {complete ? 'Reconnect and replay' : 'Start authentication'}
                    </button>
                    {activeFrame && <>
                      <button type="button" className="btn btn--outline" onClick={() => dispatch({ type: 'pause' })}>{paused ? 'Resume' : 'Pause'}</button>
                      <button type="button" className="btn btn--outline" onClick={() => dispatch({ type: 'advance', finish: true })}>Skip to end</button>
                    </>}
                    {completeCapture && <button type="button" className="btn" onClick={() => openScene('wordlist')}>Open wordlist comparison</button>}
                  </div>
                </form>
                <details>
                  <summary>Read the connection sequence</summary>
                  <ol className="wifi-transcript">
                    {(playback?.frames ?? CONNECTION_FRAMES[mode]).map(frame => (
                      <li key={frame.id}><strong>{frame.title}</strong> · {frame.sender === 'AP' ? 'AP to client' : 'Client to AP'}. {frame.explanation}</li>
                    ))}
                  </ol>
                </details>
                <details>
                  <summary>What stays private?</summary>
                  <p>In WPA2-Personal, the passphrase and SSID derive a Pairwise Master Key (PMK), the shared starting key. In WPA3-Personal, SAE establishes the PMK before association. Both modes use the four-way handshake to set up session keys. The passphrase and PMK stay on the two devices.</p>
                </details>
              </>
            ) : (
              <>
                <WordlistScene key={mode} mode={mode} passphrase={passphrase} recorded={recorded} />
                <div className="wifi-actions__buttons">
                  <button type="button" className="btn btn--outline" onClick={() => openScene('connection')}>Back to capture</button>
                  <button type="button" className="btn" onClick={() => changeMode(otherMode)}>Replay connection in {otherMode}</button>
                </div>
              </>
            )}
          </section>
        </WidgetShell>
      </div>
    </main>
  )
}
