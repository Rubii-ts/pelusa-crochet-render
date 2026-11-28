from decimal import Decimal
from django.core.management.base import BaseCommand
from django.db import connection
from app.models import Categoria, Producto, Cliente, Pedido, DetallePedido, UsuarioEmpleado


PASSWORD_EMPLEADOS = 'pelusa2026'

CATEGORIAS_DATA = [
    (1, 'Amigurumis', 'amigurumi', 'Figuras y muñecos tejidos con hilo suave', '/static/Imagenes/amigurumi.png'),
    (2, 'Ropa', 'ropa', 'Prendas tejidas artesanales y cálidas', '/static/Imagenes/bebe.png'),
    (3, 'Accesorios', 'accesorios', 'Bolsos, bufandas, llaveros y complementos', '/static/Imagenes/bolsa.png'),
    (4, 'Hogar', 'hogar', 'Cojines, colgantes y decoración para tu espacio', '/static/Imagenes/casa.png'),
    (5, 'Flores', 'flores', 'Ramos y flores eternas tejidas a mano', '/static/Imagenes/flores.png'),
]

PRODUCTOS_DATA = [
    (4, 'avenger-cap', 'Capitán América', 'Con detalles en escudo y uniforme tejido', '250.00', 1, '/static/Imagenes/capitanamerica.jpg', 20, False, True),
    (5, 'avenger-thor', 'Thor', 'Con colores y diseño característico con martillo', '220.00', 1, '/static/Imagenes/thor.jpg', 20, False, True),
    (6, 'avenger-spidey', 'Spider-Man', 'Muñeco de Spider-Man tejido con estilo original', '220.00', 1, '/static/Imagenes/spiderman.jpg', 20, True, True),
    (7, 'serie-negan', 'Negan', 'Amigurumi de Negan con detalles en vestimenta y bate', '230.00', 1, '/static/Imagenes/negan.jpg', 20, False, True),
    (8, 'zombies-planta', 'Planta Carnívora', 'Con diseño característico del juego', '380.00', 1, '/static/Imagenes/planta.jpg', 20, False, True),
    (9, 'juegos-dardos', 'Lanzadardos', 'Figura en crochet de Lanzadardos con colores vivos', '120.00', 1, '/static/Imagenes/dardos.jpg', 20, False, True),
    (10, 'pelicula-potter', 'Harry Potter', 'Figuras tejidas de los cuatro personajes', '480.00', 1, '/static/Imagenes/potter.jpg', 20, True, True),
    (11, 'anime-inosuke', 'Inosuke', 'Llavero de Inosuke con detalles en máscara', '80.00', 1, '/static/Imagenes/inosuke.jpg', 20, False, True),
    (12, 'juegos-spike', 'Spike', 'Figura en crochet de Spike pequeña con estilo único', '100.00', 1, '/static/Imagenes/spike.jpg', 20, False, True),
    (13, 'gorrito-hp', 'Sombrero Seleccionador Harry Potter', 'Diseño característico del Sombrero Seleccionador', '200.00', 2, '/static/Imagenes/sombrerohp.jpg', 20, False, True),
    (14, 'cardigan', 'Cárdigan Amarillo', 'Cárdigan sencillo amarillo tejido a mano', '400.00', 2, '/static/Imagenes/cardigan.jpg', 20, True, True),
    (15, 'top-monos', 'Top con Moños', 'Top con moñitos al centro y diseño delicado', '200.00', 2, '/static/Imagenes/moños.jpg', 20, False, True),
    (16, 'zapatitos', 'Zapatitos Bebé Oso', 'Par de zapatitos tejidos, talla única para bebé', '100.00', 2, '/static/Imagenes/zapatitososo.jpg', 20, False, True),
    (17, 'traje-bebe', 'Ropa Bebé Oso', 'Conjunto suave de una sola pieza tejido a mano', '350.00', 2, '/static/Imagenes/trajeoso.jpg', 20, False, True),
    (18, 'bufanda-base', 'Bufandas Clásicas', 'Cálidas, varios colores disponibles', '200.00', 3, '/static/Imagenes/bufanda.png', 20, False, True),
    (20, 'bufanda-flores', 'Bufanda Flores', 'Bufanda con detalles florales en los extremos', '280.00', 3, '/static/Imagenes/bufandaflores.jpg', 20, False, True),
    (21, 'bufanda-hp', 'Bufanda Gryffindor', 'Bufanda Gryffindor con colores brillantes', '250.00', 3, '/static/Imagenes/bufandahp.jpg', 20, False, True),
    (22, 'bolsa-medusas', 'Bolsa Medusas', 'Bolsa tejida con colgante de medusa decorativo', '290.00', 3, '/static/Imagenes/bolsamedusa.jpg', 20, False, True),
    (23, 'bolsa-estrella', 'Bolsa Estrella', 'Bolsa de crochet en forma de estrella con estilo único', '230.00', 3, '/static/Imagenes/bolsaestrella.jpg', 20, False, True),
    (24, 'bolsa-tulipanes', 'Bolsa Tulipanes', 'Bolsa tejida con colgante de tulipán', '200.00', 3, '/static/Imagenes/bolsatulipanes.png', 20, False, True),
    (25, 'bolsa-amarilla', 'Bolsita Flores Amarilla', 'Mini bolsa amarilla tejida con flores', '60.00', 3, '/static/Imagenes/amarilla.jpg', 20, False, True),
    (26, 'bolsa-miffy', 'Bolsita Monedero Miffy', 'Miffy en versión mini monedero', '90.00', 3, '/static/Imagenes/miffymonedero.jpg', 20, False, True),
    (27, 'cojin-miffy', 'Cojín Miffy', 'Almohada decorativa de Miffy con textura suave', '300.00', 4, '/static/Imagenes/miffy.jpg', 20, True, True),
    (28, 'colgante-peluches', 'Colgante Peluches', 'Colgante organizador para peluches decorativo', '270.00', 4, '/static/Imagenes/colgante.jpg', 20, False, True),
    (29, 'llavero-fresa', 'Llavero Fresa', 'Hermoso llavero de fresa tejido con semillas bordadas', '50.00', 4, '/static/Imagenes/fresa.jpg', 20, False, True),
    (30, 'portalabial-hongo', 'Portalabial Hongo', 'Accesorio tipo hongo para labial con estilo creativo', '55.00', 4, '/static/Imagenes/portalabial.jpg', 20, False, True),
    (31, 'organizador-pinzas', 'Organizador Pinzas', 'Organizador colgante para pinzas y peinetas', '70.00', 4, '/static/Imagenes/pinzas.jpg', 20, False, True),
    (32, 'cortina-flores', 'Cortina Flores', 'Cortina artesanal con flores tejidas y estilo natural', '110.00', 4, '/static/Imagenes/flor.jpg', 20, False, True),
    (33, 'ramo-rosas', 'Ramo de Rosas Eternas', 'Flores tejidas que duran para siempre', '220.00', 5, '/static/Imagenes/flores.png', 20, True, True),
    (34, 'ramo-girasol', 'Ramo Con Girasol', 'Girasol vibrante con flores pequeñas complementarias', '150.00', 5, '/static/Imagenes/girasoles.jpg', 20, False, True),
    (35, 'ramo-pequeno', 'Ramos Pequeños Detalle', 'Pequeño y lindo detalle floral', '45.00', 5, '/static/Imagenes/peq.jpg', 20, False, True),
    (36, 'ramo-tulipanes', 'Ramo Tulipanes con Corazón', 'Ramo con 3 tulipanes coloridos y detalle de corazón', '160.00', 5, '/static/Imagenes/ramotullipanes.jpg', 20, True, True),
    (37, 'ramo-grande', 'Ramo Grande Variado', 'Hermoso ramo surtido de flores tejidas para ocasiones especiales', '400.00', 5, '/static/Imagenes/ramo.jpg', 20, True, True),
]

CLIENTES_DATA = [
    (1, 'María García Ruiz', 'maria.garcia@email.com', '5512345678', 'Av. Benito Juárez #102, Toluca, EdoMex', 'Qwaszx'),
    (2, 'Alejandro Morales Cruz', 'alejandro.m@email.com', '5523456789', 'Calle Hidalgo #45, Col. Centro, Metepec', 'Qwaszx'),
    (3, 'Valentina Torres Díaz', 'valentina.t@email.com', '5534567890', 'Paseo Tollocan #890, Toluca, EdoMex', 'Qwaszx'),
    (4, 'Santiago Navarro Silva', 'santiago.nav@email.com', '5545678901', 'Av. Las Palmas #12, Cuernavaca, Morelos', 'Qwaszx'),
    (5, 'Camila Rojas Vargas', 'camila.rojas@email.com', '5556789012', 'Calle Morelos #304, Querétaro, Qro', 'Qwaszx'),
    (6, 'Diego Hernández Castro', 'diego.hdz@email.com', '5567890123', 'Av. Chapultepec #56, Guadalajara, Jal', 'Qwaszx'),
    (7, 'Lucía Mendoza Flores', 'lucia.mendoza@email.com', '5578901234', 'Blvd. Adolfo López Mateos #210, CDMX', 'Qwaszx'),
    (8, 'Mateo Castillo Ortiz', 'mateo.castillo@email.com', '5589012345', 'Av. Revolución #341, San Ángel, CDMX', 'Qwaszx'),
    (9, 'Fernanda Ramos Peña', 'fer.ramos@email.com', '5590123456', 'Calle 5 de Mayo #78, Puebla, Pue', 'Qwaszx'),
    (10, 'Emiliano Soto Aguilar', 'emiliano.soto@email.com', '5501234567', 'Calle Allende #15, San Miguel de Allende, Gto', 'Qwaszx'),
    (11, 'Mariana Guzmán Chávez', 'mariana.guzman@email.com', '5511335577', 'Av. Insurgentes Sur #1450, CDMX', 'Qwaszx'),
    (12, 'Sebastián Reyes Romero', 'sebastian.reyes@email.com', '5522446688', 'Av. Venustiano Carranza #67, Toluca', 'Qwaszx'),
    (13, 'Daniela Pineda Medina', 'dani.pineda@email.com', '5533557799', 'Calle Durango #123, Col. Roma Norte, CDMX', 'Qwaszx'),
    (14, 'Leonardo Vega Delgado', 'leo.vega@email.com', '5544668800', 'Av. Universidad #500, Querétaro', 'Qwaszx'),
    (15, 'Renata Salazar Guerrero', 'renata.salazar@email.com', '5555779911', 'Calle Madero #89, Aguascalientes', 'Qwaszx'),
    (16, 'Joaquín Estrada Paredes', 'joaquin.estrada@email.com', '5566880022', 'Blvd. Atlixco #402, Puebla', 'Qwaszx'),
    (17, 'Regina Carrillo León', 'regina.carrillo@email.com', '5577991133', 'Paseo de la Reforma #222, CDMX', 'Qwaszx'),
    (18, 'Nicolás Domínguez Ríos', 'nicolas.dom@email.com', '5588002244', 'Calle Vicente Guerrero #34, Lerma, EdoMex', 'Qwaszx'),
    (19, 'Paula Beltrán Campos', 'paula.beltran@email.com', '5599113355', 'Av. Tecnológico #150, Metepec, EdoMex', 'Qwaszx'),
    (20, 'Andrés Cárdenas Lara', 'andres.cardenas@email.com', '5500224466', 'Calle Independencia #208, Toluca', 'Qwaszx'),
    (21, 'Jimena Fuentes Orozco', 'jimena.fuentes@email.com', '5512233445', 'Av. del Parque #65, San Jerónimo, CDMX', 'Qwaszx'),
    (22, 'Gabriel Monroy Meza', 'gabriel.monroy@email.com', '5523344556', 'Calle Pino Suárez #18, Toluca, EdoMex', 'Qwaszx'),
]

PEDIDOS_DATA = [
    (1, 'PEL-1001', 1, 'María García Ruiz', 'maria.garcia@email.com', 'transferencia', '550.00', 'confirmado', 'Empacar para regalo de cumpleaños.'),
    (2, 'PEL-1002', 2, 'Alejandro Morales Cruz', 'alejandro.m@email.com', 'tarjeta', '400.00', 'entregado', 'Entregar con el guardia de seguridad.'),
    (3, 'PEL-1003', 3, 'Valentina Torres Díaz', 'valentina.t@email.com', 'efectivo', '260.00', 'pendiente', 'Llamar antes de llegar al domicilio.'),
    (4, 'PEL-1004', 4, 'Santiago Navarro Silva', 'santiago.nav@email.com', 'transferencia', '440.00', 'enviado', 'Guía enviada por WhatsApp.'),
    (5, 'PEL-1005', 5, 'Camila Rojas Vargas', 'camila.rojas@email.com', 'tarjeta', '390.00', 'entregado', 'Cliente frecuente.'),
    (6, 'PEL-1006', 6, 'Diego Hernández Castro', 'diego.hdz@email.com', 'efectivo', '380.00', 'confirmado', 'Pagar al recibir.'),
    (7, 'PEL-1007', 7, 'Lucía Mendoza Flores', 'lucia.mendoza@email.com', 'transferencia', '280.00', 'cancelado', 'Cancelado por solicitud del cliente.'),
    (8, 'PEL-1008', 8, 'Mateo Castillo Ortiz', 'mateo.castillo@email.com', 'tarjeta', '480.00', 'entregado', 'Excelente presentación solicitada.'),
    (9, 'PEL-1009', 9, 'Fernanda Ramos Peña', 'fer.ramos@email.com', 'transferencia', '400.00', 'enviado', 'Rumbo a Puebla.'),
    (10, 'PEL-1010', 10, 'Emiliano Soto Aguilar', 'emiliano.soto@email.com', 'efectivo', '450.00', 'pendiente', 'Confirmación de pago pendiente.'),
    (11, 'PEL-1011', 11, 'Mariana Guzmán Chávez', 'mariana.guzman@email.com', 'tarjeta', '510.00', 'confirmado', 'Dedicatoria especial: Para mamá.'),
    (12, 'PEL-1012', 12, 'Sebastián Reyes Romero', 'sebastian.reyes@email.com', 'transferencia', '500.00', 'entregado', 'Entregado en Toluca centro.'),
    (13, 'PEL-1013', 13, 'Daniela Pineda Medina', 'dani.pineda@email.com', 'efectivo', '430.00', 'pendiente', 'Enviar en caja decorada.'),
    (14, 'PEL-1014', 14, 'Leonardo Vega Delgado', 'leo.vega@email.com', 'tarjeta', '410.00', 'enviado', 'Envío prioritario express.'),
    (15, 'PEL-1015', 15, 'Renata Salazar Guerrero', 'renata.salazar@email.com', 'transferencia', '300.00', 'confirmado', 'Comprobante recibido por correo.'),
    (16, 'PEL-1016', 16, 'Joaquín Estrada Paredes', 'joaquin.estrada@email.com', 'efectivo', '480.00', 'entregado', 'Pago liquidado.'),
    (17, 'PEL-1017', 17, 'Regina Carrillo León', 'regina.carrillo@email.com', 'tarjeta', '310.00', 'pendiente', 'Pedido para entrega el fin de semana.'),
    (18, 'PEL-1018', 18, 'Nicolás Domínguez Ríos', 'nicolas.dom@email.com', 'transferencia', '520.00', 'enviado', 'En camino a Lerma.'),
    (19, 'PEL-1019', 19, 'Paula Beltrán Campos', 'paula.beltran@email.com', 'efectivo', '245.00', 'confirmado', 'Recoger en tienda/taller.'),
    (20, 'PEL-1020', 20, 'Andrés Cárdenas Lara', 'andres.cardenas@email.com', 'tarjeta', '260.00', 'entregado', 'Pedido sin observaciones.'),
    (21, 'PEL-1021', 21, 'Jimena Fuentes Orozco', 'jimena.fuentes@email.com', 'transferencia', '460.00', 'confirmado', 'Regalo sorpresa.'),
    (22, 'PEL-1022', 22, 'Gabriel Monroy Meza', 'gabriel.monroy@email.com', 'efectivo', '220.00', 'pendiente', 'Llamar al número celular.'),
    (24, 'PEL-0023', 1, 'María García Ruiz', 'maria.garcia@email.com', 'efectivo', '600.00', 'pendiente', ''),
]

DETALLES_DATA = [
    (3, 2, 14, 'Cárdigan Amarillo', 1, '400.00'),
    (4, 3, 36, 'Ramo Tulipanes con Corazón', 1, '160.00'),
    (5, 3, 29, 'Llavero Fresa', 2, '50.00'),
    (6, 4, 6, 'Spider-Man', 1, '220.00'),
    (7, 4, 5, 'Thor', 1, '220.00'),
    (8, 5, 27, 'Cojín Miffy', 1, '300.00'),
    (9, 5, 26, 'Bolsita Monedero Miffy', 1, '90.00'),
    (10, 6, 8, 'Planta Carnívora', 1, '380.00'),
    (11, 7, None, 'Foxy the Pirate Fox', 1, '280.00'),
    (12, 8, 10, 'Harry Potter', 1, '480.00'),
    (13, 9, 37, 'Ramo Grande Variado', 1, '400.00'),
    (14, 10, 17, 'Ropa Bebé Oso', 1, '350.00'),
    (15, 10, 16, 'Zapatitos Bebé Oso', 1, '100.00'),
    (16, 11, 33, 'Ramo de Rosas Eternas', 1, '220.00'),
    (17, 11, 22, 'Bolsa Medusas', 1, '290.00'),
    (18, 12, 21, 'Bufanda Gryffindor', 2, '250.00'),
    (19, 13, 15, 'Top con Moños', 1, '200.00'),
    (20, 13, 23, 'Bolsa Estrella', 1, '230.00'),
    (21, 14, 28, 'Colgante Peluches', 1, '270.00'),
    (22, 14, 31, 'Organizador Pinzas', 2, '70.00'),
    (23, 15, 34, 'Ramo Con Girasol', 2, '150.00'),
    (24, 16, 7, 'Negan', 1, '230.00'),
    (25, 16, 4, 'Capitán América', 1, '250.00'),
    (26, 17, 24, 'Bolsa Tulipanes', 1, '200.00'),
    (27, 17, 30, 'Portalabial Hongo', 2, '55.00'),
    (29, 18, 9, 'Lanzadardos', 1, '120.00'),
    (30, 19, 32, 'Cortina Flores', 1, '110.00'),
    (31, 19, 35, 'Ramos Pequeños Detalle', 3, '45.00'),
    (32, 20, 11, 'Inosuke', 2, '80.00'),
    (33, 20, 12, 'Spike', 1, '100.00'),
    (34, 21, 27, 'Cojín Miffy', 1, '300.00'),
    (35, 21, 36, 'Ramo Tulipanes con Corazón', 1, '160.00'),
    (36, 22, 25, 'Bolsita Flores Amarilla', 2, '60.00'),
    (37, 22, 29, 'Llavero Fresa', 2, '50.00'),
    (40, 24, 14, 'Cárdigan Amarillo', 1, '400.00'),
    (41, 24, 11, 'Inosuke', 1, '80.00'),
    (42, 24, 9, 'Lanzadardos', 1, '120.00'),
]

EMPLEADOS_DATA = [
    (1, 'ana_admin', 'Ana', 'Pelusa', 'ana@pelusacrochet.com', 'admin', '528311571477', True, True, True),
    (2, 'carlos_emp', 'Carlos', 'López', 'carlos@pelusacrochet.com', 'empleado', '5511223344', True, False, True),
    (3, 'sofia_emp', 'Sofía', 'Ramírez', 'sofia@pelusacrochet.com', 'empleado', '5522334455', True, False, True),
    (4, 'mateo_emp', 'Mateo', 'Herrera', 'mateo@pelusacrochet.com', 'empleado', '5533445566', True, False, True),
    (5, 'valeria_emp', 'Valeria', 'Gómez', 'valeria@pelusacrochet.com', 'empleado', '528311571400', True, False, True),
    (6, 'edgar2006', 'Edgar', 'Ramirez', 'badstream@gmail.com', 'empleado', '85569975631', True, False, True),
    (7, 'Ruby', 'Rubi', 'Castillo', 'Ruby123@gmail.com', 'empleado', '1234567891', True, False, True),
    (8, 'Dayana', 'Deyanira', 'Sanchez', 'deyaanira123@gmail.com', 'empleado', '0123456789', True, False, True),
    (9, 'Damian', 'Damian', 'Hernandez', 'Damian123@gmail.com', 'empleado', '0123456789', True, False, True),
    (10, 'Andy', 'Andres', 'Martinez', 'adny123@gmail.com', 'empleado', '0123456789', True, False, True),
    (11, 'alloyz', 'Ian', 'Aloyz', 'Alloyz@gmail.com', 'empleado', '0123456789', True, False, True),
    (12, 'MIA', 'Mia', 'Flores', 'Mia123@gmail.com', 'empleado', '0123456789', True, False, True),
    (13, 'Trevor', 'Trevor', 'Philips', 'trevorphilipsINC@gmail.com', 'empleado', '', True, False, True),
    (14, 'Martin', 'Martin', 'Gutierrez', 'gutmart2001@gmail.com', 'empleado', '', True, False, True),
    (15, 'Soap', 'John', 'McTavish', 'jhonnyT1995@gmail.com', 'empleado', '', True, False, True),
    (16, 'Ale', 'Alejandro', 'Vargas', 'vargasA@gmail.com', 'empleado', '', True, False, True),
    (17, 'Valery', 'Valeria', 'Garza', 'garzaV@gmail.com', 'empleado', '', True, False, True),
    (18, 'Anya', 'Anya', 'Stroud', 'Stroud@gmail.com', 'empleado', '', True, False, True),
    (19, 'Keyes', 'Jacob', 'Keyes', 'keyesJC@gmail.com', 'empleado', '', True, False, True),
    (20, 'Dr. Halsey', 'Elizabeth', 'Halsey', 'HalseyK@gmail.com', 'empleado', '', True, False, True),
]


class Command(BaseCommand):
    help = 'Pobla la base de datos con todas las tablas y registros de Pelusa Crochet (Azure -> Local/GCP).'

    def add_arguments(self, parser):
        parser.add_argument(
            '--if-empty',
            action='store_true',
            help='Solo pobla la base de datos si aún no existen empleados ni categorías.',
        )

    def handle(self, *args, **options):
        if options.get('if_empty') and UsuarioEmpleado.objects.exists() and Categoria.objects.exists():
            self.stdout.write('La base de datos ya contiene datos iniciales; se omite populate_db.')
            return

        # 1. Categorías
        for cid, nombre, slug, desc, imagen in CATEGORIAS_DATA:
            Categoria.objects.update_or_create(
                id=cid,
                defaults={
                    'nombre': nombre,
                    'slug': slug,
                    'descripcion': desc,
                    'imagen': imagen,
                },
            )
        self.stdout.write(self.style.SUCCESS(f'Categorías cargadas: {Categoria.objects.count()}'))

        # 2. Productos
        for pid, codigo, nombre, desc, precio, cat_id, imagen, stock, destacado, activo in PRODUCTOS_DATA:
            Producto.objects.update_or_create(
                id=pid,
                defaults={
                    'codigo': codigo,
                    'nombre': nombre,
                    'descripcion': desc,
                    'precio': Decimal(precio),
                    'categoria_id': cat_id,
                    'imagen': imagen,
                    'stock': stock,
                    'destacado': destacado,
                    'activo': activo,
                },
            )
        self.stdout.write(self.style.SUCCESS(f'Productos cargados: {Producto.objects.count()}'))

        # 3. Clientes
        clientes_map = {}
        for cid, nombre, email, tel, direccion, pwd in CLIENTES_DATA:
            obj, _ = Cliente.objects.update_or_create(
                id=cid,
                defaults={
                    'nombre': nombre,
                    'email': email,
                    'telefono': tel,
                    'direccion': direccion,
                    'password': pwd,
                },
            )
            clientes_map[cid] = obj
        self.stdout.write(self.style.SUCCESS(f'Clientes cargados: {Cliente.objects.count()}'))

        # 4. Pedidos
        for pid, codigo, cli_id, nombre, email, metodo, total, estado, notas in PEDIDOS_DATA:
            cli = clientes_map.get(cli_id)
            Pedido.objects.update_or_create(
                id=pid,
                defaults={
                    'codigo': codigo,
                    'cliente_id': cli_id,
                    'nombre_contacto': nombre,
                    'email_contacto': email,
                    'telefono_contacto': cli.telefono if cli else '',
                    'direccion_envio': cli.direccion if cli else '',
                    'metodo_pago': metodo,
                    'total': Decimal(total),
                    'estado': estado,
                    'notas': notas,
                },
            )
        self.stdout.write(self.style.SUCCESS(f'Pedidos cargados: {Pedido.objects.count()}'))

        # 5. Detalles de Pedido
        for did, pedido_id, prod_id, nombre_prod, cantidad, precio_u in DETALLES_DATA:
            DetallePedido.objects.update_or_create(
                id=did,
                defaults={
                    'pedido_id': pedido_id,
                    'producto_id': prod_id,
                    'nombre_producto': nombre_prod,
                    'cantidad': cantidad,
                    'precio_unitario': Decimal(precio_u),
                },
            )
        self.stdout.write(self.style.SUCCESS(f'Detalles de pedido cargados: {DetallePedido.objects.count()}'))

        # 6. Usuarios Empleados (todos con contraseña "pelusa2026")
        for eid, username, fname, lname, email, rol, tel, is_staff, is_super, is_active in EMPLEADOS_DATA:
            emp, _ = UsuarioEmpleado.objects.update_or_create(
                id=eid,
                defaults={
                    'username': username,
                    'first_name': fname,
                    'last_name': lname,
                    'email': email,
                    'rol': rol,
                    'telefono': tel,
                    'is_staff': is_staff,
                    'is_superuser': is_super,
                    'is_active': is_active,
                },
            )
            emp.set_password(PASSWORD_EMPLEADOS)
            emp.save()
        self.stdout.write(self.style.SUCCESS(
            f'Usuarios empleados cargados: {UsuarioEmpleado.objects.count()} (contraseña común: "{PASSWORD_EMPLEADOS}")'
        ))

        # Sincronizar secuencias en PostgreSQL (útil para Cloud SQL)
        if connection.vendor == 'postgresql':
            tables = [
                'app_categoria',
                'app_producto',
                'app_cliente',
                'app_pedido',
                'app_detallepedido',
                'app_usuarioempleado',
            ]
            with connection.cursor() as cursor:
                for table in tables:
                    cursor.execute(
                        f"SELECT setval(pg_get_serial_sequence('{table}', 'id'), COALESCE((SELECT MAX(id) FROM {table}), 1), true);"
                    )
            self.stdout.write(self.style.SUCCESS('Secuencias PostgreSQL sincronizadas.'))
