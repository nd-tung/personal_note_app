// Note storage and management
class NotesApp {
    constructor() {
        this.notes = [];
        this.notesContainer = document.getElementById('notes-container');
        this.addNoteBtn = document.getElementById('add-note-btn');
        this.addTodoBtn = document.getElementById('add-todo-btn');
        this.apiUrl = 'http://localhost:3000/api';

        this.init();
    }

    async init() {
        this.addNoteBtn.addEventListener('click', () => this.addNote('note'));
        this.addTodoBtn.addEventListener('click', () => this.addNote('todo'));
        await this.loadNotes();
        this.render();
    }

    async loadNotes() {
        try {
            const response = await fetch(`${this.apiUrl}/notes`);
            if (!response.ok) throw new Error('Failed to load notes');
            this.notes = await response.json();
        } catch (error) {
            console.error('Error loading notes:', error);
            this.notes = [];
        }
    }

    async saveNote(note) {
        try {
            const response = await fetch(`${this.apiUrl}/notes/${note.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(note)
            });
            if (!response.ok) throw new Error('Failed to save note');
            return await response.json();
        } catch (error) {
            console.error('Error saving note:', error);
        }
    }

    async createNote(note) {
        try {
            const response = await fetch(`${this.apiUrl}/notes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(note)
            });
            if (!response.ok) throw new Error('Failed to create note');
            return await response.json();
        } catch (error) {
            console.error('Error creating note:', error);
        }
    }

    async addNote(type = 'note') {
        const note = {
            id: Date.now(),
            type: type,
            content: type === 'note' ? '' : [],
            createdAt: new Date().toISOString(),
            datetime: new Date().toISOString()
        };

        this.notes.unshift(note);
        await this.createNote(note);
        this.render();

        // Focus on the new note's textarea or first todo item
        setTimeout(() => {
            if (type === 'note') {
                const textarea = document.querySelector(`[data-note-id="${note.id}"] textarea`);
                if (textarea) textarea.focus();
            } else {
                const firstInput = document.querySelector(`[data-note-id="${note.id}"] .todo-item input[type="text"]`);
                if (firstInput) firstInput.focus();
            }
        }, 100);
    }

    async deleteNote(id) {
        try {
            const response = await fetch(`${this.apiUrl}/notes/${id}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('Failed to delete note');

            this.notes = this.notes.filter(note => note.id !== id);
            this.render();
        } catch (error) {
            console.error('Error deleting note:', error);
        }
    }

    async updateNote(id, content) {
        const note = this.notes.find(n => n.id === id);
        if (note) {
            note.content = content;
            await this.saveNote(note);
        }
    }

    async updateDatetime(id, datetime) {
        const note = this.notes.find(n => n.id === id);
        if (note) {
            note.datetime = datetime;
            await this.saveNote(note);
        }
    }

    async addTodoItem(id) {
        const note = this.notes.find(n => n.id === id);
        if (note && note.type === 'todo') {
            note.content.push({ id: Date.now(), text: '', completed: false });
            await this.saveNote(note);
            this.render();
            // Focus on the new todo item
            setTimeout(() => {
                const items = document.querySelectorAll(`[data-note-id="${id}"] .todo-item`);
                const lastItem = items[items.length - 1];
                if (lastItem) {
                    const input = lastItem.querySelector('input[type="text"]');
                    if (input) input.focus();
                }
            }, 100);
        }
    }

    async removeTodoItem(noteId, todoId) {
        const note = this.notes.find(n => n.id === noteId);
        if (note && note.type === 'todo') {
            note.content = note.content.filter(item => item.id !== todoId);
            await this.saveNote(note);
            this.render();
        }
    }

    async updateTodoItem(noteId, todoId, text) {
        const note = this.notes.find(n => n.id === noteId);
        if (note && note.type === 'todo') {
            const item = note.content.find(i => i.id === todoId);
            if (item) {
                item.text = text;
                await this.saveNote(note);
            }
        }
    }

    async toggleTodoItem(noteId, todoId) {
        const note = this.notes.find(n => n.id === noteId);
        if (note && note.type === 'todo') {
            const item = note.content.find(i => i.id === todoId);
            if (item) {
                item.completed = !item.completed;
                await this.saveNote(note);
                this.render();
            }
        }
    }

    formatDate(isoString) {
        const date = new Date(isoString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
        });
    }

    formatDateTimeLocal(isoString) {
        const date = new Date(isoString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    createNoteElement(note) {
        const noteDiv = document.createElement('div');
        noteDiv.className = 'note';
        noteDiv.setAttribute('data-note-id', note.id);

        // Ensure note has a type and datetime
        if (!note.type) note.type = 'note';
        if (!note.datetime) note.datetime = note.createdAt;

        const datetimeValue = this.formatDateTimeLocal(note.datetime);

        noteDiv.innerHTML = `
            <div class="note-header">
                <div class="note-info">
                    <span class="note-type-badge ${note.type}">${note.type}</span>
                    <div class="note-datetime">
                        <input type="datetime-local" class="datetime-input" value="${datetimeValue}">
                    </div>
                </div>
                <button class="delete-btn">Delete</button>
            </div>
            <div class="note-content">
                ${note.type === 'note' ?
                    `<textarea placeholder="Start typing your note...">${note.content || ''}</textarea>` :
                    '<div class="todo-list"></div><button class="add-todo-item-btn">+ Add Item</button>'
                }
            </div>
        `;

        // Add delete functionality
        const deleteBtn = noteDiv.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this note?')) {
                this.deleteNote(note.id);
            }
        });

        // Add datetime update functionality
        const datetimeInput = noteDiv.querySelector('.datetime-input');
        datetimeInput.addEventListener('change', (e) => {
            const newDatetime = new Date(e.target.value).toISOString();
            this.updateDatetime(note.id, newDatetime);
        });

        if (note.type === 'note') {
            // Add auto-save on input for regular notes
            const textarea = noteDiv.querySelector('textarea');
            textarea.addEventListener('input', (e) => {
                this.updateNote(note.id, e.target.value);
            });
        } else {
            // Handle todo list
            const todoList = noteDiv.querySelector('.todo-list');

            // Ensure content is an array
            if (!Array.isArray(note.content)) {
                note.content = [{ id: Date.now(), text: '', completed: false }];
            }

            // Add existing todo items or create one if empty
            if (note.content.length === 0) {
                note.content.push({ id: Date.now(), text: '', completed: false });
                this.saveNote(note);
            }

            note.content.forEach(item => {
                const todoItem = this.createTodoItemElement(note.id, item);
                todoList.appendChild(todoItem);
            });

            // Add new todo item button
            const addBtn = noteDiv.querySelector('.add-todo-item-btn');
            addBtn.addEventListener('click', () => {
                this.addTodoItem(note.id);
            });
        }

        return noteDiv;
    }

    createTodoItemElement(noteId, item) {
        const todoItem = document.createElement('div');
        todoItem.className = `todo-item ${item.completed ? 'completed' : ''}`;
        todoItem.setAttribute('data-todo-id', item.id);

        todoItem.innerHTML = `
            <input type="checkbox" ${item.completed ? 'checked' : ''}>
            <input type="text" value="${item.text || ''}" placeholder="Todo item...">
            <button class="remove-todo-btn">&times;</button>
        `;

        // Checkbox toggle
        const checkbox = todoItem.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => {
            this.toggleTodoItem(noteId, item.id);
        });

        // Text input
        const textInput = todoItem.querySelector('input[type="text"]');
        textInput.addEventListener('input', (e) => {
            this.updateTodoItem(noteId, item.id, e.target.value);
        });

        // Remove button
        const removeBtn = todoItem.querySelector('.remove-todo-btn');
        removeBtn.addEventListener('click', () => {
            this.removeTodoItem(noteId, item.id);
        });

        return todoItem;
    }

    render() {
        this.notesContainer.innerHTML = '';

        if (this.notes.length === 0) {
            this.notesContainer.innerHTML = `
                <div class="empty-state">
                    <p>No notes yet. Click "+ New Note" or "+ New Todo" to get started!</p>
                </div>
            `;
            return;
        }

        this.notes.forEach(note => {
            const noteElement = this.createNoteElement(note);
            this.notesContainer.appendChild(noteElement);
        });
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new NotesApp();
});
