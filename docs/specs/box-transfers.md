# Spec: Agregar y retirar dinero de las cajas

Estado: **aprobada**. Actualizada el 2026-12-30 con los ajustes de interfaz.

## 1. Historia de usuario

**¿Quién la va a usar?** Todo tipo de usuarios de Mero (incluido su autor), en especial quienes no manejan conceptos contables como "retirar de una cuenta para ingresar en otra".

> Como usuario sin conocimientos contables, quiero abrir el menú de una caja y elegir "Agregar" o "Retirar" indicando solo el monto, para mover mi dinero sin tener que registrar un gasto y un ingreso.

"Disponible" es la caja principal que el usuario elige. **Agregar** pasa dinero de la principal a una caja; **Retirar** lo devuelve a la principal.

## 2. Requerimientos

Cada requerimiento se responde con **sí** o **no**. La función está terminada cuando todos son "sí".

### Caja principal
- [S] R1. ¿El usuario puede marcar una de sus cajas como principal?
- [S] R2. ¿Hay como máximo una caja principal por usuario, garantizado por la base de datos?
- [S] R3. Sin caja principal, ¿se ocultan "Agregar" y "Retirar" hasta que el usuario elija una?
- [S] R4. ¿Cambiar la principal deja iguales todos los saldos y el historial?
- [S] R36. ¿La caja principal se marca con una estrella amarilla rellena en la esquina superior izquierda de su tarjeta, seguida del nombre, con el texto accesible "Disponible"?

### Agregar y retirar
- [S] R5. ¿El menú "⋯" de cada caja distinta de la principal ofrece "Agregar" y "Retirar"?
- [S] R6. Tras elegir la acción en el menú, ¿basta con escribir el monto y confirmar, en la misma tarjeta?
- [S] R7. ¿Antes de confirmar se muestra, como texto informativo dentro de la pantalla (sin ventana emergente que la ocupe toda), cuánto dinero hay en la caja de origen?
- [S] R8. ¿Los textos de la pantalla usan solo palabras cotidianas ("Agregar", "Retirar", "Tienes disponible") y ningún término contable como "débito" o "crédito"?
- [S] R9. ¿"Agregar" resta el monto de la principal y lo suma a la caja?
- [S] R10. ¿"Retirar" resta el monto de la caja y lo suma a la principal?
- [S] R11. ¿Se rechazan los montos vacíos, en cero, negativos o con más de 3 decimales?
- [S] R12. ¿Se rechaza un monto mayor al saldo de la caja de origen, tanto en la app como en la base de datos?
- [S] R13. Si una caja tiene $100.000 y desde el celular y el computador se retiran $80.000 casi al mismo tiempo, ¿se aplica solo el primero y el segundo se rechaza?
- [S] R14. ¿Los dos saldos cambian juntos o no cambia ninguno?
- [S] R15. ¿Repetir el envío de la misma operación mueve el dinero una sola vez?
- [S] R16. ¿Los saldos cambian en pantalla sin esperar a la base de datos, con la misma actualización optimista y los mismos tiempos que las demás acciones de la app?
- [S] R17. Si la operación falla, ¿los saldos vuelven a su valor anterior y sale, en una sola frase, "No se pudo mover el dinero porque …" con el motivo cuando se conoce?

### Historial y totales
- [S] R18. ¿Cada movimiento queda registrado en Transacciones (no dentro de la caja) como "Agregaste dinero a tu (nombre de la caja)" o "Retiraste dinero de tu (nombre de la caja)", con el monto a la derecha?
- [S] R18a. ¿El ícono indica lo que le pasa a la principal: egreso al agregar e ingreso al retirar?
- [S] R19. ¿El saldo total queda igual antes y después de agregar o retirar?
- [S] R20. ¿El movimiento queda fuera de los ingresos, gastos, gráficos y presupuestos, y solo aparece en Transacciones?
- [S] R21. Al eliminar una caja, ¿quedan iguales los saldos de las demás, salvo el de la principal cuando recibe el dinero?
- [S] R22. Al eliminar una caja, ¿sus movimientos entre cajas siguen en Transacciones con el texto "Caja eliminada" en lugar del nombre?

### Eliminar una caja
- [S] R32. Si la caja tiene dinero y hay otra marcada como principal, ¿el saldo pasa automáticamente a la principal al eliminarla, en una sola operación?
- [S] R33. Si la caja tiene dinero y no hay principal, ¿se impide eliminarla y un aviso pide marcar primero una principal para no perder el dinero?
- [S] R34. Si la caja está en cero, ¿se puede eliminar sin más condiciones?
- [S] R35. Si la caja es la principal y tiene dinero, ¿se impide eliminarla hasta que se marque otra como principal?
- [S] R37. Si la caja tiene saldo negativo, ¿se impide eliminarla hasta dejarla en cero?
- [S] R38. Cuando el dinero de una caja eliminada pasa a la principal, ¿queda en Transacciones como "Retiraste dinero de tu Caja eliminada"?

### Tarjeta y menú de acciones
- [S] R39. ¿La tarjeta muestra solo la estrella (si es la principal), el nombre, el saldo, el % E.A. y el botón "⋯"?
- [S] R40. ¿La línea del % E.A. y la ganancia diaria aparece solo en las cajas que tienen uno asignado?
- [S] R41. ¿El menú reúne Agregar, Retirar, Editar, Marcar como principal y Eliminar, mostrando solo las que aplican a esa caja?
- [S] R42. ¿Los íconos son: flecha verde (Agregar), flecha roja (Retirar), lápiz azul claro (Editar), estrella amarilla sin relleno (Marcar como principal) y papelera roja (Eliminar)?
- [S] R43. ¿Las opciones van sin espacio entre ellas, separadas por una línea gris que no llega a los bordes, con el mismo resaltado que los botones de ícono de Categorías?
- [S] R44. ¿El recuadro del menú tiene esquinas muy redondeadas, con curva continua donde el navegador lo permite?
- [S] R45. ¿El menú se abre creciendo desde el botón, sin rebote y con las opciones en cascada, y solo se desvanece si el usuario pidió reducir el movimiento?

### Seguridad y datos
- [S] R23. ¿Un usuario solo puede ver y mover dinero de sus propias cajas?
- [S] R24. ¿Está bloqueado insertar, editar o borrar estos movimientos directamente desde el navegador?
- [S] R25. ¿La app sigue sin escribir `boxes.balance` y el cambio lo hace la base de datos?
- [S] R26. ¿El cambio de esquema está en un archivo nuevo de `supabase/migrations/`?

### Calidad del código
- [S] R27. ¿La validación y el cálculo de saldos son funciones puras (mismo resultado con la misma entrada y sin efectos)?
- [S] R28. ¿El código nuevo de la app evita reasignar variables y mutar objetos o arreglos?
- [S] R29. ¿La red y el estado de React están solo en `services/` y `hooks/`, y la caché se maneja con los helpers de `src/lib/queries.ts`?
- [S] R30. ¿Las funciones puras tienen pruebas con `bun test` y todas pasan?
- [S] R31. ¿Pasan `bun run lint`, `bunx tsc --noEmit` y `bun run build`?

## 3. Fuera del alcance

- Mover dinero entre dos cajas cuando ninguna es la principal (se hace en dos pasos: retirar y agregar).
- Editar o borrar un movimiento ya hecho (se deshace con la operación contraria).
- Programar movimientos automáticos.
- Escribir una nota o elegir una fecha.
- Enviar dinero a otras personas o a cuentas bancarias reales.
- Impedir que los gastos dejen una caja en negativo.

**Pendiente para una versión posterior:** agregar o retirar por voz.

## 4. Preguntas abiertas

No quedan preguntas abiertas.

**Limitación aceptada:** si se retiran rendimientos y luego se usa "Reiniciar rendimientos", la caja puede quedar en negativo.
