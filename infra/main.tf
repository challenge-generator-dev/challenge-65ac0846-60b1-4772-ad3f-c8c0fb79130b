# La configuración del proveedor AWS se mantiene en providers.tf para evitar
# definiciones duplicadas; esta raíz únicamente compone la infraestructura.
locals {
  is_protected_environment = contains(["prod", "production"], lower(trimspace(var.environment)))

  base_tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
    Component   = "orders-dynamodb"
    Region      = var.region
  }
}

# El módulo encapsula la tabla de órdenes con clave orderId, esquema mínimo
# y facturación bajo demanda, sin capacidad aprovisionada ni índices adicionales.
module "orders_table" {
  source = "./modules/orders_table"

  table_name  = var.table_name
  environment = var.environment

  tags = merge(
    local.base_tags,
    var.tags,
    {
      Name = var.table_name
    }
  )

  enable_point_in_time_recovery = local.is_protected_environment
  deletion_protection_enabled   = local.is_protected_environment
}