import { useState, useCallback, useEffect, useRef } from 'react'

const IMAGES = {
  huggingBears1: '/images/hugging-bears-1.png',
  huggingBears2: '/images/hugging-bears-2.png',
  bearCouples: '/images/bear-couples.png',
  roseHeartBear: '/images/rose-heart-bear.png',
  thankYouBear: '/images/thank-you-bear.png',
}

const LOVE_NOTE = `My love,

I know I'm not able to give you as much time as I used to, and I truly admire the way you understand this and stand by me without complaints. The way you support me means more to me than I can ever put into words.

I have always loved you, and I promise I always will—till the very end. Every dream you carry in your heart matters to me, and I will work really hard to make each one of them come true.

Right now, I feel we just need a little more patience, a little more waiting before we reach that freedom we both dream of. But I assure you, baba, that time is not far away. Every sacrifice, every moment of waiting will be worth it.

Thank you for being my strength, my peace, and my home.
I love you, Kashu baba—always and forever.

Yours,
Ashu 💗`

function HeartTrail() {
  const [hearts, setHearts] = useState([])
  const [isDesktop, setIsDesktop] = useState(false)
  const rafRef = useRef(null)

  useEffect(() => {
    const check = () => setIsDesktop(window.matchMedia('(pointer: fine)').matches)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  useEffect(() => {
    if (!isDesktop) return
    const handleMove = (e) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => {
        const heart = {
          id: Date.now() + Math.random(),
          x: e.clientX,
          y: e.clientY,
        }
        setHearts((prev) => [...prev.slice(-12), heart])
        setTimeout(() => {
          setHearts((prev) => prev.filter((h) => h.id !== heart.id))
        }, 1200)
      })
    }
    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', handleMove)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [isDesktop])

  if (!isDesktop) return null
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {hearts.map((h) => (
        <div
          key={h.id}
          className="heart-trail absolute -translate-x-1/2 -translate-y-1/2 text-xl opacity-80"
          style={{
            left: h.x,
            top: h.y,
            animation: 'heartFloat 1.2s ease-out forwards',
          }}
        >
          💗
        </div>
      ))}
    </div>
  )
}

function LongPressHeart({ onUnlock }) {
  const [progress, setProgress] = useState(0)
  const [holding, setHolding] = useState(false)
  const holdTimerRef = useRef(null)
  const progressRef = useRef(null)
  const HOLD_DURATION = 1800

  const startHold = useCallback(() => {
    setHolding(true)
    setProgress(0)
    const start = Date.now()
    progressRef.current = setInterval(() => {
      const elapsed = Date.now() - start
      const p = Math.min((elapsed / HOLD_DURATION) * 100, 100)
      setProgress(p)
      if (p >= 100) {
        clearInterval(progressRef.current)
        onUnlock()
      }
    }, 50)
  }, [onUnlock])

  const cancelHold = useCallback(() => {
    setHolding(false)
    setProgress(0)
    if (progressRef.current) {
      clearInterval(progressRef.current)
      progressRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      if (progressRef.current) clearInterval(progressRef.current)
    }
  }, [])

  return (
    <div className="flex flex-col items-center gap-4 animate-fade-in">
      <p className="text-blush/90 font-nunito text-sm md:text-base">Hold my heart for a moment…</p>
      <button
        onMouseDown={startHold}
        onMouseUp={cancelHold}
        onMouseLeave={cancelHold}
        onTouchStart={(e) => {
          e.preventDefault()
          startHold()
        }}
        onTouchEnd={cancelHold}
        onTouchCancel={cancelHold}
        className="group relative focus:outline-none"
        aria-label="Hold to unlock"
      >
        <div
          className="heart-hold h-24 w-24 rounded-full bg-gradient-to-br from-rose to-pastel-red p-2 shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95"
          style={{
            boxShadow: holding ? `0 0 30px rgba(229,115,115,0.6)` : undefined,
          }}
        >
          <span className="flex h-full w-full items-center justify-center text-4xl">💗</span>
          {holding && (
            <div
              className="absolute inset-0 rounded-full bg-white/30"
              style={{
                clipPath: `polygon(0 ${100 - progress}%, 100% ${100 - progress}%, 100% 100%, 0 100%)`,
              }}
            />
          )}
        </div>
      </button>
    </div>
  )
}

function LoveNoteModal({ onClose }) {
  return (
    <div
      className="love-note-overlay fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="petals absolute inset-0 overflow-hidden" aria-hidden>
        {[...Array(5)].map((_, i) => (
          <span key={i} className="petal" style={{ left: `${5 + i * 20}%`, top: 0 }}>🌸</span>
        ))}
      </div>
      <div
        className="love-note-card max-h-[85vh] max-w-lg overflow-y-auto rounded-2xl border border-white/30 bg-white/95 p-6 shadow-2xl backdrop-blur-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex justify-center">
          <img
            src={IMAGES.thankYouBear}
            alt="Thank you bear"
            className="h-28 w-auto animate-float object-contain"
          />
        </div>
        <div className="font-playfair text-[#7d5a6a] [&>p]:mb-4 [&>p]:leading-relaxed [&>p:last-child]:mb-0">
          {LOVE_NOTE.split('\n\n').map((para, i) => (
            <p key={i} className="text-base md:text-lg">
              {para}
            </p>
          ))}
        </div>
        <button
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-blush/80 py-2 font-nunito font-semibold text-white transition hover:bg-blush"
        >
          Close 💖
        </button>
      </div>
    </div>
  )
}

function SceneButton({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      className="scene-btn rounded-2xl border-2 border-blush/50 bg-white/90 px-6 py-3 font-nunito font-semibold text-rose shadow-lg transition-all duration-200 hover:scale-105 hover:border-rose hover:shadow-rose/30 hover:shadow-xl active:scale-[0.98]"
    >
      {children}
    </button>
  )
}

export default function App() {
  const [scene, setScene] = useState(1)
  const [loveNoteUnlocked, setLoveNoteUnlocked] = useState(false)
  const [showLoveNote, setShowLoveNote] = useState(false)

  const handleUnlock = useCallback(() => {
    setLoveNoteUnlocked(true)
    setShowLoveNote(true)
  }, [])

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-br from-baby-pink via-blush/30 to-ivory font-body">
      <style>{`
        @keyframes heartFloat {
          0% { opacity: 0.9; transform: translate(-50%, -50%) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -120%) scale(0.8); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(229,115,115,0.3); }
          50% { box-shadow: 0 0 40px rgba(229,115,115,0.6); }
        }
        @keyframes petalFall {
          0% { opacity: 0.6; transform: translateY(-10px) rotate(0deg); }
          100% { opacity: 0; transform: translateY(100vh) rotate(360deg); }
        }
        .animate-float { animation: float 3s ease-in-out infinite; }
        .animate-fade-in { animation: fadeIn 0.6s ease-out; }
        .heart-trail { will-change: transform, opacity; }
        .love-note-overlay { background: rgba(0,0,0,0.4); backdrop-filter: blur(4px); }
        .love-note-overlay, .love-note-card { animation: fadeIn 0.5s ease-out; }
        .petal { position: absolute; font-size: 0.9rem; opacity: 0.5; pointer-events: none;
          animation: petalFall 10s linear infinite; }
        .petal:nth-child(1) { left: 5%; animation-delay: 0s; }
        .petal:nth-child(2) { left: 25%; animation-delay: 1.5s; }
        .petal:nth-child(3) { left: 45%; animation-delay: 3s; }
        .petal:nth-child(4) { left: 65%; animation-delay: 4.5s; }
        .petal:nth-child(5) { left: 85%; animation-delay: 6s; }
        .heart-hold { box-shadow: 0 0 25px rgba(229,115,115,0.4); }
      `}</style>

      <HeartTrail />

      {/* Floating hearts background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <span
            key={i}
            className="absolute text-lg opacity-20"
            style={{
              left: `${15 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
              animation: `float ${3 + i * 0.5}s ease-in-out infinite`,
              animationDelay: `${i * 0.3}s`,
            }}
          >
            {i % 2 ? '💗' : '🌹'}
          </span>
        ))}
      </div>

      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-12">
        {scene === 1 && (
          <div className="flex max-w-md flex-col items-center gap-8 text-center animate-fade-in">
            <h1 className="font-playfair text-2xl font-medium leading-relaxed text-rose md:text-3xl">
              Hii kideee 🥹💗
              <br />
              Do you know what day is today ????
            </h1>
            <SceneButton onClick={() => setScene(2)}>What day? 🤔</SceneButton>
          </div>
        )}

        {scene === 2 && (
          <div className="flex max-w-md flex-col items-center gap-8 text-center animate-fade-in">
            <h1 className="font-playfair text-2xl font-medium leading-relaxed text-rose md:text-3xl">
              Hehehe 😌
              <br />
              It's a very special dayyy…
            </h1>
            <img
              src={IMAGES.huggingBears1}
              alt="Cute bears"
              className="h-40 w-auto animate-float object-contain"
            />
            <SceneButton onClick={() => setScene(3)}>Kashu day 😳🌸</SceneButton>
          </div>
        )}

        {scene === 3 && (
          <div className="flex max-w-md flex-col items-center gap-8 text-center animate-fade-in">
            <h1 className="font-playfair text-2xl font-medium leading-relaxed text-rose md:text-3xl">
              Awww cute guess 😘
              <br />
              But listen…
            </h1>
            <img
              src={IMAGES.roseHeartBear}
              alt="Rose bear"
              className="h-36 w-auto animate-float object-contain"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
              <SceneButton onClick={() => setScene(4)}>
                Today's Rose Day!! You forgot it right 😏🌹
              </SceneButton>
              <SceneButton onClick={() => setScene(4)}>Hmm… tell me more 👀</SceneButton>
            </div>
          </div>
        )}

        {scene === 4 && (
          <div className="flex max-w-2xl flex-col items-center gap-10 text-center animate-fade-in">
            <h1 className="font-playfair text-3xl font-semibold leading-tight text-rose drop-shadow-sm md:text-4xl lg:text-5xl">
              Nahhh 🥹💖
              <br />
              Today is Kashu Day,
              <br />
              because my Kashu herself is a rose 🌹✨
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-6">
              <img
                src={IMAGES.bearCouples}
                alt="Bear couples"
                className="h-32 w-auto animate-float object-contain"
                style={{ animationDelay: '0s' }}
              />
              <img
                src={IMAGES.huggingBears2}
                alt="Hugging bears"
                className="h-32 w-auto animate-float object-contain"
                style={{ animationDelay: '0.5s' }}
              />
            </div>

            {!loveNoteUnlocked ? (
              <div className="mt-4">
                <LongPressHeart onUnlock={handleUnlock} />
              </div>
            ) : (
              <button
                onClick={() => setShowLoveNote(true)}
                className="rounded-2xl bg-blush/80 px-6 py-2 font-nunito font-semibold text-white transition hover:bg-rose"
              >
                Read again 💌
              </button>
            )}
          </div>
        )}
      </main>

      <footer className="relative z-10 py-4 text-center">
        <p className="font-nunito text-sm text-rose/60">Made with 💖 by Atharva</p>
      </footer>

      {showLoveNote && <LoveNoteModal onClose={() => setShowLoveNote(false)} />}
    </div>
  )
}
