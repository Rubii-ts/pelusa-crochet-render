import json
from decimal import Decimal, InvalidOperation
from pathlib import Path

from django.conf import settings
from django.contrib.auth import login, logout
from django.db import IntegrityError
from django.db.models import Sum, Q
from django.http import HttpResponse, Http404, JsonResponse
from django.utils.text import slugify
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import Categoria, Producto, Cliente, Pedido, DetallePedido, UsuarioEmpleado


ALLOWED_HTML_FILES = {
    'index.html',
    'catalogo.html',
    'pedidos.html',
    'galeria.html',
    'faq.html',
    'cuidados.html',
    'login.html',
    'panel.html',
}


# ============================================================
# SERVIR ARCHIVOS HTML DEL FRONTEND EN LOCAL
# ============================================================

def servir_pagina(request, archivo='index.html'):
    if archivo not in ALLOWED_HTML_FILES:
        raise Http404('Página no encontrada')
    ruta = Path(settings.BASE_DIR) / archivo
    if not ruta.exists():
        raise Http404('Archivo HTML no encontrado')
    return HttpResponse(ruta.read_text(encoding='utf-8'), content_type='text/html; charset=utf-8')


def servir_pagina_html(request, archivo):
    return servir_pagina(request, f'{archivo}.html')


# ============================================================
# UTILIDADES Y PERMISOS
# ============================================================

def _parse_json(request):
    try:
        if not request.body:
            return {}
        return json.loads(request.body.decode('utf-8'))
    except (ValueError, UnicodeDecodeError):
        return None


def _to_decimal(valor, default='0.00'):
    try:
        return Decimal(str(valor if valor not in (None, '') else default))
    except InvalidOperation:
        return Decimal(default)


def _to_bool(valor, default=False):
    if isinstance(valor, bool):
        return valor
    if valor is None:
        return default
    return str(valor).strip().lower() in ('true', '1', 'yes', 'si', 'sí', 'on')


def _require_empleado(request):
    if not request.user.is_authenticated:
        return JsonResponse({'ok': False, 'error': 'Debes iniciar sesión como empleado.'}, status=401)
    return None


def _require_superuser(request):
    if not request.user.is_authenticated:
        return JsonResponse({'ok': False, 'error': 'Debes iniciar sesión.'}, status=401)
    if not getattr(request.user, 'es_administrador', False):
        return JsonResponse(
            {'ok': False, 'error': 'Acceso denegado: solo el superusuario puede modificar la base de datos.'},
            status=403,
        )
    return None


# ============================================================
# SERIALIZADORES
# ============================================================

def serialize_categoria(c):
    return {
        'id': c.id,
        'nombre': c.nombre,
        'slug': c.slug,
        'descripcion': c.descripcion,
        'imagen': c.imagen,
        'total_productos': c.productos.count(),
    }


def serialize_producto(p):
    return {
        'id': p.id,
        'codigo': p.codigo,
        'nombre': p.nombre,
        'descripcion': p.descripcion,
        'precio': float(p.precio),
        'imagen': p.imagen,
        'stock': p.stock,
        'destacado': p.destacado,
        'activo': p.activo,
        'categoria_id': p.categoria_id,
        'categoria_nombre': p.categoria.nombre if p.categoria else '',
        'categoria_slug': p.categoria.slug if p.categoria else '',
        'fecha_creacion': p.fecha_creacion.isoformat() if p.fecha_creacion else None,
        'fecha_actualizacion': p.fecha_actualizacion.isoformat() if p.fecha_actualizacion else None,
    }


def serialize_cliente(c):
    return {
        'id': c.id,
        'nombre': c.nombre,
        'email': c.email,
        'telefono': c.telefono,
        'direccion': c.direccion,
        'password': c.password,
        'fecha_registro': c.fecha_registro.isoformat() if c.fecha_registro else None,
    }


def serialize_detalle(d):
    return {
        'id': d.id,
        'pedido_id': d.pedido_id,
        'pedido_codigo': d.pedido.codigo if d.pedido else '',
        'producto_id': d.producto_id,
        'nombre_producto': d.nombre_producto,
        'cantidad': d.cantidad,
        'precio_unitario': float(d.precio_unitario),
        'subtotal': float(d.precio_unitario * d.cantidad),
    }


def serialize_pedido(p, include_detalles=True):
    data = {
        'id': p.id,
        'codigo': p.codigo,
        'cliente_id': p.cliente_id,
        'nombre_contacto': p.nombre_contacto,
        'email_contacto': p.email_contacto,
        'telefono_contacto': p.telefono_contacto,
        'direccion_envio': p.direccion_envio,
        'metodo_pago': p.metodo_pago,
        'total': float(p.total),
        'estado': p.estado,
        'notas': p.notas,
        'fecha_creacion': p.fecha_creacion.isoformat() if p.fecha_creacion else None,
    }
    if include_detalles:
        data['detalles'] = [serialize_detalle(d) for d in p.detalles.all()]
    return data


def serialize_empleado(e):
    return {
        'id': e.id,
        'username': e.username,
        'first_name': e.first_name,
        'last_name': e.last_name,
        'nombre_completo': f'{e.first_name} {e.last_name}'.strip() or e.username,
        'email': e.email,
        'rol': e.rol,
        'telefono': e.telefono,
        'is_staff': e.is_staff,
        'is_superuser': e.is_superuser,
        'is_active': e.is_active,
        'es_administrador': e.es_administrador,
        'tiene_password': bool(e.password),
        'last_login': e.last_login.isoformat() if e.last_login else None,
        'date_joined': e.date_joined.isoformat() if e.date_joined else None,
    }


# ============================================================
# AUTENTICACIÓN
# ============================================================

@csrf_exempt
@require_http_methods(['POST'])
def api_login(request):
    data = _parse_json(request)
    if data is None:
        return JsonResponse({'ok': False, 'error': 'JSON inválido.'}, status=400)

    identificador = (data.get('identificador') or data.get('username') or data.get('email') or '').strip()
    password = data.get('password') or ''
    tipo = (data.get('tipo') or 'auto').strip().lower()

    if not identificador or not password:
        return JsonResponse({'ok': False, 'error': 'Ingresa usuario/correo y contraseña.'}, status=400)

    # 1. Intentar autenticar como UsuarioEmpleado (por username o email)
    if tipo in ('auto', 'empleado', 'admin'):
        emp = UsuarioEmpleado.objects.filter(
            Q(username__iexact=identificador) | Q(email__iexact=identificador)
        ).first()
        if emp and emp.is_active and emp.check_password(password):
            login(request, emp)
            return JsonResponse({
                'ok': True,
                'tipo': 'empleado',
                'usuario': serialize_empleado(emp),
            })

    # 2. Intentar autenticar como Cliente
    if tipo in ('auto', 'cliente'):
        cli = Cliente.objects.filter(email__iexact=identificador).first()
        if cli and cli.password == password:
            return JsonResponse({
                'ok': True,
                'tipo': 'cliente',
                'usuario': {
                    'id': cli.id,
                    'nombre': cli.nombre,
                    'email': cli.email,
                    'telefono': cli.telefono,
                    'direccion': cli.direccion,
                    'rol': 'cliente',
                    'es_administrador': False,
                    'is_superuser': False,
                },
            })

    return JsonResponse({'ok': False, 'error': 'Usuario/correo o contraseña incorrectos.'}, status=401)


@csrf_exempt
@require_http_methods(['POST'])
def api_logout(request):
    logout(request)
    return JsonResponse({'ok': True})


@require_http_methods(['GET'])
def api_me(request):
    if request.user.is_authenticated:
        return JsonResponse({
            'ok': True,
            'autenticado': True,
            'tipo': 'empleado',
            'usuario': serialize_empleado(request.user),
        })
    return JsonResponse({'ok': True, 'autenticado': False, 'usuario': None})


# ============================================================
# RESUMEN / DASHBOARD
# ============================================================

@require_http_methods(['GET'])
def api_resumen(request):
    err = _require_empleado(request)
    if err:
        return err

    ventas_totales = (
        Pedido.objects.exclude(estado='cancelado').aggregate(total=Sum('total'))['total'] or Decimal('0.00')
    )
    estados = {}
    for estado_key, _ in Pedido.ESTADO_CHOICES:
        estados[estado_key] = Pedido.objects.filter(estado=estado_key).count()

    return JsonResponse({
        'ok': True,
        'totales': {
            'categorias': Categoria.objects.count(),
            'productos': Producto.objects.count(),
            'clientes': Cliente.objects.count(),
            'pedidos': Pedido.objects.count(),
            'detalles_pedido': DetallePedido.objects.count(),
            'empleados': UsuarioEmpleado.objects.count(),
            'ventas_totales': float(ventas_totales),
            'pedidos_por_estado': estados,
        },
        'usuario': serialize_empleado(request.user),
    })


# ============================================================
# CATEGORÍAS (CRUD)
# ============================================================

@require_http_methods(['GET'])
def api_categorias_list(request):
    cats = Categoria.objects.all()
    return JsonResponse({'ok': True, 'categorias': [serialize_categoria(c) for c in cats]})


@csrf_exempt
@require_http_methods(['POST'])
def api_categoria_crear(request):
    err = _require_superuser(request)
    if err:
        return err
    data = _parse_json(request)
    if data is None:
        return JsonResponse({'ok': False, 'error': 'JSON inválido.'}, status=400)

    nombre = (data.get('nombre') or '').strip()
    if not nombre:
        return JsonResponse({'ok': False, 'error': 'El nombre de la categoría es obligatorio.'}, status=400)
    slug = (data.get('slug') or slugify(nombre)).strip()
    try:
        cat = Categoria.objects.create(
            nombre=nombre,
            slug=slug,
            descripcion=(data.get('descripcion') or '').strip(),
            imagen=(data.get('imagen') or '/static/Imagenes/amigurumi.png').strip(),
        )
        return JsonResponse({'ok': True, 'categoria': serialize_categoria(cat)}, status=201)
    except IntegrityError:
        return JsonResponse({'ok': False, 'error': f'Ya existe una categoría con el slug "{slug}".'}, status=400)


@csrf_exempt
@require_http_methods(['POST', 'PUT'])
def api_categoria_editar(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    data = _parse_json(request)
    if data is None:
        return JsonResponse({'ok': False, 'error': 'JSON inválido.'}, status=400)
    try:
        cat = Categoria.objects.get(pk=pk)
    except Categoria.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Categoría no encontrada.'}, status=404)

    if 'nombre' in data and str(data['nombre']).strip():
        cat.nombre = str(data['nombre']).strip()
    if 'slug' in data and str(data['slug']).strip():
        cat.slug = str(data['slug']).strip()
    if 'descripcion' in data:
        cat.descripcion = str(data['descripcion']).strip()
    if 'imagen' in data:
        cat.imagen = str(data['imagen']).strip()
    try:
        cat.save()
    except IntegrityError:
        return JsonResponse({'ok': False, 'error': 'Ese slug ya está en uso.'}, status=400)
    return JsonResponse({'ok': True, 'categoria': serialize_categoria(cat)})


@csrf_exempt
@require_http_methods(['POST', 'DELETE'])
def api_categoria_eliminar(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    try:
        cat = Categoria.objects.get(pk=pk)
    except Categoria.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Categoría no encontrada.'}, status=404)
    cat.delete()
    return JsonResponse({'ok': True})


# ============================================================
# PRODUCTOS (CRUD)
# ============================================================

@require_http_methods(['GET'])
def api_productos_list(request):
    qs = Producto.objects.select_related('categoria').all()
    if request.GET.get('todos') != '1':
        qs = qs.filter(activo=True)
    cat_slug = request.GET.get('categoria')
    if cat_slug and cat_slug != 'todos':
        qs = qs.filter(categoria__slug=cat_slug)
    buscar = (request.GET.get('buscar') or '').strip()
    if buscar:
        qs = qs.filter(Q(nombre__icontains=buscar) | Q(codigo__icontains=buscar) | Q(descripcion__icontains=buscar))
    return JsonResponse({'ok': True, 'productos': [serialize_producto(p) for p in qs]})


@csrf_exempt
@require_http_methods(['POST'])
def api_producto_crear(request):
    err = _require_superuser(request)
    if err:
        return err
    data = _parse_json(request)
    if data is None:
        return JsonResponse({'ok': False, 'error': 'JSON inválido.'}, status=400)

    nombre = (data.get('nombre') or '').strip()
    if not nombre:
        return JsonResponse({'ok': False, 'error': 'El nombre del producto es obligatorio.'}, status=400)
    cat_id = data.get('categoria_id')
    if not cat_id:
        return JsonResponse({'ok': False, 'error': 'Selecciona una categoría.'}, status=400)
    try:
        cat = Categoria.objects.get(pk=int(cat_id))
    except (Categoria.DoesNotExist, ValueError, TypeError):
        return JsonResponse({'ok': False, 'error': 'Categoría inválida.'}, status=400)

    codigo = (data.get('codigo') or slugify(nombre)).strip()
    try:
        prod = Producto.objects.create(
            codigo=codigo,
            nombre=nombre,
            descripcion=(data.get('descripcion') or '').strip(),
            precio=_to_decimal(data.get('precio'), '100.00'),
            imagen=(data.get('imagen') or cat.imagen or '/static/Imagenes/amigurumi.png').strip(),
            stock=int(data.get('stock') if data.get('stock') not in (None, '') else 20),
            destacado=_to_bool(data.get('destacado'), False),
            activo=_to_bool(data.get('activo'), True),
            categoria=cat,
        )
        return JsonResponse({'ok': True, 'producto': serialize_producto(prod)}, status=201)
    except IntegrityError:
        return JsonResponse({'ok': False, 'error': f'Ya existe un producto con el código "{codigo}".'}, status=400)


@csrf_exempt
@require_http_methods(['POST', 'PUT'])
def api_producto_editar(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    data = _parse_json(request)
    if data is None:
        return JsonResponse({'ok': False, 'error': 'JSON inválido.'}, status=400)
    try:
        prod = Producto.objects.get(pk=pk)
    except Producto.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Producto no encontrado.'}, status=404)

    if 'codigo' in data and str(data['codigo']).strip():
        prod.codigo = str(data['codigo']).strip()
    if 'nombre' in data and str(data['nombre']).strip():
        prod.nombre = str(data['nombre']).strip()
    if 'descripcion' in data:
        prod.descripcion = str(data['descripcion']).strip()
    if 'precio' in data and data['precio'] not in (None, ''):
        prod.precio = _to_decimal(data['precio'], str(prod.precio))
    if 'imagen' in data:
        prod.imagen = str(data['imagen']).strip()
    if 'stock' in data and data['stock'] not in (None, ''):
        prod.stock = int(data['stock'])
    if 'destacado' in data:
        prod.destacado = _to_bool(data['destacado'], prod.destacado)
    if 'activo' in data:
        prod.activo = _to_bool(data['activo'], prod.activo)
    if 'categoria_id' in data and data['categoria_id']:
        try:
            prod.categoria = Categoria.objects.get(pk=int(data['categoria_id']))
        except (Categoria.DoesNotExist, ValueError, TypeError):
            return JsonResponse({'ok': False, 'error': 'Categoría inválida.'}, status=400)

    try:
        prod.save()
    except IntegrityError:
        return JsonResponse({'ok': False, 'error': 'Ese código de producto ya existe.'}, status=400)
    return JsonResponse({'ok': True, 'producto': serialize_producto(prod)})


@csrf_exempt
@require_http_methods(['POST'])
def api_producto_cambiar_precio(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    data = _parse_json(request)
    if data is None or 'precio' not in data:
        return JsonResponse({'ok': False, 'error': 'Precio requerido.'}, status=400)
    try:
        prod = Producto.objects.get(pk=pk)
    except Producto.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Producto no encontrado.'}, status=404)
    prod.precio = _to_decimal(data['precio'], str(prod.precio))
    prod.save()
    return JsonResponse({'ok': True, 'producto': serialize_producto(prod)})


@csrf_exempt
@require_http_methods(['POST', 'DELETE'])
def api_producto_eliminar(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    try:
        prod = Producto.objects.get(pk=pk)
    except Producto.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Producto no encontrado.'}, status=404)
    prod.delete()
    return JsonResponse({'ok': True})


# ============================================================
# CLIENTES (CRUD)
# ============================================================

@require_http_methods(['GET'])
def api_clientes_list(request):
    err = _require_empleado(request)
    if err:
        return err
    clientes = Cliente.objects.all()
    return JsonResponse({'ok': True, 'clientes': [serialize_cliente(c) for c in clientes]})


@csrf_exempt
@require_http_methods(['POST'])
def api_cliente_registrar(request):
    data = _parse_json(request)
    if data is None:
        return JsonResponse({'ok': False, 'error': 'JSON inválido.'}, status=400)
    nombre = (data.get('nombre') or '').strip()
    email = (data.get('email') or '').strip()
    if not nombre or not email:
        return JsonResponse({'ok': False, 'error': 'Nombre y correo son obligatorios.'}, status=400)
    try:
        cli = Cliente.objects.create(
            nombre=nombre,
            email=email,
            telefono=(data.get('telefono') or '').strip(),
            direccion=(data.get('direccion') or '').strip(),
            password=(data.get('password') or 'Qwaszx').strip(),
        )
        return JsonResponse({'ok': True, 'cliente': serialize_cliente(cli)}, status=201)
    except IntegrityError:
        return JsonResponse({'ok': False, 'error': 'Ya existe un cliente registrado con ese correo.'}, status=400)


@csrf_exempt
@require_http_methods(['POST', 'PUT'])
def api_cliente_editar(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    data = _parse_json(request)
    if data is None:
        return JsonResponse({'ok': False, 'error': 'JSON inválido.'}, status=400)
    try:
        cli = Cliente.objects.get(pk=pk)
    except Cliente.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Cliente no encontrado.'}, status=404)

    for campo in ('nombre', 'email', 'telefono', 'direccion', 'password'):
        if campo in data and (campo in ('telefono', 'direccion') or str(data[campo]).strip()):
            setattr(cli, campo, str(data[campo]).strip())
    try:
        cli.save()
    except IntegrityError:
        return JsonResponse({'ok': False, 'error': 'Ese correo ya pertenece a otro cliente.'}, status=400)
    return JsonResponse({'ok': True, 'cliente': serialize_cliente(cli)})


@csrf_exempt
@require_http_methods(['POST', 'DELETE'])
def api_cliente_eliminar(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    try:
        cli = Cliente.objects.get(pk=pk)
    except Cliente.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Cliente no encontrado.'}, status=404)
    cli.delete()
    return JsonResponse({'ok': True})


# ============================================================
# PEDIDOS (CRUD)
# ============================================================

@require_http_methods(['GET'])
def api_pedidos_list(request):
    err = _require_empleado(request)
    if err:
        return err
    pedidos = Pedido.objects.prefetch_related('detalles').all()
    return JsonResponse({'ok': True, 'pedidos': [serialize_pedido(p) for p in pedidos]})


@csrf_exempt
@require_http_methods(['POST'])
def api_pedido_crear(request):
    data = _parse_json(request)
    if data is None:
        return JsonResponse({'ok': False, 'error': 'JSON inválido.'}, status=400)

    nombre_contacto = (data.get('nombre_contacto') or data.get('nombre') or '').strip()
    if not nombre_contacto:
        return JsonResponse({'ok': False, 'error': 'El nombre de contacto es obligatorio.'}, status=400)

    ultimo = Pedido.objects.order_by('-id').first()
    siguiente_num = (ultimo.id + 1) if ultimo else 1
    codigo = (data.get('codigo') or f'PEL-{1000 + siguiente_num}').strip()

    cliente_obj = None
    if data.get('cliente_id'):
        cliente_obj = Cliente.objects.filter(pk=int(data['cliente_id'])).first()
    elif data.get('email_contacto') or data.get('email'):
        email_buscar = (data.get('email_contacto') or data.get('email') or '').strip()
        cliente_obj = Cliente.objects.filter(email__iexact=email_buscar).first()

    items = data.get('items') or []
    total = _to_decimal(data.get('total'), '0.00')
    if total == 0 and items:
        total = sum(
            _to_decimal(i.get('precio_unitario', i.get('precio', 0))) * int(i.get('cantidad', 1))
            for i in items
        )

    try:
        pedido = Pedido.objects.create(
            codigo=codigo,
            cliente=cliente_obj,
            nombre_contacto=nombre_contacto,
            email_contacto=(data.get('email_contacto') or data.get('email') or (cliente_obj.email if cliente_obj else '')).strip(),
            telefono_contacto=(data.get('telefono_contacto') or data.get('telefono') or (cliente_obj.telefono if cliente_obj else '')).strip(),
            direccion_envio=(data.get('direccion_envio') or data.get('direccion') or (cliente_obj.direccion if cliente_obj else '')).strip(),
            metodo_pago=(data.get('metodo_pago') or data.get('metodo') or 'efectivo').strip(),
            total=total,
            estado=(data.get('estado') or 'pendiente').strip(),
            notas=(data.get('notas') or '').strip(),
        )
    except IntegrityError:
        return JsonResponse({'ok': False, 'error': f'Ya existe un pedido con el código "{codigo}".'}, status=400)

    for item in items:
        prod_obj = None
        if item.get('producto_id'):
            prod_obj = Producto.objects.filter(pk=int(item['producto_id'])).first()
        elif item.get('nombre_producto') or item.get('nombre'):
            prod_obj = Producto.objects.filter(nombre__iexact=(item.get('nombre_producto') or item.get('nombre'))).first()
        DetallePedido.objects.create(
            pedido=pedido,
            producto=prod_obj,
            nombre_producto=(item.get('nombre_producto') or item.get('nombre') or (prod_obj.nombre if prod_obj else 'Producto')).strip(),
            cantidad=int(item.get('cantidad') or 1),
            precio_unitario=_to_decimal(item.get('precio_unitario', item.get('precio', prod_obj.precio if prod_obj else 0))),
        )

    return JsonResponse({'ok': True, 'pedido': serialize_pedido(pedido)}, status=201)


@csrf_exempt
@require_http_methods(['POST', 'PUT'])
def api_pedido_editar(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    data = _parse_json(request)
    if data is None:
        return JsonResponse({'ok': False, 'error': 'JSON inválido.'}, status=400)
    try:
        pedido = Pedido.objects.get(pk=pk)
    except Pedido.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Pedido no encontrado.'}, status=404)

    for campo in ('codigo', 'nombre_contacto', 'email_contacto', 'telefono_contacto', 'direccion_envio', 'metodo_pago', 'estado', 'notas'):
        if campo in data:
            setattr(pedido, campo, str(data[campo]).strip())
    if 'total' in data and data['total'] not in (None, ''):
        pedido.total = _to_decimal(data['total'], str(pedido.total))
    if 'cliente_id' in data:
        pedido.cliente_id = int(data['cliente_id']) if data['cliente_id'] else None

    try:
        pedido.save()
    except IntegrityError:
        return JsonResponse({'ok': False, 'error': 'Ese código de pedido ya está en uso.'}, status=400)
    return JsonResponse({'ok': True, 'pedido': serialize_pedido(pedido)})


@csrf_exempt
@require_http_methods(['POST'])
def api_pedido_cambiar_estado(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    data = _parse_json(request)
    if data is None or not data.get('estado'):
        return JsonResponse({'ok': False, 'error': 'Estado requerido.'}, status=400)
    try:
        pedido = Pedido.objects.get(pk=pk)
    except Pedido.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Pedido no encontrado.'}, status=404)
    pedido.estado = str(data['estado']).strip()
    pedido.save()
    return JsonResponse({'ok': True, 'pedido': serialize_pedido(pedido)})


@csrf_exempt
@require_http_methods(['POST', 'DELETE'])
def api_pedido_eliminar(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    try:
        pedido = Pedido.objects.get(pk=pk)
    except Pedido.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Pedido no encontrado.'}, status=404)
    pedido.delete()
    return JsonResponse({'ok': True})


# ============================================================
# DETALLES DE PEDIDO (CRUD)
# ============================================================

@require_http_methods(['GET'])
def api_detalles_list(request):
    err = _require_empleado(request)
    if err:
        return err
    detalles = DetallePedido.objects.select_related('pedido', 'producto').all()
    return JsonResponse({'ok': True, 'detalles': [serialize_detalle(d) for d in detalles]})


@csrf_exempt
@require_http_methods(['POST'])
def api_detalle_crear(request):
    err = _require_superuser(request)
    if err:
        return err
    data = _parse_json(request)
    if data is None:
        return JsonResponse({'ok': False, 'error': 'JSON inválido.'}, status=400)

    pedido_id = data.get('pedido_id')
    if not pedido_id:
        return JsonResponse({'ok': False, 'error': 'Selecciona un pedido.'}, status=400)
    try:
        pedido = Pedido.objects.get(pk=int(pedido_id))
    except (Pedido.DoesNotExist, ValueError, TypeError):
        return JsonResponse({'ok': False, 'error': 'Pedido inválido.'}, status=400)

    prod = None
    if data.get('producto_id'):
        prod = Producto.objects.filter(pk=int(data['producto_id'])).first()

    nombre_prod = (data.get('nombre_producto') or (prod.nombre if prod else '')).strip()
    if not nombre_prod:
        return JsonResponse({'ok': False, 'error': 'Nombre del producto requerido.'}, status=400)

    det = DetallePedido.objects.create(
        pedido=pedido,
        producto=prod,
        nombre_producto=nombre_prod,
        cantidad=int(data.get('cantidad') or 1),
        precio_unitario=_to_decimal(data.get('precio_unitario', prod.precio if prod else '0.00')),
    )
    return JsonResponse({'ok': True, 'detalle': serialize_detalle(det)}, status=201)


@csrf_exempt
@require_http_methods(['POST', 'PUT'])
def api_detalle_editar(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    data = _parse_json(request)
    if data is None:
        return JsonResponse({'ok': False, 'error': 'JSON inválido.'}, status=400)
    try:
        det = DetallePedido.objects.get(pk=pk)
    except DetallePedido.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Detalle no encontrado.'}, status=404)

    if 'pedido_id' in data and data['pedido_id']:
        det.pedido_id = int(data['pedido_id'])
    if 'producto_id' in data:
        det.producto_id = int(data['producto_id']) if data['producto_id'] else None
    if 'nombre_producto' in data and str(data['nombre_producto']).strip():
        det.nombre_producto = str(data['nombre_producto']).strip()
    if 'cantidad' in data and data['cantidad'] not in (None, ''):
        det.cantidad = int(data['cantidad'])
    if 'precio_unitario' in data and data['precio_unitario'] not in (None, ''):
        det.precio_unitario = _to_decimal(data['precio_unitario'], str(det.precio_unitario))
    det.save()
    return JsonResponse({'ok': True, 'detalle': serialize_detalle(det)})


@csrf_exempt
@require_http_methods(['POST', 'DELETE'])
def api_detalle_eliminar(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    try:
        det = DetallePedido.objects.get(pk=pk)
    except DetallePedido.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Detalle no encontrado.'}, status=404)
    det.delete()
    return JsonResponse({'ok': True})


# ============================================================
# EMPLEADOS (CRUD)
# ============================================================

@require_http_methods(['GET'])
def api_empleados_list(request):
    err = _require_empleado(request)
    if err:
        return err
    empleados = UsuarioEmpleado.objects.all()
    return JsonResponse({'ok': True, 'empleados': [serialize_empleado(e) for e in empleados]})


@csrf_exempt
@require_http_methods(['POST'])
def api_empleado_crear(request):
    err = _require_superuser(request)
    if err:
        return err
    data = _parse_json(request)
    if data is None:
        return JsonResponse({'ok': False, 'error': 'JSON inválido.'}, status=400)

    username = (data.get('username') or '').strip()
    if not username:
        return JsonResponse({'ok': False, 'error': 'El nombre de usuario es obligatorio.'}, status=400)

    rol = (data.get('rol') or 'empleado').strip()
    is_super = _to_bool(data.get('is_superuser'), rol == 'admin')
    password = (data.get('password') or 'pelusa2026').strip()

    try:
        emp = UsuarioEmpleado(
            username=username,
            first_name=(data.get('first_name') or '').strip(),
            last_name=(data.get('last_name') or '').strip(),
            email=(data.get('email') or '').strip(),
            rol='admin' if is_super else rol,
            telefono=(data.get('telefono') or '').strip(),
            is_staff=_to_bool(data.get('is_staff'), True),
            is_superuser=is_super,
            is_active=_to_bool(data.get('is_active'), True),
        )
        emp.set_password(password)
        emp.save()
        return JsonResponse({'ok': True, 'empleado': serialize_empleado(emp)}, status=201)
    except IntegrityError:
        return JsonResponse({'ok': False, 'error': f'Ya existe un empleado con el usuario "{username}".'}, status=400)


@csrf_exempt
@require_http_methods(['POST', 'PUT'])
def api_empleado_editar(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    data = _parse_json(request)
    if data is None:
        return JsonResponse({'ok': False, 'error': 'JSON inválido.'}, status=400)
    try:
        emp = UsuarioEmpleado.objects.get(pk=pk)
    except UsuarioEmpleado.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Empleado no encontrado.'}, status=404)

    for campo in ('username', 'first_name', 'last_name', 'email', 'rol', 'telefono'):
        if campo in data:
            val = str(data[campo]).strip()
            if campo == 'username' and not val:
                continue
            setattr(emp, campo, val)

    if 'is_staff' in data:
        emp.is_staff = _to_bool(data['is_staff'], emp.is_staff)
    if 'is_superuser' in data:
        emp.is_superuser = _to_bool(data['is_superuser'], emp.is_superuser)
    if 'is_active' in data:
        emp.is_active = _to_bool(data['is_active'], emp.is_active)
    if data.get('password') and str(data['password']).strip():
        emp.set_password(str(data['password']).strip())

    try:
        emp.save()
    except IntegrityError:
        return JsonResponse({'ok': False, 'error': 'Ese nombre de usuario ya está en uso.'}, status=400)
    return JsonResponse({'ok': True, 'empleado': serialize_empleado(emp)})


@csrf_exempt
@require_http_methods(['POST', 'DELETE'])
def api_empleado_eliminar(request, pk):
    err = _require_superuser(request)
    if err:
        return err
    if request.user.id == pk:
        return JsonResponse({'ok': False, 'error': 'No puedes eliminar tu propio usuario activo.'}, status=400)
    try:
        emp = UsuarioEmpleado.objects.get(pk=pk)
    except UsuarioEmpleado.DoesNotExist:
        return JsonResponse({'ok': False, 'error': 'Empleado no encontrado.'}, status=404)
    emp.delete()
    return JsonResponse({'ok': True})
