/**
 * AudioWorklet processor: downsamples incoming audio stream to 16 kHz mono Int16 PCM.
 * Chunks ~1600 samples (~100 ms at 16 kHz) and posts them to the main thread
 * alongside an RMS level for the UI meter.
 */
export const PCM_WORKLET_CODE = `
class Pcm16kProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = [];
    this.targetRate = 16000;
  }
  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;
    const channel = input[0];
    const ratio = sampleRate / this.targetRate;

    let sumSq = 0;
    for (let i = 0; i < channel.length; i++) {
      sumSq += channel[i] * channel[i];
    }
    const rms = Math.sqrt(sumSq / channel.length);

    for (let i = 0; i < channel.length; i += ratio) {
      const sample = Math.max(-1, Math.min(1, channel[Math.floor(i)]));
      this.buffer.push(sample < 0 ? sample * 0x8000 : sample * 0x7fff);
    }

    if (this.buffer.length >= 1600) {
      const pcm = new Int16Array(this.buffer.splice(0, 1600));
      this.port.postMessage({ pcm: pcm.buffer, rms }, [pcm.buffer]);
    }
    return true;
  }
}
registerProcessor('pcm16k-processor', Pcm16kProcessor);
`
