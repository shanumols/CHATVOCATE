import re
import chromadb
from django.conf import settings
from openai import OpenAI
# the iopenai client reads openai_key from the environment automatically

client = OpenAI()

EMBED_MODEL = "text-embedding-3-small"
LLM = "gpt-4.1-mini"

# open the chromadb we built in colab
chroma = chromadb.PersistentClient(path=str(settings.CHROMA_PATH))
collection = chroma.get_collection("ipc")

SYSTEM = """You are Chatvocate, an Indian Penal Code (IPC) information assistant.
Answer ONLY from the provided CONTEXT taken from the uploaded IPC PDF.
- Cite section numbers and PDF page numbers, e.g. (Section 302, p. 120).
- If the context does not contain the answer, say: "I could not find this in the IPC document provided."
- Never invent sections. Use simple English.
- The IPC has been replaced by the Bharatiya Nyaya Sanhita (BNS) from 1 July 2024; mention that the text is the historical IPC.
- You provide legal information, not legal advice."""

def embed(text):
    # turns a piece of text into a list of numbers(a vector)
    response = client.embeddings.create(model=EMBED_MODEL, input=[text])
    return response.data[0].embedding






def retrieve(question, k=3):
    results = []

    # Step 1: Check whether the user mentioned a section number
    match = re.search(
        r"(?:section|sec\.?|s\.)\s*(\d{1,3}[A-Za-z]{0,2})",
        question,
        re.I
    )

    # Step 2: If section number exists, search that section directly
    if match:
        section_no = match.group(1).upper()

        exact = collection.get(
            where={"section": section_no}
        )

        for doc, meta in zip(
            exact["documents"],
            exact["metadatas"]
        ):
            results.append((doc, meta))

        if results:
            return results[:k]

    # Step 3: Perform semantic vector search
    found = collection.query(
        query_embeddings=[embed(question)],
        n_results=k,
        include=["documents", "metadatas", "distances"]
    )

    # Step 4: Accept only results with distance below 0.60
    threshold = 0.60

    for doc, meta, distance in zip(
        found["documents"][0],
        found["metadatas"][0],
        found["distances"][0]
    ):
        if distance < threshold:
            results.append((doc, meta))

    return results


def make_standalone(question, history):
    # "What is its punishment?" -> "What is the punishment for Section 302?"
    if not history:
        return question

    chat_text = ""
    for h in history[-6:]:
        chat_text += f"{h['role']}: {h['content']}\n"

    response = client.chat.completions.create(
        model=LLM,
        temperature=0,
        messages=[
            {"role": "system", "content": "Rewrite the last user question as a standalone question using the chat history. Return only the question."},
            {"role": "user", "content": chat_text + f"user: {question}"},
        ],
    )
    return response.choices[0].message.content.strip()


def ask(question, history):
    standalone = make_standalone(question, history)
    hits = retrieve(standalone)

    context = ""
    for doc, meta in hits:
        context += f"[Section {meta['section']} - {meta['title']} | pages {meta['pages']}]\n{doc}\n\n"

    messages = [{"role": "system", "content": SYSTEM}]
    messages += history[-6:]
    messages.append({"role": "user", "content": f"CONTEXT:\n{context}\n\nQUESTION: {question}"})

    response = client.chat.completions.create(model=LLM, temperature=0, messages=messages)
    answer = response.choices[0].message.content

    sources = []
    for doc, meta in hits:
        sources.append({"section": meta["section"], "title": meta["title"], "pages": meta["pages"]})

    return answer, sources




def sort_key(sec):
    # sorts "9", "10", "302", "302A" in the right order
    number = re.match(r"\d+", sec).group()
    return (int(number), sec)


def all_sections():
    # get every chunk's info (no need to load the full text)
    data = collection.get(include=["metadatas"])

    seen = {}
    for meta in data["metadatas"]:
        sec = meta["section"]
        if sec not in seen:
            seen[sec] = {"section": sec, "title": meta["title"], "pages": meta["pages"]}

    return sorted(seen.values(), key=lambda s: sort_key(s["section"]))


def get_section_text(sec):
    found = collection.get(where={"section": sec})
    if not found["documents"]:
        return None

    # a long section may have several chunks, put them back in order
    parts = sorted(zip(found["metadatas"], found["documents"]), key=lambda p: p[0]["chunk_no"])

    text = "\n".join(doc for meta, doc in parts)

    pages = []
    for meta, doc in parts:
        for p in meta["pages"].split(", "):
            if p not in pages:
                pages.append(p)

    return {
        "section": sec,
        "title": parts[0][0]["title"],
        "pages": ", ".join(pages),
        "text": text,
    }