// Saca un modelo guardado en un GLB normal que Blender abre, con texturas PNG. Uso: node abre.mjs robot-companero.glb /tmp/robot.glb
import { NodeIO } from '@gltf-transform/core';import { ALL_EXTENSIONS } from '@gltf-transform/extensions';import { dequantize, textureCompress } from '@gltf-transform/functions';import { MeshoptDecoder } from 'meshoptimizer';import sharp from 'sharp';
await MeshoptDecoder.ready;const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const d = await io.read(new URL('../../apps/web/src/workspaces/world-studio-v1/por-mejorar/' + process.argv[2], import.meta.url).pathname);
await d.transform(dequantize(), textureCompress({ encoder: sharp, targetFormat: 'png' }));for (const e of d.getRoot().listExtensionsUsed()) if (/meshopt|quantization|webp/i.test(e.extensionName)) e.dispose();
await io.write(process.argv[3], d);console.log(process.argv[3], 'extensiones:', d.getRoot().listExtensionsUsed().map((e) => e.extensionName).join() || 'ninguna');
