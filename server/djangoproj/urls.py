from django.contrib import admin
from django.urls import path, include
from django.views.generic import TemplateView
from django.conf.urls.static import static
from django.conf import settings

react_app = TemplateView.as_view(template_name='index.html')

urlpatterns = [
    path('admin/', admin.site.urls),

    # Django API
    path('djangoapp/', include('djangoapp.urls')),

    # Main website
    path('', TemplateView.as_view(template_name='Home.html'), name='home'),
    path('about', TemplateView.as_view(template_name='About.html'), name='about'),
    path('contact', TemplateView.as_view(template_name='Contact.html'), name='contact'),

    # React authentication pages
    path('login/', react_app, name='login'),
    path('register/', react_app, name='register'),

    # React dealership pages
    path('dealers', react_app, name='dealers'),
    path('dealers/', react_app),
    path('dealer/<int:dealer_id>', react_app, name='dealer'),
    path('dealer/<int:dealer_id>/', react_app),
    path('postreview/<int:dealer_id>', react_app, name='postreview'),
    path('postreview/<int:dealer_id>/', react_app),
]

urlpatterns += static(
    settings.STATIC_URL,
    document_root=settings.STATIC_ROOT
)
