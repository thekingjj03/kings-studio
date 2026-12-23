class Kings extends AudioWorkletProcessor {
  constructor({ processorOptions: o }) {
    super();
    this.o = o;
    this.env = 0;
    this.lo = [0, 0];
    this.batch = [];
    this.port.onmessage = () => this.flush(true);
  }
  flush(done) {
    this.port.postMessage({ data: this.batch, frame: currentFrame, done });
    this.batch = [];
  }
  process([input], [output]) {
    if (!input.length) return true;
    const { name, threshold, hz, amount } = this.o;
    if (name === "Capture") {
      this.batch.push(input[0].slice());
      if (this.batch.length >= 64) this.flush(false);
      return true;
    }
    const k = Math.exp((-2 * Math.PI * hz) / sampleRate);
    for (let i = 0; i < input[0].length; i++) {
      this.env = Math.max(Math.abs(input[0][i]), this.env * 0.9995);
      for (let j = 0; j < output.length; j++) {
        const x = (input[j] || input[0])[i];
        this.lo[j] = (this.lo[j] || 0) * k + x * (1 - k);
        const high = x - this.lo[j];
        output[j][i] =
          name === "Gate"
            ? x * Math.min(1, this.env / 10 ** (threshold / 20)) ** 4
            : x -
              high *
                amount *
                Math.min(1, Math.abs(high) / 10 ** (threshold / 20));
      }
    }
    return true;
  }
}
registerProcessor("kings", Kings);
