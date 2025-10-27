import React, { useState, useRef, useEffect } from 'react';

const VoiceNarration = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordings, setRecordings] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [aiVoices, setAiVoices] = useState([
    { id: 'friendly', name: 'Friendly Narrator', gender: 'female' },
    { id: 'storyteller', name: 'Storyteller', gender: 'male' },
    { id: 'child', name: 'Child Voice', gender: 'female' },
    { id: 'robot', name: 'Robot Voice', gender: 'neutral' },
    { id: 'animal', name: 'Animal Sounds', gender: 'neutral' }
  ]);
  const [recordingTime, setRecordingTime] = useState(0);
  const [aiGeneratedAudio, setAiGeneratedAudio] = useState(null);
  const [generatingAudio, setGeneratingAudio] = useState(false);
  const [narrationText, setNarrationText] = useState('');
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        setRecordings(prev => [
          ...prev,
          { 
            id: Date.now(), 
            url: audioUrl, 
            duration: recordingTime,
            type: 'recorded',
            name: `Recording ${prev.length + 1}`
          }
        ]);
        
        audioChunksRef.current = [];
        setRecordingTime(0);
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
      
      // Start timing the recording
      timerRef.current = setInterval(() => {
        setRecordingTime(prevTime => prevTime + 1);
      }, 1000);
      
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Unable to access microphone. Please check your device settings.');
    }
  };
  
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      clearInterval(timerRef.current);
      setIsRecording(false);
      
      // Stop all audio tracks to release the microphone
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };
  
  const handleDeleteRecording = (id) => {
    setRecordings(prev => prev.filter(recording => recording.id !== id));
  };
  
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  const generateAINarration = () => {
    if (!narrationText || !selectedVoice) return;
    
    setGeneratingAudio(true);
    
    // In a real implementation, this would call a Text-to-Speech API
    setTimeout(() => {
      setAiGeneratedAudio({
        id: Date.now(),
        name: `${selectedVoice} Narration`,
        type: 'ai',
        voice: selectedVoice,
        text: narrationText
      });
      
      setGeneratingAudio(false);
      
      // Add to recordings list
      setRecordings(prev => [
        ...prev,
        {
          id: Date.now(),
          name: `${aiVoices.find(v => v.id === selectedVoice)?.name || 'AI'} Narration`,
          type: 'ai',
          text: narrationText,
          duration: Math.ceil(narrationText.length / 20) // Rough estimation of audio length
        }
      ]);
      
      // Clear the text input
      setNarrationText('');
    }, 2000);
  };
  
  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);
  
  return (
    <div className="p-4 border rounded bg-white">
      <h3 className="text-lg font-bold mb-3">Voice Narration</h3>
      
      <div className="mb-6">
        <div className="flex flex-col gap-3 mb-4">
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`flex items-center justify-center p-3 rounded ${
              isRecording 
                ? 'bg-red-600 text-white hover:bg-red-700' 
                : 'bg-deepseablue text-white hover:bg-blue-700'
            }`}
          >
            {isRecording ? (
              <>
                <span className="inline-block h-3 w-3 rounded-sm bg-white mr-2"></span>
                Stop Recording ({formatTime(recordingTime)})
              </>
            ) : (
              <>
                <span className="inline-block h-3 w-3 rounded-full bg-red-500 mr-2 animate-pulse"></span>
                Start Recording
              </>
            )}
          </button>
          
          <div className="text-sm text-gray-500">
            {isRecording 
              ? 'Recording in progress... Click the button above to stop.' 
              : 'Click the button above to start recording your narration.'}
          </div>
        </div>
        
        <div className="border-t pt-4 mt-4">
          <h4 className="font-medium mb-2">AI Voice Narration</h4>
          
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">Voice Type</label>
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="">-- Select a voice --</option>
              {aiVoices.map(voice => (
                <option key={voice.id} value={voice.id}>
                  {voice.name} ({voice.gender})
                </option>
              ))}
            </select>
          </div>
          
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">Text to Narrate</label>
            <textarea
              value={narrationText}
              onChange={(e) => setNarrationText(e.target.value)}
              className="w-full p-2 border rounded"
              rows="3"
              placeholder="Enter text to convert to speech..."
            />
          </div>
          
          <button
            onClick={generateAINarration}
            disabled={!selectedVoice || !narrationText || generatingAudio}
            className="w-full py-2 bg-deepseablue text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
          >
            {generatingAudio ? 'Generating Audio...' : 'Generate AI Narration'}
          </button>
        </div>
      </div>
      
      <div className="border-t pt-4">
        <h4 className="font-medium mb-2">Your Narrations</h4>
        
        {recordings.length === 0 ? (
          <div className="text-center p-4 bg-gray-50 rounded">
            <p className="text-gray-500">No narrations yet.</p>
            <p className="text-sm text-gray-400 mt-1">
              Record your voice or generate AI narration above.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {recordings.map((recording) => (
              <li key={recording.id} className="p-3 bg-gray-50 rounded flex items-center justify-between">
                <div>
                  <div className="font-medium">{recording.name}</div>
                  <div className="text-xs text-gray-500">
                    {recording.type === 'recorded' ? 'Your Recording' : 'AI Generated'} 
                    {' • '} 
                    Duration: {formatTime(recording.duration)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {recording.url && (
                    <audio controls className="h-8 w-36">
                      <source src={recording.url} type="audio/wav" />
                      Your browser does not support the audio element.
                    </audio>
                  )}
                  <button
                    onClick={() => handleDeleteRecording(recording.id)}
                    className="p-1 text-red-600 hover:bg-red-100 rounded"
                  >
                    ×
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      
      <div className="mt-4 text-xs text-gray-500">
        <p>Add voice narration to bring your storybook to life. You can record your own voice or use AI-generated narration.</p>
      </div>
    </div>
  );
};

export default VoiceNarration;
