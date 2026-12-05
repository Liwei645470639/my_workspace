import {SoundType, ToneType} from '../types/meridian';

const WUYIN_FREQUENCIES: Record<ToneType, number[]> = {
  宫: [261.63, 329.63, 392.0, 523.25], // C major pentatonic root
  商: [293.66, 392.0, 440.0, 587.33], // D
  角: [329.63, 440.0, 493.88, 659.25], // E
  徵: [392.0, 493.88, 587.33, 783.99], // G
  羽: [440.0, 523.25, 659.25, 880.0], // A
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private loopTimer: number | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext: typeof AudioContext})
          .webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    startTime: number,
    duration: number,
    gainPeak: number,
    wave: OscillatorType = 'sine',
  ) {
    const ctx = this.ensureContext();
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.01, gainPeak),
      startTime + 0.04,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    overtoneGain.gain.setValueAtTime(0.0001, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(
      Math.max(0.005, gainPeak * 0.25),
      startTime + 0.03,
    );
    overtoneGain.gain.exponentialRampToValueAtTime(
      0.0001,
      startTime + duration * 0.65,
    );

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.05);
    overtone.stop(startTime + duration + 0.05);
  }

  public playOnce(
    soundType: SoundType,
    tone: ToneType = '宫',
    volume = 0.7,
  ): void {
    try {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;
      const peak = Math.min(0.6, Math.max(0.05, volume * 0.45));

      if (soundType === 'chime') {
        // 清雅磬音：主音与泛音长余韵
        this.playTone(528, now, 2.2, peak, 'sine');
        this.playTone(792, now + 0.02, 1.5, peak * 0.35, 'sine');
        this.playTone(528, now + 1.1, 2.0, peak * 0.8, 'sine');
        return;
      }

      if (soundType === 'guzheng') {
        // 拨弦琶音
        const notes = [293.66, 329.63, 392.0, 440.0, 587.33];
        notes.forEach((f, idx) => {
          this.playTone(f, now + idx * 0.16, 1.4, peak * 0.85, 'triangle');
        });
        return;
      }

      // 五音疗愈模式：按当令经脉所属宫商角徵羽演奏温和音阶
      const seq = WUYIN_FREQUENCIES[tone] ?? WUYIN_FREQUENCIES['宫'];
      seq.forEach((f, idx) => {
        this.playTone(f, now + idx * 0.28, 1.4, peak, 'sine');
      });
    } catch {
      // 忽略浏览器音频自动播放策略限制错误
    }
  }

  public startLoop(
    soundType: SoundType,
    tone: ToneType = '宫',
    volume = 0.7,
  ): void {
    this.stop();
    this.playOnce(soundType, tone, volume);
    this.loopTimer = window.setInterval(() => {
      this.playOnce(soundType, tone, volume);
    }, 2800);
  }

  public stop(): void {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
