# from django.urls import path
# from . import views

# urlpatterns = [
#     path("chat/", views.chat),
#     path("history/<str:session_id>/", views.history),
# ]



from django.urls import path
from . import views

urlpatterns = [
    path("chat/", views.chat),
    path("history/<str:session_id>/", views.history),
    path("sections/", views.sections),
    path("sections/<str:sec>/", views.section_detail),
]