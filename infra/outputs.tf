# Nombre efectivo de la tabla para configurar el repositorio de órdenes.
output "table_name" {
  description = "Nombre de la tabla DynamoDB creada por el módulo orders_table para almacenar las órdenes."
  value       = module.orders_table.table_name
  sensitive   = false
}

# ARN requerido para construir políticas IAM de acceso de mínimo privilegio.
output "table_arn" {
  description = "ARN completo de la tabla de órdenes, utilizable en políticas IAM y referencias de la aplicación."
  value       = module.orders_table.table_arn
  sensitive   = false
}

# Contexto no sensible que facilita identificar el despliegue sin consultar AWS.
output "deployment_context" {
  description = "Información del proyecto, entorno y región asociados a la tabla de órdenes."
  value = {
    project_name = var.project_name
    environment  = var.environment
    region       = var.region
  }
  sensitive = false
}