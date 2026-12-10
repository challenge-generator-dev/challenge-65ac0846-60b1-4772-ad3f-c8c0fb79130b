# Infraestructura del CRUD de órdenes

Esta configuración de Terraform aprovisiona la tabla Amazon DynamoDB utilizada por el CRUD de órdenes. La composición raíz delega la definición del recurso en un módulo reutilizable y mantiene separados los valores propios de cada entorno.

El alcance de este directorio es exclusivamente la infraestructura de persistencia. La API REST, sus validaciones de dominio y sus pruebas se implementan fuera de esta configuración.

## Recursos y convenciones

El módulo modules/orders_table crea una tabla DynamoDB con las siguientes decisiones:

- Clave de partición orderId de tipo String, expuesta por Terraform como tipo S.
- Modo de facturación PAY_PER_REQUEST, sin capacidad de lectura o escritura aprovisionada.
- Sin índices secundarios, streams ni TTL, porque no forman parte de los requisitos actuales.
- Etiquetas derivadas del entorno y del proyecto, combinadas con las etiquetas adicionales recibidas.
- Recuperación a un punto en el tiempo y protección contra eliminación configurables desde el módulo. Sus valores predeterminados son false cuando la composición raíz no los sobrescribe.
- Ninguna credencial, perfil personal ni secreto almacenado en archivos tfvars.

La clave orderId debe ser enviada por la aplicación en todas las operaciones de lectura, actualización y eliminación. La validación del monto y de los estados permitidos pertenece a la capa de aplicación y no se delega en DynamoDB.

## Estructura

    .
    ├── environments/
    │   └── dev/
    │       └── terraform.tfvars
    ├── modules/
    │   └── orders_table/
    │       ├── main.tf
    │       ├── outputs.tf
    │       └── variables.tf
    ├── main.tf
    ├── outputs.tf
    ├── providers.tf
    ├── variables.tf
    ├── versions.tf
    └── README.md

Los archivos de environments contienen únicamente valores de configuración. Los archivos versions.tf y providers.tf fijan las restricciones del proveedor; modules/orders_table contiene el recurso administrado; y la raíz compone el módulo y publica sus salidas.

## Variables del entorno de desarrollo

El archivo environments/dev/terraform.tfvars asigna el contrato vigente de variables.tf:

- region: región lógica de la configuración. El proveedor entregado fija actualmente us-east-1 en providers.tf. Para desplegar en otra región se deben actualizar ambos lugares de forma coherente.
- environment: nombre lógico del entorno; en este archivo es dev.
- project_name: identificador del proyecto, utilizado para mantener nombres y etiquetas consistentes.
- table_name: nombre de la tabla. Debe cumplir las reglas de DynamoDB y ser único dentro de la cuenta y la región.
- tags: mapa de etiquetas adicionales. Solo debe contener metadatos no sensibles.

El contrato raíz utiliza region, no aws_region. Tampoco declara una variable billing_mode: el modo PAY_PER_REQUEST se mantiene dentro del módulo para evitar configuraciones con capacidad aprovisionada accidental. No se deben agregar al tfvars variables que la raíz no haya declarado.

## Requisitos

- Terraform 1.9 o superior, dentro del rango menor que 2.0 admitido por versions.tf.
- Proveedor AWS hashicorp/aws en la versión fijada por el proyecto.
- Credenciales AWS disponibles mediante el mecanismo estándar del entorno de ejecución.
- Permisos IAM para consultar, crear, actualizar, etiquetar y eliminar la tabla, además de administrar sus opciones de recuperación cuando corresponda.

Para una ejecución local se puede utilizar un perfil ya configurado en AWS CLI. El nombre del perfil no debe escribirse en terraform.tfvars. En integración continua se recomienda asumir un rol de corta duración con permisos limitados a esta infraestructura.

## Despliegue

Ejecutar los comandos desde el directorio que contiene main.tf. Primero se inicializan los proveedores y se valida la configuración:

    terraform fmt -check -recursive
    terraform init
    terraform validate

Después se genera un plan usando exclusivamente los valores del entorno de desarrollo:

    terraform plan \
      -var-file=environments/dev/terraform.tfvars \
      -out=tfplan

Revisar que el plan contenga la tabla esperada, la clave orderId, el modo PAY_PER_REQUEST y las etiquetas de desarrollo. Si el resultado es correcto, aplicar ese mismo plan:

    terraform apply tfplan

El archivo tfplan puede contener información del estado y no debe versionarse. Para otro entorno se debe crear su propio directorio bajo environments, con un nombre de tabla y etiquetas diferenciados, y repetir el flujo usando su correspondiente archivo tfvars.

## Salidas disponibles

Después de un apply exitoso, la composición raíz publica:

- orders_table_name: nombre definitivo de la tabla. La aplicación debe usarlo en su configuración de acceso a DynamoDB.
- orders_table_arn: ARN completo de la tabla. Sirve para construir políticas IAM de mínimo privilegio sin recurrir a comodines administrativos.

Pueden consultarse individualmente con:

    terraform output orders_table_name
    terraform output orders_table_arn

El módulo también conserva salidas internas para composición y diagnóstico: table_name, table_id, table_arn, hash_key y billing_mode. Estas salidas permiten verificar el nombre físico, el ARN, la clave de partición efectiva y el modo de facturación.

## Verificación posterior

Confirmar en el plan o en la consola de AWS que la tabla fue creada en la región esperada y que no se habilitaron índices, streams, TTL ni capacidad aprovisionada. La aplicación debe configurarse con el valor de orders_table_name y con credenciales cuyo rol permita únicamente las operaciones DynamoDB necesarias sobre orders_table_arn.

Para un entorno productivo se recomienda habilitar recuperación a un punto en el tiempo y protección contra eliminación desde la composición raíz, además de configurar un backend remoto con cifrado, bloqueo de estado y acceso restringido. Estos controles no requieren almacenar secretos en los archivos tfvars.

## Eliminación

La destrucción elimina la tabla y, con ella, todas las órdenes almacenadas. Antes de ejecutarla se deben revisar el plan, exportar cualquier información que deba conservarse y desactivar la protección contra eliminación si estuviera habilitada:

    terraform destroy -var-file=environments/dev/terraform.tfvars

Este comando debe reservarse para entornos desechables o procesos de retiro expresamente autorizados.