from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Blog, Comment
from .serializers import (BlogListSerializer, BlogDetailSerializer,
                           BlogCreateSerializer, CommentSerializer)

class IsAdvisorOrAdmin(permissions.BasePermission):
    """Only authenticated staff/admin users can write blogs"""
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_staff or request.user.is_superuser)
        )


class BlogListView(generics.ListAPIView):
    serializer_class = BlogListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Blog.objects.filter(is_published=True)
        tag = self.request.query_params.get('tag')
        if tag:
            queryset = queryset.filter(tags__name__icontains=tag)
        return queryset


class BlogDetailView(generics.RetrieveAPIView):
    serializer_class = BlogDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = Blog.objects.filter(is_published=True)


class BlogCreateView(generics.CreateAPIView):
    serializer_class = BlogCreateSerializer
    permission_classes = [IsAdvisorOrAdmin]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class AddCommentView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, blog_id):
        try:
            blog = Blog.objects.get(id=blog_id, is_published=True)
        except Blog.DoesNotExist:
            return Response({'error': 'Blog not found'}, status=404)

        serializer = CommentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(author=request.user, blog=blog)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)