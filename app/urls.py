from django.urls import path
from . import views

urlpatterns = [
    # Autenticación
    path('auth/login/', views.api_login, name='api_login'),
    path('auth/logout/', views.api_logout, name='api_logout'),
    path('auth/me/', views.api_me, name='api_me'),

    # Resumen Dashboard
    path('resumen/', views.api_resumen, name='api_resumen'),

    # Categorías
    path('categorias/', views.api_categorias_list, name='api_categorias_list'),
    path('categorias/agregar/', views.api_categoria_crear, name='api_categoria_crear'),
    path('categorias/<int:pk>/editar/', views.api_categoria_editar, name='api_categoria_editar'),
    path('categorias/<int:pk>/eliminar/', views.api_categoria_eliminar, name='api_categoria_eliminar'),

    # Productos
    path('productos/', views.api_productos_list, name='api_productos_list'),
    path('productos/agregar/', views.api_producto_crear, name='api_producto_crear'),
    path('productos/<int:pk>/editar/', views.api_producto_editar, name='api_producto_editar'),
    path('productos/<int:pk>/cambiar-precio/', views.api_producto_cambiar_precio, name='api_producto_cambiar_precio'),
    path('productos/<int:pk>/eliminar/', views.api_producto_eliminar, name='api_producto_eliminar'),

    # Clientes
    path('clientes/', views.api_clientes_list, name='api_clientes_list'),
    path('clientes/registrar/', views.api_cliente_registrar, name='api_cliente_registrar'),
    path('clientes/<int:pk>/editar/', views.api_cliente_editar, name='api_cliente_editar'),
    path('clientes/<int:pk>/eliminar/', views.api_cliente_eliminar, name='api_cliente_eliminar'),

    # Pedidos
    path('pedidos/', views.api_pedidos_list, name='api_pedidos_list'),
    path('pedidos/crear/', views.api_pedido_crear, name='api_pedido_crear'),
    path('pedidos/<int:pk>/editar/', views.api_pedido_editar, name='api_pedido_editar'),
    path('pedidos/<int:pk>/cambiar-estado/', views.api_pedido_cambiar_estado, name='api_pedido_cambiar_estado'),
    path('pedidos/<int:pk>/eliminar/', views.api_pedido_eliminar, name='api_pedido_eliminar'),

    # Detalles de Pedido
    path('detalles-pedido/', views.api_detalles_list, name='api_detalles_list'),
    path('detalles-pedido/agregar/', views.api_detalle_crear, name='api_detalle_crear'),
    path('detalles-pedido/<int:pk>/editar/', views.api_detalle_editar, name='api_detalle_editar'),
    path('detalles-pedido/<int:pk>/eliminar/', views.api_detalle_eliminar, name='api_detalle_eliminar'),

    # Empleados
    path('empleados/', views.api_empleados_list, name='api_empleados_list'),
    path('empleados/crear/', views.api_empleado_crear, name='api_empleado_crear'),
    path('empleados/<int:pk>/editar/', views.api_empleado_editar, name='api_empleado_editar'),
    path('empleados/<int:pk>/eliminar/', views.api_empleado_eliminar, name='api_empleado_eliminar'),
]
