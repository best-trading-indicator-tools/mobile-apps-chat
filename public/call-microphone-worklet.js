// 20 ms mono PCM frames. Audio never leaves this processor without an active call.
class CallMicrophone extends AudioWorkletProcessor {
  constructor() { super(); this.frame = new Int16Array(Math.round(sampleRate * 0.02)); this.offset = 0; }
  process(inputs) {
    const channel = inputs[0]?.[0];
    if (channel) for (const value of channel) {
      const sample = Math.max(-1, Math.min(1, value));
      this.frame[this.offset++] = Math.round(sample * (sample < 0 ? 32768 : 32767));
      if (this.offset === this.frame.length) {
        this.port.postMessage(this.frame.buffer, [this.frame.buffer]);
        this.frame = new Int16Array(Math.round(sampleRate * 0.02)); this.offset = 0;
      }
    }
    return true;
  }
}
registerProcessor('call-microphone', CallMicrophone);
