// CORREO_V1 - Worker de Cloudflare: entrega cada correo a AgntiaPro. No lee ni guarda el contenido.
// Variables: ENTRADA (https://tu-app/api/correo/entrada), CLAVE (secreto) y COPIA (dirección verificada en Cloudflare).
// COPIA solo recibe lo que AgntiaPro no pudo guardar: así no se pierde nada y nadie ve el buzón de otra persona.
export default {
  async email(message, env) {
    let status = 0;
    try {
      const { readable, writable } = new FixedLengthStream(message.rawSize);
      const pumped = message.raw.pipeTo(writable).catch(() => undefined);
      status = (await fetch(env.ENTRADA, { method: "POST", redirect: "manual", body: readable, headers: { Authorization: `Bearer ${env.CLAVE}`, "Content-Type": "message/rfc822", "X-Correo-Para": message.to } })).status;
      await pumped;
    } catch { /* sin conexión: sigue por la copia */ }
    if (status === 200 || status === 201) return;
    if (status === 404) { message.setReject("La dirección no existe"); return; }
    if (env.COPIA) { await message.forward(env.COPIA); return; }
    message.setReject("Buzón no disponible, inténtalo más tarde");
  },
};
