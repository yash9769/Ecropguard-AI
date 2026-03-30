import * as ort from 'onnxruntime-web';

// Fix #11: /assets/ is where Vite bundles WASM files (both dev + Capacitor production)
ort.env.wasm.wasmPaths = '/assets/';

export async function runInference(imageElement: HTMLImageElement, modelType: 'general' | 'blackgram') {
  const modelPath = modelType === 'general' ? '/resnet50.onnx' : '/blackgram_resnet50.onnx';
  console.log(`[ML] Loading model: ${modelPath}`);
  const session = await ort.InferenceSession.create(modelPath);
  const tensor  = await preprocessImage(imageElement);
  const results = await session.run({ input: tensor });
  return argMax(results.output.data as Float32Array);
}

async function preprocessImage(image: HTMLImageElement): Promise<ort.Tensor> {
  const canvas = document.createElement('canvas');
  const ctx    = canvas.getContext('2d')!;
  canvas.width = canvas.height = 224;
  ctx.drawImage(image, 0, 0, 224, 224);
  const imageData  = ctx.getImageData(0, 0, 224, 224).data;
  const float32    = new Float32Array(3 * 224 * 224);
  const mean       = [0.485, 0.456, 0.406];
  const std        = [0.229, 0.224, 0.225];
  for (let c = 0; c < 3; c++) {
    for (let h = 0; h < 224; h++) {
      for (let w = 0; w < 224; w++) {
        const px = (h * 224 + w) * 4;
        float32[c * 224 * 224 + h * 224 + w] = (imageData[px + c] / 255 - mean[c]) / std[c];
      }
    }
  }
  return new ort.Tensor('float32', float32, [1, 3, 224, 224]);
}

function argMax(arr: Float32Array) {
  let max = arr[0], idx = 0;
  for (let i = 1; i < arr.length; i++) if (arr[i] > max) { max = arr[i]; idx = i; }
  return idx;
}
