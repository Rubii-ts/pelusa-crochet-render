from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.views.static import serve
from app import views as app_views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('app.urls')),

    # Servir páginas HTML y recursos del frontend localmente desde Django
    path('', app_views.servir_pagina, {'archivo': 'index.html'}, name='home'),
    path('<str:archivo>.html', app_views.servir_pagina_html, name='pagina_html'),
    path('style.css', serve, {'document_root': settings.BASE_DIR, 'path': 'style.css'}),
    path('script.js', serve, {'document_root': settings.BASE_DIR, 'path': 'script.js'}),
    path('Imagenes/<path:path>', serve, {'document_root': settings.BASE_DIR / 'Imagenes'}),
    path('static/Imagenes/<path:path>', serve, {'document_root': settings.BASE_DIR / 'Imagenes'}),
]
