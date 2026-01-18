import { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown';

function App(): React.JSX.Element {

  const [img, setImg] = useState<string | null>(null)
  const [status, setStatus] = useState<string>('Ready')
  const [viewMode, setViewMode] = useState<'capture' | 'chat'>('capture')
  const [collapsed, setCollapsed] = useState<boolean>(false)
  const [prompt, setPrompt] = useState<string>('')
  const [aiResponse, setAiResponse] = useState<string>('')

  const logo = new URL('../../../resources/kirin_logo.png', import.meta.url).href

  useEffect(() => {
    if (viewMode === 'capture') setCollapsed(false)
  }, [viewMode])

  useEffect(() => {
    let width = 380;
    let height = 500;

    if (viewMode === 'chat') {
      width = 560;
      height = collapsed ? 92 : 620;
    }

    console.log(`Effect Triggered: Resizing to ${width}x${height}`);
    window.api.setWindowSize(width, height);

  }, [viewMode, collapsed]); 

  const startStream = (img: string, query: string) => {
      setAiResponse(""); 
      setStatus('Thinking...');
      setViewMode('chat')

      const unsubscribe = window.api.onAiToken((token: string) => {
        setAiResponse((prev) => prev + token);
      });
      window.api.onStreamEnd(() => {
        unsubscribe(); 
        setStatus('Ready');
        console.log("Stream Complete!");
      });

      return window.api.startStream(img, query);
  }

  const handleCapture = async (): Promise<void> => {
    setStatus('Capturing...')
    const data = await window.api.takeScreenshot()
    setImg(data)
    setStatus('Screen Captured')
  }

  const handleStreamAnalyze = (question?: string) => {
    if (!img) {
      setStatus('Need image!');
      return;
    }
    const finalQuery = question || prompt;

    if (!finalQuery) {
      setStatus('Need prompt!');
      return;
    }

    startStream(img, finalQuery);
  };

  const rootSizeClass = viewMode === 'chat'
    ? (collapsed ? 'w-[560px] h-[92px]' : 'w-[560px] h-[620px]')
    : 'w-[380px] h-[500px]'

  return (
<div
  className={`relative rounded-2xl flex flex-col p-5 text-white shadow-2xl drag overflow-hidden transition-all duration-500 backdrop-blur-md 
    ${viewMode === "chat"
    ? "bg-gradient-to-b from-cyan-800/80 via-zinc-900/70 to-cyan-800/60"
    : "bg-gradient-to-b from-teal-900/80 via-blue-900/70 to-cyan-800/60"}
  ${rootSizeClass}`}
>
      <header className="mb-4 flex justify-between items-center">
        <div>
          <h2 className="text-white font-extrabold text-lg">Kirin</h2>
          <p className="text-[11px] text-sky-100 uppercase tracking-widest">Status: <span className="font-semibold">{status}</span></p>
        </div>

        <div className="flex items-center gap-3">
          {!(viewMode === 'chat' && collapsed) && (
            <img
              src={logo}
              alt="Kirin Logo"
              className="w-13 h-13 rounded-md drop-shadow-md"
            />
          )}
          {viewMode === 'chat' ? (
            <button
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle analysis"
              className="bg-transparent hover:from-sky-800 hover:to-sky-900 px-2 py-1 rounded-md no-drag flex items-center gap-2"
            >
              <svg className={`w-5 h-5 text-sky-50 transition-transform ${collapsed ? 'rotate-180' : 'rotate-0'}`} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M6 9l6 6 6-6" stroke="#E6F6FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : null}
        </div>
      </header>

      {viewMode === 'capture' ? (
        <div className="flex flex-col flex-1 overflow-hidden p-3 rounded-lg">
          <div className="flex-1 bg-sky-800 border border-sky-700 rounded-lg mb-4 flex items-center justify-center overflow-hidden no-drag">
            {img ? (
              <img src={img} alt="screenshot" className="w-full h-full object-cover" />
            ) : (
              <small className="text-sky-200/60 italic">No context captured</small>
            )}
          </div>

          <div className="flex flex-col gap-3 no-drag">
            <button 
              onClick={handleCapture}
              className="bg-cyan-700 hover:bg-cyan-600 py-2  rounded-lg font-medium transition-colors text-sm"
            >
              Take Screenshot
            </button>
            <button 
              onClick={() => handleStreamAnalyze("Explain how to solve the problem on screen. Attempt to be both detailed about the fundamentals, but also concise (don't go past 20-30 sentences unless necessary).")}
              className="bg-teal-600 hover:bg-teal-400 text-white-900 py-2 hover:bg-sky-600 rounded-lg font-medium transition-colors text-sm"
            >
              Analyze Question
            </button>
 
            <button 
              onClick={() => handleStreamAnalyze("Teach me the code implementation of this problem (Python). Still, teach me the solving model as well.")}
              className="bg-sky-700 hover:bg-sky-600 py-2 rounded-lg font-medium transition-colors text-sm"
            >
              Code Implementation
            </button>
            
            <div className="flex gap-2">
               <input 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="flex-1 bg-white/3 border border-sky-700 rounded-md p-2 text-sm outline-none focus:border-cyan-300 transition-colors"
              />
              <button 
                onClick={() => handleStreamAnalyze()}
                className="bg-cyan-400 px-4 rounded-md hover:bg-cyan-300 transition-colors text-sm font-bold text-sky-900"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      ) : (

        <div className="flex-1 flex flex-col no-drag overflow-hidden">
          {!collapsed ? (
            <>
              <div
                style={{
                  transition: 'all 520ms cubic-bezier(.2,.9,.2,1)',
                  transformOrigin: 'top',
                  maxHeight: '1000px',
                  opacity: 1,
                  overflow: 'auto'
                }}
                className="bg-gradient-to-b from-sky-950/80 via-sky-900/70 to-sky-800/60 border border-sky-800 rounded-xl p-4 overflow-y-auto text-sm leading-relaxed scrollbar-hide"
              >
                <p className="text-cyan-200 font-bold text-xs mb-2 uppercase tracking-tighter">Kirin Insight:</p>
                <div className="prose prose-invert prose-sm max-w-none text-sky-100 text-bold">
                   <ReactMarkdown>{aiResponse}</ReactMarkdown>
                </div>
              </div>

              <button 
                onClick={() => {
                  setAiResponse('')
                  setViewMode('capture')
                }}
                className="mt-4 bg-sky-800 py-2 rounded-lg text-sm font-medium hover:bg-sky-700 transition-colors"
              >
                Start New Analysis
              </button>
            </>
          ) : (
            <div className="flex items-center justify-center w-full h-full">
              <span className="text-sky-100/70 text-sm">Analysis collapsed — toolbar visible</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default App