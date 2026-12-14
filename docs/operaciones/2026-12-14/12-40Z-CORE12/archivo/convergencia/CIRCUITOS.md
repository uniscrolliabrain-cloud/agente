# Mapa transversal de circuitos y dependencias
| Circuito | Recorrido | Dueños |
|---|---|---|
| C01 | Identidad→rol→Kernel→ejecución→recibo | AG03/05/12 |
| C02 | Fast→evento→Slow→JEV→memoria→contexto | AG04/05/06/12 |
| C03 | Propuesta→aprobación→Runtime→resultado | AG03/04/06/07 |
| C04 | Paquete→pin→registro→catálogo→ejecución | AG01/02/03/09 |
| C05 | Capacidad→SOP→Procedure→patrón→publicación | AG07/08/09 |
| C06 | Datos empresa→compilación→publicación→catálogo | AG05/09/11 |
| C07 | Cuenta→autorización→proveedor→efecto→reconciliación | AG02/03/04/12 |
| C08 | Backend→chat→revisión→resultado→observabilidad | AG04/06/11/12 |
AG10 atraviesa todos los circuitos para recuperar patrimonio. AG12 verifica todos y coordina dependencias.
## Ownership
AG01 estructura común de registro; AG02 adaptadores/entradas y lockfile; AG03 autoridad y binding; AG04 eventos y outcomes; AG05 DB/RLS; AG06 cognición; AG07 ejecución compositiva; AG08 publicación patrón; AG09 publicación empresa; AG10 inventario/recuperación no solapada; AG11 consumidores UI; AG12 harness de pruebas y ledger. Contratos compartidos se acuerdan antes de modificar. No modificar código de otro carril sin acuerdo explícito.
## Gates
MT01: doce informes, reconciliar hallazgos y dependencias. MT02+: ejecución incremental con regresiones. Cierre: SHA integrado exacto, CI y pruebas focales, fallos adversos, evidencias por circuito, GO condicionado o NO-GO. Sin certificación comercial implícita. No activar producción.
