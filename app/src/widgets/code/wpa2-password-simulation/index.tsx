import { useEffect, useRef, useState, type FormEvent } from 'react'
import { IconDesktop, IconInbox, IconLock } from '../../../components/icons'
import { MetricsDisplay, WidgetShell } from '../../../components/widget'
import './simulation.css'

const STEPS = [
  {
    action: 'Set a fictional password',
    prompt: 'Choose an invented password for the router in this simulation.',
    explanation: 'The router and laptop now share a secret. The observer starts without it.',
  },
  {
    action: 'Show the network',
    prompt: 'Meet the three participants in the simulation.',
    explanation: 'The router provides Wi-Fi. The laptop wants to join. The observer can watch messages between them.',
  },
  {
    action: 'Connect the laptop',
    prompt: 'Watch the messages that travel between the laptop and the router as the laptop joins.',
    explanation: 'This connection exchange is called a handshake. The devices confirm they share a secret while keeping the password hidden.',
  },
  {
    action: 'Capture the exchange',
    prompt: 'See what the observer can save as the laptop joins.',
    explanation: 'The observer saves copies of the messages sent during the connection. The password stays hidden.',
  },
  {
    action: 'Try a guess',
    prompt: 'The observer has saved a copy of the exchange. Try one guess using the model checker.',
    explanation: 'The saved exchange lets the observer check a guess offline, without talking to the router again.',
  },
  {
    action: 'Run the wordlist',
    prompt: 'Watch the checker go through a small built-in list of possible passwords.',
    explanation: 'A wordlist checks only the entries it contains. It stops at the first match or runs out of guesses.',
  },
  {
    action: 'Explore more guesses',
    prompt: 'Compare a wordlist with exhaustive search, which tries every possibility in a chosen set.',
    explanation: 'Each extra character multiplies the number of combinations. Long, unpredictable passwords are harder to guess.',
  },
  {
    action: 'Wrap up',
    prompt: 'Review what the observer learned at each stage.',
    explanation: 'On real networks, only test systems you own or have explicit permission to test.',
  },
]

const WORDLIST = [
  'password', 'letmein123', 'sunshine', 'classroom', 'welcome1', 'schoolwifi',
  'football', 'qwerty123', 'changeme', 'iloveyou', 'starfish', 'password123',
]
const EXAMPLE_MATCH = 'classroom'
const EXAMPLE_MISS = 'orbit-teacup-drum'
const EXAMPLE_GUESS = WORDLIST[0]
const EXCHANGE = [
  { from: 'Router', to: 'laptop', label: 'Start exchange' },
  { from: 'Laptop', to: 'router', label: 'Reply and confirm' },
  { from: 'Router', to: 'laptop', label: 'Confirm setup' },
  { from: 'Laptop', to: 'router', label: 'Acknowledge' },
]
const GUESSES_PER_SECOND = 1_000

function formatDuration(seconds: number) {
  if (seconds < 1) return `${Math.round(seconds * 1_000)} ms`
  if (seconds < 60) return `${seconds.toLocaleString(undefined, { maximumFractionDigits: 1 })} sec`
  if (seconds < 3_600) return `${(seconds / 60).toFixed(1)} min`
  if (seconds < 86_400) return `${(seconds / 3_600).toFixed(1)} hr`
  return `${(seconds / 86_400).toLocaleString(undefined, { maximumFractionDigits: 1 })} days`
}

function SearchComparison() {
  const [length, setLength] = useState(6)
  const [alphabet, setAlphabet] = useState(26)
  const combinations = alphabet ** length

  return (
    <section className="wifi-comparison" aria-label="Exhaustive search estimate">
      <div className="wifi-comparison__fields">
        <div>
          <label className="label" htmlFor="wifi-characters">Characters to choose from</label>
          <select className="select" id="wifi-characters" value={alphabet} onChange={e => setAlphabet(Number(e.target.value))}>
            <option value={10}>Digits (0–9)</option>
            <option value={26}>Lowercase letters (a–z)</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="wifi-length">Password length</label>
          <select className="select" id="wifi-length" value={length} onChange={e => setLength(Number(e.target.value))}>
            {[4, 6, 8, 10].map(value => <option key={value} value={value}>{value} characters</option>)}
          </select>
        </div>
      </div>
      <div role="status">
        <MetricsDisplay metrics={[
          { label: 'Wordlist entries', value: WORDLIST.length },
          { label: 'All combinations', value: combinations.toLocaleString() },
          { label: 'Time to try them all', value: formatDuration(combinations / GUESSES_PER_SECOND) },
        ]} />
      </div>
      <p className="helper-text">This estimate assumes 1,000 guesses per second for illustration. It uses the selected length and characters, independent of your fictional password.</p>
    </section>
  )
}

export default function Wpa2PasswordSimulation() {
  const [step, setStep] = useState(0)
  const [furthest, setFurthest] = useState(0)
  const [draft, setDraft] = useState('')
  const [password, setPassword] = useState('')
  const [frame, setFrame] = useState<number | null>(null)
  const primaryButton = useRef<HTMLButtonElement>(null)

  // This animation models a match using the learner's in-memory input.
  // The connection and captured cards are entirely illustrative.
  const matchIndex = WORDLIST.findIndex(word => word === password)
  const tries = matchIndex === -1 ? WORDLIST.length : matchIndex + 1
  const frameCount = step === 2 ? EXCHANGE.length : step === 5 ? tries : 1
  const frameMs = step === 5 ? 460 : 640
  const running = frame !== null && frame < frameCount
  const finished = frame === frameCount
  const attempted = frame === null ? 0 : Math.min(frame + 1, tries)
  const activeStep = STEPS[step]

  useEffect(() => {
    if (!running || frame === null) return
    const timer = window.setTimeout(() => setFrame(frame + 1), frameMs)
    return () => window.clearTimeout(timer)
  }, [frame, frameMs, running, step])

  function goTo(index: number) {
    setStep(index)
    setFrame(null)
    if (index === 0) setDraft(password)
  }

  function reset() {
    goTo(0)
    setFurthest(0)
    setDraft('')
    setPassword('')
  }

  function play() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setFrame(reduceMotion ? frameCount : 0)
  }

  function handleAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (running) {
      setFrame(frameCount)
      return
    }
    if (finished) {
      if (step === STEPS.length - 1) {
        reset()
        return
      }
      setFurthest(Math.max(furthest, step + 1))
      goTo(step + 1)
      return
    }
    if (step === 0) {
      if (draft.trim().length === 0) return
      if (draft !== password) setFurthest(0)
      setPassword(draft)
      setDraft('')
    }
    play()
  }

  const exchangeFrame = step === 2 && running ? frame : null
  const showNetwork = step >= 2 || (step === 1 && frame !== null)
  const connected = step >= 3 || (step === 2 && finished)
  const captured = step >= 4 || (step === 3 && finished)
  const showGuess = (step === 4 || step === 5) && frame !== null
  const candidate = step === 5 ? WORDLIST[attempted - 1] : EXAMPLE_GUESS
  const result = step === 5
    ? (matchIndex >= 0 ? `Match found after ${tries} ${tries === 1 ? 'guess' : 'guesses'}.` : 'Password not found in this list.')
    : (password === EXAMPLE_GUESS ? 'Match.' : 'No match.')
  const primaryLabel = running ? 'Skip animation'
    : finished ? (step === STEPS.length - 1 ? 'Try another password' : 'Continue')
    : activeStep.action

  return (
    <main className="page">
      <div className="container wifi-widget">
        <header>
          <div className="eyebrow">Computer Science / Cryptography</div>
          <h1 className="h1">WPA2 Password Security Simulation</h1>
          <p className="lead">Follow a fictional Wi-Fi connection and see what happens when an observer guesses its password.</p>
        </header>

        <WidgetShell controls={
          <nav className="panel" aria-label="Simulation steps">
            <h2 className="h6">Simulation steps</h2>
            <ol className="wifi-steps">
              {STEPS.map(({ action }, index) => (
                <li key={action}>
                  <button type="button" aria-current={index === step ? 'step' : undefined} disabled={index > furthest}
                    onClick={() => { if (index !== step) goTo(index) }}>
                    <span className="wifi-steps__number">{index + 1}</span> {action}
                  </button>
                </li>
              ))}
            </ol>
            <button type="button" className="btn btn--outline btn--sm" onClick={reset}>Reset simulation</button>
          </nav>
        }>
          <section className="panel wifi-lesson" aria-labelledby="wifi-step-title">
            <div>
              <div className="eyebrow">Step {step + 1} of {STEPS.length}</div>
              <h2 className="h4" id="wifi-step-title">{activeStep.action}</h2>
              <p>{activeStep.prompt}</p>
            </div>

            <div className="wifi-stage" data-network={showNetwork} aria-label="Fictional Wi-Fi network">
              <div className="wifi-devices">
                <div className="wifi-device">
                  <IconLock size={26} color="currentColor" />
                  <strong>Router</strong>
                  <span>Classroom Wi-Fi</span>
                  <span className={step === 0 && running ? 'wifi-enter' : undefined}>
                    {step === 0 && running ? <code className="wifi-secret">{password}</code> : password ? 'Password hidden' : 'Password unset'}
                  </span>
                </div>
              <div className="wifi-link">
                  {exchangeFrame !== null
                    ? <span key={exchangeFrame} className={exchangeFrame % 2 === 0 ? 'wifi-message' : 'wifi-message wifi-message--return'}>Message {exchangeFrame + 1}</span>
                    : <span>{connected ? 'Connected' : 'Waiting to connect'}</span>}
                </div>
                <div className="wifi-device">
                  <IconDesktop size={26} color="currentColor" />
                  <strong>Laptop</strong>
                  <span>{connected ? 'Joined Wi-Fi' : 'Waiting to join'}</span>
                </div>
              </div>

              {((step === 2 && frame !== null) || step === 3) && (
                <ol className="wifi-cards" aria-label="Illustrated handshake messages">
                  {EXCHANGE.slice(0, step === 3 ? EXCHANGE.length : (frame ?? 0) + 1).map(({ from, to, label }) => (
                    <li className="wifi-enter" key={label}><strong>{label}</strong><span>{from} to {to}</span></li>
                  ))}
                </ol>
              )}

              <div className="wifi-observer">
                <div className="wifi-device">
                  <IconInbox size={26} color="currentColor" />
                  <strong>Observer</strong>
                  <span>{captured ? 'Exchange saved' : 'No saved exchange'}</span>
                </div>
                {step >= 3 && (
                  <div className="wifi-capture">
                    <strong>Capture tray</strong>
                    <span>{captured ? '4 simulated messages' : running ? 'Copying message cards' : 'Empty'}</span>
                    {(captured || running) && (
                      <div className={running ? 'wifi-capture__cards wifi-capture__cards--moving' : 'wifi-capture__cards'} aria-hidden="true">
                        {EXCHANGE.map(({ label }, index) => <span key={label}>{index + 1}</span>)}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {showGuess && (
                <div className="wifi-checker">
                  <div className="wifi-checker__head"><strong>Model checker</strong><span>{step === 5 ? `Guess ${attempted} of ${WORDLIST.length}` : 'Single guess'}</span></div>
                  {step === 5 && (
                    <ol className="wifi-guesses" aria-label="Recent wordlist guesses">
                      {WORDLIST.slice(Math.max(0, attempted - 4), attempted).map((word, index, visible) => (
                        <li key={word} data-current={index === visible.length - 1}>
                          <code>{word}</code>
                          {index !== visible.length - 1 && <small>No match</small>}
                        </li>
                      ))}
                    </ol>
                  )}
                  <div key={candidate} className="wifi-checker__candidate wifi-enter"><code>{candidate}</code><span>{finished ? result : 'Checking…'}</span></div>
                  {step === 5 && <p className="helper-text">Animation uses a teaching pace. Guess times in the next step use a separate, illustrative rate.</p>}
                </div>
              )}
              {step === 6 && frame !== null && <div className="wifi-enter"><SearchComparison /></div>}
              {step === 7 && frame !== null && (
                <ol className="wifi-cards wifi-recap wifi-enter">
                  <li><strong>Observe</strong><span>Save the message exchange.</span></li>
                  <li><strong>Guess</strong><span>Choose a candidate password.</span></li>
                  <li><strong>Verify</strong><span>Check the guess against the evidence.</span></li>
                </ol>
              )}
            </div>

            <div className="wifi-explanation" role="status">
              {finished && (
                <>
                  {showGuess && <strong>{result}</strong>}
                  <p>{activeStep.explanation}</p>
                </>
              )}
            </div>

            {step === 2 && finished && (
              <details><summary>What do the four cards represent?</summary>
                <p>The cards are a simplified view of the WPA2 four-way handshake. The exchange confirms that both devices have the right key and sets up a protected connection.</p>
              </details>
            )}
            {(step === 4 || step === 5) && (
              <details key={step}>
                <summary>Inspect the built-in wordlist ({WORDLIST.length} entries)</summary>
                <ol className="wifi-wordlist">{WORDLIST.map(word => <li key={word}><code>{word}</code></li>)}</ol>
              </details>
            )}
            {step === 7 && finished && (
              <details>
                <summary>Why didn’t recording the exchange reveal the password?</summary>
                <p>The saved messages give the observer a way to check a candidate. Finding the password still requires trying a candidate that matches.</p>
              </details>
            )}

            <form className="wifi-actions" onSubmit={handleAction}>
              {step === 0 && frame === null && (
                <div className="wifi-password">
                  <label className="label" htmlFor="wifi-password">Fictional password</label>
                  <input className="input" id="wifi-password" type="password" autoComplete="off"
                    value={draft} maxLength={63} onChange={e => setDraft(e.target.value)} aria-describedby="wifi-password-hint" />
                  <p className="helper-text" id="wifi-password-hint">Use an invented password. Your entry stays in this page’s memory.</p>
                  <div className="wifi-examples">
                    <button type="button" className="btn btn--outline btn--sm" onClick={() => setDraft(EXAMPLE_MATCH)}>Use a wordlist example</button>
                    <button type="button" className="btn btn--outline btn--sm" onClick={() => setDraft(EXAMPLE_MISS)}>Use an example outside the list</button>
                  </div>
                </div>
              )}
              <div className="wifi-actions__buttons">
                <button type="submit" className="btn" ref={primaryButton} disabled={step === 0 && frame === null && draft.trim().length === 0}>{primaryLabel}</button>
                {step > 0 && <button type="button" className="btn btn--outline" onClick={() => goTo(step - 1)}>Previous step</button>}
                {finished && (
                  <button type="button" className="btn btn--ghost" onClick={() => { play(); primaryButton.current?.focus() }}>
                    Replay animation
                  </button>
                )}
              </div>
            </form>
          </section>
        </WidgetShell>
      </div>
    </main>
  )
}
