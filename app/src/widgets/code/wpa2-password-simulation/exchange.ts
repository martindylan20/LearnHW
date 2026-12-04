export type SecurityMode = 'WPA2' | 'WPA3'

type Frame = {
  id: string
  title: string
  sender: 'Client' | 'AP'
  explanation: string
}

const discovery: Frame = {
  id: 'Beacon',
  title: 'Network discovery',
  sender: 'AP',
  explanation: 'The access point broadcasts a beacon. The client hears the SSID, which is the network name.',
}

const openSystem: Frame[] = [
  { id: 'Auth req', title: 'Open System authentication request', sender: 'Client', explanation: 'The client starts the basic 802.11 link setup. This step does not check the Wi-Fi passphrase.' },
  { id: 'Auth resp', title: 'Open System authentication response', sender: 'AP', explanation: 'The access point acknowledges the request. Protected key setup still comes later.' },
]

const sae: Frame[] = [
  { id: 'Commit 1', title: 'SAE commit from the client', sender: 'Client', explanation: 'SAE stands for Simultaneous Authentication of Equals. The client starts a password-authenticated key exchange with fresh random values.' },
  { id: 'Commit 2', title: 'SAE commit from the AP', sender: 'AP', explanation: 'The AP sends its own contribution. The private values stay on the devices.' },
  { id: 'Confirm 1', title: 'SAE confirm from the client', sender: 'Client', explanation: 'The client sends proof that it computed the shared secret.' },
  { id: 'Confirm 2', title: 'SAE confirm from the AP', sender: 'AP', explanation: 'The AP sends its proof. This exchange produces the PMK, the shared starting key for the four-way handshake.' },
]

const association: Frame[] = [
  { id: 'Assoc req', title: 'Association request', sender: 'Client', explanation: 'Association sets up the Wi-Fi link. The client asks to join and indicates which security protocol it will use.' },
  { id: 'Assoc resp', title: 'Association response', sender: 'AP', explanation: 'The AP accepts the link. The devices now set up the keys that protect its traffic.' },
]

const handshake: Frame[] = [
  { id: 'M1', title: 'EAPOL-Key message 1 of 4', sender: 'AP', explanation: 'EAPOL-Key frames carry key setup messages. The AP sends a nonce, a fresh value used for this handshake.' },
  { id: 'M2', title: 'EAPOL-Key message 2 of 4', sender: 'Client', explanation: 'The client sends its own nonce and a message integrity code (MIC). A MIC is a check that depends on the key and the message.' },
  { id: 'M3', title: 'EAPOL-Key message 3 of 4', sender: 'AP', explanation: 'The AP sends its own integrity check and protected group key data. The group key protects traffic shared with multiple clients.' },
  { id: 'M4', title: 'EAPOL-Key message 4 of 4', sender: 'Client', explanation: 'The client acknowledges key setup. Session keys can now protect traffic on this connection.' },
]

export const CONNECTION_FRAMES: Record<SecurityMode, Frame[]> = {
  WPA2: [discovery, ...openSystem, ...association, ...handshake],
  WPA3: [discovery, ...sae, ...association, ...handshake],
}

export const SECURITY_FRAME_IDS = {
  WPA2: handshake.map(frame => frame.id),
  WPA3: [...sae, ...handshake].map(frame => frame.id),
}

export type CaptureState = {
  enabled: boolean
  playback: {
    frames: readonly Frame[]
    index: number
    recorded: string[]
    recordingFrame: boolean
    paused: boolean
  } | null
}

export const initialCapture: CaptureState = { enabled: false, playback: null }

type CaptureAction =
  | { type: 'toggle' | 'pause' | 'clear' | 'reset' }
  | { type: 'start'; mode: SecurityMode; reducedMotion: boolean }
  | { type: 'advance'; finish?: boolean }

export function captureReducer(state: CaptureState, action: CaptureAction): CaptureState {
  switch (action.type) {
    case 'toggle':
      return { ...state, enabled: !state.enabled }
    case 'reset':
      return initialCapture
    case 'clear':
      return { ...state, playback: null }
    case 'start': {
      const frames = CONNECTION_FRAMES[action.mode]
      return {
        ...state,
        playback: {
          frames,
          index: action.reducedMotion ? frames.length : 0,
          recorded: action.reducedMotion && state.enabled ? frames.map(frame => frame.id) : [],
          recordingFrame: state.enabled,
          paused: false,
        },
      }
    }
    case 'pause':
      return state.playback ? { ...state, playback: { ...state.playback, paused: !state.playback.paused } } : state
    case 'advance': {
      const { playback } = state
      if (!playback || playback.index >= playback.frames.length || (playback.paused && !action.finish)) return state
      const { frames, index, recorded, recordingFrame } = playback
      const newlyRecorded = recordingFrame ? [frames[index].id] : []
      if (action.finish && state.enabled) {
        newlyRecorded.push(...frames.slice(index + 1).map(frame => frame.id))
      }
      return {
        ...state,
        playback: {
          ...playback,
          index: action.finish ? frames.length : index + 1,
          recorded: [...recorded, ...newlyRecorded],
          recordingFrame: state.enabled,
          paused: false,
        },
      }
    }
  }
}
