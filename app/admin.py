from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Categoria, Producto, Cliente, Pedido, DetallePedido, UsuarioEmpleado


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ('id', 'nombre', 'slug', 'imagen')
    search_fields = ('nombre', 'slug')


@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = ('id', 'codigo', 'nombre', 'categoria', 'precio', 'stock', 'destacado', 'activo')
    list_filter = ('categoria', 'destacado', 'activo')
    search_fields = ('codigo', 'nombre')


@admin.register(Cliente)
class ClienteAdmin(admin.ModelAdmin):
    list_display = ('id', 'nombre', 'email', 'telefono', 'fecha_registro')
    search_fields = ('nombre', 'email', 'telefono')


class DetallePedidoInline(admin.TabularInline):
    model = DetallePedido
    extra = 0


@admin.register(Pedido)
class PedidoAdmin(admin.ModelAdmin):
    list_display = ('id', 'codigo', 'nombre_contacto', 'metodo_pago', 'total', 'estado', 'fecha_creacion')
    list_filter = ('estado', 'metodo_pago')
    search_fields = ('codigo', 'nombre_contacto', 'email_contacto')
    inlines = [DetallePedidoInline]


@admin.register(DetallePedido)
class DetallePedidoAdmin(admin.ModelAdmin):
    list_display = ('id', 'pedido', 'producto', 'nombre_producto', 'cantidad', 'precio_unitario')
    search_fields = ('nombre_producto', 'pedido__codigo')


@admin.register(UsuarioEmpleado)
class UsuarioEmpleadoAdmin(UserAdmin):
    list_display = ('id', 'username', 'first_name', 'last_name', 'email', 'rol', 'telefono', 'is_staff', 'is_superuser', 'is_active')
    list_filter = ('rol', 'is_staff', 'is_superuser', 'is_active')
    fieldsets = UserAdmin.fieldsets + (
        ('Información Pelusa Crochet', {'fields': ('rol', 'telefono')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Información Pelusa Crochet', {'fields': ('rol', 'telefono')}),
    )
