from django.urls import path
from .views import BlogListView, BlogDetailView, BlogCreateView, AddCommentView

urlpatterns = [
    path('', BlogListView.as_view(), name='blog-list'),
    path('<int:pk>/', BlogDetailView.as_view(), name='blog-detail'),
    path('create/', BlogCreateView.as_view(), name='blog-create'),
    path('<int:blog_id>/comment/', AddCommentView.as_view(), name='add-comment'),
]