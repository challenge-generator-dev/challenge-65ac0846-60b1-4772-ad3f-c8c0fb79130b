# Valores no sensibles para el entorno de desarrollo del CRUD de órdenes.
# Las credenciales se resuelven fuera de Terraform mediante el proveedor
# estándar de AWS: variables de entorno, perfil compartido o rol de ejecución.

# Debe coincidir con la región efectiva configurada en providers.tf.
region = "us-east-1"

environment  = "dev"
project_name = "orders-crud"

# El nombre debe ser único dentro de la cuenta y la región de AWS.
# Si ya existe una tabla con este nombre, cámbialo antes de ejecutar el plan.
table_name = "orders-crud-dev"

# Etiquetas comunes para inventario, filtrado de costos y operación.
# No incluir secretos, tokens, identificadores personales ni datos de clientes.
tags = {
  Application        = "orders-crud"
  Component          = "orders-api"
  CostCenter         = "engineering-development"
  DataClassification = "internal"
  Environment        = "dev"
  ManagedBy          = "Terraform"
  Owner              = "backend-team"
  Project            = "orders-crud"
  Repository         = "orders-crud-infrastructure"
}

# El contrato raíz vigente expone region, no aws_region. Tampoco declara
# billing_mode: el módulo mantiene PAY_PER_REQUEST como decisión interna.
# Agregar variables no declaradas produciría advertencias durante la validación.