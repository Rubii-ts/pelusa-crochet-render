from django.core.management.base import BaseCommand
from django.db import connection


class Command(BaseCommand):
    help = 'Asegura que columnas adicionales (como app_cliente.password) existan en bases de datos preexistentes.'

    def handle(self, *args, **options):
        with connection.cursor() as cursor:
            tables = connection.introspection.table_names(cursor)
            if 'app_cliente' in tables:
                cols = [col.name for col in connection.introspection.get_table_description(cursor, 'app_cliente')]
                if 'password' not in cols:
                    cursor.execute(
                        "ALTER TABLE app_cliente ADD COLUMN password VARCHAR(128) NOT NULL DEFAULT 'Qwaszx';"
                    )
                    self.stdout.write(self.style.SUCCESS('Columna app_cliente.password agregada correctamente.'))
                else:
                    self.stdout.write('Columna app_cliente.password ya existe.')
