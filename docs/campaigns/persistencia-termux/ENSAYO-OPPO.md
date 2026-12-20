# Ensayo privado OPPO — pendiente de certificación
Ejecutar desde el checkout de la rama, con dependencias instaladas y .env local intacto. No copiar secretos al chat. Node nativo, sin Docker ni PRoot.
## 016
```sh
node --env-file=.env --import tsx scripts/termux-preflight.ts
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8787/api/health
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8787/api/health-deep
```
No ejecutar --activar ni modificar Widget. Comprobar localmente hash de .env antes/después, sin compartirlo. Verificar socket, versión y herramientas. NOT_RUN en OPPO.
