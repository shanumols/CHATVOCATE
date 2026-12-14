from django.db import models

# Create your models here.

class Message(models.Model):
    session_id = models.CharField(max_length=100)
    role = models.CharField(max_length=20)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def  __str__(self):
        return f"{self.role}:{self.content[:40]}"

    