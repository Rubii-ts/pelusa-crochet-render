from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator
from django.db import models


class Categoria(models.Model):
    nombre = models.CharField(max_length=100)
    slug = models.SlugField(max_length=100, unique=True)
    descripcion = models.TextField(blank=True, default='')
    imagen = models.CharField(max_length=255, blank=True, default='')

    class Meta:
        db_table = 'app_categoria'
        ordering = ['id']
        verbose_name = 'Categoría'
        verbose_name_plural = 'Categorías'

    def __str__(self):
        return self.nombre


class Producto(models.Model):
    codigo = models.CharField(max_length=100, unique=True)
    nombre = models.CharField(max_length=200)
    descripcion = models.TextField(blank=True, default='')
    precio = models.DecimalField(max_digits=10, decimal_places=2)
    imagen = models.CharField(max_length=255, blank=True, default='')
    stock = models.IntegerField(default=20)
    destacado = models.BooleanField(default=False)
    activo = models.BooleanField(default=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)
    categoria = models.ForeignKey(
        Categoria,
        on_delete=models.CASCADE,
        related_name='productos',
    )

    class Meta:
        db_table = 'app_producto'
        ordering = ['id']
        verbose_name = 'Producto'
        verbose_name_plural = 'Productos'

    def __str__(self):
        return f'{self.nombre} (${self.precio})'


class Cliente(models.Model):
    nombre = models.CharField(max_length=200)
    email = models.EmailField(unique=True)
    telefono = models.CharField(max_length=30, blank=True, default='')
    direccion = models.TextField(blank=True, default='')
    fecha_registro = models.DateTimeField(auto_now_add=True)
    password = models.CharField(max_length=128, default='Qwaszx')

    class Meta:
        db_table = 'app_cliente'
        ordering = ['id']
        verbose_name = 'Cliente'
        verbose_name_plural = 'Clientes'

    def __str__(self):
        return f'{self.nombre} ({self.email})'


class Pedido(models.Model):
    METODO_PAGO_CHOICES = [
        ('transferencia', 'Transferencia'),
        ('tarjeta', 'Tarjeta'),
        ('efectivo', 'Efectivo'),
    ]
    ESTADO_CHOICES = [
        ('pendiente', 'Pendiente'),
        ('confirmado', 'Confirmado'),
        ('enviado', 'Enviado'),
        ('entregado', 'Entregado'),
        ('cancelado', 'Cancelado'),
    ]

    codigo = models.CharField(max_length=50, unique=True)
    cliente = models.ForeignKey(
        Cliente,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='pedidos',
    )
    nombre_contacto = models.CharField(max_length=200)
    email_contacto = models.EmailField(blank=True, default='')
    telefono_contacto = models.CharField(max_length=30, blank=True, default='')
    direccion_envio = models.TextField(blank=True, default='')
    metodo_pago = models.CharField(max_length=30, choices=METODO_PAGO_CHOICES, default='efectivo')
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    estado = models.CharField(max_length=30, choices=ESTADO_CHOICES, default='pendiente')
    notas = models.TextField(blank=True, default='')
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'app_pedido'
        ordering = ['-id']
        verbose_name = 'Pedido'
        verbose_name_plural = 'Pedidos'

    def __str__(self):
        return f'{self.codigo} - {self.nombre_contacto}'


class DetallePedido(models.Model):
    pedido = models.ForeignKey(
        Pedido,
        on_delete=models.CASCADE,
        related_name='detalles',
    )
    producto = models.ForeignKey(
        Producto,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='detalles',
    )
    nombre_producto = models.CharField(max_length=200)
    cantidad = models.IntegerField(default=1)
    precio_unitario = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        db_table = 'app_detallepedido'
        ordering = ['id']
        verbose_name = 'Detalle de Pedido'
        verbose_name_plural = 'Detalles de Pedido'

    def __str__(self):
        return f'{self.pedido.codigo} - {self.nombre_producto} x{self.cantidad}'


class UsuarioEmpleado(AbstractUser):
    ROL_CHOICES = [
        ('admin', 'Administrador'),
        ('empleado', 'Empleado'),
    ]

    username = models.CharField(
        max_length=150,
        unique=True,
        validators=[
            RegexValidator(
                regex=r'^[\w.@+\- ]+$',
                message='El usuario puede contener letras, números, espacios y los caracteres @/./+/-/_.',
            )
        ],
    )
    rol = models.CharField(max_length=20, choices=ROL_CHOICES, default='empleado')
    telefono = models.CharField(max_length=30, blank=True, default='')

    class Meta:
        db_table = 'app_usuarioempleado'
        ordering = ['id']
        verbose_name = 'Usuario Empleado'
        verbose_name_plural = 'Usuarios Empleados'

    @property
    def es_administrador(self):
        return bool(self.is_superuser or self.rol == 'admin')

    def __str__(self):
        return f'{self.username} ({self.rol})'
