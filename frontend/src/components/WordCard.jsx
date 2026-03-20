import { useState, useRef, useCallback } from 'react';
import { Howl } from 'howler';

export default function WordCard({ word, audioUrl }) {
  const [playing, setPlaying] = useState(false);
  const soundRef = useRef(null);

  const handlePlay = useCallback((e) => {
    e.stopPropagation();

    if (!audioUrl) return;

    // Stop any currently playing sound
    if (soundRef.current) {
      soundRef.current.stop();
      soundRef.current.unload();
      soundRef.current = null;
    }

    setPlaying(true);

    soundRef.current = new Howl({
      src: [audioUrl],
      format: ['mp3', 'wav', 'ogg'],
      onend: () => setPlaying(false),
      onerror: () => {
        setPlaying(false);
        console.error('Audio playback error for:', word);
      }
    });

    soundRef.current.play();
  }, [audioUrl, word]);

  const cardClass = `word-card${audioUrl ? '' : ' no-audio'}${playing ? ' playing' : ''}`;

  return (
    <div className={cardClass} onClick={handlePlay} title={audioUrl ? '点击播放' : '暂无音频'}>
      <div className="word-text">{word.text}</div>
      <div className="play-icon">{playing ? '🔊' : (audioUrl ? '▶️' : '🔇')}</div>
    </div>
  );
}
