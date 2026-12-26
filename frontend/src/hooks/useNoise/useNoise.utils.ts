import { loopSeconds, noiseLayers } from './useNoise.consts'
import type { INoiseLayer, TNoise } from './useNoise.types'

export const toNoiseSamples = (length: number, density: number) =>
  Float32Array.from({ length }, () => (Math.random() < density ? Math.random() * 2 - 1 : 0))

const connectLayer = (output: AudioNode, { density, filters, level, sway }: INoiseLayer) => {
  const { context } = output
  const length = loopSeconds * context.sampleRate
  const buffer = new AudioBuffer({ length, numberOfChannels: 2, sampleRate: context.sampleRate })
  buffer.copyToChannel(toNoiseSamples(length, density), 0)
  buffer.copyToChannel(toNoiseSamples(length, density), 1)
  const source = new AudioBufferSourceNode(context, { buffer, loop: true })

  const nodes = filters.map((filter) => new BiquadFilterNode(context, filter))
  const swaying = (sway?.frequencies ?? []).map((frequency) => {
    const oscillator = new OscillatorNode(context, { frequency })
    const depth = new GainNode(context, { gain: sway?.depth })
    oscillator.connect(depth)
    nodes.forEach((node) => depth.connect(node.frequency))
    return oscillator
  })

  const lastNode = nodes.reduce<AudioNode>((previous, node) => previous.connect(node), source)
  lastNode.connect(new GainNode(context, { gain: level })).connect(output)

  return [source, ...swaying]
}

export const startNoise = (output: AudioNode, noise: TNoise) => {
  const sources = noiseLayers[noise].flatMap((layer) => connectLayer(output, layer))
  sources.forEach((source) => source.start())
  return () => sources.forEach((source) => source.stop())
}
