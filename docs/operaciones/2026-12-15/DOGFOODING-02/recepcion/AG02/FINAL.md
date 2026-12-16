# AG02 FINAL — cuatro macroturnos entregados
Recibos: [MT01](MT01.md), [MT02](MT02.md), [MT03](MT03.md), [MT04](MT04.md). MT01 recuperación y revocación; MT02 cobertura 13 operaciones; MT03 CI y pipeline privado; MT04 evidencia medida y PR. Recibo MT04 commit ce1cb345ae6a2083fc4ade667f42b9ed8ab71bc5.

# AG02 — DOGFOODING-02 — MT04
Repo: uniscrolliabrain-cloud/agntia-iamotion
Rama: campaign/dogfooding-02/ag02
Base: 3f76b101e46dde45acc39258871c1b8086258b2c
HEAD final: aec591c8aa8d503d92365fef99947ddcc61c3cff
PR: https://github.com/uniscrolliabrain-cloud/agntia-iamotion/pull/5 (draft, open, no merge; mergeable false en snapshot inicial, requiere revisión).

## Evidencia medida
Verify https://github.com/uniscrolliabrain-cloud/agntia-iamotion/actions/runs/49612643317 job 152785878279: 135 tests, 135 pass, 0 fail; typecheck/build/knowledge/demo/audit/smoke PASS.
Private C8 candidate https://github.com/uniscrolliabrain-cloud/agntia-iamotion/actions/runs/49612643367 job 152785877984: PASS, consumidor aislado con 13 IDs y 13 estados de frame, verificación de bytes y fuente PASS. Artifact 16915201138, 106463 bytes ZIP, no expirado al consultar, caduca 2026-12-22T18:16:03Z. ZIP digest SHA256 d47c8f68621b7f1d9dc0b1bb71b0361b8b1178b6c0010eeee54e6252e2cfca9b (distinto del tarball). Evidencia leída de logs reales y metadatos de Actions; no se ha descargado ni rehasheado independientemente en esta sesión. El job verificó el tarball, lock y evidencia contra los bytes.
Artefacto: https://github.com/uniscrolliabrain-cloud/agntia-iamotion/actions/runs/49612643367/artifacts/16915201138

## Release JSON medido por CI
```json
{
  "schemaVersion": 2,
  "packageName": "@agntia/motion",
  "version": "0.0.1-alpha.1",
  "origin": "agntia-iamotion",
  "sourceRevision": "aec591c8aa8d503d92365fef99947ddcc61c3cff",
  "artifact": "agntia-motion-0.0.1-alpha.1.tgz",
  "sha256": "f1a28df98fc7fcfbc474dd4593483eaacf2dcefde3eacc387382702ebe7397df",
  "artifactDigest": "f1a28df98fc7fcfbc474dd4593483eaacf2dcefde3eacc387382702ebe7397df",
  "manifestDigest": "56e8fd12cade191c1f66bc39880979483b94b1a7f728e990a2b86fc99c0fcf1a",
  "contractDigests": {
    "motion.behavior.compile": "d89b740dbd66c7c3392260d7f8d893fa870ee1a6acbe96eb14ecd82132200af2",
    "aesthetic.scene": "57ccb83bddafb4670650cc59105e4cfb6dfef1c40af3d6dca31d381e3c73c475",
    "aesthetic.sample": "a83f8e284d9a7a2fc4e3a9548fe66e8eaf74157efe04154a843fc74d67f09b76",
    "cinematic.sequence": "4b16464d1bf39e2dc069e301cbd44603176fbea145e366e8904b30f1311d4bb1",
    "cinematic.frame": "2e380751178189f3009a1c9707b5dadbc87f76aaaaee0bc87842f8bd800cb0ea",
    "spatial.compile": "7ce9e9592248d63a3083fc6332a0d5cde4373466514c6e8ad0e70da7b5adea63",
    "spatial.sample": "0b83a83a9de77e7ef5195f156150f976ca09a477c6f16dbccd5295cdd694d80e",
    "spatial.gradient": "762a6aa0eda75846a675b98f777c9c6c5012db88ba1d32259aa826bba71e8a54",
    "optical.resolve": "a8732bb69fdc74a33fd599ac41ced4191c8649c2c97748de2536165f2fc53f68",
    "optical.css": "06befd1d33dc8b09be7d2a8838e77db924a2def220ff656ffb2447cd0cbff68e",
    "composition.bind": "882c487e97009b21c4c1605b1e8fa39816fd22e910cd42df2776695c96406bb7",
    "composition.sample": "4a60415ebaf655bf45bf0e609fdb0fc41b705c25adf4853ada4a732d956417a6",
    "motion.assets.read": "dcaf29a6a364094a87b7df740c2dc5740db34d4b52428f924489162e8c478141"
  },
  "consumerLockDigest": "1c0e30ef96214bb291b8187350adfaafaefead19057d775fc7c1bce53611ebcd",
  "consumerEvidenceDigest": "1f894fec6daf67f54d144d6a2330e633384f25586abc40d80ae0b2fc481f8fa8",
  "status": "consumer-fixture-pass"
}
```

## Handoff AG11 y AG12
AG11 descargar ZIP antes de caducidad; verificar SHA256 del ZIP y tarball, conservar tarball privado en vendor con procedencia y lock raíz según su ownership; validar manifest con validateCapabilityPackage y digest normalizado del padre (digest hijo medido no sustituye validación padre). Importar createIAMotionCapabilityPackage(host), buildMotionPackageManifest(), packageName @agntia/motion, version 0.0.1-alpha.1, origin agntia-iamotion, contractVersion 1. Sustituir adaptador alpha.0, no montar ambos. API/worker misma composición. Host resolveAsset/current, resolveVisual/currentVisual, assets.authority/reader scoped por tenant/actor; revalidar recursos, permisos, dependencias, cancelación. Sin grants automáticos. AG12: 13 IDs enumerados en contractDigests, verified candidate con host sintético; no atribuir instalación, autorización ni ejecución desde LAIA. Resultados puros o lectura metadata; estados de frame no vídeo. Handoff publicado en rama común, recepción efectiva por AG11 aún no confirmada.
## Commits
ce278cd3b26071a141e1305f2b35317722040f5a — src/sdk/behavior-executor.ts y capability-package.ts: dependencia y aislamiento.
6ed84a31855278935d12a9b56a1ef8434166dfc2 — tests/dogfooding-c8.test.mjs: regresiones.
09f127be108fdc746e148929ea0b570792d68ff0 — scripts/consume-parent.mjs y src/factory/graphics/cinematic-sequence.ts: cobertura y cancelación.
d269c2f5e368681bdc7b2d2bd723ece379c5dae2 — tests y scripts/pack-parent.mjs: gate.
aec591c8aa8d503d92365fef99947ddcc61c3cff — workflow privado y pack.
MT04 verifica evidencia y publica PR/recibos sin alterar SHA certificado.
## Reproducción y rollback
Checkout limpio SHA final, Node 24, pnpm 11.25.0, pnpm pack:parent ../iamotion-release-ag02 (destino inexistente externo). Dependencias runtime según lock del hijo: hono 4.13.22 y zod 4.6.7; verificar lock consumidor. No usar pin anterior como evidencia alpha.1. Si falla validación padre, no activar nuevo pin, revertir composición y vendor de forma coordinada por AG11. No merge ni despliegue. Source/packaged/verified en CI: sí; installed en consumidor aislado: sí; installed en padre/published/authorized/executed desde LAIA/certified global: no demostrados. No nuevos IDs de render o lifecycle. Pendiente integración y aceptación global del orquestador.
