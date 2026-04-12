import { useState, useEffect, useCallback, useRef, type FormEvent } from "react";
import Swal from "sweetalert2";
import { Navigate } from "react-router-dom";
import { useAuth } from "./auth";
import {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
  createCategory,
  extractErrorMessage,
} from "./api";
import type { Note, Category } from "./types";

const VALIDATION = {
  TITLE_MIN: 3,
  TITLE_MAX: 50,
  CONTENT_MAX: 2000,
  CATEGORY_NAME_MIN: 3,
  CATEGORY_NAME_MAX: 50,
  CATEGORY_NAME_REGEX: /^[a-z0-9_]+$/,
  MAX_CATEGORIES_PER_NOTE: 5,
} as const;

const MESSAGES = {
  TITLE_INVALID: `Title must be ${VALIDATION.TITLE_MIN}-${VALIDATION.TITLE_MAX} characters`,
  CONTENT_TOO_LONG: `Content must not exceed ${VALIDATION.CONTENT_MAX} characters`,
  CATEGORY_NAME_INVALID: `Category name must be ${VALIDATION.CATEGORY_NAME_MIN}-${VALIDATION.CATEGORY_NAME_MAX} characters (lowercase letters, numbers, underscores)`,
  TOO_MANY_CATEGORIES: `A note can have at most ${VALIDATION.MAX_CATEGORIES_PER_NOTE} categories`,
  NO_NOTES: "No notes yet. Create your first note!",
  NO_ARCHIVED: "No archived notes.",
} as const;

// NOTE FORM

interface NoteFormProps {
  initial?: { title: string; content: string; categoryIds: string[] };
  categories: Category[];
  onSubmit: (title: string, content: string, categoryIds: string[]) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}

function NoteForm({ initial, categories, onSubmit, onCancel, submitLabel }: NoteFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(
    initial?.categoryIds ?? [],
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function validate(): string | null {
    if (title.length < VALIDATION.TITLE_MIN || title.length > VALIDATION.TITLE_MAX) {
      return MESSAGES.TITLE_INVALID;
    }
    if (content.length > VALIDATION.CONTENT_MAX) {
      return MESSAGES.CONTENT_TOO_LONG;
    }
    if (selectedCategoryIds.length > VALIDATION.MAX_CATEGORIES_PER_NOTE) {
      return MESSAGES.TOO_MANY_CATEGORIES;
    }
    return null;
  }

  function toggleCategory(id: string) {
    setSelectedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setLoading(true);
    try {
      await onSubmit(title, content, selectedCategoryIds);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded" role="alert">
          {error}
        </p>
      )}

      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        maxLength={VALIDATION.TITLE_MAX}
        className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      <textarea
        placeholder="Content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        required
        maxLength={VALIDATION.CONTENT_MAX}
        rows={4}
        className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
      />

      {categories.length > 0 && (
        <div>
          <p className="text-sm font-medium text-gray-700 mb-1">Categories</p>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className={`text-xs px-2 py-1 rounded border ${
                  selectedCategoryIds.includes(cat.id)
                    ? "bg-blue-100 border-blue-400 text-blue-800"
                    : "bg-gray-100 border-gray-300 text-gray-600"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Saving..." : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-200 text-gray-700 px-4 py-2 rounded text-sm font-medium hover:bg-gray-300"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

// CATEGORY FORM

function CategoryForm({ onCreated }: { onCreated: (cat: Category) => void }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function validate(): string | null {
    if (
      name.length < VALIDATION.CATEGORY_NAME_MIN ||
      name.length > VALIDATION.CATEGORY_NAME_MAX ||
      !VALIDATION.CATEGORY_NAME_REGEX.test(name)
    ) {
      return MESSAGES.CATEGORY_NAME_INVALID;
    }
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setLoading(true);
    try {
      const cat = await createCategory(name);
      onCreated(cat);
      setName("");
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="text"
        placeholder="New category"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={VALIDATION.CATEGORY_NAME_MAX}
        className="border border-gray-300 rounded px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        type="submit"
        disabled={loading}
        className="bg-green-600 text-white px-3 py-1.5 rounded text-sm font-medium hover:bg-green-700 disabled:opacity-50"
      >
        {loading ? "..." : "Add"}
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </form>
  );
}

// NOTE CARD

interface NoteCardProps {
  note: Note;
  onEdit: () => void;
  onArchiveToggle: () => void;
  onDelete: () => void;
}

function NoteCard({ note, onEdit, onArchiveToggle, onDelete }: NoteCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-900 text-lg break-words min-w-0">
          {note.title}
        </h3>
        <span className="text-xs text-gray-400 shrink-0">
          {new Date(note.createdAt).toLocaleDateString()}
        </span>
      </div>

      <p className="text-gray-700 mt-2 whitespace-pre-wrap break-words">{note.content}</p>

      {(note.categories ?? []).length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {(note.categories ?? []).map((cat) => (
            <span
              key={cat.id}
              className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded"
            >
              {cat.name}
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
        <button
          onClick={onEdit}
          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
        >
          Edit
        </button>
        <button
          onClick={onArchiveToggle}
          className="text-xs text-amber-600 hover:text-amber-800 font-medium"
        >
          {note.isArchived ? "Unarchive" : "Archive"}
        </button>
        <button
          onClick={onDelete}
          className="text-xs text-red-600 hover:text-red-800 font-medium"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

// DASHBOARD

export function Dashboard() {
  const { isAuthenticated, user, logout } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const categoriesLoaded = useRef(false);
  const [showArchived, setShowArchived] = useState(false);
  const [filterCategoryId, setFilterCategoryId] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchNotes = useCallback(async () => {
    try {
      const filter: { isArchived?: boolean; categoryId?: string } = {
        isArchived: showArchived,
      };
      if (filterCategoryId) {
        filter.categoryId = filterCategoryId;
      }
      const data = await getNotes(filter);
      setNotes(data);
      
      if (!categoriesLoaded.current) {
        categoriesLoaded.current = true;
        setCategories(
          Array.from(
            new Map(
              data.flatMap((n) => n.categories ?? []).map((c) => [c.id, c]),
            ).values(),
          ),
        );
      }

      setError("");
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [showArchived, filterCategoryId]);

  useEffect(() => {
    if (isAuthenticated) fetchNotes();
  }, [isAuthenticated, fetchNotes]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  async function handleCreate(title: string, content: string, categoryIds: string[]) {
    await createNote({
      title,
      content,
      categoryIds: categoryIds.length > 0 ? categoryIds : undefined,
    });
    setShowCreateForm(false);
    await fetchNotes();
  }

  async function handleEdit(
    id: string,
    title: string,
    content: string,
    categoryIds: string[],
  ) {
    await updateNote(id, { title, content, categoryIds });
    setEditingNoteId(null);
    await fetchNotes();
  }

  async function handleArchiveToggle(note: Note) {
    try {
      await updateNote(note.id, { isArchived: !note.isArchived });
      await fetchNotes();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  async function handleDelete(id: string) {
    const result = await Swal.fire({
      title: "Delete note?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;
    try {
      await deleteNote(id);
      await fetchNotes();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  function handleCategoryCreated(cat: Category) {
    setCategories((prev) => {
      if (prev.some((c) => c.id === cat.id)) return prev;
      return [...prev, cat];
    });
  }

  const editingNote = editingNoteId ? notes.find((n) => n.id === editingNoteId) : null;
  const emptyMessage = showArchived ? MESSAGES.NO_ARCHIVED : MESSAGES.NO_NOTES;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Notes</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">{user?.username}</span>
            <button
              onClick={logout}
              className="text-sm text-red-600 hover:text-red-800 font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded" role="alert">
            {error}
          </p>
        )}

        {/* Filters & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowArchived(false)}
            className={`text-sm px-3 py-1.5 rounded font-medium ${
              !showArchived
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setShowArchived(true)}
            className={`text-sm px-3 py-1.5 rounded font-medium ${
              showArchived
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Archived
          </button>

          {categories.length > 0 && (
            <select
              value={filterCategoryId}
              onChange={(e) => setFilterCategoryId(e.target.value)}
              className="text-sm border border-gray-300 rounded px-2 py-1.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          )}

          <div className="ml-auto">
            <button
              onClick={() => {
                setShowCreateForm(true);
                setEditingNoteId(null);
              }}
              className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm font-medium hover:bg-blue-700"
            >
              New note
            </button>
          </div>
        </div>

        {/* Category Management */}
        <CategoryForm onCreated={handleCategoryCreated} />

        {/* Create Note Form */}
        {showCreateForm && (
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-3">Create note</h2>
            <NoteForm
              categories={categories}
              onSubmit={handleCreate}
              onCancel={() => setShowCreateForm(false)}
              submitLabel="Create"
            />
          </div>
        )}

        {/* Edit Note Form */}
        {editingNote && (
          <div className="bg-white border border-blue-200 rounded-lg p-4 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-3">Edit note</h2>
            <NoteForm
              key={editingNote.id}
              initial={{
                title: editingNote.title,
                content: editingNote.content,
                categoryIds: (editingNote.categories ?? []).map((c) => c.id),
              }}
              categories={categories}
              onSubmit={(title, content, categoryIds) =>
                handleEdit(editingNote.id, title, content, categoryIds)
              }
              onCancel={() => setEditingNoteId(null)}
              submitLabel="Save"
            />
          </div>
        )}

        {/* Notes List */}
        {loading ? (
          <p className="text-center text-gray-500 py-8">Loading...</p>
        ) : notes.length === 0 ? (
          <p className="text-center text-gray-500 py-8">{emptyMessage}</p>
        ) : (
          <div className="space-y-3">
            {notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onEdit={() => {
                  setEditingNoteId(note.id);
                  setShowCreateForm(false);
                }}
                onArchiveToggle={() => handleArchiveToggle(note)}
                onDelete={() => handleDelete(note.id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
