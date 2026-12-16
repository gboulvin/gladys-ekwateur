# ekWateur

Consumo y precios de su proveedor de energía ekWateur

## Instalación

1. En Gladys, abra **Integraciones** y la tienda de integraciones externas.
2. Busque **ekWateur** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración** e introduzca el correo y la contraseña de su área de cliente ekWateur. La dirección de la API y el intervalo de actualización (mínimo una hora, seis por defecto) rara vez necesitan cambiarse. **Probar la conexión** comprueba la cuenta: la integración solo lee datos y la contraseña se queda en su Gladys.

## Uso

Cada contrato (electricidad, gas) se convierte en un dispositivo con tres valores: consumo (índice en kWh), precio del kWh y cuota mensual. Haga clic en **Añadir** en la pestaña de descubrimiento y úselos en paneles y escenas. La integración solo funciona para clientes de ekWateur en Francia.

## Escenas y paneles

- **Disparadores**: _Nueva lectura_ (el consumo de un contrato cambió) y _Precio modificado_ (variables: energía, precio nuevo y anterior).
- **Acción**: _Actualizar datos de ekWateur_ lee la cuenta ahora y devuelve el número de contratos y el precio de la electricidad.
- **Widget**: _Resumen de energía_ muestra el consumo y el precio de cada contrato, con botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-ekwateur/issues).
