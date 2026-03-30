import * as ort from 'onnxruntime-web';

// Fix #11: Use relative path that works for both dev server and Capacitor file:// protocol
ort.env.wasm.wasmPaths = '/assets/';

export async function runInference(imageElement: HTMLImageElement, modelType: 'general' | 'blackgram') {
  const modelPath = modelType === 'general' ? '/resnet50.onnx' : '/blackgram_resnet50.onnx';
  console.log(`[ML] Loading model: ${modelPath}`);
  const session = await ort.InferenceSession.create(modelPath);
  const tensor = await preprocessImage(imageElement);
  const results = await session.run({ input: tensor });
  const outputTensor = results.output;
  const predictedClassIndex = argMax(outputTensor.data as Float32Array);
  return predictedClassIndex;
}

async function preprocessImage(image: HTMLImageElement): Promise<ort.Tensor> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  canvas.width = 224;
  canvas.height = 224;
  ctx.drawImage(image, 0, 0, 224, 224);
  const imageData = ctx.getImageData(0, 0, 224, 224).data;
  const float32Data = new Float32Array(3 * 224 * 224);
  const mean = [0.485, 0.456, 0.406];
  const std = [0.229, 0.224, 0.225];
  for (let c = 0; c < 3; c++) {
    for (let h = 0; h < 224; h++) {
      for (let w = 0; w < 224; w++) {
        const pixelIndex = (h * 224 + w) * 4;
        const colorValue = imageData[pixelIndex + c] / 255.0;
        float32Data[c * 224 * 224 + h * 224 + w] = (colorValue - mean[c]) / std[c];
      }
    }
  }
  return new ort.Tensor('float32', float32Data, [1, 3, 224, 224]);
}

function argMax(array: Float32Array) {
  let max = array[0];
  let index = 0;
  for (let i = 1; i < array.length; i++) {
    if (array[i] > max) { max = array[i]; index = i; }
  }
  return index;
}
