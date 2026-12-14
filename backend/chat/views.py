# from rest_framework.decorators import api_view
# from rest_framework.response import Response

# from  .models import Message
# from .rag import ask


# @api_view(["POST"])
# def chat(request):
#     session_id = request.data.get("session_id", "default")
#     question = request.data.get("message", "").strip()

#     if question == "":
#         return Response({"error": "Please type a question."}, status=400)

#     # Load the last 6 messages of this session from MySQL
#     old = Message.objects.filter(session_id=session_id).order_by("-id")[:6]
#     history = []
#     for m in reversed(old):
#         history.append({"role": m.role, "content": m.content})

#     try:
#         answer, sources = ask(question, history)
#     except Exception as e:
#         return Response({"error": "Something went wrong: " + str(e)}, status=500)

#     # Save both messages
#     Message.objects.create(session_id=session_id, role="user", content=question)
#     Message.objects.create(session_id=session_id, role="assistant", content=answer)

#     return Response({"answer": answer, "sources": sources})


# @api_view(["GET"])
# def history(request, session_id):
#     messages = Message.objects.filter(session_id=session_id).order_by("id")
#     data = []
#     for m in messages:
#         data.append({"role": m.role, "content": m.content})
#     return Response(data)



from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Message
from .rag import ask, all_sections, get_section_text


@api_view(["POST"])
def chat(request):
    session_id = request.data.get("session_id", "default")
    question = request.data.get("message", "").strip()

    if question == "":
        return Response({"error": "Please type a question."}, status=400)

    old = Message.objects.filter(session_id=session_id).order_by("-id")[:6]
    history = []
    for m in reversed(old):
        history.append({"role": m.role, "content": m.content})

    try:
        answer, sources = ask(question, history)
    except Exception as e:
        return Response({"error": "Something went wrong: " + str(e)}, status=500)

    Message.objects.create(session_id=session_id, role="user", content=question)
    Message.objects.create(session_id=session_id, role="assistant", content=answer)

    return Response({"answer": answer, "sources": sources})


@api_view(["GET"])
def history(request, session_id):
    messages = Message.objects.filter(session_id=session_id).order_by("id")
    data = []
    for m in messages:
        data.append({"role": m.role, "content": m.content})
    return Response(data)


@api_view(["GET"])
def sections(request):
    # list of all IPC sections (number, title, pages)
    return Response(all_sections())


@api_view(["GET"])
def section_detail(request, sec):
    # full text of one section
    data = get_section_text(sec.upper())
    if data is None:
        return Response({"error": "Section not found"}, status=404)
    return Response(data)