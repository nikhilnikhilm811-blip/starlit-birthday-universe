import { useRef, useState, useEffect, type ChangeEvent } from 'react';
import {
  Music,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Mic,
  Accessibility,
} from 'lucide-react';
import { musicBox } from '../utils/audioEngine';

interface AudioDockProps {
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  musicMuted: boolean;
  onToggleMute: () => void;
}

export function AudioDock({
  reducedMotion,
  onToggleReducedMotion,
  musicPlaying,
  onToggleMusic,
  musicMuted,
  onToggleMute,
}: AudioDockProps) {
  const voiceInputRef = useRef<HTMLInputElement>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [voicePlaying, setVoicePlaying] = useState(false);

  useEffect(() => {
    return () => {
      if (voiceUrl) URL.revokeObjectURL(voiceUrl);
    };
  }, [voiceUrl]);

  const handleVoiceUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (voiceUrl) URL.revokeObjectURL(voiceUrl);
    const nextUrl = URL.createObjectURL(file);
    setVoiceUrl(nextUrl);
    setVoicePlaying(false);
    e.target.value = '';
  };

  const handleToggleVoice = () => {
    if (!voiceUrl) {
      voiceInputRef.current?.click();
      return;
    }
    const audio = voiceAudioRef.current;
    if (!audio) return;
    if (voicePlaying) {
      audio.pause();
      setVoicePlaying(false);
    } else {
      musicBox.pause();
      void audio.play();
      setVoicePlaying(true);
    }
  };

  return (
    <div
      aria-label="Audio and accessibility controls"
      className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-1.5 px-2.5 py-2 rounded-full bg-[#180e2e]/92 border border-[#f3d28f]/35 shadow-[0_12px_32px_rgba(4,1,12,0.58)]"
    >
      <button
        type="button"
        onClick={onToggleMusic}
        aria-label={musicPlaying ? 'Pause birthday music' : 'Play birthday music'}
        title={musicPlaying ? 'Pause birthday music' : 'Play birthday music'}
        className="w-9 h-9 rounded-full flex items-center justify-center text-[#f3d28f] hover:bg-white/10 transition-colors cursor-pointer"
      >
        {musicPlaying ? <Pause className="w-4 h-4" /> : <Music className="w-4 h-4" />}
      </button>

      <button
        type="button"
        onClick={onToggleMute}
        aria-label={musicMuted ? 'Unmute audio' : 'Mute audio'}
        title={musicMuted ? 'Unmute audio' : 'Mute audio'}
        className="w-9 h-9 rounded-full flex items-center justify-center text-[#eadcf8] hover:bg-white/10 transition-colors cursor-pointer"
      >
        {musicMuted ? <VolumeX className="w-4 h-4 text-[#fda4af]" /> : <Volume2 className="w-4 h-4" />}
      </button>

      <input
        ref={voiceInputRef}
        type="file"
        accept="audio/*"
        onChange={handleVoiceUpload}
        className="hidden"
        aria-label="Upload personalized voice message audio"
      />
      <button
        type="button"
        onClick={handleToggleVoice}
        aria-label={
          voiceUrl
            ? voicePlaying
              ? 'Pause voice message'
              : 'Play voice message'
            : 'Add personalized voice message'
        }
        title={
          voiceUrl
            ? voicePlaying
              ? 'Pause voice message'
              : 'Play voice message'
            : 'Add voice message'
        }
        className="w-9 h-9 rounded-full flex items-center justify-center text-[#fbcfe8] hover:bg-white/10 transition-colors cursor-pointer"
      >
        {voiceUrl ? (
          voicePlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />
        ) : (
          <Mic className="w-4 h-4" />
        )}
      </button>

      {voiceUrl && (
        <audio
          ref={voiceAudioRef}
          src={voiceUrl}
          onEnded={() => setVoicePlaying(false)}
          className="hidden"
        />
      )}

      <span className="h-5 w-px bg-[#f3d28f]/25 mx-0.5" aria-hidden="true" />

      <button
        type="button"
        onClick={onToggleReducedMotion}
        aria-label={reducedMotion ? 'Enable full animations' : 'Reduce motion'}
        aria-pressed={reducedMotion}
        title={reducedMotion ? 'Full motion' : 'Reduce motion'}
        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
          reducedMotion
            ? 'bg-[#f3d28f] text-[#1a0f2a]'
            : 'text-[#d9c7ed] hover:bg-white/10'
        }`}
      >
        <Accessibility className="w-4 h-4" />
      </button>
    </div>
  );
}
