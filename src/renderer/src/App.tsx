import { useState } from 'react'
import ReactMarkdown from 'react-markdown';

function App(): React.JSX.Element {

  const [img, setImg] = useState<string | null>(null)
  const [status, setStatus] = useState<string>('Ready')
  const [viewMode, setViewMode] = useState<'capture' | 'chat'>('capture')
  const [prompt, setPrompt] = useState<string>('')
  const [aiResponse, setAiResponse] = useState<string>('')

  const handleCapture = async (): Promise<void> => {
    setStatus('Capturing...')
    const data = await window.api.takeScreenshot()
    setImg(data)
    setStatus('Screen Captured')
  }

    const handleQuestion = async (): Promise<void> => {
    if (!img) {
      setStatus('Need image!')
      return
    }
    
    setStatus('Thinking...')
    setViewMode('chat') 
    
    try {
      const gen_question = "Explain how to solve the problem on screen. Attempt to be both detailed about the fundamentals, but also concise (don't go past 20-30 sentences unless necessary)."
      const response = await window.api.analyzeScreen(img, gen_question)
      
      if (response.success) {
        setAiResponse(response.text)
        setStatus('Ready')
      } else {
        setAiResponse(`Error: ${response.error || 'Unknown error'}`)
        setStatus('Error')
      }
    } catch (error: any) {
      setAiResponse("Failed to reach Gemini.")
      setStatus('Error')
      console.error("LOG 5: UI Caught Exception:", error.message);
    }
  }

  const handleAnalyze = async (): Promise<void> => {
    if (!img || !prompt) {
      setStatus('Need image + prompt!')
      return
    }
    
    setStatus('Thinking...')
    setViewMode('chat') 
    
    try {

      const response = await window.api.analyzeScreen(img, prompt)
      
      if (response.success) {
        setAiResponse(response.text)
        setStatus('Ready')
      } else {
        setAiResponse(`Error: ${response.error || 'Unknown error'}`)
        setStatus('Error')
      }
    } catch (error: any) {
      setAiResponse("Failed to reach Gemini.")
      setStatus('Error')
      console.error("LOG 5: UI Caught Exception:", error.message);
    }
  }

  const handleStreamAnalyze = () => {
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

    window.api.startStream(img, prompt);
  };

    const handleStreamQuestion = () => {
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
    const question = "Explain how to solve the problem on screen. Attempt to be both detailed about the fundamentals, but also concise (don't go past 20-30 sentences unless necessary).";
    window.api.startStream(img, question);
  };

  const handleStreamCode = () => {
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
    const question = "Teach me the code implementation of this problem (Python). Still, teach me the solving model as well.";
    window.api.startStream(img, question);
  };




  return (
    <div className={`bg-zinc-900 border border-zinc-700 rounded-2xl flex flex-col p-6 text-white shadow-2xl drag overflow-hidden transition-all duration-500 ${viewMode === 'chat' ? 'w-[450px] h-[550px]' : 'w-[350px] h-[450px]'}`}>
      
      <header className="mb-4 flex justify-between items-center">
        <div>
          <h2 className="text-pink-400 font-bold text-lg">Kirin Assistant</h2>
          <p className="text-[10px] opacity-50 uppercase tracking-widest">Status: {status}</p>
        </div>
        {viewMode === 'chat' && (
          <button 
            onClick={() => setViewMode('capture')}
            className="text-[10px] bg-zinc-800 px-2 py-1 rounded hover:bg-zinc-700 no-drag"
          >
            ← Back
          </button>
        )}
      </header>

      {viewMode === 'capture' ? (
        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 bg-zinc-800/50 border border-zinc-700 rounded-lg mb-4 flex items-center justify-center overflow-hidden no-drag">
            {img ? (
              <img src={img} alt="screenshot" className="w-full h-full object-cover" />
            ) : (
              <small className="text-zinc-500 italic">No context captured</small>
            )}
          </div>

          <div className="flex flex-col gap-2 no-drag">
            <button 
              onClick={handleCapture}
              className="bg-blue-600 hover:bg-blue-500 py-2 rounded-lg font-medium transition-colors text-sm"
            >
              Take Screenshot
            </button>
            <button 
              onClick={handleStreamQuestion}
              className="bg-purple-700 hover:bg-purple-500 py-2 rounded-lg font-medium transition-colors text-sm"
            >
              Analyze Question
            </button>

                        <button 
              onClick={handleStreamCode}
              className="bg-gray-800 hover:bg-purple-500 py-2 rounded-lg font-medium transition-colors text-sm"
            >
              Code Implementation
            </button>
            
            <div className="flex gap-2">
               <input 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask Kirin about this screen..." 
                className="flex-1 bg-black border border-zinc-700 rounded-md p-2 text-xs outline-none focus:border-pink-400 transition-colors"
              />
              <button 
                onClick={handleStreamAnalyze}
                className="bg-pink-600 px-4 rounded-md hover:bg-pink-500 transition-colors text-xs font-bold"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      ) : (
        
        <div className="flex-1 flex flex-col no-drag overflow-hidden">
          <div className="flex-1 bg-black/30 border border-zinc-800 rounded-xl p-4 overflow-y-auto text-sm leading-relaxed scrollbar-hide">
            <p className="text-pink-400 font-bold text-xs mb-2 uppercase tracking-tighter">Kirin Insight:</p>
            <div className="prose prose-invert prose-sm max-w-none text-zinc-200">
               <ReactMarkdown>{aiResponse}</ReactMarkdown>
            </div>
          </div>
          
          <button 
            onClick={() => {
              setAiResponse('')
              setViewMode('capture')
            }}
            className="mt-4 bg-zinc-800 py-2 rounded-lg text-xs font-medium hover:bg-zinc-700 transition-colors"
          >
            Start New Analysis
          </button>
        </div>
      )}
    </div>
  )
}

export default App