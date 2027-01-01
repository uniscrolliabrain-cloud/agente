# Léxico portugués (pt-PT)

Para quien traduzca Agntia al portugués europeo. Escrito el 1 de enero de 2027 sobre `traduccion/idiomas`. Manda en palabras y en tono; las [reglas del relevo](TRADUCCION-RELEVO.md) mandan en todo lo demás.

Hay **dos voces**. No se mezclan nunca:

| Voz | Dónde | Cómo se reconoce | Trato |
|---|---|---|---|
| **Empresa** | Toda la app | Todas las claves menos las de abajo | «nós» la app, 1.ª persona los agentes, infinitivo o imperativo sin pronombre |
| **Niños** | La app del hijo: `apps/web/src/juego/`, el «Espacio de juegos» por dentro | La clave empieza por `juego\|` | *tu* |

Si la misma frase está con `juego|` y sin ella, son dos traducciones distintas. Está hecho así a propósito.

Idioma: **portugués europeo (`pt-PT`)**, nunca brasileño. Sin `você`, sin gerundio (`a carregar`, no `carregando`) y sin `time` (usar «equipa»).

## 1. Voz de empresa

**Cómo suena:** un compañero que sabe y va al grano. Habla como «nós» cuando habla la app («Não encontrámos», «Guardámos») y en 1.ª persona cuando habla un agente («Encarrego-me disso», «Não consegui abri-lo»).

1. **Verbo primero y frase corta.** «Adicione um cliente», no «Tem a possibilidade de adicionar um cliente».
2. **Pregunta directa.** «Apagamos?», «O que procura?». Nada de «Deseja proceder à…».
3. **Instrucciones en infinitivo o imperativo sin pronombre:** «Guardar», «Escolha um cliente», «Toque para abrir».
4. **Botones en infinitivo o imperativo:** Guardar, Enviar, Aprovar, Fechar.
5. **Los agentes hablan en primera persona:** «Encarrego-me disso», «Não encontrei».
6. **«A pessoa» en vez de «o utilizador»** para quien usa la app.
7. **Los errores dicen qué pasa y qué hacer.** Sin disculpas largas: «Não foi possível guardar. Tente novamente.»
8. **Inglés solo si ya es normal en la oficina:** chat, briefing, feedback, OK. No: ASAP, next step, deadline, insights.
9. **Sin exclamaciones ni emojis,** salvo que los lleve el español.
10. **Nunca «você».** Trato por imperativo o infinitivo; para pedir, «pode…» sin pronombre: «Pode voltar a tentar».

**Prohibido porque suena a Brasil o a administración:** você, vocês, time, tela, usuário, arquivo, senha, salvar, gerundio (`carregando`, `salvando`), celular, aplicativo, cadastrar, exclusão (usar «eliminação»), «ocorreu um erro», «operação efetuada com sucesso», «clicar aqui».

### Así no, así sí

| Español | No | Sí |
|---|---|---|
| No se ha podido guardar. Prueba otra vez. | Não foi possível salvar. Por favor, tente novamente. | Não foi possível guardar. Tente novamente. |
| No he podido abrirlo | A abertura falhou | Não consegui abri-lo |
| Un momento… | Por favor, aguarde… | Um momento… |
| ¿Qué buscas? | O que você procura? | O que procura? |
| Todavía no hay nada | Nenhum item disponível | Ainda não há nada |
| Todo al día | Todas as tarefas foram concluídas | Tudo em dia |
| Pídeselo a LAIA | Por favor, submeta o seu pedido à LAIA | Peça à LAIA |
| Te esperan | À espera da sua validação | À sua espera |
| Se borra para siempre | Esta ação é irreversível | Fica eliminado para sempre |
| Lo llevo yo | Assumo a responsabilidade por este pedido | Encarrego-me disso |
| Nada sale sin tu permiso | Nenhum envio será efetuado sem a sua autorização | Nada sai sem o seu OK |
| ¿A quién tengo que llamar? | Quais clientes devo contactar? | A quem tenho de ligar? |

### Glosario

**La app**

| Español | Portugués |
|---|---|
| Inicio | Início |
| Centro de mando | Centro de comando |
| Mi espacio / Mi empresa | O meu espaço / A minha empresa |
| Ajustes | Definições |
| Chat | Chat |
| conversación | conversa |
| Agenda | Agenda |
| Tareas | Tarefas |
| Tablero | Quadro |
| Conocimiento | Conhecimento |
| Patrimonio | Património |
| Sala (en Patrimonio) | Sala |
| Cartera | Carteira |
| Mediateca | Mediateca |
| Hojas de cálculo | Folhas de cálculo |
| Analítica | Estatísticas |
| Formación | Formação |
| Estudio | Estúdio |
| Papelera | Reciclagem |
| Antesala | Pré-produção |
| ficha | ficha |
| Correo | Correio |
| Avisos | Notificações |
| Ecrã | Ecrã (no tela) |

**El trabajo**

| Español | Portugués |
|---|---|
| agente | agente |
| equipo (personas) | equipa |
| equipo (en Mantenimiento, una máquina) | equipamento |
| encargo | tarefa atribuída |
| encargar | atribuir |
| Encargar algo | Atribuir uma tarefa |
| Tu OK / tu sí | O seu OK |
| Aprobar / Rechazar | Aprovar / Rejeitar |
| Por aprobar | Por aprovar |
| Aprobaciones | Aprovações |
| borrador | rascunho |
| propuesta (comercial) | proposta |
| presupuesto (precio para un cliente) | orçamento |
| presupuesto (dinero que se puede gastar) | orçamento |
| procedimiento, SOP | procedimento |
| seguimiento | acompanhamento |
| informe | relatório |
| resumen | resumo |
| Lo primero / Más adelante | Prioritário / Mais tarde |
| Prioridad alta | Prioridade alta |

**Clientes y dinero**

| Español | Portugués |
|---|---|
| lead | contacto potencial |
| oportunidad | oportunidade |
| Compras / Gastos | Compras / Despesas |
| Cobros | Cobranças |
| Tesorería | Tesouraria |
| factura emitida / recibida | fatura emitida / fatura recebida |
| vencida | vencida |
| Quién debe | Dívidas |
| Recordar (un pago) | Lembrar |
| Contratos | Contratos |
| Inventario | Inventário |
| Personal | Recursos humanos |
| Selección | Recrutamento |
| Atención | Apoio ao cliente |
| Posventa | Pós-venda |
| Redes | Redes sociais |
| publicación | publicação |
| Cumplimiento | Conformidade |
| Gestoría (el departamento) | Administrativo |
| gestoría (la empresa de fuera) | contabilidade externa |

**Acciones**

| Español | Portugués |
|---|---|
| Guardar | Guardar |
| Añadir / Crear | Adicionar / Criar |
| Borrar | Eliminar |
| Quitar | Retirar |
| Subir (archivo) | Carregar |
| Descargar | Transferir |
| Enviar / Compartir | Enviar / Partilhar |
| Editar | Editar |
| Deshacer | Anular |
| Cancelar | Cancelar |
| Volver / Cerrar | Voltar / Fechar |
| Reintentar, Probar otra vez | Tentar novamente |
| Parar | Parar |
| Fijar | Fixar |
| Dictar | Ditar |
| Vale | OK |
| No, dejarlo | Não, deixar |
| Entrar / Salir | Entrar / Sair |

**Estados**

| Español | Portugués |
|---|---|
| Pendiente | Pendente |
| En curso, En marcha | Em curso |
| En espera | Em espera |
| En pausa | Em pausa |
| Hecho, Hecha | Feito |
| Terminado | Concluído |
| Falló | Falhou |
| Falta dato | Falta um dado |
| Programado | Programado |
| Archivado | Arquivado |
| Conectado / Sin conectar | Ligado / Sem ligação |

Si un término no está aquí, elige el que diría un empleado de una pyme portuguesa y apúntalo en esta tabla. No inventes dos nombres para lo mismo.

## 2. Voz de niños: la app del hijo

**Cómo suena:** como un colega que joga contigo. El portugués de los niños en internet y en Roblox, no el de un libro de texto ni el de un adulto que se hace el joven.

1. **Siempre *tu*,** y hablado: «Guarda», «Joga», «Bora», «Vamos a isso».
2. **Frases muy cortas.** Un niño no lee dos líneas.
3. **Como mucho una palabra de jerga por pantalla.** Más queda falso.
4. **Primero se entiende, luego mola.** Un botón dice qué hace: «Jogar», «Ligar», «Criar um jogo».
5. **Sin jerga** en errores, permisos, avisos de seguridad, llamadas, lo que borra algo y lo que solo ve quien dirige. Ahí, *tu*, claro y tranquilo.
6. Se escribe bien. Nada de abreviaturas ni faltas a propósito.

**Sí:** GG, bora, fixe, brutal, bué (muy de vez en cuando, es muy lisboeta), skin, spawn, level, XP, missão, boss, craft, build, farmar, team, solo, bug, lag, aura (solo como premio: «+100 de aura»), NPC (solo para un personaje del juego).

**Nunca:** insultos, palabrotas, nada de ligar ni del cuerpo, nada que se burle de quien pierde. Tampoco modas de una semana.

| Español | Portugués |
|---|---|
| Jugar | Jogar |
| Mundo / Nuestro mundo | Mundo / O nosso mundo |
| Crear juego | Criar um jogo |
| Cursos | Missões |
| pasito | passo |
| Logrado | GG, está feito |
| Acabado | Concluído, GG |
| Cursos de Gonzo | As missões do Gonzo |
| 27 juegos para construir pasito a pasito | 27 jogos para construir passo a passo |
| Tus agentes | A tua equipa |
| Hablar | Falar |
| Mi cara | O meu avatar |
| Tienes un regalo | Tens um presente |
| Toca para entrar | Toca para entrar |
| Llamada de la familia | Chamada da família |
| en línea ahora | agora em linha |
| Todavía no hay mensajes | Ainda não há mensagens |
| Las que puedes montar | As que podes montar |
| Una ciudad bajo el mar e islas en el cielo | Uma cidade debaixo do mar e ilhas no céu |
| No ha salido. Prueba otra vez | Não resultou. Tenta outra vez |
| No ha podido contestar | Não conseguiu responder |
| Los chats de todos (solo quien dirige) | As conversas de todos (só quem dirige) |

La jerga caduca. Esta lista se revisa cada seis meses.

## 3. Escritura, en las dos voces

- Mayúscula solo en la primera palabra: «Nova tarefa», no «Nova Tarefa».
- Puntuación normal: sin espacio antes de `,` `;` `:` `.` `!` `?`. Sin `¿ ¡`.
- Aspas « » sin espacio por dentro: «Olá». Apóstrofo tipográfico: `’`.
- Acentos también en mayúsculas: Á, É, Í, Ó, Ú, Â, Ê, Ô, Ç.
- Plurales de `pt`: `one`, `many` y `other`, siempre las tres formas. `many` es para millones: «{n} de tarefas».
- No se traducen AgntiaPro, Agntia, LAIA, Maya, Gonzo ni los demás nombres. Tampoco IVA, IRPF ni Verifactu: son españoles.
- Glosario de palabras que también son datos (no se tocan en el código, solo con `txtDato`): estados como «Por aprobar», «Pendiente», «En curso», «Archivado».

## 4. Decisiones fuera del léxico

Se anotan aquí las palabras elegidas al vuelo para no dudar dos veces:

| Español | Portugués | Motivo |
|---|---|---|
| Ajustes | Definições | Pedido en la nota |
| Ecrã | Ecrã | Pedido en la nota |
| tarea atribuída (encargo) | tarefa atribuída | «encargo» no tiene equivalente corto en pt-PT |
| Notificaciones (Avisos) | Notificaciones | Correinte en la app |
| Papelera | Reciclagem | Palabra normal en Windows/macOS en pt-PT |
| Mediateca | Mediateca | Se entiende y está extendida |
| Subir (archivo) | Carregar | Es la palabra de la web en pt-PT |
| Descargar | Transferir | Menos ambiguo que «descarregar» |
| Compartir | Partilhar | pt-PT, no «compartilhar» |
| Fijar | Fixar | pt-PT, no «afixar» |
| Deshacer | Anular | Corto y claro en botones |
| Planificar / programar tareas | Agendar / programar | «Agendar» para la agenda |
| Bandeja de entrada | Caixa de entrada | Correio |
| owner | owner | Es el papel ya usado en la app; no se traduce |
| tenant | tenant | Término técnico fijo en la API y en los datos |
| SOP | procedimento | Palabra corriente; se entiende en toda la app |
| Analítica | Estatísticas | Nombre de sección corto y claro |
| Deshacer (niños) | Desfazer | Voz de niños: es la palabra que usan; en empresa va «Anular» |
| Papelera | reciclagem | Se unifica todo el catálogo en «reciclagem» |
| Descargar | transferir | Se unifica todo el catálogo en «transferir» |
